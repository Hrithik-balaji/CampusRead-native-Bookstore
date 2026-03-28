const express = require('express');
const router = express.Router();
const {
    getSemesterCollections,
    getSemesterCollectionById,
    createSemesterCollection,
    updateSemesterCollection,
    deleteSemesterCollection,
} = require('../controllers/semesterController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .get(getSemesterCollections)
    .post(protect, admin, createSemesterCollection);

router.route('/:id')
    .get(getSemesterCollectionById)
    .put(protect, admin, updateSemesterCollection)
    .delete(protect, admin, deleteSemesterCollection);

module.exports = router;
