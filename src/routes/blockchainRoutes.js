const express = require('express');
const {
  createDigitalID,
  verifyDigitalID,
  getDigitalID,
  recordIncident,
  getIncident,
} = require('../controllers/blockchainController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/digital-id', createDigitalID);
router.post('/digital-id/verify', verifyDigitalID);
router.get('/digital-id/:touristId', getDigitalID);
router.post('/incident', recordIncident);
router.get('/incident/:caseId', getIncident);

module.exports = router;