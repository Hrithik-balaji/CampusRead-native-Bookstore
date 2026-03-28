const BookListing = require('../models/BookListing');

// @desc    Get all book listings (Marketplace browse)
// @route   GET /api/marketplace/books
// @access  Public
const getListings = async (req, res) => {
    try {
        const query = { availability_status: 'Available' };
        
        // Basic filtering
        if (req.query.category) {
            query.category = req.query.category;
        }
        if (req.query.condition) {
            query.condition = req.query.condition;
        }
        if (req.query.search) {
            query.$or = [
                { title: { $regex: req.query.search, $options: 'i' } },
                { author: { $regex: req.query.search, $options: 'i' } }
            ];
        }

        const listings = await BookListing.find(query)
            .populate('owner', 'name')
            .sort({ createdAt: -1 });

        res.status(200).json(listings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single listing
// @route   GET /api/marketplace/books/:id
// @access  Public
const getListingById = async (req, res) => {
    try {
        const listing = await BookListing.findById(req.params.id)
            .populate('owner', 'name email');

        if (!listing) {
            return res.status(404).json({ message: 'Listing not found' });
        }

        res.status(200).json(listing);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new listing
// @route   POST /api/marketplace/books
// @access  Private
const createListing = async (req, res) => {
    try {
        const { title, author, description, cover_image, condition, rental_price, sale_price, category } = req.body;

        const listing = await BookListing.create({
            title,
            author,
            description,
            cover_image,
            condition,
            rental_price,
            sale_price,
            category,
            owner: req.user._id
        });

        res.status(201).json(listing);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Update a listing
// @route   PUT /api/marketplace/books/:id
// @access  Private (Owner only)
const updateListing = async (req, res) => {
    try {
        const listing = await BookListing.findById(req.params.id);

        if (!listing) {
            return res.status(404).json({ message: 'Listing not found' });
        }

        // Make sure the logged in user matches the listing owner
        if (listing.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(401).json({ message: 'User not authorized to update this listing' });
        }

        const updatedListing = await BookListing.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.status(200).json(updatedListing);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete a listing
// @route   DELETE /api/marketplace/books/:id
// @access  Private (Owner only)
const deleteListing = async (req, res) => {
    try {
        const listing = await BookListing.findById(req.params.id);

        if (!listing) {
            return res.status(404).json({ message: 'Listing not found' });
        }

        if (listing.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(401).json({ message: 'User not authorized to delete this listing' });
        }

        await listing.deleteOne();
        res.status(200).json({ id: req.params.id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Mark listing as sold
// @route   PATCH /api/marketplace/books/:id/sold
// @access  Private (Owner only)
const markSold = async (req, res) => {
    try {
        const listing = await BookListing.findById(req.params.id);

        if (!listing) {
            return res.status(404).json({ message: 'Listing not found' });
        }

        if (listing.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(401).json({ message: 'User not authorized' });
        }

        listing.availability_status = 'Sold';
        listing.moderationStatus = 'Sold';
        await listing.save();

        res.status(200).json(listing);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Moderate a listing
// @route   PATCH /api/marketplace/books/:id/moderate
// @access  Private (Admin only)
const moderateListing = async (req, res) => {
    try {
        const { status } = req.body; // Approved, Rejected
        if (!['Approved', 'Rejected'].includes(status)) {
            return res.status(400).json({ message: 'Invalid moderation status' });
        }

        const listing = await BookListing.findByIdAndUpdate(
            req.params.id,
            { moderationStatus: status },
            { new: true }
        );

        if (!listing) {
            return res.status(404).json({ message: 'Listing not found' });
        }

        res.status(200).json(listing);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getListings,
    getListingById,
    createListing,
    updateListing,
    deleteListing,
    markSold,
    moderateListing
};
