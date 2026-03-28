const RentalRequest = require('../models/RentalRequest');
const BookListing = require('../models/BookListing');

// @desc    Create a rental request
// @route   POST /api/rentals/request
// @access  Private
const createRentalRequest = async (req, res) => {
    try {
        const { bookId, start_date, end_date } = req.body;

        const book = await BookListing.findById(bookId);

        if (!book) {
            return res.status(404).json({ message: 'Book listing not found' });
        }

        if (book.availability_status !== 'Available') {
            return res.status(400).json({ message: 'Book is currently not available for rent' });
        }

        if (book.owner.toString() === req.user._id.toString()) {
            return res.status(400).json({ message: 'You cannot rent your own book' });
        }

        const rentalRequest = await RentalRequest.create({
            book: bookId,
            renter: req.user._id,
            owner: book.owner,
            start_date,
            end_date,
            status: 'pending'
        });

        res.status(201).json(rentalRequest);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get user's rentals (both as renter and owner)
// @route   GET /api/rentals/user
// @access  Private
const getUserRentals = async (req, res) => {
    try {
        // Find requests where user is either the renter OR the owner
        const rentals = await RentalRequest.find({
            $or: [{ renter: req.user._id }, { owner: req.user._id }]
        })
        .populate('book', 'title cover_image author rental_price')
        .populate('renter', 'name email')
        .populate('owner', 'name email')
        .sort({ createdAt: -1 });

        // Separate them into incoming requests (they own the book) vs outgoing (they requested to rent)
        const incoming = rentals.filter(r => r.owner._id.toString() === req.user._id.toString());
        const outgoing = rentals.filter(r => r.renter._id.toString() === req.user._id.toString());

        res.status(200).json({ incoming, outgoing });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update rental request status
// @route   PUT /api/rentals/:id/status
// @access  Private (Owner only)
const updateRentalStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const rental = await RentalRequest.findById(req.params.id)
            .populate('book');

        if (!rental) {
            return res.status(404).json({ message: 'Rental request not found' });
        }

        if (rental.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(401).json({ message: 'User not authorized to update this rental status' });
        }

        // Validate status enum
        if (!['pending', 'accepted', 'rejected', 'returned'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        rental.status = status;
        await rental.save();

        // If accepted, update book availability
        if (status === 'accepted') {
            await BookListing.findByIdAndUpdate(rental.book._id, { availability_status: 'Rented' });
        }

        // If returned or rejected, book is available again
        if (status === 'returned' || status === 'rejected') {
            // Check if there are other active accepted rentals for this book (edge case mostly)
            const activeRentals = await RentalRequest.countDocuments({
                book: rental.book._id,
                status: 'accepted'
            });

            if (activeRentals === 0) {
                await BookListing.findByIdAndUpdate(rental.book._id, { availability_status: 'Available' });
            }
        }

        res.status(200).json(rental);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get overdue rentals
// @route   GET /api/rentals/overdue
// @access  Private/Admin
const getOverdueRentals = async (req, res) => {
    try {
        const today = new Date();

        const overdueRentals = await RentalRequest.find({
            status: 'accepted',
            end_date: { $lt: today }
        })
        .populate('book', 'title cover_image author')
        .populate('renter', 'name email')
        .populate('owner', 'name email')
        .sort({ end_date: 1 });

        res.status(200).json(overdueRentals);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createRentalRequest,
    getUserRentals,
    updateRentalStatus,
    getOverdueRentals
};
