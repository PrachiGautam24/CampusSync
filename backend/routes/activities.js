const express = require('express');
const router = express.Router();
const { body, query } = require('express-validator');
const { validate } = require('../middleware/validation');
const activityController = require('../controllers/activityController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');

// @route   GET /api/activities
// @desc    Get all activities with filters
// @access  Public
router.get('/',
  optionalAuth,
  [
    query('category').optional(),
    query('status').optional().isIn(['upcoming', 'ongoing', 'completed', 'cancelled']),
    query('search').optional()
  ],
  validate,
  activityController.getActivities
);

// @route   GET /api/activities/:id
// @desc    Get single activity
// @access  Public
router.get('/:id', optionalAuth, activityController.getActivityById);

// @route   POST /api/activities
// @desc    Create new activity
// @access  Private (Teacher/Admin only)
router.post('/',
  protect,
  authorize('teacher', 'admin'),
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('category').isIn(['Workshop', 'Hackathon', 'Club', 'Seminar', 'Conference', 'Sports', 'Cultural']),
    body('date').notEmpty().withMessage('Date is required'),
    body('time').notEmpty().withMessage('Time is required'),
    body('location').notEmpty().withMessage('Location is required'),
    body('organizer').notEmpty().withMessage('Organizer is required')
  ],
  validate,
  activityController.createActivity
);

// @route   PUT /api/activities/:id
// @desc    Update activity
// @access  Private (Teacher/Admin only)
router.put('/:id',
  protect,
  authorize('teacher', 'admin'),
  activityController.updateActivity
);

// @route   DELETE /api/activities/:id
// @desc    Delete activity
// @access  Private (Admin only)
router.delete('/:id',
  protect,
  authorize('admin'),
  activityController.deleteActivity
);

// @route   POST /api/activities/:id/register
// @desc    Register for activity
// @access  Private
router.post('/:id/register', protect, activityController.registerForActivity);

// @route   DELETE /api/activities/:id/unregister
// @desc    Unregister from activity
// @access  Private
router.delete('/:id/unregister', protect, activityController.unregisterFromActivity);

module.exports = router;
