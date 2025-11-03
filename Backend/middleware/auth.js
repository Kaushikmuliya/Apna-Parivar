const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verify JWT token and protect routes
const protect = async (req, res, next) => {
    let token;

    // Check for token in Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Get token from header
            token = req.headers.authorization.split(' ')[1];

            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Get user from token (exclude password if you add it later)
            req.user = await User.findById(decoded.id).select('-__v');

            if (!req.user) {
                return res.status(401).json({ message: 'User not found' });
            }

            next();
        } catch (error) {
            console.error('Token verification error:', error);
            return res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        return res.status(401).json({ message: 'Not authorized, no token' });
    }
};

// Optional: Check if user is admin of a family
const checkFamilyRole = (requiredRole) => {
    return async (req, res, next) => {
        try {
            const Family = require('../models/Family');
            const familyId = req.params.familyId || req.body.familyId;

            if (!familyId) {
                return res.status(400).json({ message: 'Family ID is required' });
            }

            const family = await Family.findById(familyId);

            if (!family) {
                return res.status(404).json({ message: 'Family not found' });
            }

            // Check if user is creator
            if (family.creator.toString() === req.user._id.toString()) {
                req.userRole = 'admin';
                return next();
            }

            // Check if user is a member and get their role
            const member = family.members.find(
                m => m.user.toString() === req.user._id.toString()
            );

            if (!member) {
                return res.status(403).json({ message: 'You are not a member of this family' });
            }

            req.userRole = member.role;

            // Define role hierarchy: admin > editor > viewer
            const roleHierarchy = { admin: 3, editor: 2, viewer: 1 };

            if (roleHierarchy[member.role] < roleHierarchy[requiredRole]) {
                return res.status(403).json({
                    message: `This action requires ${requiredRole} role or higher`
                });
            }

            next();
        } catch (error) {
            console.error('Role check error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    };
};

module.exports = { protect, checkFamilyRole };
