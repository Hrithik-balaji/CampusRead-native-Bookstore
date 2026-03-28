const FacultyRecommendation = require('../models/FacultyRecommendation');

// @desc    Get all faculty recommendations (admin can see inactive too)
// @route   GET /api/faculty-recommendations
// @access  Public
const getRecommendations = async (req, res) => {
    try {
        const query = req.query.all === 'true' ? {} : { isActive: true };
        if (req.query.department) query.department = req.query.department;
        if (req.query.courseCode) query.courseCode = req.query.courseCode;

        const recommendations = await FacultyRecommendation.find(query)
            .populate('faculty', 'name email')
            .populate('books')
            .sort({ isFeatured: -1, createdAt: -1 });

        res.json(recommendations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a faculty recommendation
// @route   POST /api/faculty-recommendations
// @access  Private (Faculty or Admin)
const createRecommendation = async (req, res) => {
    try {
        const { facultyName, designation, department, subject, courseCode, note, books, isFeatured } = req.body;

        const recommendation = new FacultyRecommendation({
            faculty: req.user._id,
            facultyName: facultyName || req.user.name,
            designation,
            department,
            subject,
            courseCode,
            note,
            books,
            isFeatured: req.user.role === 'admin' ? isFeatured : false,
        });

        const created = await recommendation.save();
        res.status(201).json(created);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a faculty recommendation
// @route   PUT /api/faculty-recommendations/:id
// @access  Private/Admin
const updateRecommendation = async (req, res) => {
    try {
        const rec = await FacultyRecommendation.findById(req.params.id);
        if (!rec) return res.status(404).json({ message: 'Recommendation not found' });

        const fields = ['facultyName', 'designation', 'department', 'subject', 'courseCode', 'note', 'books', 'isFeatured', 'isActive'];
        fields.forEach(f => { if (req.body[f] !== undefined) rec[f] = req.body[f]; });

        const updated = await rec.save();
        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a faculty recommendation
// @route   DELETE /api/faculty-recommendations/:id
// @access  Private/Admin
const deleteRecommendation = async (req, res) => {
    try {
        const rec = await FacultyRecommendation.findById(req.params.id);
        if (!rec) return res.status(404).json({ message: 'Recommendation not found' });

        await rec.deleteOne();
        res.json({ message: 'Recommendation deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getRecommendations,
    createRecommendation,
    updateRecommendation,
    deleteRecommendation,
};
