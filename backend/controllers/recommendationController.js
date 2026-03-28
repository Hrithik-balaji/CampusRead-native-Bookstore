const RecommendationService = require('../services/RecommendationService');
const ActivityLog = require('../models/ActivityLog');

/**
 * All recommendation endpoints delegate to RecommendationService.
 * Controllers stay thin — just HTTP in/out + error handling.
 */

// ─── Track Activity ────────────────────────────────────────────────────────────

// @desc    Log a user activity event (view, cart, etc.)
// @route   POST /api/recommendations/activity
// @access  Public (authenticated preferred)
const logActivity = async (req, res) => {
    try {
        const { eventType, bookId, metadata, sessionId } = req.body;

        const log = new ActivityLog({
            user: req.user?._id || null,
            sessionId,
            eventType,
            book: bookId || null,
            metadata: metadata || {},
            weight: getEventWeight(eventType),
        });

        await log.save();
        res.status(201).json({ ok: true });
    } catch (error) {
        // Non-fatal — don't break user experience for logging failure
        res.status(200).json({ ok: false, message: error.message });
    }
};

function getEventWeight(eventType) {
    const weights = {
        PURCHASE: 10,
        RENTAL: 8,
        WISHLIST_ADD: 6,
        ADD_TO_CART: 5,
        VIEW_BOOK: 2,
        SEARCH: 1,
        VIEW_CATEGORY: 1,
        VIEW_DEPARTMENT: 1,
        VIEW_COURSE: 2,
        VIEW_SEMESTER: 1,
    };
    return weights[eventType] || 1;
}

// ─── Recommendation Endpoints ─────────────────────────────────────────────────

// @desc    Homepage recommendations
// @route   GET /api/recommendations/homepage
// @access  Public
const getHomepageRecommendations = async (req, res) => {
    try {
        const userId = req.user?._id;
        const limit = parseInt(req.query.limit) || 12;

        let books;
        if (userId) {
            books = await RecommendationService.forHomepage(userId, limit);
            // Fallback to trending if profile has no signals
            if (!books.length) books = await RecommendationService.trending(limit);
        } else {
            books = await RecommendationService.trending(limit);
        }

        res.json({
            source: userId ? 'personalized' : 'trending',
            books,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    "More like this" for a book detail page
// @route   GET /api/recommendations/book/:id
// @access  Public
const getBookRecommendations = async (req, res) => {
    try {
        const userId = req.user?._id;
        const limit = parseInt(req.query.limit) || 8;
        const books = await RecommendationService.forBook(req.params.id, userId, limit);
        res.json({ source: 'book-similarity', books });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Recommendations for a semester + department
// @route   GET /api/recommendations/semester/:semester
// @access  Public
const getSemesterRecommendations = async (req, res) => {
    try {
        const { semester } = req.params;
        const { department } = req.query;
        const userId = req.user?._id;
        const limit = parseInt(req.query.limit) || 10;

        const books = await RecommendationService.forSemester(semester, department, userId, limit);
        res.json({ source: 'semester-based', semester, department, books });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Recommendations for a course code
// @route   GET /api/recommendations/course/:code
// @access  Public
const getCourseRecommendations = async (req, res) => {
    try {
        const { code } = req.params;
        const userId = req.user?._id;
        const limit = parseInt(req.query.limit) || 10;

        const books = await RecommendationService.forCourse(code, userId, limit);
        res.json({ source: 'course-based', courseCode: code, books });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    User-personalized recommendations
// @route   GET /api/recommendations/me
// @access  Private
const getPersonalizedRecommendations = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 12;
        const books = await RecommendationService.forUser(req.user._id, limit);

        // If not enough personalized results, pad with trending
        if (books.length < 6) {
            const trending = await RecommendationService.trending(limit);
            const combined = [...books, ...trending.filter(t => !books.find(b => String(b._id) === String(t._id)))];
            return res.json({ source: 'personalized+trending', books: combined.slice(0, limit) });
        }

        res.json({ source: 'personalized', books });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Trending books (no personalization)
// @route   GET /api/recommendations/trending
// @access  Public
const getTrendingBooks = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 12;
        const books = await RecommendationService.trending(limit);
        res.json({ source: 'trending', books });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Re-export legacy featured endpoint from old controller
const Book = require('../models/Book');
const getFeaturedBooks = async (req, res) => {
    try {
        const books = await Book.find({ isFeatured: true }).limit(8);
        res.json(books);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    logActivity,
    getHomepageRecommendations,
    getBookRecommendations,
    getSemesterRecommendations,
    getCourseRecommendations,
    getPersonalizedRecommendations,
    getTrendingBooks,
    getFeaturedBooks,
};
