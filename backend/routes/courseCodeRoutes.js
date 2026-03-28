const express = require('express');
const router = express.Router();
const {
    getCourseCodes,
    getCourseCodeByCode,
    createCourseCode,
    getBooksByCourseCode
} = require('../controllers/courseCodeController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .get(getCourseCodes)
    .post(protect, admin, createCourseCode);

router.route('/:code')
    .get(getCourseCodeByCode);

router.route('/:code/books')
    .get(getBooksByCourseCode);

module.exports = router;
