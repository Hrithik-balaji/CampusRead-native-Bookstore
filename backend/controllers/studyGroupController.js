const StudyGroup = require('../models/StudyGroup');

const normalizeMembers = (group) => {
    const ownerId = String(group.owner?._id || group.owner || '');
    const normalized = (group.members || [])
        .map((member) => {
            const userId = member?.user?._id || member?.user || null;

            if (!userId) {
                return null;
            }

            return {
                user: userId,
                joinedAt: member.joinedAt || group.createdAt || new Date(),
            };
        })
        .filter(Boolean);

    if (ownerId && !normalized.some((member) => String(member.user) === ownerId)) {
        normalized.unshift({
            user: group.owner?._id || group.owner,
            joinedAt: group.createdAt || new Date(),
        });
    }

    group.members = normalized;
    return group;
};

// @desc    Get all active study groups
// @route   GET /api/study-groups
// @access  Public
const getStudyGroups = async (req, res) => {
    try {
        const query = { isActive: true, isPrivate: false };
        if (req.query.courseCode) query.courseCode = req.query.courseCode;
        if (req.query.department) query.department = req.query.department;

        const groups = await StudyGroup.find(query)
            .populate('owner', 'name')
            .populate('books', 'title image')
            .sort({ createdAt: -1 });

        groups.forEach(normalizeMembers);

        res.json(groups);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single study group
// @route   GET /api/study-groups/:id
// @access  Public
const getStudyGroupById = async (req, res) => {
    try {
        const group = await StudyGroup.findById(req.params.id)
            .populate('owner', 'name email avatar')
            .populate('books');

        if (!group) return res.status(404).json({ message: 'Group not found' });

        normalizeMembers(group);
        await group.populate('members.user', 'name avatar');
        res.json(group);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a study group
// @route   POST /api/study-groups
// @access  Private
const createStudyGroup = async (req, res) => {
    try {
        const { title, description, department, subject, courseCode, books, maxMembers, isPrivate } = req.body;

        const group = new StudyGroup({
            title,
            description,
            owner: req.user._id,
            department,
            subject,
            courseCode,
            books,
            maxMembers,
            isPrivate,
            members: [{ user: req.user._id }] // Owner is automatically a member
        });

        const created = await group.save();
        res.status(201).json(created);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Join a study group
// @route   POST /api/study-groups/:id/join
// @access  Private
const joinStudyGroup = async (req, res) => {
    try {
        const group = await StudyGroup.findById(req.params.id);
        if (!group) return res.status(404).json({ message: 'Group not found' });

        normalizeMembers(group);

        // Check if already a member
        const isMember = group.members.some(m => String(m.user) === req.user._id.toString());
        if (isMember) return res.status(400).json({ message: 'Already a member of this group' });

        // Check capacity
        if (group.members.length >= group.maxMembers) {
            return res.status(400).json({ message: 'Group is full' });
        }

        group.members.push({ user: req.user._id });
        await group.save();

        await group.populate('members.user', 'name avatar');

        res.json({ message: 'Successfully joined group', group });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Leave a study group
// @route   POST /api/study-groups/:id/leave
// @access  Private
const leaveStudyGroup = async (req, res) => {
    try {
        const group = await StudyGroup.findById(req.params.id);
        if (!group) return res.status(404).json({ message: 'Group not found' });

        normalizeMembers(group);

        if (group.owner.toString() === req.user._id.toString()) {
            return res.status(400).json({ message: 'Owner cannot leave group. Transfer ownership or delete group.' });
        }

        group.members = group.members.filter(m => String(m.user) !== req.user._id.toString());
        await group.save();

        res.json({ message: 'Successfully left group' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getStudyGroups,
    getStudyGroupById,
    createStudyGroup,
    joinStudyGroup,
    leaveStudyGroup
};
