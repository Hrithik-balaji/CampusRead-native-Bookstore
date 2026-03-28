const mongoose = require('mongoose');

const wishlistSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true,
        },
        books: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Book' }],
    },
    { timestamps: true }
);

module.exports = mongoose.model('Wishlist', wishlistSchema);
