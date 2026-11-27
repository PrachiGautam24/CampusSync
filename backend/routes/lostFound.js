const express = require('express');
const router = express.Router();
const { body, query } = require('express-validator');
const { validate } = require('../middleware/validation');
const lostFoundController = require('../controllers/lostFoundController');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// @route   GET /api/lost-found
// @desc    Get all lost/found items
// @access  Private
router.get('/',
  [
    query('type').optional().isIn(['lost', 'found']),
    query('category').optional(),
    query('status').optional().isIn(['active', 'matched', 'resolved', 'cancelled'])
  ],
  validate,
  lostFoundController.getItems
);

// @route   GET /api/lost-found/:id
// @desc    Get single item
// @access  Private
router.get('/:id', lostFoundController.getItemById);

// @route   POST /api/lost-found
// @desc    Report lost/found item
// @access  Private
router.post('/',
  [
    body('type').isIn(['lost', 'found']).withMessage('Type must be lost or found'),
    body('itemName').notEmpty().withMessage('Item name is required'),
    body('category').isIn(['Electronics', 'Books', 'Clothing', 'ID Cards', 'Accessories', 'Other']),
    body('description').notEmpty().withMessage('Description is required'),
    body('location').notEmpty().withMessage('Location is required'),
    body('date').notEmpty().withMessage('Date is required')
  ],
  validate,
  lostFoundController.createItem
);

// @route   PUT /api/lost-found/:id
// @desc    Update item
// @access  Private
router.put('/:id', lostFoundController.updateItem);

// @route   DELETE /api/lost-found/:id
// @desc    Delete item
// @access  Private
router.delete('/:id', lostFoundController.deleteItem);

// @route   POST /api/lost-found/:id/claim
// @desc    Claim an item
// @access  Private
router.post('/:id/claim', lostFoundController.claimItem);

// @route   POST /api/lost-found/:id/resolve
// @desc    Mark item as resolved
// @access  Private
router.post('/:id/resolve', lostFoundController.resolveItem);

module.exports = router;
