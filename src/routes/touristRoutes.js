const express = require('express');
const {
  getDashboard,
  updateLocation,
  triggerPanic,
  getDigitalID,
  getAlerts,
} = require('../controllers/touristController');
const { protect, authorize } = require('../middleware/auth');
const { authorize: roleAuthorize } = require('../middleware/roleCheck');

const router = express.Router();

// Protect all routes
router.use(protect);
router.use(roleAuthorize('TOURIST'));

router.get('/:id/dashboard', getDashboard);
router.post('/:id/location', updateLocation);
router.post('/:id/panic', triggerPanic);
router.get('/:id/digital-id', getDigitalID);
router.get('/:id/alerts', getAlerts);

module.exports = router;

