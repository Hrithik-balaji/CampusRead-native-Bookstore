const express = require('express');
const router = express.Router();
const {
    getListings,
    getListingById,
    createListing,
    updateListing,
    deleteListing,
    markSold,
    moderateListing
} = require('../controllers/marketplaceController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .get(getListings)
    .post(protect, createListing);

router.route('/:id')
    .get(getListingById)
    .put(protect, updateListing)
    .delete(protect, deleteListing);

router.patch('/:id/sold', protect, markSold);
router.patch('/:id/moderate', protect, admin, moderateListing);

module.exports = router;
