const Task = require('../models/Task');
const Notification = require('../models/Notification');

// @desc    Get all tasks
// @route   GET /api/tasks
// @access  Private
exports.getTasks = async (req, res) => {
  try {
    const { category, priority, status } = req.query;
    
    let query = {};
    
    if (category && category !== 'All') {
      query.category = category;
    }
    
    if (priority) {
      query.priority = priority;
    }
    
    if (status) {
      query.status = status;
    } else {
      // Default to open tasks
      query.status = 'Open';
    }

    const tasks = await Task.find(query)
      .populate('createdBy', 'name email profilePicture department year role')
      .populate('acceptedBy', 'name email profilePicture')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: tasks.length,
      tasks
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching tasks',
      error: error.message
    });
  }
};

// @desc    Get user's tasks
// @route   GET /api/tasks/my-tasks
// @access  Private
exports.getMyTasks = async (req, res) => {
  try {
    // Tasks created by user
    const createdTasks = await Task.find({ createdBy: req.user._id })
      .populate('acceptedBy', 'name email profilePicture')
      .sort({ createdAt: -1 });

    // Tasks accepted by user
    const acceptedTasks = await Task.find({ acceptedBy: req.user._id })
      .populate('createdBy', 'name email profilePicture phone')
      .sort({ acceptedAt: -1 });

    res.json({
      success: true,
      createdTasks: {
        count: createdTasks.length,
        tasks: createdTasks
      },
      acceptedTasks: {
        count: acceptedTasks.length,
        tasks: acceptedTasks
      }
    });
  } catch (error) {
    console.error('Get my tasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching tasks',
      error: error.message
    });
  }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('createdBy', 'name email profilePicture department year role phone')
      .populate('acceptedBy', 'name email profilePicture')
      .populate('comments.user', 'name profilePicture');

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    res.json({
      success: true,
      task
    });
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching task',
      error: error.message
    });
  }
};

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
exports.createTask = async (req, res) => {
  try {
    const { title, description, category, priority, isTeacherTask, dueDate, estimatedHours } = req.body;

    const task = await Task.create({
      title,
      description,
      category,
      priority,
      isTeacherTask: isTeacherTask || false,
      createdBy: req.user._id,
      department: req.user.department || 'General',
      dueDate,
      estimatedHours
    });

    await task.populate('createdBy', 'name email profilePicture department');

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      task
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating task',
      error: error.message
    });
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
exports.updateTask = async (req, res) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check if user owns this task
    if (task.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this task'
      });
    }

    task = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('createdBy acceptedBy', 'name email profilePicture');

    res.json({
      success: true,
      message: 'Task updated successfully',
      task
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating task',
      error: error.message
    });
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check if user owns this task
    if (task.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this task'
      });
    }

    await task.deleteOne();

    res.json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting task',
      error: error.message
    });
  }
};

// @desc    Accept a task
// @route   POST /api/tasks/:id/accept
// @access  Private
exports.acceptTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('createdBy', 'name');

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    if (task.status !== 'Open') {
      return res.status(400).json({
        success: false,
        message: 'Task is not available'
      });
    }

    // Can't accept own task
    if (task.createdBy._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot accept your own task'
      });
    }

    task.status = 'In Progress';
    task.acceptedBy = req.user._id;
    task.acceptedAt = Date.now();
    await task.save();

    // Create notification for task creator
    await Notification.create({
      user: task.createdBy._id,
      type: 'task_accepted',
      title: 'Task Accepted',
      message: `${req.user.name} has accepted your task: ${task.title}`,
      icon: 'user-check',
      iconColor: '#EC4899',
      iconBgColor: '#FCE7F3',
      relatedId: task._id,
      relatedModel: 'Task'
    });

    await task.populate('acceptedBy', 'name email profilePicture');

    res.json({
      success: true,
      message: 'Task accepted successfully',
      task
    });
  } catch (error) {
    console.error('Accept task error:', error);
    res.status(500).json({
      success: false,
      message: 'Error accepting task',
      error: error.message
    });
  }
};

// @desc    Complete task
// @route   POST /api/tasks/:id/complete
// @access  Private
exports.completeTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('createdBy', 'name');

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Only acceptor or creator can mark as complete
    if (task.acceptedBy && task.acceptedBy.toString() !== req.user._id.toString() &&
        task.createdBy._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to complete this task'
      });
    }

    task.status = 'Completed';
    task.completedAt = Date.now();
    await task.save();

    // Create notification
    const notifyUser = task.acceptedBy ? task.createdBy._id : null;
    if (notifyUser) {
      await Notification.create({
        user: notifyUser,
        type: 'task_completed',
        title: 'Task Completed',
        message: `Task "${task.title}" has been marked as completed`,
        icon: 'check-circle',
        iconColor: '#10B981',
        iconBgColor: '#D1FAE5',
        relatedId: task._id,
        relatedModel: 'Task'
      });
    }

    res.json({
      success: true,
      message: 'Task marked as completed',
      task
    });
  } catch (error) {
    console.error('Complete task error:', error);
    res.status(500).json({
      success: false,
      message: 'Error completing task',
      error: error.message
    });
  }
};

// @desc    Add comment to task
// @route   POST /api/tasks/:id/comments
// @access  Private
exports.addComment = async (req, res) => {
  try {
    const { text } = req.body;
    
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    task.comments.push({
      user: req.user._id,
      text,
      createdAt: Date.now()
    });

    await task.save();
    await task.populate('comments.user', 'name profilePicture');

    res.json({
      success: true,
      message: 'Comment added successfully',
      task
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding comment',
      error: error.message
    });
  }
};

// @desc    Rate task
// @route   POST /api/tasks/:id/rate
// @access  Private
exports.rateTask = async (req, res) => {
  try {
    const { rating, feedback } = req.body;
    
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    if (task.status !== 'Completed') {
      return res.status(400).json({
        success: false,
        message: 'Can only rate completed tasks'
      });
    }

    // Only task creator can rate
    if (task.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only task creator can rate'
      });
    }

    task.rating = rating;
    task.feedback = feedback;
    await task.save();

    res.json({
      success: true,
      message: 'Task rated successfully',
      task
    });
  } catch (error) {
    console.error('Rate task error:', error);
    res.status(500).json({
      success: false,
      message: 'Error rating task',
      error: error.message
    });
  }
};
