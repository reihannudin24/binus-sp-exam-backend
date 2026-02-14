const express = require('express');
const { body } = require('express-validator');
const {
    getAllBooks,
    getBookBySlug,
    rentBook,
    getMyRentals,
    createBook,
    updateBook,
    deleteBook
} = require('../controllers/bookController');
const { protect, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');

const router = express.Router();

const bookValidation = [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('author').trim().notEmpty().withMessage('Author is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('stock').isInt({ min: 0 }).withMessage('Stock must be a positive integer')
];

router.get('/user/my-rentals', protect, getMyRentals);

router.post('/:id/rent', protect, rentBook);

router.get('/', getAllBooks);

router.get('/:slug', getBookBySlug);

router.post('/', protect, authorize('admin'), bookValidation, validate, createBook);
router.put('/:id', protect, authorize('admin'), updateBook);
router.delete('/:id', protect, authorize('admin'), deleteBook);

module.exports = router;
