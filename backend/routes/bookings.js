const express = require('express');
const router = express.Router();
const { body, query } = require('express-validator');
const { validate } = require('../middleware/validation');
const bookingController = require('../controllers/bookingController');
const { protect } = require('../middleware/auth');

// All booking routes require authentication
router.use(protect);

// @route   GET /api/bookings
// @desc    Get user's bookings
// @access  Private
router.get('/',
  [
    query('status').optional().isIn(['Pending', 'Confirmed', 'Cancelled', 'Completed']),
    query('isUpcoming').optional().isBoolean()
  ],
  validate,
  bookingController.getUserBookings
);

// @route   GET /api/bookings/:id
// @desc    Get single booking
// @access  Private
router.get('/:id', bookingController.getBookingById);

// @route   POST /api/bookings
// @desc    Create new booking
// @access  Private
router.post('/',
  [
    body('room').notEmpty().withMessage('Room ID is required'),
    body('date').notEmpty().withMessage('Date is required'),
    body('timeSlot').notEmpty().withMessage('Time slot is required'),
    body('startTime').notEmpty().withMessage('Start time is required'),
    body('endTime').notEmpty().withMessage('End time is required'),
    body('purpose').isIn([
      'Study / Group Work',
      'Project Discussion',
      'Meeting',
      'Workshop',
      'Presentation',
      'Other'
    ]).withMessage('Invalid purpose')
  ],
  validate,
  bookingController.createBooking
);

// @route   PUT /api/bookings/:id
// @desc    Update booking
// @access  Private
router.put('/:id', bookingController.updateBooking);

// @route   DELETE /api/bookings/:id
// @desc    Cancel booking
// @access  Private
router.delete('/:id', bookingController.cancelBooking);

// @route   GET /api/bookings/upcoming/all
// @desc    Get all upcoming bookings
// @access  Private
router.get('/upcoming/all', bookingController.getUpcomingBookings);

// @route   GET /api/bookings/past/all
// @desc    Get all past bookings
// @access  Private
router.get('/past/all', bookingController.getPastBookings);

module.exports = router;
