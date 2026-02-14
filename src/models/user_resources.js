const mongoose = require('mongoose');

const userResourceSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    resourceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Resource',
        required: true
    },
    start_rent: {
        type: Date,
        default: Date.now
    },
    end_rent: {
        type: Date
    },
    notions: {
        type: [String],
        default: []
    },
    have_read: {
        type: Boolean,
        default: false
    },
    progress: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    }
}, {
    timestamps: true
});

// Compound index to prevent duplicate entries
userResourceSchema.index({ userId: 1, resourceId: 1 }, { unique: true });

const UserResource = mongoose.model('UserResource', userResourceSchema);

module.exports = UserResource;