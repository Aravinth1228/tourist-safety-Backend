const express = require('express');
const {
  getDashboard,
  getLiveMap,
  getAlerts,
  acknowledgeAlert,
  assignOfficer,
  getCases,
  createCase,
  updateCase,
} = require('../controllers/authorityController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

const router = express.Router();

// Protect all routes & authorize only AUTHORITY
router.use(protect);
router.use(authorize('AUTHORITY'));

router.get('/dashboard', getDashboard);
router.get('/live-map', getLiveMap);
router.get('/alerts', getAlerts);
router.post('/alerts/:id/acknowledge', acknowledgeAlert);
router.post('/alerts/:id/assign', assignOfficer);
router.get('/cases', getCases);
router.post('/cases', createCase);
router.put('/cases/:id', updateCase);

module.exports = router;