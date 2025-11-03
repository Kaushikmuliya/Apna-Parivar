const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    googleId: {
        type: String,
        unique: true,
        sparse: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    profilePicture: {
        type: String,
        default: ''
    },
    families: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Family'
    }],
    linkedPerson: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Person',
        default: null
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




module.exports = mongoose.model('User', userSchema);
