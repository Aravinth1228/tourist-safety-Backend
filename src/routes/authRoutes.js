const express = require('express');
const {
  registerTourist,
  loginTourist,
  loginAuthority,
  getMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/register/tourist', registerTourist);
router.post('/login/tourist', loginTourist);
router.post('/login/authority', loginAuthority);
router.get('/me', protect, getMe);

module.exports = router;