const mongoose = require('mongoose');

const familySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    creator: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    members: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        role: {
            type: String,
            enum: ['admin', 'editor', 'viewer'],
            default: 'viewer'
        },
        joinedAt: {
            type: Date,
            default: Date.now
        }
    }],
    people: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Person'
    }],
    rootPerson: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Person',
        default: null
    },
    isPublic: {
        type: Boolean,
        default: false
    },
    inviteCode: {
        type: String,
        unique: true,
        sparse: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});


// Index for faster queries
familySchema.index({ creator: 1 });
familySchema.index({ 'members.user': 1 });

module.exports = mongoose.model('Family', familySchema);
