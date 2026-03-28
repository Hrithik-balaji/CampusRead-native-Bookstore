const Book = require('../models/Book');
const Order = require('../models/Order');
const RentalRequest = require('../models/RentalRequest');
const FacultyRecommendation = require('../models/FacultyRecommendation');
const ActivityLog = require('../models/ActivityLog');
const Wishlist = require('../models/Wishlist');

/**
 * RecommendationService — Rule-based recommendation engine (v1).
 *
 * Architecture is intentionally structured for future ML upgrade:
 *  - Each method returns a scored list of { book, score, reasons[] }
 *  - Signals are independent and can be replaced by ML embeddings
 *  - The _score() and _merge() helpers abstract the scoring layer
 *
 * Upgrade path:
 *  v1 (current): Rule-based weighted scoring on metadata fields
 *  v2:           Collaborative filtering using ActivityLog co-occurrence matrix
 *  v3:           Embedding-based similarity (e.g., sentence-transformer on descriptions)
 *  v4:           Full ML model served via Python microservice (FastAPI + TF/PyTorch)
 */

const WEIGHTS = {
    SAME_AUTHOR: 10,
    SAME_CATEGORY: 6,
    SAME_DEPARTMENT: 8,
    SAME_COURSE_CODE: 12,
    SAME_SEMESTER: 7,
    SAME_SUBJECT: 9,
    FACULTY_PICKED: 15,
    HIGH_PURCHASE_COUNT: 5,
    HIGH_VIEW_COUNT: 2,
    HIGH_RATING: 4,
    USER_VIEWED: 6,
    USER_WISHLIST: 8,
    USER_PURCHASED_AUTHOR: 10,
    USER_PURCHASED_DEPT: 8,
};

class RecommendationService {
    /**
     * Build a candidate set excluding already-seen books.
     */
    static async _getCandidates(excludeIds = [], limit = 80) {
        return Book.find({
            _id: { $nin: excludeIds },
            stock: { $gt: 0 },
        })
            .select('title author image price department subject category courseCodes semesters purchaseCount viewCount rentalCount ratings isFeatured')
            .sort({ purchaseCount: -1, viewCount: -1 })
            .limit(limit);
    }

    /**
     * Score a list of candidate books against a signal profile.
     * Returns sorted array of { book, score, reasons }.
     */
    static _score(candidates, signals) {
        const scored = candidates.map(book => {
            let score = 0;
            const reasons = [];

            if (signals.author && book.author === signals.author) {
                score += WEIGHTS.SAME_AUTHOR;
                reasons.push('Same Author');
            }
            if (signals.category && book.category === signals.category) {
                score += WEIGHTS.SAME_CATEGORY;
                reasons.push('Same Category');
            }
            if (signals.department && book.department === signals.department) {
                score += WEIGHTS.SAME_DEPARTMENT;
                reasons.push('Same Department');
            }
            if (signals.subject && book.subject === signals.subject) {
                score += WEIGHTS.SAME_SUBJECT;
                reasons.push('Same Subject');
            }
            if (signals.courseCodes?.length) {
                const overlap = book.courseCodes?.some(c => signals.courseCodes.includes(c));
                if (overlap) { score += WEIGHTS.SAME_COURSE_CODE; reasons.push('Same Course'); }
            }
            if (signals.semesters?.length) {
                const overlap = book.semesters?.some(s => signals.semesters.includes(s));
                if (overlap) { score += WEIGHTS.SAME_SEMESTER; reasons.push('Same Semester'); }
            }
            if (signals.facultyPickedIds?.includes(String(book._id))) {
                score += WEIGHTS.FACULTY_PICKED;
                reasons.push('Faculty Pick');
            }
            if (signals.userViewedCats?.includes(book.category)) {
                score += WEIGHTS.USER_VIEWED;
                reasons.push('Matches Your Browsing');
            }
            if (signals.userWishlistDepts?.includes(book.department)) {
                score += WEIGHTS.USER_WISHLIST;
                reasons.push('Matches Wishlist');
            }
            if (signals.userPurchasedAuthors?.includes(book.author)) {
                score += WEIGHTS.USER_PURCHASED_AUTHOR;
                reasons.push('From Favourite Author');
            }
            if (signals.userPurchasedDepts?.includes(book.department)) {
                score += WEIGHTS.USER_PURCHASED_DEPT;
                reasons.push('From Your Department');
            }

            // Popularity boost (logarithmic to avoid runaway effect)
            score += Math.log1p(book.purchaseCount || 0) * (WEIGHTS.HIGH_PURCHASE_COUNT / 10);
            score += Math.log1p(book.viewCount || 0) * (WEIGHTS.HIGH_VIEW_COUNT / 10);

            // Rating boost
            if (book.ratings?.average >= 4.0) {
                score += WEIGHTS.HIGH_RATING;
                reasons.push('Highly Rated');
            }

            return { book, score, reasons };
        });

        return scored.sort((a, b) => b.score - a.score);
    }

    /**
     * Build the user's preference profile from activity + orders + wishlist.
     * This is the unified personalization layer.
     */
    static async _getUserProfile(userId) {
        const profile = {
            viewedBookIds: [],
            purchasedBookIds: [],
            userViewedCats: [],
            userPurchasedDepts: [],
            userPurchasedAuthors: [],
            userWishlistDepts: [],
            userDepartment: null,
            userSemesters: [],
        };

        if (!userId) return profile;

        try {
            // Fetch recent activity logs
            const logs = await ActivityLog.find({ user: userId })
                .sort({ createdAt: -1 })
                .limit(100)
                .lean();

            for (const log of logs) {
                if (log.book) profile.viewedBookIds.push(String(log.book));
                if (log.metadata?.category) profile.userViewedCats.push(log.metadata.category);
            }
            profile.userViewedCats = [...new Set(profile.userViewedCats)];

            // Fetch purchase history
            const orders = await Order.find({ user: userId })
                .populate('orderItems.product', 'author department semesters courseCodes')
                .sort({ createdAt: -1 })
                .limit(20)
                .lean();

            for (const order of orders) {
                for (const item of order.orderItems) {
                    if (item.product) {
                        profile.purchasedBookIds.push(String(item.product._id));
                        if (item.product.author) profile.userPurchasedAuthors.push(item.product.author);
                        if (item.product.department) profile.userPurchasedDepts.push(item.product.department);
                        if (item.product.semesters) profile.userSemesters.push(...item.product.semesters);
                    }
                }
            }
            profile.userPurchasedAuthors = [...new Set(profile.userPurchasedAuthors)];
            profile.userPurchasedDepts = [...new Set(profile.userPurchasedDepts)];
            profile.userSemesters = [...new Set(profile.userSemesters)];

            // Fetch wishlist departments
            const wishlist = await Wishlist.findOne({ user: userId })
                .populate('books', 'department')
                .lean();

            if (wishlist?.books) {
                for (const item of wishlist.books) {
                    if (item.department) profile.userWishlistDepts.push(item.department);
                }
                profile.userWishlistDepts = [...new Set(profile.userWishlistDepts)];
            }
        } catch (e) {
            // Non-fatal — degrade gracefully to popularity-based
        }

        return profile;
    }

    /**
     * Fetch IDs of books in active faculty recommendations.
     */
    static async _getFacultyPickedIds(filters = {}) {
        const query = { isActive: true, ...filters };
        const recs = await FacultyRecommendation.find(query).select('books').lean();
        return recs.flatMap(r => r.books.map(String));
    }

    // ─── Public Recommendation Methods ─────────────────────────────────────────

    /**
     * Homepage recommendations.
     * Combines: faculty picks + platform popularity + user profile signals.
     */
    static async forHomepage(userId, limit = 12) {
        const profile = await RecommendationService._getUserProfile(userId);
        const facultyPickedIds = await RecommendationService._getFacultyPickedIds();

        const excludeIds = userId ? [...new Set([...profile.purchasedBookIds])] : [];
        const candidates = await RecommendationService._getCandidates(excludeIds, 100);

        const signals = {
            facultyPickedIds,
            userViewedCats: profile.userViewedCats,
            userPurchasedDepts: profile.userPurchasedDepts,
            userPurchasedAuthors: profile.userPurchasedAuthors,
            userWishlistDepts: profile.userWishlistDepts,
            semesters: profile.userSemesters,
        };

        const scored = RecommendationService._score(candidates, signals);
        return scored.slice(0, limit).map(s => ({ ...s.book.toObject(), _score: s.score, _reasons: s.reasons }));
    }

    /**
     * "More like this" recommendations for a book detail page.
     */
    static async forBook(bookId, userId, limit = 8) {
        const book = await Book.findById(bookId).lean();
        if (!book) return [];

        const facultyPickedIds = await RecommendationService._getFacultyPickedIds({
            $or: [{ department: book.department }, { courseCode: { $in: book.courseCodes || [] } }]
        });

        const candidates = await RecommendationService._getCandidates([bookId], 80);

        const signals = {
            author: book.author,
            category: book.category,
            department: book.department,
            subject: book.subject,
            courseCodes: book.courseCodes || [],
            semesters: book.semesters || [],
            facultyPickedIds,
        };

        if (userId) {
            const profile = await RecommendationService._getUserProfile(userId);
            signals.userViewedCats = profile.userViewedCats;
            signals.userPurchasedDepts = profile.userPurchasedDepts;
            signals.userPurchasedAuthors = profile.userPurchasedAuthors;
        }

        const scored = RecommendationService._score(candidates, signals);
        return scored.slice(0, limit).map(s => ({ ...s.book.toObject(), _score: s.score, _reasons: s.reasons }));
    }

    /**
     * Recommendations for a specific semester.
     */
    static async forSemester(semester, department, userId, limit = 10) {
        const profile = userId ? await RecommendationService._getUserProfile(userId) : {};
        const facultyPickedIds = await RecommendationService._getFacultyPickedIds({ department });

        const candidates = await Book.find({
            $or: [
                { semesters: Number(semester) },
                { department: department },
            ],
            stock: { $gt: 0 },
        })
            .select('title author image price department subject category courseCodes semesters purchaseCount viewCount ratings')
            .limit(80);

        const signals = {
            semesters: [Number(semester)],
            department,
            facultyPickedIds,
            userPurchasedDepts: profile.userPurchasedDepts || [],
            userPurchasedAuthors: profile.userPurchasedAuthors || [],
        };

        const scored = RecommendationService._score(candidates, signals);
        return scored.slice(0, limit).map(s => ({ ...s.book.toObject(), _score: s.score, _reasons: s.reasons }));
    }

    /**
     * Recommendations for a specific course code.
     */
    static async forCourse(courseCode, userId, limit = 10) {
        const profile = userId ? await RecommendationService._getUserProfile(userId) : {};
        const facultyPickedIds = await RecommendationService._getFacultyPickedIds({ courseCode });

        const candidates = await Book.find({
            $or: [
                { courseCodes: courseCode },
                { subject: { $regex: courseCode.slice(0, 2), $options: 'i' } }, // fuzzy subject match on dept prefix
            ],
            stock: { $gt: 0 },
        })
            .select('title author image price department subject category courseCodes semesters purchaseCount viewCount ratings')
            .limit(80);

        const signals = {
            courseCodes: [courseCode],
            facultyPickedIds,
            userPurchasedDepts: profile.userPurchasedDepts || [],
            userPurchasedAuthors: profile.userPurchasedAuthors || [],
        };

        const scored = RecommendationService._score(candidates, signals);
        return scored.slice(0, limit).map(s => ({ ...s.book.toObject(), _score: s.score, _reasons: s.reasons }));
    }

    /**
     * Fully personalized recommendations for logged-in user.
     * Strongest signal combination — profile drives everything.
     */
    static async forUser(userId, limit = 12) {
        const profile = await RecommendationService._getUserProfile(userId);
        const facultyPickedIds = await RecommendationService._getFacultyPickedIds();

        const allExclude = [...new Set([...profile.purchasedBookIds])];
        const candidates = await RecommendationService._getCandidates(allExclude, 120);

        // Derive best department and category from user's history
        const topDept = profile.userPurchasedDepts[0] || null;
        const topCat = profile.userViewedCats[0] || null;

        const signals = {
            department: topDept,
            category: topCat,
            semesters: profile.userSemesters,
            facultyPickedIds,
            userViewedCats: profile.userViewedCats,
            userPurchasedDepts: profile.userPurchasedDepts,
            userPurchasedAuthors: profile.userPurchasedAuthors,
            userWishlistDepts: profile.userWishlistDepts,
        };

        const scored = RecommendationService._score(candidates, signals);
        return scored.slice(0, limit).map(s => ({ ...s.book.toObject(), _score: s.score, _reasons: s.reasons }));
    }

    /**
     * Trending / globally popular books — no personalization.
     * Used as fallback when user has no history.
     */
    static async trending(limit = 12) {
        const books = await Book.find({ stock: { $gt: 0 } })
            .sort({ purchaseCount: -1, viewCount: -1, 'ratings.average': -1 })
            .limit(limit)
            .select('title author image price department category purchaseCount viewCount ratings');
        return books.map(b => ({ ...b.toObject(), _reasons: ['Trending'] }));
    }
}

module.exports = RecommendationService;
