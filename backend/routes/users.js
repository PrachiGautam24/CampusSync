const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validation');
const userController = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

// All user routes require authentication
router.use(protect);

// @route   GET /api/users/profile
// @desc    Get current user profile
// @access  Private
router.get('/profile', userController.getProfile);

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile',
  [
    body('name').optional().trim().notEmpty(),
    body('phone').optional(),
    body('department').optional(),
    body('year').optional()
  ],
  validate,
  userController.updateProfile
);

// @route   POST /api/users/profile/picture
// @desc    Upload profile picture
// @access  Private
router.post('/profile/picture', userController.uploadProfilePicture);

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Private
router.get('/:id', userController.getUserById);

// @route   GET /api/users
// @desc    Get all users (Admin only)
// @access  Private (Admin)
router.get('/',
  authorize('admin'),
  userController.getAllUsers
);

// @route   PUT /api/users/:id/role
// @desc    Update user role (Admin only)
// @access  Private (Admin)
router.put('/:id/role',
  authorize('admin'),
  [
    body('role').isIn(['student', 'teacher', 'admin']).withMessage('Invalid role')
  ],
  validate,
  userController.updateUserRole
);

// @route   DELETE /api/users/:id
// @desc    Delete user (Admin only)
// @access  Private (Admin)
router.delete('/:id',
  authorize('admin'),
  userController.deleteUser
);

module.exports = router;
