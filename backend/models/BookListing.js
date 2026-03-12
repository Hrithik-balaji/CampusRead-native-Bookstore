const mongoose = require('mongoose');

const bookListingSchema = mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please add a book title'],
        trim: true
    },
    author: {
        type: String,
        required: [true, 'Please add the author'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Please add a description']
    },
    cover_image: {
        type: String,
        default: '/placeholder-book.png'
    },
    condition: {
        type: String,
        enum: ['New', 'Like New', 'Good', 'Acceptable'],
        required: [true, 'Please specify the book condition']
    },
    rental_price: {
        type: Number,
        required: [true, 'Please add a daily rental price'],
        min: 0
    },
    sale_price: {
        type: Number,
        min: 0
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    category: {
        type: String,
        required: [true, 'Please select a category'],
        trim: true
    },
    availability_status: {
        type: String,
        enum: ['Available', 'Rented', 'Sold'],
        default: 'Available'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('BookListing', bookListingSchema);
