const Resource = require('../models/resources');
const UserResource = require('../models/user_resources');

// @desc    Get all resources
// @route   GET /api/resources
// @access  Private
const getAllResources = async (req, res, next) => {
    try {
        const { subject, search, page = 1, limit = 10 } = req.query;

        // Build query
        const query = { isPublished: true };

        if (subject) {
            query.subject = subject;
        }

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        // Pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const resources = await Resource.find(query)
            .select('-content') // Exclude content for list view
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Resource.countDocuments(query);

        res.status(200).json({
            success: true,
            data: resources,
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

// @desc    Get single resource
// @route   GET /api/resources/:id
// @access  Private
const getResourceById = async (req, res, next) => {
    try {
        const resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: 'Resource not found'
            });
        }

        // Track user access to this resource
        await UserResource.findOneAndUpdate(
            { userId: req.user.id, resourceId: resource._id },
            {
                userId: req.user.id,
                resourceId: resource._id,
                start_rent: new Date()
            },
            { upsert: true, new: true }
        );

        res.status(200).json({
            success: true,
            data: resource
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create new resource
// @route   POST /api/resources
// @access  Private/Admin
const createResource = async (req, res, next) => {
    try {
        const { name, description, subject, audiobook_avail, length_time, content } = req.body;

        const resource = await Resource.create({
            name,
            description,
            subject,
            audiobook_avail,
            length_time,
            content
        });

        res.status(201).json({
            success: true,
            message: 'Resource created successfully',
            data: resource
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update resource
// @route   PUT /api/resources/:id
// @access  Private/Admin
const updateResource = async (req, res, next) => {
    try {
        const { name, description, subject, audiobook_avail, length_time, content, isPublished } = req.body;

        let resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: 'Resource not found'
            });
        }

        resource = await Resource.findByIdAndUpdate(
            req.params.id,
            { name, description, subject, audiobook_avail, length_time, content, isPublished },
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: 'Resource updated successfully',
            data: resource
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete resource
// @route   DELETE /api/resources/:id
// @access  Private/Admin
const deleteResource = async (req, res, next) => {
    try {
        const resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: 'Resource not found'
            });
        }

        await resource.deleteOne();

        // Also delete user-resource associations
        await UserResource.deleteMany({ resourceId: req.params.id });

        res.status(200).json({
            success: true,
            message: 'Resource deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Mark resource as read
// @route   PUT /api/resources/:id/mark-read
// @access  Private
const markAsRead = async (req, res, next) => {
    try {
        const userResource = await UserResource.findOneAndUpdate(
            { userId: req.user.id, resourceId: req.params.id },
            { have_read: true, progress: 100 },
            { new: true }
        );

        if (!userResource) {
            return res.status(404).json({
                success: false,
                message: 'You have not accessed this resource yet'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Resource marked as read',
            data: userResource
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get user's reading history
// @route   GET /api/resources/my-history
// @access  Private
const getMyHistory = async (req, res, next) => {
    try {
        const history = await UserResource.find({ userId: req.user.id })
            .populate('resourceId', 'name slug description subject')
            .sort({ updatedAt: -1 });

        res.status(200).json({
            success: true,
            data: history
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllResources,
    getResourceById,
    createResource,
    updateResource,
    deleteResource,
    markAsRead,
    getMyHistory
};
