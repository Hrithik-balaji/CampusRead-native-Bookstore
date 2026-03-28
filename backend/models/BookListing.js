const mongoose = require('mongoose');

const bookListingSchema = mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Please add a book title'],
            trim: true,
        },
        author: {
            type: String,
            required: [true, 'Please add the author'],
            trim: true,
        },
        description: {
            type: String,
            required: [true, 'Please add a description'],
        },
        cover_image: {
            type: String,
            default: '/placeholder-book.png',
        },
        images: [{ type: String }], // additional images
        condition: {
            type: String,
            enum: ['New', 'Like New', 'Good', 'Acceptable'],
            required: [true, 'Please specify the book condition'],
        },
        rental_price: {
            type: Number,
            required: [true, 'Please add a daily rental price'],
            min: 0,
        },
        sale_price: {
            type: Number,
            min: 0,
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        category: {
            type: String,
            required: [true, 'Please select a category'],
            trim: true,
        },
        availability_status: {
            type: String,
            enum: ['Available', 'Rented', 'Sold'],
            default: 'Available',
        },
        // ── Moderation ────────────────────────────────────────────────────
        moderationStatus: {
            type: String,
            enum: ['pending', 'approved', 'rejected', 'sold'],
            default: 'approved', // auto-approved for now; change to 'pending' to enable moderation
        },
        moderationNote: { type: String }, // admin rejection reason
        campusNote: { type: String, trim: true }, // e.g. "Available at Block B"
        isbn: { type: String, trim: true },
        department: { type: String, trim: true },
        courseCode: { type: String, trim: true },
    },
    { timestamps: true }
);

bookListingSchema.index({ owner: 1 });
bookListingSchema.index({ moderationStatus: 1 });
bookListingSchema.index({ availability_status: 1 });
bookListingSchema.index({ category: 1 });
bookListingSchema.index({ department: 1 });
bookListingSchema.index({ courseCode: 1 });

module.exports = mongoose.model('BookListing', bookListingSchema);
