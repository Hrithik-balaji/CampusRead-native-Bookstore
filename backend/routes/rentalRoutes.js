const express = require('express');
const router = express.Router();
const {
    createRentalRequest,
    getUserRentals,
    updateRentalStatus,
    getOverdueRentals
} = require('../controllers/rentalController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/request', protect, createRentalRequest);
router.get('/user', protect, getUserRentals);
router.get('/overdue', protect, admin, getOverdueRentals);
router.put('/:id/status', protect, updateRentalStatus);

module.exports = router;
