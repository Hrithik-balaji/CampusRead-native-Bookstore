const SemesterCollection = require('../models/SemesterCollection');

// @desc    Get all semester collections
// @route   GET /api/semesters
// @access  Public
const getSemesterCollections = async (req, res) => {
    try {
        const query = req.query.all === 'true' ? {} : { isActive: true };
        if (req.query.department) query.department = req.query.department;

        const collections = await SemesterCollection.find(query)
            .populate('books', 'title author image price category')
            .populate('courseCodes', 'code name')
            .sort({ order: 1, semester: 1 });

        res.json(collections);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single semester collection
// @route   GET /api/semesters/:id
// @access  Public
const getSemesterCollectionById = async (req, res) => {
    try {
        const collection = await SemesterCollection.findById(req.params.id)
            .populate('books')
            .populate('courseCodes');

        if (!collection) {
            return res.status(404).json({ message: 'Collection not found' });
        }
        res.json(collection);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a semester collection
// @route   POST /api/semesters
// @access  Private/Admin
const createSemesterCollection = async (req, res) => {
    try {
        const collection = new SemesterCollection(req.body);
        const created = await collection.save();
        res.status(201).json(created);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a semester collection
// @route   PUT /api/semesters/:id
// @access  Private/Admin
const updateSemesterCollection = async (req, res) => {
    try {
        const collection = await SemesterCollection.findById(req.params.id);
        if (!collection) return res.status(404).json({ message: 'Collection not found' });

        Object.assign(collection, req.body);
        const updated = await collection.save();
        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a semester collection
// @route   DELETE /api/semesters/:id
// @access  Private/Admin
const deleteSemesterCollection = async (req, res) => {
    try {
        const collection = await SemesterCollection.findById(req.params.id);
        if (!collection) return res.status(404).json({ message: 'Collection not found' });

        await collection.deleteOne();
        res.json({ message: 'Semester collection deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getSemesterCollections,
    getSemesterCollectionById,
    createSemesterCollection,
    updateSemesterCollection,
    deleteSemesterCollection,
};
