const Book = require('../models/Book');

// @desc    Fetch all books with search and filter
// @route   GET /api/books
// @access  Public
const getBooks = async (req, res) => {
    try {
        console.log('[DEBUG] getBooks called with query:', req.query);
        const pageSize = Number(req.query.pageSize) || 12;
        const page = Number(req.query.page) || 1;
        
        let query = {};
        
        // Basic search
        if (req.query.keyword) {
            query.$or = [
                { title: { $regex: req.query.keyword, $options: 'i' } },
                { author: { $regex: req.query.keyword, $options: 'i' } },
                { isbn: { $regex: req.query.keyword, $options: 'i' } }
            ];
        }

        // Filters
        if (req.query.category) query.category = req.query.category;
        if (req.query.department) query.department = req.query.department;
        if (req.query.subject) query.subject = req.query.subject;
        if (req.query.courseCode) query.courseCodes = req.query.courseCode; // Match array
        if (req.query.semester) query.semesters = Number(req.query.semester); // Match array
        if (req.query.learningLevel) query.learningLevel = req.query.learningLevel;

        const count = await Book.countDocuments(query);
        const books = await Book.find(query)
            .limit(pageSize)
            .skip(pageSize * (page - 1))
            .sort({ createdAt: -1 });

        res.json({ books, page, pages: Math.ceil(count / pageSize), count });
    } catch (error) {
        console.error('[CRITICAL ERROR] getBooks failed:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Fetch single book
// @route   GET /api/books/:id
// @access  Public
const getBookById = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);

        if (book) {
            res.json(book);
        } else {
            res.status(404).json({ message: 'Book not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a book
// @route   POST /api/books
// @access  Private/Admin
const createBook = async (req, res) => {
    try {
        const {
            title, author, price, category, description, stock, image,
            isbn, publisher, edition, year, pages, language, subtitle,
            department, subject, courseCodes, semesters, learningLevel,
            isRentable, rentalPrice, deposit, rentalStock, isFeatured
        } = req.body;

        const book = new Book({
            title, author, price, category, description, stock, image,
            isbn, publisher, edition, year, pages, language, subtitle,
            department, subject, courseCodes, semesters, learningLevel,
            isRentable, rentalPrice, deposit, rentalStock, isFeatured
        });

        const createdBook = await book.save();
        res.status(201).json(createdBook);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a book
// @route   PUT /api/books/:id
// @access  Private/Admin
const updateBook = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);

        if (book) {
            // Update all fields from body
            const fields = [
                'title', 'author', 'price', 'category', 'description', 'stock', 'image',
                'isbn', 'publisher', 'edition', 'year', 'pages', 'language', 'subtitle',
                'department', 'subject', 'courseCodes', 'semesters', 'learningLevel',
                'isRentable', 'rentalPrice', 'deposit', 'rentalStock', 'isFeatured'
            ];

            fields.forEach(field => {
                if (req.body[field] !== undefined) {
                    book[field] = req.body[field];
                }
            });

            const updatedBook = await book.save();
            res.json(updatedBook);
        } else {
            res.status(404).json({ message: 'Book not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a book
// @route   DELETE /api/books/:id
// @access  Private/Admin
const deleteBook = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);

        if (book) {
            await Book.deleteOne({ _id: req.params.id });
            res.json({ message: 'Book removed' });
        } else {
            res.status(404).json({ message: 'Book not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get recommended books
// @route   GET /api/books/:id/recommendations
// @access  Public
const getRecommendedBooks = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) {
            return res.status(404).json({ message: 'Book not found' });
        }

        // 1. Same course codes OR 2. Same subject OR 3. Same department
        const query = {
            _id: { $ne: book._id },
            $or: [
                { courseCodes: { $in: book.courseCodes } },
                { subject: book.subject },
                { department: book.department }
            ]
        };

        const recommendations = await Book.find(query).limit(4);
        res.json(recommendations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get low stock books
// @route   GET /api/books/inventory/low-stock
// @access  Private/Admin
const getLowStockBooks = async (req, res) => {
    try {
        const threshold = Number(req.query.threshold) || 5;
        const books = await Book.find({ stock: { $lte: threshold } });
        res.json(books);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Fetch book by ISBN
// @route   GET /api/books/isbn/:isbn
// @access  Public
const getBookByIsbn = async (req, res) => {
    try {
        const book = await Book.findOne({ isbn: req.params.isbn });

        if (book) {
            res.json(book);
        } else {
            res.status(404).json({ message: 'Book not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { 
    getBooks, 
    getBookById, 
    getBookByIsbn,
    createBook, 
    updateBook, 
    deleteBook,
    getRecommendedBooks,
    getLowStockBooks 
};
