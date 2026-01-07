const Location = require('../models/Location');
const Alert = require('../models/Alert');
const DigitalID = require('../models/DigitalID');

// @desc    Get tourist dashboard
// @route   GET /api/tourist/:id/dashboard
exports.getDashboard = async (req, res) => {
  try {
    const touristId = req.params.id;

    // Get latest location
    const latestLocation = await Location.findOne({ touristId })
      .sort({ timestamp: -1 })
      .populate('currentZone');

    // Get active alerts
    const activeAlerts = await Alert.find({
      touristId,
      status: { $in: ['ACTIVE', 'ACKNOWLEDGED'] },
    }).sort({ createdAt: -1 });

    // Calculate safety score (simple logic)
    let safetyScore = 100;
    if (latestLocation?.riskLevel === 'HIGH') safetyScore -= 30;
    if (latestLocation?.riskLevel === 'MEDIUM') safetyScore -= 15;
    if (activeAlerts.length > 0) safetyScore -= activeAlerts.length * 5;

    res.status(200).json({
      success: true,
      data: {
        location: latestLocation,
        safetyScore: Math.max(safetyScore, 0),
        activeAlerts: activeAlerts.length,
        alerts: activeAlerts.slice(0, 3),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update location
// @route   POST /api/tourist/:id/location
exports.updateLocation = async (req, res) => {
  try {
    const { latitude, longitude, accuracy } = req.body;
    const touristId = req.params.id;

    const location = await Location.create({
      touristId,
      coordinates: {
        type: 'Point',
        coordinates: [longitude, latitude],
      },
      accuracy,
      timestamp: new Date(),
    });

    // Emit to Socket.io for real-time tracking
    if (req.io) {
      req.io.emit('location:update', {
        touristId,
        latitude,
        longitude,
        timestamp: location.timestamp,
      });
    }

    res.status(201).json({
      success: true,
      data: location,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Trigger panic button
// @route   POST /api/tourist/:id/panic
exports.triggerPanic = async (req, res) => {
  try {
    const touristId = req.params.id;
    const { latitude, longitude } = req.body;

    // Create panic alert
    const alert = await Alert.create({
      type: 'PANIC',
      touristId,
      location: {
        type: 'Point',
        coordinates: [longitude, latitude],
      },
      status: 'ACTIVE',
      priority: 'CRITICAL',
      description: 'Emergency SOS triggered by tourist',
    });

    // Emit to Socket.io for immediate notification
    if (req.io) {
      req.io.emit('alert:new', {
        alertId: alert._id,
        type: 'PANIC',
        touristId,
        location: { latitude, longitude },
        priority: 'CRITICAL',
      });
    }

    res.status(201).json({
      success: true,
      message: 'SOS alert triggered successfully',
      data: alert,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get digital ID
// @route   GET /api/tourist/:id/digital-id
exports.getDigitalID = async (req, res) => {
  try {
    const touristId = req.params.id;

    const digitalID = await DigitalID.findOne({ touristId }).populate('touristId', 'name email');

    if (!digitalID) {
      return res.status(404).json({
        success: false,
        message: 'Digital ID not found',
      });
    }

    res.status(200).json({
      success: true,
      data: digitalID,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get safety alerts
// @route   GET /api/tourist/:id/alerts
exports.getAlerts = async (req, res) => {
  try {
    const touristId = req.params.id;

    const alerts = await Alert.find({ touristId })
      .sort({ createdAt: -1 })
      .limit(20);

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