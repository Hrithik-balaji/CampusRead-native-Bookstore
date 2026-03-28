const express = require('express');
const router = express.Router();
const {
    getRecommendations,
    createRecommendation,
    updateRecommendation,
    deleteRecommendation,
} = require('../controllers/facultyRecommendationController');
const { protect, admin } = require('../middleware/authMiddleware');

// Custom middleware for faculty or admin
const facultyOrAdmin = (req, res, next) => {
    if (req.user && (req.user.role === 'faculty' || req.user.role === 'admin')) {
        next();
    } else {
        res.status(403).json({ message: 'Not authorized as faculty' });
    }
};

router.route('/')
    .get(getRecommendations)
    .post(protect, facultyOrAdmin, createRecommendation);

router.route('/:id')
    .put(protect, admin, updateRecommendation)
    .delete(protect, admin, deleteRecommendation);

module.exports = router;
