const express = require('express');
const router = express.Router();
const { body, query } = require('express-validator');
const { validate } = require('../middleware/validation');
const roomController = require('../controllers/roomController');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/rooms
// @desc    Get all rooms with filters
// @access  Public
router.get('/',
  [
    query('block').optional().isIn(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'All']),
    query('type').optional().isIn(['Classroom', 'Lab', 'Seminar Hall', 'Conference Room', 'Study Room', 'Lecture Hall', 'All']),
    query('date').optional(),
    query('time').optional()
  ],
  validate,
  roomController.getRooms
);

// @route   GET /api/rooms/:id
// @desc    Get single room by ID
// @access  Public
router.get('/:id', roomController.getRoomById);

// @route   POST /api/rooms
// @desc    Create new room
// @access  Private (Admin/Teacher only)
router.post('/',
  protect,
  authorize('admin', 'teacher'),
  [
    body('roomNumber').notEmpty().withMessage('Room number is required'),
    body('block').isIn(['A', 'B', 'C', 'D']).withMessage('Invalid block'),
    body('type').isIn(['Classroom', 'Lab', 'Seminar Hall', 'Conference Room', 'Study Room']).withMessage('Invalid room type'),
    body('capacity').isInt({ min: 1 }).withMessage('Capacity must be at least 1'),
    body('floor').isInt({ min: 0 }).withMessage('Floor must be a valid number')
  ],
  validate,
  roomController.createRoom
);

// @route   PUT /api/rooms/:id
// @desc    Update room
// @access  Private (Admin/Teacher only)
router.put('/:id',
  protect,
  authorize('admin', 'teacher'),
  roomController.updateRoom
);

// @route   DELETE /api/rooms/:id
// @desc    Delete room
// @access  Private (Admin only)
router.delete('/:id',
  protect,
  authorize('admin'),
  roomController.deleteRoom
);

// @route   GET /api/rooms/:id/availability
// @desc    Check room availability
// @access  Public
router.get('/:id/availability',
  [
    query('date').notEmpty().withMessage('Date is required'),
    query('time').notEmpty().withMessage('Time is required')
  ],
  validate,
  roomController.checkAvailability
);

module.exports = router;
