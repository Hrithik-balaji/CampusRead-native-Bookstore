const mongoose = require('mongoose');

const facultyRecommendationSchema = mongoose.Schema(
    {
        faculty: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        // Denormalized for display without always populating
        facultyName: { type: String, trim: true },
        designation: { type: String, trim: true },    // "Associate Professor"
        department: { type: String, trim: true },
        subject: { type: String, trim: true },
        courseCode: { type: String, trim: true },      // e.g. "CS204"
        note: { type: String, maxlength: 500 },        // optional personal note
        books: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Book' }],
        isFeatured: { type: Boolean, default: false },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

facultyRecommendationSchema.index({ faculty: 1 });
facultyRecommendationSchema.index({ department: 1 });
facultyRecommendationSchema.index({ courseCode: 1 });
facultyRecommendationSchema.index({ isFeatured: -1, createdAt: -1 });

module.exports = mongoose.model('FacultyRecommendation', facultyRecommendationSchema);
