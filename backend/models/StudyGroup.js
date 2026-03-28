const mongoose = require('mongoose');

const studyGroupSchema = mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Group title is required'],
            trim: true,
            maxlength: 100,
        },
        description: { type: String, trim: true, maxlength: 500 },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        department: { type: String, trim: true },
        subject: { type: String, trim: true },
        courseCode: { type: String, trim: true },
        books: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Book' }],
        members: [
            {
                user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
                joinedAt: { type: Date, default: Date.now },
            },
        ],
        maxMembers: { type: Number, default: 50, min: 2 },
        isPrivate: { type: Boolean, default: false },
        isActive: { type: Boolean, default: true },
        coverImage: { type: String },
    },
    { timestamps: true }
);

// Virtual for memberCount
studyGroupSchema.virtual('memberCount').get(function () {
    return this.members.length;
});

studyGroupSchema.set('toJSON', { virtuals: true });
studyGroupSchema.set('toObject', { virtuals: true });

studyGroupSchema.index({ courseCode: 1 });
studyGroupSchema.index({ department: 1 });
studyGroupSchema.index({ 'members.user': 1 });
studyGroupSchema.index({ isActive: 1, createdAt: -1 });

module.exports = mongoose.model('StudyGroup', studyGroupSchema);
