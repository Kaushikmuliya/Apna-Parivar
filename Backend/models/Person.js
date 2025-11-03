const mongoose = require('mongoose');

const personSchema = new mongoose.Schema({
    family: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Family',
        required: true
    },
    firstName: {
        type: String,
        required: true,
        trim: true
    },
    lastName: {
        type: String,
        trim: true,
        default: ''
    },
    middleName: {
        type: String,
        trim: true,
        default: ''
    },
    gender: {
        type: String,
        enum: ['male', 'female', 'other', 'prefer-not-to-say'],
        default: 'prefer-not-to-say'
    },
    dateOfBirth: {
        type: Date,
        default: null
    },
    dateOfDeath: {
        type: Date,
        default: null
    },
    isAlive: {
        type: Boolean,
        default: true
    },
    profilePicture: {
        type: String,
        default: ''
    },
    bio: {
        type: String,
        default: ''
    },
    occupation: {
        type: String,
        default: ''
    },
    location: {
        city: String,
        state: String,
        country: String
    },
    contactInfo: {
        email: String,
        phone: String
    },
    // Relationships
    father: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Person',
        default: null
    },
    mother: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Person',
        default: null
    },
    spouses: [{
        person: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Person'
        },
        marriageDate: {
            type: Date,
            default: null
        },
        divorceDate: {
            type: Date,
            default: null
        },
        isCurrentSpouse: {
            type: Boolean,
            default: true
        }
    }],
    children: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Person'
    }],
    siblings: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Person'
    }],
    // Linked user account
    linkedUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    // Metadata
    addedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    notes: {
        type: String,
        default: ''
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

// Virtual for full name
personSchema.virtual('fullName').get(function () {
    return `${this.firstName} ${this.middleName ? this.middleName + ' ' : ''}${this.lastName}`.trim();
});

// Virtual for age
personSchema.virtual('age').get(function () {
    if (!this.dateOfBirth) return null;
    const endDate = this.isAlive ? new Date() : this.dateOfDeath;
    const age = endDate.getFullYear() - this.dateOfBirth.getFullYear();
    const monthDiff = endDate.getMonth() - this.dateOfBirth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && endDate.getDate() < this.dateOfBirth.getDate())) {
        return age - 1;
    }
    return age;
});

// Ensure virtuals are included in JSON
personSchema.set('toJSON', { virtuals: true });
personSchema.set('toObject', { virtuals: true });

// Indexes for faster queries
personSchema.index({ family: 1 });
personSchema.index({ father: 1 });
personSchema.index({ mother: 1 });
personSchema.index({ linkedUser: 1 });
personSchema.index({ firstName: 1, lastName: 1 });

module.exports = mongoose.model('Person', personSchema);
