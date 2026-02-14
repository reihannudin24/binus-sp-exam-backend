const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Book title is required'],
        trim: true
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true,
        trim: true
    },
    author: {
        type: String,
        required: [true, 'Author name is required'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Description is required']
    },
    stock: {
        type: Number,
        required: [true, 'Stock is required'],
        default: 1,
        min: 0
    },
    cover_image: {
        type: String,
        default: 'no-image.jpg'
    }
}, {
    timestamps: true
});

bookSchema.pre('save', function () {
    if (this.isModified('title')) {
        this.slug = this.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }
});

const Book = mongoose.model('Book', bookSchema);

module.exports = Book;
