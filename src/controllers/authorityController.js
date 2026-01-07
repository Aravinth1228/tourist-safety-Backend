const User = require('../models/User');
const Location = require('../models/Location');
const Alert = require('../models/Alert');
const Case = require('../models/Case');

// @desc    Get authority dashboard
// @route   GET /api/authority/dashboard
exports.getDashboard = async (req, res) => {
  try {
    // Get stats
    const activeTourists = await User.countDocuments({ role: 'TOURIST', isActive: true });
    const activeAlerts = await Alert.countDocuments({ status: { $in: ['ACTIVE', 'ACKNOWLEDGED'] } });
    const openCases = await Case.countDocuments({ status: { $in: ['OPEN', 'IN_PROGRESS'] } });
    const resolvedToday = await Alert.countDocuments({
      status: 'RESOLVED',
      resolvedAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
    });

    // Get recent alerts
    const recentAlerts = await Alert.find()
      .populate('touristId', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          activeTourists,
          activeAlerts,
          openCases,
          resolvedToday,
        },
        recentAlerts,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get live map data (all tourist locations)
// @route   GET /api/authority/live-map
exports.getLiveMap = async (req, res) => {
  try {
    // Get latest location for each tourist
    const locations = await Location.aggregate([
      {
        $sort: { timestamp: -1 },
      },
      {
        $group: {
          _id: '$touristId',
          latestLocation: { $first: '$$ROOT' },
        },
      },
      {
        $replaceRoot: { newRoot: '$latestLocation' },
      },
    ]);

    // Populate tourist details
    const populatedLocations = await Location.populate(locations, {
      path: 'touristId',
      select: 'name email phone',
    });

    res.status(200).json({
      success: true,
      count: populatedLocations.length,
      data: populatedLocations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all alerts
// @route   GET /api/authority/alerts
exports.getAlerts = async (req, res) => {
  try {
    const { status, priority, type } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (type) filter.type = type;

    const alerts = await Alert.find(filter)
      .populate('touristId', 'name email phone')
      .populate('assignedOfficer', 'name badgeNumber')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: alerts.length,
      data: alerts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Acknowledge alert
// @route   POST /api/authority/alerts/:id/acknowledge
exports.acknowledgeAlert = async (req, res) => {
  try {
    const alertId = req.params.id;

    const alert = await Alert.findByIdAndUpdate(
      alertId,
      {
        status: 'ACKNOWLEDGED',
        acknowledgedAt: new Date(),
      },
      { new: true }
    );

    // Emit to Socket.io
    if (req.io) {
      req.io.emit('alert:acknowledged', {
        alertId: alert._id,
        officerId: req.user.id,
      });
    }

    res.status(200).json({
      success: true,
      data: alert,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
});
}
};
// @desc    Assign officer to alert
// @route   POST /api/authority/alerts/:id/assign
exports.assignOfficer = async (req, res) => {
try {
const alertId = req.params.id;
const { officerId } = req.body;
const alert = await Alert.findByIdAndUpdate(
  alertId,
  { assignedOfficer: officerId },
  { new: true }
).populate('assignedOfficer', 'name badgeNumber');

res.status(200).json({
  success: true,
  data: alert,
});
} catch (error) {
res.status(500).json({
success: false,
message: error.message,
});
}
};
// @desc    Get all cases
// @route   GET /api/authority/cases
exports.getCases = async (req, res) => {
try {
const { status } = req.query;
const filter = {};
if (status) filter.status = status;

const cases = await Case.find(filter)
  .populate('touristId', 'name email phone')
  .populate('officerId', 'name badgeNumber department')
  .sort({ createdAt: -1 });

res.status(200).json({
  success: true,
  count: cases.length,
  data: cases,
});
} catch (error) {
res.status(500).json({
success: false,
message: error.message,
});
}
};
// @desc    Create case
// @route   POST /api/authority/cases
exports.createCase = async (req, res) => {
try {
const { title, description, touristId, priority, location, alertId } = req.body;
const newCase = await Case.create({
  title,
  description,
  touristId,
  officerId: req.user.id,
  priority,
  location,
  alertId,
  timeline: [{
    action: 'Case created',
    performedBy: req.user.id,
  }],
});

res.status(201).json({
  success: true,
  data: newCase,
});
} catch (error) {
res.status(500).json({
success: false,
message: error.message,
});
}
};
// @desc    Update case
// @route   PUT /api/authority/cases/:id
exports.updateCase = async (req, res) => {
try {
const caseId = req.params.id;
const updates = req.body;
const caseData = await Case.findByIdAndUpdate(
  caseId,
  {
    ...updates,
    $push: {
      timeline: {
        action: `Case updated: ${Object.keys(updates).join(', ')}`,
        performedBy: req.user.id,
      },
    },
  },
  { new: true }
);

res.status(200).json({
  success: true,
  data: caseData,
});
} catch (error) {
res.status(500).json({
success: false,
message: error.message,
});
}
};
