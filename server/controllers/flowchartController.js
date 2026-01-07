const Flowchart = require('../models/Flowchart');

// @desc    Get all flowcharts
// @route   GET /api/flowcharts
// @access  Private
exports.getFlowcharts = async (req, res) => {
  try {
    const flowcharts = await Flowchart.find({
      $or: [
        { user: req.user.id },
        { 'collaborators.user': req.user.id },
        { isPublic: true },
      ],
    })
      .populate('user', 'name email')
      .populate('collaborators.user', 'name email')
      .sort('-updatedAt');

    res.status(200).json({
      success: true,
      count: flowcharts.length,
      data: flowcharts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single flowchart
// @route   GET /api/flowcharts/:id
// @access  Private
exports.getFlowchart = async (req, res) => {
  try {
    const flowchart = await Flowchart.findById(req.params.id)
      .populate('user', 'name email')
      .populate('collaborators.user', 'name email');

    if (!flowchart) {
      return res.status(404).json({
        success: false,
        message: 'Flowchart not found',
      });
    }

    // Check if user has access
    const hasAccess =
      flowchart.user._id.toString() === req.user.id ||
      flowchart.collaborators.some(
        (c) => c.user._id.toString() === req.user.id
      ) ||
      flowchart.isPublic;

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this flowchart',
      });
    }

    res.status(200).json({
      success: true,
      data: flowchart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Create new flowchart
// @route   POST /api/flowcharts
// @access  Private
exports.createFlowchart = async (req, res) => {
  try {
    req.body.user = req.user.id;
    const flowchart = await Flowchart.create(req.body);

    res.status(201).json({
      success: true,
      data: flowchart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update flowchart
// @route   PUT /api/flowcharts/:id
// @access  Private
exports.updateFlowchart = async (req, res) => {
  try {
    let flowchart = await Flowchart.findById(req.params.id);

    if (!flowchart) {
      return res.status(404).json({
        success: false,
        message: 'Flowchart not found',
      });
    }

    // Check if user is owner or collaborator
    const isOwner = flowchart.user.toString() === req.user.id;
    const isCollaborator = flowchart.collaborators.some(
      (c) => c.user.toString() === req.user.id && c.role === 'editor'
    );

    if (!isOwner && !isCollaborator) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this flowchart',
      });
    }

    // Increment version
    req.body.version = flowchart.version + 1;
    req.body.updatedAt = Date.now();

    flowchart = await Flowchart.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: flowchart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete flowchart
// @route   DELETE /api/flowcharts/:id
// @access  Private
exports.deleteFlowchart = async (req, res) => {
  try {
    const flowchart = await Flowchart.findById(req.params.id);

    if (!flowchart) {
      return res.status(404).json({
        success: false,
        message: 'Flowchart not found',
      });
    }

    // Check if user is owner
    if (flowchart.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this flowchart',
      });
    }

    await flowchart.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Add collaborator
// @route   POST /api/flowcharts/:id/collaborators
// @access  Private
exports.addCollaborator = async (req, res) => {
  try {
    const { userId, role } = req.body;
    const flowchart = await Flowchart.findById(req.params.id);

    if (!flowchart) {
      return res.status(404).json({
        success: false,
        message: 'Flowchart not found',
      });
    }

    // Check if user is owner
    if (flowchart.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only owner can add collaborators',
      });
    }

    // Check if collaborator already exists
    const exists = flowchart.collaborators.some(
      (c) => c.user.toString() === userId
    );
    if (exists) {
      return res.status(400).json({
        success: false,
        message: 'User is already a collaborator',
      });
    }

    flowchart.collaborators.push({ user: userId, role: role || 'editor' });
    await flowchart.save();

    res.status(200).json({
      success: true,
      data: flowchart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};






