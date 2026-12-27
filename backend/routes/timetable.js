const express = require('express');
const router = express.Router();
const timetableController = require('../controllers/timetableController');
const { protect, authorize } = require('../middleware/auth');

// @route   POST /api/timetable/sync
// @desc    Manually sync timetable from EduPage
// @access  Private (Admin/Teacher only)
router.post('/sync',
  protect,
  authorize('admin', 'teacher'),
  timetableController.syncTimetable
);

// @route   GET /api/timetable/today
// @desc    Get today's complete timetable
// @access  Public
router.get('/today', timetableController.getTodayTimetable);

// @route   GET /api/timetable/my-classes
// @desc    Get today's classes for logged-in student
// @access  Private
router.get('/my-classes', protect, timetableController.getMyClasses);

// @route   GET /api/timetable/room/:roomNumber
// @desc    Get timetable for specific room
// @access  Public
router.get('/room/:roomNumber', timetableController.getRoomTimetable);

// @route   GET /api/timetable/available-now
// @desc    Get rooms that are available right now
// @access  Public
router.get('/available-now', timetableController.getAvailableRoomsNow);

// @route   GET /api/timetable/sync-status
// @desc    Get last sync status and stats
// @access  Public
router.get('/sync-status', timetableController.getSyncStatus);

// @route   GET /api/timetable/periods
// @desc    Get MRU period timings from EduPage
// @access  Public
router.get('/periods', timetableController.getPeriods);

module.exports = router;
