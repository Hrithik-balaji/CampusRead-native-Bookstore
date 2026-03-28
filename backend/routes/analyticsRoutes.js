const express = require('express');
const router = express.Router();
const { 
    getAnalyticsOverview, 
    getBookAnalytics,
    getRevenueDetails,
    getRentalSummary,
    getDepartmentStats,
    getCourseCodeStats,
    getInventoryAlerts,
    getUsersList,
} = require('../controllers/analyticsController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/overview', protect, admin, getAnalyticsOverview);
router.get('/books', protect, admin, getBookAnalytics);
router.get('/revenue', protect, admin, getRevenueDetails);
router.get('/rentals', protect, admin, getRentalSummary);
router.get('/departments', protect, admin, getDepartmentStats);
router.get('/courses', protect, admin, getCourseCodeStats);
router.get('/inventory', protect, admin, getInventoryAlerts);
router.get('/users', protect, admin, getUsersList);

module.exports = router;
