const mongoose = require('mongoose');

const userBookSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    bookId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Book',
        required: true
    },
    rentDate: {
        type: Date,
        default: Date.now,
        required: true
    },
    dueDate: {
        type: Date,
        required: true,
        default: () => new Date(+new Date() + 7 * 24 * 60 * 60 * 1000)
    },
    returnedDate: {
        type: Date
    },
    status: {
        type: String,
        enum: ['rented', 'returned', 'overdue'],
        default: 'rented'
    }
}, {
    timestamps: true
});

const UserBook = mongoose.model('UserBook', userBookSchema);

module.exports = UserBook;
