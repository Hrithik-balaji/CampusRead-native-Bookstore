const mongoose = require('mongoose');

const courseCodeSchema = mongoose.Schema(
    {
        code: {
            type: String,
            required: [true, 'Course code is required'],
            unique: true,
            uppercase: true,
            trim: true,
        },
        name: {
            type: String,
            required: [true, 'Course name is required'],
            trim: true,
        },
        department: {
            type: String,
            required: [true, 'Department is required'],
            trim: true,
        },
        description: { type: String, trim: true },
        semester: { type: Number, min: 1, max: 12 },
        books: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Book' }],
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

courseCodeSchema.index({ department: 1 });
courseCodeSchema.index({ semester: 1 });

module.exports = mongoose.model('CourseCode', courseCodeSchema);
