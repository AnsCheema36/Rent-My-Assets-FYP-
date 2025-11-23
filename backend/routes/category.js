const express = require('express');
const router = express.Router();
const { getCategory } = require('../controllers/categoryController');

// Public routes - no authentication needed
router.get('/', getCategory); // Router to get all categories of items

module.exports = router;
