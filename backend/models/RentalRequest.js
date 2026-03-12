const mongoose = require('mongoose');

const rentalRequestSchema = mongoose.Schema({
    book: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'BookListing'
    },
    renter: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected', 'returned'],
        default: 'pending'
    },
    start_date: {
        type: Date,
        required: [true, 'Please specify the rental start date']
    },
    end_date: {
        type: Date,
        required: [true, 'Please specify the rental end date']
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('RentalRequest', rentalRequestSchema);
