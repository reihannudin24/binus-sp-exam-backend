const Book = require('../models/book');
const UserBook = require('../models/user_book');

const getAllBooks = async (req, res, next) => {
    try {
        const { search, page = 1, limit = 10 } = req.query;

        const query = {};

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { author: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const books = await Book.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Book.countDocuments(query);

        res.status(200).json({
            success: true,
            data: books,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        next(error);
    }
};

const getBookBySlug = async (req, res, next) => {
    try {
        const book = await Book.findOne({ slug: req.params.slug });

        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }

        res.status(200).json({
            success: true,
            data: book
        });
    } catch (error) {
        next(error);
    }
};

const rentBook = async (req, res, next) => {
    try {
        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }

        if (book.stock < 1) {
            return res.status(400).json({
                success: false,
                message: 'Book is out of stock'
            });
        }

        const pendingRental = await UserBook.findOne({
            userId: req.user.id,
            bookId: book._id,
            status: 'rented'
        });

        if (pendingRental) {
            return res.status(400).json({
                success: false,
                message: 'You have already rented this book and have not returned it yet'
            });
        }

        const rental = await UserBook.create({
            userId: req.user.id,
            bookId: book._id,
            rentDate: new Date(),
        });

        book.stock -= 1;
        await book.save();

        res.status(200).json({
            success: true,
            message: 'Book rented successfully',
            data: rental
        });
    } catch (error) {
        next(error);
    }
};

const getMyRentals = async (req, res, next) => {
    try {
        const rentals = await UserBook.find({ userId: req.user.id })
            .populate('bookId', 'title slug author cover_image')
            .sort({ rentDate: -1 });

        res.status(200).json({
            success: true,
            count: rentals.length,
            data: rentals
        });
    } catch (error) {
        next(error);
    }
};

const createBook = async (req, res, next) => {
    try {
        const { title, author, description, stock, cover_image, category } = req.body;

        const book = await Book.create({
            title,
            author,
            description,
            stock,
            cover_image,
            category
        });

        res.status(201).json({
            success: true,
            message: 'Book created successfully',
            data: book
        });
    } catch (error) {
        next(error);
    }
};

const updateBook = async (req, res, next) => {
    try {
        let book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }

        book = await Book.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({
            success: true,
            message: 'Book updated successfully',
            data: book
        });
    } catch (error) {
        next(error);
    }
};

const deleteBook = async (req, res, next) => {
    try {
        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }

        await book.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Book deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllBooks,
    getBookBySlug,
    rentBook,
    getMyRentals,
    createBook,
    updateBook,
    deleteBook
};
