const express = require('express');
const router = express.Router();
const { protect, checkFamilyRole } = require('../middleware/auth');
const Family = require('../models/Family');

// @route   GET /api/families
// @desc    Get all families for logged-in user
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const families = await Family.find({
            $or: [
                { creator: req.user._id },
                { 'members.user': req.user._id }
            ]
        }).populate('creator', 'name email profilePicture');

        res.json(families);
    } catch (error) {
        console.error('Error fetching families:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/families
// @desc    Create a new family
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const { name, description, isPublic } = req.body;

        if (!name) {
            return res.status(400).json({ message: 'Family name is required' });
        }

        const newFamily = new Family({
            name,
            description: description || '',
            creator: req.user._id,
            members: [{
                user: req.user._id,
                role: 'admin'
            }],
            isPublic: isPublic || false
        });

        await newFamily.save();

        res.status(201).json({
            message: 'Family created successfully',
            family: newFamily
        });
    } catch (error) {
        console.error('Error creating family:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/families/:familyId
// @desc    Get a specific family
// @access  Private
router.get('/:familyId', protect, async (req, res) => {
    try {
        const family = await Family.findById(req.params.familyId)
            .populate('creator', 'name email profilePicture')
            .populate('members.user', 'name email profilePicture')
            .populate('people');

        if (!family) {
            return res.status(404).json({ message: 'Family not found' });
        }

        // Check if user has access
        const isMember = family.members.some(
            m => m.user._id.toString() === req.user._id.toString()
        );
        const isCreator = family.creator._id.toString() === req.user._id.toString();

        if (!isMember && !isCreator && !family.isPublic) {
            return res.status(403).json({ message: 'Access denied' });
        }

        res.json(family);
    } catch (error) {
        console.error('Error fetching family:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   PUT /api/families/:familyId
// @desc    Update a family (requires editor or admin role)
// @access  Private
router.put('/:familyId', protect, checkFamilyRole('editor'), async (req, res) => {
    try {
        const { name, description, isPublic } = req.body;
        const family = await Family.findById(req.params.familyId);

        if (!family) {
            return res.status(404).json({ message: 'Family not found' });
        }

        // Update fields
        if (name) family.name = name;
        if (description !== undefined) family.description = description;
        if (isPublic !== undefined) family.isPublic = isPublic;

        await family.save();

        res.json({
            message: 'Family updated successfully',
            family
        });
    } catch (error) {
        console.error('Error updating family:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   DELETE /api/families/:familyId
// @desc    Delete a family (requires admin role)
// @access  Private
router.delete('/:familyId', protect, checkFamilyRole('admin'), async (req, res) => {
    try {
        const family = await Family.findById(req.params.familyId);

        if (!family) {
            return res.status(404).json({ message: 'Family not found' });
        }

        await family.deleteOne();

        res.json({ message: 'Family deleted successfully' });
    } catch (error) {
        console.error('Error deleting family:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
