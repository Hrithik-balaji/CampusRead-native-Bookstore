const express = require('express');
const router = express.Router();
const {
    getStudyGroups,
    getStudyGroupById,
    createStudyGroup,
    joinStudyGroup,
    leaveStudyGroup
} = require('../controllers/studyGroupController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .get(getStudyGroups)
    .post(protect, createStudyGroup);

router.route('/:id')
    .get(getStudyGroupById);

router.post('/:id/join', protect, joinStudyGroup);
router.post('/:id/leave', protect, leaveStudyGroup);

module.exports = router;
