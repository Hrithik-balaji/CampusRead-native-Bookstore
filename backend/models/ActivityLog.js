const mongoose = require('mongoose');

/**
 * ActivityLog — Tracks user browsing, view, and interaction events.
 * This is the primary input for the recommendation engine.
 * 
 * Future ML upgrade: pipe these events to a feature store or
 * message queue (e.g. Kafka) for real-time model training.
 */
const activityLogSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: false, // allow anonymous tracking via session
            index: true,
        },
        sessionId: {
            type: String,
            trim: true,
            index: true,
        },
        eventType: {
            type: String,
            enum: [
                'VIEW_BOOK',       // user viewed a book detail page
                'ADD_TO_CART',     // user added to cart
                'PURCHASE',        // user completed a purchase
                'RENTAL',          // user rented a book
                'SEARCH',          // user performed a search
                'VIEW_CATEGORY',   // user browsed a category
                'VIEW_DEPARTMENT', // user clicked on a department
                'VIEW_COURSE',     // user viewed a course code page
                'VIEW_SEMESTER',   // user viewed a semester collection
                'WISHLIST_ADD',    // user added to wishlist
            ],
            required: true,
            index: true,
        },
        // Reference to book (if applicable)
        book: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Book',
            index: true,
        },
        // Denormalized book metadata for fast scoring without joins
        metadata: {
            category: String,
            department: String,
            subject: String,
            author: String,
            courseCodes: [String],
            semesters: [Number],
            searchQuery: String, // for SEARCH events
        },
        // Engagement weight — higher for purchase than view
        weight: {
            type: Number,
            default: 1,
        },
        // For future A/B testing and model versioning
        modelVersion: {
            type: String,
            default: 'rule-v1',
        },
    },
    { timestamps: true }
);

// TTL index: auto-delete logs older than 90 days to keep collection lean
activityLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 });
activityLogSchema.index({ user: 1, eventType: 1, createdAt: -1 });
activityLogSchema.index({ book: 1, eventType: 1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
