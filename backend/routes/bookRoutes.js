const express = require('express');
const router = express.Router();
const {
    getBooks,
    getBookById,
    createBook,
    updateBook,
    deleteBook,
    getRecommendedBooks,
    getBookByIsbn,
    getLowStockBooks,
} = require('../controllers/bookController');
const {
    getFeaturedBooks,
    getPersonalizedRecommendations
} = require('../controllers/recommendationController');
const { protect, admin } = require('../middleware/authMiddleware');
const { validateBookArgs } = require('../middleware/validationMiddleware');

// Public routes
router.get('/', getBooks);
router.get('/isbn/:isbn', getBookByIsbn);
router.get('/curated/featured', getFeaturedBooks);
router.get('/personal/me', protect, getPersonalizedRecommendations);
router.get('/:id', getBookById);
router.get('/:id/recommendations', getRecommendedBooks);

// Admin routes
router.get('/inventory/low-stock', protect, admin, getLowStockBooks);
router.post('/', protect, admin, validateBookArgs, createBook);
router.put('/:id', protect, admin, validateBookArgs, updateBook);
router.delete('/:id', protect, admin, deleteBook);

module.exports = router;
