const express = require('express');
const router = express.Router();
const {
    logActivity,
    getHomepageRecommendations,
    getBookRecommendations,
    getSemesterRecommendations,
    getCourseRecommendations,
    getPersonalizedRecommendations,
    getTrendingBooks,
} = require('../controllers/recommendationController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

// Activity tracking (fire-and-forget)
router.post('/activity', optionalAuth, logActivity);

// Public recommendation endpoints (personalized if logged in)
router.get('/homepage', optionalAuth, getHomepageRecommendations);
router.get('/trending', getTrendingBooks);
router.get('/book/:id', optionalAuth, getBookRecommendations);
router.get('/semester/:semester', optionalAuth, getSemesterRecommendations);
router.get('/course/:code', optionalAuth, getCourseRecommendations);

// Authenticated personalized
router.get('/me', protect, getPersonalizedRecommendations);

module.exports = router;
