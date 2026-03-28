const CourseCode = require('../models/CourseCode');
const Book = require('../models/Book');

// @desc    Get all course codes
// @route   GET /api/course-codes
// @access  Public
const getCourseCodes = async (req, res) => {
    try {
        const query = { isActive: true };
        if (req.query.department) {
            query.department = req.query.department;
        }
        if (req.query.semester) {
            query.semester = Number(req.query.semester);
        }

        const courseCodes = await CourseCode.find(query)
            .populate('books', 'title author image price category')
            .sort({ department: 1, code: 1 });

        res.json(courseCodes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get a single course code by code
// @route   GET /api/course-codes/:code
// @access  Public
const getCourseCodeByCode = async (req, res) => {
    try {
        const codeParam = req.params.code.toUpperCase();
        const course = await CourseCode.findOne({ code: codeParam, isActive: true })
            .populate('books');

        if (!course) {
            return res.status(404).json({ message: 'Course code not found' });
        }
        res.json(course);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new course code
// @route   POST /api/course-codes
// @access  Private/Admin
const createCourseCode = async (req, res) => {
    try {
        const { code, name, department, description, semester, books } = req.body;

        const codeExists = await CourseCode.findOne({ code: code.toUpperCase() });
        if (codeExists) {
            return res.status(400).json({ message: 'Course code already exists' });
        }

        const course = new CourseCode({
            code: code.toUpperCase(),
            name,
            department,
            description,
            semester,
            books: books || []
        });

        const createdCourse = await course.save();
        res.status(201).json(createdCourse);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get books for a specific course code
// @route   GET /api/course-codes/:code/books
// @access  Public
const getBooksByCourseCode = async (req, res) => {
    try {
        const code = req.params.code.toUpperCase();
        // Option 1: Find by populated ref on CourseCode model
        // Option 2: Find all books where courseCodes array includes this code
        const books = await Book.find({ courseCodes: code });

        res.json(books);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getCourseCodes,
    getCourseCodeByCode,
    createCourseCode,
    getBooksByCourseCode,
};
