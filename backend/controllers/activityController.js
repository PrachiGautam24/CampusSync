const Activity = require('../models/Activity');
const Notification = require('../models/Notification');

// @desc    Get all activities
// @route   GET /api/activities
// @access  Public
exports.getActivities = async (req, res) => {
  try {
    const { category, status, search } = req.query;
    
    let query = { isActive: true };
    
    if (category && category !== 'All') {
      query.category = category;
    }
    
    if (status) {
      query.status = status;
    }
    
    if (search) {
      query.$text = { $search: search };
    }

    const activities = await Activity.find(query)
      .sort({ date: 1, createdAt: -1 });

    res.json({
      success: true,
      count: activities.length,
      activities
    });
  } catch (error) {
    console.error('Get activities error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching activities',
      error: error.message
    });
  }
};

// @desc    Get single activity
// @route   GET /api/activities/:id
// @access  Public
exports.getActivityById = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id)
      .populate('registeredUsers', 'name email profilePicture');

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: 'Activity not found'
      });
    }

    // Check if user is registered
    let isRegistered = false;
    if (req.user) {
      isRegistered = activity.registeredUsers.some(
        user => user._id.toString() === req.user._id.toString()
      );
    }

    res.json({
      success: true,
      activity,
      isRegistered
    });
  } catch (error) {
    console.error('Get activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching activity',
      error: error.message
    });
  }
};

// @desc    Create new activity
// @route   POST /api/activities
// @access  Private (Teacher/Admin)
exports.createActivity = async (req, res) => {
  try {
    const activity = await Activity.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Activity created successfully',
      activity
    });
  } catch (error) {
    console.error('Create activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating activity',
      error: error.message
    });
  }
};

// @desc    Update activity
// @route   PUT /api/activities/:id
// @access  Private (Teacher/Admin)
exports.updateActivity = async (req, res) => {
  try {
    const activity = await Activity.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: 'Activity not found'
      });
    }

    res.json({
      success: true,
      message: 'Activity updated successfully',
      activity
    });
  } catch (error) {
    console.error('Update activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating activity',
      error: error.message
    });
  }
};

// @desc    Delete activity
// @route   DELETE /api/activities/:id
// @access  Private (Admin)
exports.deleteActivity = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: 'Activity not found'
      });
    }

    await activity.deleteOne();

    res.json({
      success: true,
      message: 'Activity deleted successfully'
    });
  } catch (error) {
    console.error('Delete activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting activity',
      error: error.message
    });
  }
};

// @desc    Register for activity
// @route   POST /api/activities/:id/register
// @access  Private
exports.registerForActivity = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: 'Activity not found'
      });
    }

    // Check if already registered
    if (activity.registeredUsers.includes(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'Already registered for this activity'
      });
    }

    // Check capacity
    if (activity.capacity && activity.registeredUsers.length >= activity.capacity) {
      return res.status(400).json({
        success: false,
        message: 'Activity is full'
      });
    }

    activity.registeredUsers.push(req.user._id);
    await activity.save();

    // Create notification
    await Notification.create({
      user: req.user._id,
      type: 'event_reminder',
      title: 'Event Registration Confirmed',
      message: `You have successfully registered for ${activity.title}`,
      icon: 'calendar',
      iconColor: '#EC4899',
      iconBgColor: '#FCE7F3',
      relatedId: activity._id,
      relatedModel: 'Activity'
    });

    res.json({
      success: true,
      message: 'Successfully registered for activity',
      activity
    });
  } catch (error) {
    console.error('Register activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Error registering for activity',
      error: error.message
    });
  }
};

// @desc    Unregister from activity
// @route   DELETE /api/activities/:id/unregister
// @access  Private
exports.unregisterFromActivity = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: 'Activity not found'
      });
    }

    // Check if registered
    if (!activity.registeredUsers.includes(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'Not registered for this activity'
      });
    }

    activity.registeredUsers = activity.registeredUsers.filter(
      userId => userId.toString() !== req.user._id.toString()
    );
    await activity.save();

    res.json({
      success: true,
      message: 'Successfully unregistered from activity',
      activity
    });
  } catch (error) {
    console.error('Unregister activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Error unregistering from activity',
      error: error.message
    });
  }
};
