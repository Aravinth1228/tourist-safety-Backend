const blockchainService = require('../services/blockchainService');
const DigitalID = require('../models/DigitalID');
const User = require('../models/User');

// @desc    Create Digital ID on blockchain
// @route   POST /api/blockchain/digital-id
exports.createDigitalID = async (req, res) => {
  try {
    const { touristId, passportNumber, nationality, validFrom, validUntil } = req.body;
    
    // Get tourist details
    const tourist = await User.findById(touristId);
    if (!tourist) {
      return res.status(404).json({
        success: false,
        message: 'Tourist not found',
      });
    }
    
    // Create on blockchain
    const result = await blockchainService.createDigitalID({
      touristId: tourist._id.toString(),
      name: tourist.name,
      nationality,
      passportNumber,
      validFrom,
      validUntil,
    });
    
    // Save to database
    const digitalID = await DigitalID.create({
      touristId: tourist._id,
      blockchainHash: result.transactionHash,
      qrCode: result.qrCode,
      validFrom,
      validUntil,
      metadata: {
        passportNumber,
        nationality,
        issueDate: new Date(),
      },
    });
    
    // Update user
    tourist.digitalIDHash = result.transactionHash;
    await tourist.save();
    
    res.status(201).json({
      success: true,
      message: 'Digital ID created successfully',
      data: {
        digitalID,
        blockchain: result,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Verify Digital ID
// @route   POST /api/blockchain/digital-id/verify
exports.verifyDigitalID = async (req, res) => {
  try {
    const { touristId } = req.body;
    
    const result = await blockchainService.verifyDigitalID(touristId);
    
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get Digital ID from blockchain
// @route   GET /api/blockchain/digital-id/:touristId
exports.getDigitalID = async (req, res) => {
  try {
    const { touristId } = req.params;
    
    const result = await blockchainService.getDigitalID(touristId);
    
    res.status(200).json({
      success: true,
      data: result.data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Record incident on blockchain
// @route   POST /api/blockchain/incident
exports.recordIncident = async (req, res) => {
  try {
    const { caseId, touristId, incidentType, location, description } = req.body;
    
    const result = await blockchainService.recordIncident({
      caseId,
      touristId,
      incidentType,
      location,
      description,
      evidenceHash: '',
    });
    
    res.status(201).json({
      success: true,
      message: 'Incident recorded on blockchain',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get incident from blockchain
// @route   GET /api/blockchain/incident/:caseId
exports.getIncident = async (req, res) => {
  try {
    const { caseId } = req.params;
    
    const result = await blockchainService.getIncident(caseId);
    
    res.status(200).json({
      success: true,
      data: result.data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};