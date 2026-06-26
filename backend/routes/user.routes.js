const express = require('express');
const router  = express.Router();
const { getProfile, updateProfile, changePassword } = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');
const upload    = require('../middleware/upload');

router.get('/profile',         protect, getProfile);
router.put('/profile',         protect, upload.single('resume'), updateProfile);
router.put('/change-password', protect, changePassword);

module.exports = router;