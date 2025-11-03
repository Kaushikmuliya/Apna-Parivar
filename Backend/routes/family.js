const express = require('express');
const router = express.Router();
const Family = require('../models/Family');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// POST /api/family - Create a new family
router.post('/', protect, async (req, res) => {
    try {
        const { name, description, isPublic } = req.body;
        if (!name) {
            return res.status(400).json({ message: 'Family name is required' });
        }

        // Create new family with req.user as admin
        const family = new Family({
            name,
            description: description || '',
            creator: req.user._id,
            isPublic: isPublic || false,
            members: [{
                user: req.user._id,
                role: 'admin',
                joinedAt: new Date()
            }]
        });
        await family.save();

        // Update user's families array
        await User.findByIdAndUpdate(
            req.user._id,
            { $addToSet: { families: family._id } },
            { new: true }
        );

        res.status(201).json({
            message: 'Family created successfully',
            family
        });
    } catch (error) {
        console.error('Error creating family:', error);
        res.status(500).json({ message: 'Server error' });
    }
});


// GET /api/family/tree - Get all persons in user's family
router.get('/tree', protect, async (req, res) => {
    try {
        // Find the user's first family (or you can customize to select)
        const user = await User.findById(req.user._id).populate('families');
        if (!user || !user.families || user.families.length === 0) {
            return res.status(404).json({ message: 'User has no families' });
        }
        // For MVP, use the first family
        const familyId = user.families[0]._id;
        // Find all persons in this family
        const Person = require('../models/Person');
        const people = await Person.find({ family: familyId });
        res.json({ familyId, people });
    } catch (error) {
        console.error('Error fetching family tree:', error);
        res.status(500).json({ message: 'Server error' });
    }
});


// POST /api/family/invite - Invite a user by email (Pending role)
router.post('/invite', protect, async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }

        // Find the user's first family
        const user = await User.findById(req.user._id).populate('families');
        if (!user || !user.families || user.families.length === 0) {
            return res.status(404).json({ message: 'User has no families' });
        }
        const family = await Family.findById(user.families[0]._id);
        if (!family) {
            return res.status(404).json({ message: 'Family not found' });
        }

        // Check if user already exists
        let invitedUser = await User.findOne({ email });
        if (!invitedUser) {
            // Create new user with only email
            invitedUser = new User({ email, name: email.split('@')[0] });
            await invitedUser.save();
        }

        // Check if already a member
        const alreadyMember = family.members.some(m => m.user.toString() === invitedUser._id.toString());
        if (alreadyMember) {
            return res.status(400).json({ message: 'User is already a member of this family' });
        }

        // Add to family with Pending role
        family.members.push({
            user: invitedUser._id,
            role: 'pending',
            joinedAt: new Date()
        });
        await family.save();

        // Add family to invited user's families array
        await User.findByIdAndUpdate(invitedUser._id, { $addToSet: { families: family._id } });

        res.status(201).json({ message: 'User invited with Pending role', user: invitedUser });
    } catch (error) {
        console.error('Error inviting user:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
