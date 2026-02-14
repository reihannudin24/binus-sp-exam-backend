const express = require('express');
const { body } = require('express-validator');
const {
    getAllResources,
    getResourceById,
    createResource,
    updateResource,
    deleteResource,
    markAsRead,
    getMyHistory
} = require('../controllers/resourceController');
const { protect, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');

const router = express.Router();

// Validation rules for creating/updating resources
const resourceValidation = [
    body('name')
        .trim()
        .notEmpty().withMessage('Resource name is required'),
    body('description')
        .trim()
        .notEmpty().withMessage('Description is required'),
    body('content')
        .trim()
        .notEmpty().withMessage('Content is required'),
    body('subject')
        .optional()
        .isIn(['matematika', 'fisika', 'kimia', 'biologi', 'bahasa_indonesia', 'bahasa_inggris', 'sejarah', 'ekonomi', 'other'])
        .withMessage('Invalid subject')
];

// Apply protect middleware to all routes
router.use(protect);

// User routes (authenticated students)
router.get('/', getAllResources);
router.get('/my-history', getMyHistory);
router.get('/:id', getResourceById);
router.put('/:id/mark-read', markAsRead);

// Admin only routes
router.post('/', authorize('admin'), resourceValidation, validate, createResource);
router.put('/:id', authorize('admin'), updateResource);
router.delete('/:id', authorize('admin'), deleteResource);

module.exports = router;
