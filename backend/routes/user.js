const express = require('express');
const router = express.Router();
const { getUserProfile, updateUserProfile } = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');

// Protected routes - authentication required
router.get('/:userId/profile',authenticate,  getUserProfile);
router.put('/:userId/profile',authenticate,  updateUserProfile);

module.exports = router;