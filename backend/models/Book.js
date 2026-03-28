const mongoose = require('mongoose');

const bookSchema = mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Please add a title'],
            trim: true,
        },
        author: {
            type: String,
            required: [true, 'Please add an author'],
            trim: true,
        },
        // ── Academic Metadata ──────────────────────────────────────────────
        isbn: {
            type: String,
            trim: true,
            unique: true,
            sparse: true,
        },
        publisher: { type: String, trim: true },
        edition: { type: String, trim: true },
        year: { type: Number },
        pages: { type: Number },
        language: { type: String, default: 'English', trim: true },
        subtitle: { type: String, trim: true },

        // ── Academic Classification ────────────────────────────────────────
        department: { type: String, trim: true },
        subject: { type: String, trim: true },
        courseCodes: [{ type: String, trim: true }],       // e.g. ['CS204', 'AI301']
        semesters: [{ type: Number }],                      // e.g. [3, 4]
        learningLevel: {
            type: String,
            enum: ['Beginner', 'Intermediate', 'Advanced', 'All Levels'],
            default: 'All Levels',
        },

        // ── Store Fields ───────────────────────────────────────────────────
        price: {
            type: Number,
            required: [true, 'Please add a price'],
            default: 0,
            min: 0,
        },
        category: {
            type: String,
            required: [true, 'Please add a category'],
            trim: true,
        },
        description: { type: String },
        stock: { type: Number, required: true, default: 0, min: 0 },
        image: { type: String, default: '/images/sample.jpg' },

        // ── Rental Support ────────────────────────────────────────────────
        isRentable: { type: Boolean, default: false },
        rentalPrice: { type: Number, default: 0, min: 0 },  // per day
        deposit: { type: Number, default: 0, min: 0 },
        rentalStock: { type: Number, default: 0, min: 0 },

        // ── Discovery ─────────────────────────────────────────────────────
        isFeatured: { type: Boolean, default: false },
        viewCount: { type: Number, default: 0 },
        purchaseCount: { type: Number, default: 0 },
        rentalCount: { type: Number, default: 0 },

        // ── Ratings (computed by reviewController) ────────────────────────
        ratings: {
            average: { type: Number, default: 0 },
            count: { type: Number, default: 0 },
            distribution: {
                5: { type: Number, default: 0 },
                4: { type: Number, default: 0 },
                3: { type: Number, default: 0 },
                2: { type: Number, default: 0 },
                1: { type: Number, default: 0 },
            },
        },
    },
    { timestamps: true }
);

// Indexes for fast academic browsing
bookSchema.index({ title: 'text', author: 'text', description: 'text', isbn: 'text' });
bookSchema.index({ department: 1 });
bookSchema.index({ courseCodes: 1 });
bookSchema.index({ semesters: 1 });
bookSchema.index({ category: 1 });
bookSchema.index({ price: 1 });
bookSchema.index({ 'ratings.average': -1 });
bookSchema.index({ purchaseCount: -1 });
bookSchema.index({ viewCount: -1 });
module.exports = mongoose.model('Book', bookSchema);
