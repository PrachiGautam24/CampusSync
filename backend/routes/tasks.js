const express = require('express');
const router = express.Router();
const { body, query } = require('express-validator');
const { validate } = require('../middleware/validation');
const taskController = require('../controllers/taskController');
const { protect } = require('../middleware/auth');

// All task routes require authentication
router.use(protect);

// @route   GET /api/tasks
// @desc    Get all tasks with filters
// @access  Private
router.get('/',
  [
    query('category').optional().isIn(['Academic', 'Technical', 'Admin', 'All']),
    query('priority').optional().isIn(['Low', 'Medium', 'High']),
    query('status').optional().isIn(['Open', 'In Progress', 'Submitted', 'Completed', 'Cancelled'])
  ],
  validate,
  taskController.getTasks
);

// @route   GET /api/tasks/my-tasks
// @desc    Get user's created and accepted tasks
// @access  Private
router.get('/my-tasks', taskController.getMyTasks);

// @route   GET /api/tasks/:id
// @desc    Get single task
// @access  Private
router.get('/:id', taskController.getTaskById);

// @route   POST /api/tasks
// @desc    Create new task
// @access  Private
router.post('/',
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('category').isIn(['Academic', 'Technical', 'Admin']).withMessage('Invalid category'),
    body('priority').isIn(['Low', 'Medium', 'High']).withMessage('Invalid priority'),
    body('isTeacherTask').optional().isBoolean()
  ],
  validate,
  taskController.createTask
);

// @route   PUT /api/tasks/:id
// @desc    Update task
// @access  Private
router.put('/:id', taskController.updateTask);

// @route   DELETE /api/tasks/:id
// @desc    Delete task
// @access  Private
router.delete('/:id', taskController.deleteTask);

// @route   POST /api/tasks/:id/accept
// @desc    Accept a task
// @access  Private
router.post('/:id/accept', taskController.acceptTask);

// @route   POST /api/tasks/:id/complete
// @desc    Mark task as completed
// @access  Private
router.post('/:id/complete', taskController.completeTask);

// @route   POST /api/tasks/:id/comments
// @desc    Add comment to task
// @access  Private
router.post('/:id/comments',
  [
    body('text').notEmpty().withMessage('Comment text is required')
  ],
  validate,
  taskController.addComment
);

// @route   POST /api/tasks/:id/rate
// @desc    Rate completed task
// @access  Private
router.post('/:id/rate',
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('feedback').optional()
  ],
  validate,
  taskController.rateTask
);

module.exports = router;
