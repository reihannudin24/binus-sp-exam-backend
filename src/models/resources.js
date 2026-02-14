const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Resource name is required'],
        trim: true
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true,
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Description is required']
    },
    subject: {
        type: String,
        enum: ['matematika', 'fisika', 'kimia', 'biologi', 'bahasa_indonesia', 'bahasa_inggris', 'sejarah', 'ekonomi', 'other'],
        default: 'other'
    },
    audiobook_avail: {
        type: Boolean,
        default: false
    },
    length_time: {
        type: Number,
        default: 0
    },
    content: {
        type: String,
        required: [true, 'Content is required']
    },
    isPublished: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Generate slug from name before saving
resourceSchema.pre('save', function(next) {
    if (this.isModified('name')) {
        this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }
    next();
});

const Resource = mongoose.model('Resource', resourceSchema);

module.exports = Resource;