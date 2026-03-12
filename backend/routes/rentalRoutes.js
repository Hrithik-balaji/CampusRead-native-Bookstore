const express = require('express');
const router = express.Router();
const {
    createRentalRequest,
    getUserRentals,
    updateRentalStatus
} = require('../controllers/rentalController');
const { protect } = require('../middleware/authMiddleware');

router.post('/request', protect, createRentalRequest);
router.get('/user', protect, getUserRentals);
router.put('/:id/status', protect, updateRentalStatus);

module.exports = router;
