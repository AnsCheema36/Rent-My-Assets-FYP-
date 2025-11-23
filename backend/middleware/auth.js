const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authenticate = async (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication required. No token provided or invalid format.' 
      });
    }
    
    // Extract the token
    const token = authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication token is required' 
      });
    }
    
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Find user by id
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'User not found or invalid token' 
      });
    }
    
    // Attach user to request object for use in protected routes
    req.user = user;
    
    // Continue to the next middleware or route handler
    next();
    
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid token' 
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false, 
        message: 'Token expired' 
      });
    }
    
    console.error('Authentication error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error during authentication',
      error: error.message 
    });
  }
};

/**
 * Authorization middleware for owner-only access
 * Ensures the authenticated user is the owner of the resource
 * To be used after authenticate middleware
 */
const authorizeItemOwner = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    
    const Item = require('../models/Item');
    const item = await Item.findById(id);
    
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }
    
    // Check if the authenticated user is the owner of the item
    if (item.owner.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You are not the owner of this item'
      });
    }
    
    // User is authorized, proceed to the next middleware or route handler
    next();
    
  } catch (error) {
    console.error('Authorization error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during authorization',
      error: error.message
    });
  }
};

module.exports = { authenticate, authorizeItemOwner };