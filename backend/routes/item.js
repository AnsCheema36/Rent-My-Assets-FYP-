const express = require('express');
const { getItems, getItemsByCategory, getItemById, getItemOfUser, addItem, deleteItem, getFeaturedItems, updateItem } = require('../controllers/itemController');
const { authenticate, authorizeItemOwner } = require('../middleware/auth');

const router = express.Router();

// Public routes - no authentication needed
router.get('/', getItems);
router.get('/featured', getFeaturedItems);
router.get('/category/:categoryId', getItemsByCategory);
router.get('/:id', getItemById);

// Protected routes - authentication required
router.post('/', authenticate, addItem); 
router.get('/user/:userId', authenticate, getItemOfUser); 

// Routes requiring both authentication and authorization
router.delete('/:id', authenticate, authorizeItemOwner, deleteItem); 
router.put('/:id', authenticate, authorizeItemOwner, updateItem); 

module.exports = router;