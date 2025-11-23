const express = require('express');
const { registerUser, loginUser, logoutUser } = require('../controllers/authController');
const router = express.Router();

// Public routes - no authentication needed
router.post('/signup', registerUser); // Sign-Up Route
router.post('/login', loginUser); // Sign-In Route
router.post('/logout', logoutUser); // Logout Route

module.exports = router;
