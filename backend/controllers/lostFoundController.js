const LostItem = require('../models/LostItem');
const Notification = require('../models/Notification');

// @desc    Get all lost/found items
// @route   GET /api/lost-found
// @access  Private
exports.getItems = async (req, res) => {
  try {
    const { type, category, status } = req.query;
    
    let query = {};
    
    if (type) {
      query.type = type;
    }
    
    if (category && category !== 'All') {
      query.category = category;
    }
    
    if (status) {
      query.status = status;
    } else {
      query.status = 'active';
    }

    const items = await LostItem.find(query)
      .populate('reportedBy', 'name email phone profilePicture')
      .populate('claimedBy', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: items.length,
      items
    });
  } catch (error) {
    console.error('Get items error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching items',
      error: error.message
    });
  }
};

// @desc    Get single item
// @route   GET /api/lost-found/:id
// @access  Private
exports.getItemById = async (req, res) => {
  try {
    const item = await LostItem.findById(req.params.id)
      .populate('reportedBy', 'name email phone profilePicture department')
      .populate('claimedBy', 'name email phone');

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    res.json({
      success: true,
      item
    });
  } catch (error) {
    console.error('Get item error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching item',
      error: error.message
    });
  }
};

// @desc    Report lost/found item
// @route   POST /api/lost-found
// @access  Private
exports.createItem = async (req, res) => {
  try {
    const { type, itemName, category, description, location, date, color, images, contactPhone, contactEmail, reward } = req.body;

    const item = await LostItem.create({
      reportedBy: req.user._id,
      type,
      itemName,
      category,
      description,
      location,
      date,
      color,
      images,
      contactPhone: contactPhone || req.user.phone,
      contactEmail: contactEmail || req.user.email,
      reward
    });

    await item.populate('reportedBy', 'name email phone profilePicture');

    res.status(201).json({
      success: true,
      message: `${type === 'lost' ? 'Lost' : 'Found'} item reported successfully`,
      item
    });
  } catch (error) {
    console.error('Create item error:', error);
    res.status(500).json({
      success: false,
      message: 'Error reporting item',
      error: error.message
    });
  }
};

// @desc    Update item
// @route   PUT /api/lost-found/:id
// @access  Private
exports.updateItem = async (req, res) => {
  try {
    let item = await LostItem.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    // Check ownership
    if (item.reportedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this item'
      });
    }

    item = await LostItem.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('reportedBy', 'name email phone');

    res.json({
      success: true,
      message: 'Item updated successfully',
      item
    });
  } catch (error) {
    console.error('Update item error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating item',
      error: error.message
    });
  }
};

// @desc    Delete item
// @route   DELETE /api/lost-found/:id
// @access  Private
exports.deleteItem = async (req, res) => {
  try {
    const item = await LostItem.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    // Check ownership
    if (item.reportedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this item'
      });
    }

    await item.deleteOne();

    res.json({
      success: true,
      message: 'Item deleted successfully'
    });
  } catch (error) {
    console.error('Delete item error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting item',
      error: error.message
    });
  }
};

// @desc    Claim an item
// @route   POST /api/lost-found/:id/claim
// @access  Private
exports.claimItem = async (req, res) => {
  try {
    const item = await LostItem.findById(req.params.id).populate('reportedBy', 'name');

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    if (item.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Item is not available for claiming'
      });
    }

    // Can't claim own item
    if (item.reportedBy._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot claim your own item'
      });
    }

    item.status = 'matched';
    item.claimedBy = req.user._id;
    item.claimedAt = Date.now();
    await item.save();

    // Create notification for item reporter
    await Notification.create({
      user: item.reportedBy._id,
      type: 'lost_item_match',
      title: 'Possible Match - Lost & Found',
      message: `${req.user.name} has claimed your ${item.type} item: ${item.itemName}`,
      icon: 'search',
      iconColor: '#F59E0B',
      iconBgColor: '#FEF3C7',
      relatedId: item._id,
      relatedModel: 'LostItem'
    });

    await item.populate('claimedBy', 'name email phone');

    res.json({
      success: true,
      message: 'Item claimed successfully',
      item
    });
  } catch (error) {
    console.error('Claim item error:', error);
    res.status(500).json({
      success: false,
      message: 'Error claiming item',
      error: error.message
    });
  }
};

// @desc    Mark item as resolved
// @route   POST /api/lost-found/:id/resolve
// @access  Private
exports.resolveItem = async (req, res) => {
  try {
    const item = await LostItem.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    // Only reporter can resolve
    if (item.reportedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to resolve this item'
      });
    }

    item.status = 'resolved';
    item.resolvedAt = Date.now();
    await item.save();

    res.json({
      success: true,
      message: 'Item marked as resolved',
      item
    });
  } catch (error) {
    console.error('Resolve item error:', error);
    res.status(500).json({
      success: false,
      message: 'Error resolving item',
      error: error.message
    });
  }
};
