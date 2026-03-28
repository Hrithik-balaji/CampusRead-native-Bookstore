const Order = require('../models/Order');
const Book = require('../models/Book');
const User = require('../models/User');
const RentalRequest = require('../models/RentalRequest');
const BookListing = require('../models/BookListing');

// @desc    Get analytics overview
// @route   GET /api/admin/analytics/overview
// @access  Private/Admin
const getAnalyticsOverview = async (req, res) => {
    try {
        const [totalUsers, totalBooks, totalOrders, totalRentals, totalListings] = await Promise.all([
            User.countDocuments(),
            Book.countDocuments(),
            Order.countDocuments(),
            RentalRequest.countDocuments(),
            BookListing.countDocuments(),
        ]);

        const activeUsers = await User.countDocuments({
            updatedAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
        });

        const revenueResult = await Order.aggregate([
            { $match: { isPaid: true } },
            { $group: { _id: null, totalRevenue: { $sum: "$totalPrice" } } }
        ]);
        const totalRevenue = revenueResult[0]?.totalRevenue || 0;

        const pendingModeration = await BookListing.countDocuments({ moderationStatus: 'pending' });
        const lowStockBooks = await Book.countDocuments({ stock: { $lte: 5, $gt: 0 } });
        const outOfStockBooks = await Book.countDocuments({ stock: 0 });

        res.json({
            users: totalUsers,
            activeUsers,
            books: totalBooks,
            orders: totalOrders,
            rentals: totalRentals,
            listings: totalListings,
            revenue: totalRevenue,
            pendingModeration,
            lowStockBooks,
            outOfStockBooks,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get top books analytics
// @route   GET /api/admin/analytics/books
// @access  Private/Admin
const getBookAnalytics = async (req, res) => {
    try {
        const popularBooks = await Book.find({})
            .sort({ purchaseCount: -1, viewCount: -1 })
            .limit(10)
            .select('title author purchaseCount viewCount image department stock price');
        res.json(popularBooks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get detailed revenue summary by month
// @route   GET /api/admin/analytics/revenue
// @access  Private/Admin
const getRevenueDetails = async (req, res) => {
    try {
        const stats = await Order.aggregate([
            { $match: { isPaid: true } },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
                    revenue: { $sum: "$totalPrice" },
                    count: { $sum: 1 }
                }
            },
            { $sort: { "_id": -1 } },
            { $limit: 12 }
        ]);
        res.json(stats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get rentals summary by status
// @route   GET /api/admin/analytics/rentals
// @access  Private/Admin
const getRentalSummary = async (req, res) => {
    try {
        const stats = await RentalRequest.aggregate([
            { $group: { _id: "$status", count: { $sum: 1 } } }
        ]);
        res.json(stats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get popular departments from book catalog
// @route   GET /api/admin/analytics/departments
// @access  Private/Admin
const getDepartmentStats = async (req, res) => {
    try {
        const stats = await Book.aggregate([
            { $match: { department: { $exists: true, $ne: '' } } },
            { $group: { _id: "$department", count: { $sum: 1 }, avgPrice: { $avg: "$price" } } },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);
        res.json(stats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get popular course codes from catalog
// @route   GET /api/admin/analytics/courses
// @access  Private/Admin
const getCourseCodeStats = async (req, res) => {
    try {
        const stats = await Book.aggregate([
            { $unwind: "$courseCodes" },
            { $group: { _id: "$courseCodes", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 15 }
        ]);
        res.json(stats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get inventory alerts (low/out of stock)
// @route   GET /api/admin/analytics/inventory
// @access  Private/Admin
const getInventoryAlerts = async (req, res) => {
    try {
        const lowStock = await Book.find({ stock: { $lte: 5, $gt: 0 } })
            .select('title author stock department image price')
            .sort({ stock: 1 })
            .limit(20);

        const outOfStock = await Book.find({ stock: 0 })
            .select('title author stock department image price')
            .limit(20);

        res.json({ lowStock, outOfStock });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all users for admin management
// @route   GET /api/admin/analytics/users
// @access  Private/Admin
const getUsersList = async (req, res) => {
    try {
        const users = await User.find({})
            .select('name email role department createdAt')
            .sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAnalyticsOverview,
    getBookAnalytics,
    getRevenueDetails,
    getRentalSummary,
    getDepartmentStats,
    getCourseCodeStats,
    getInventoryAlerts,
    getUsersList,
};
