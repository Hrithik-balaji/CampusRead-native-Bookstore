const mongoose = require('mongoose');

const semesterCollectionSchema = mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Title is required'],
            trim: true,
        },
        semester: {
            type: Number,
            required: [true, 'Semester number is required'],
            min: 1,
            max: 12,
        },
        department: {
            type: String,
            required: [true, 'Department is required'],
            trim: true,
        },
        description: { type: String, trim: true },
        coverImage: { type: String },
        books: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Book' }],
        courseCodes: [{ type: String, trim: true }],
        isActive: { type: Boolean, default: true },
        isFeatured: { type: Boolean, default: false },
        order: { type: Number, default: 0 }, // display ordering
    },
    { timestamps: true }
);

semesterCollectionSchema.index({ semester: 1, department: 1 });
semesterCollectionSchema.index({ isActive: 1, isFeatured: -1 });

module.exports = mongoose.model('SemesterCollection', semesterCollectionSchema);
