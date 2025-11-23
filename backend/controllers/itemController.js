const Item = require('../models/Item');
const mongoose = require('mongoose');

const getItems = async (req, res) => {
  try {
    const items = await Item.find().populate('owner', 'username').populate('category', 'name'); // Populate user details
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch items', error: error.message });
  }
};

const getFeaturedItems = async (req, res) => {
  try {

    const items = await Item.find({ rating: { $gt: 3.5 }}).populate('owner', 'username email').populate('category', 'name');
    res.status(200).json(items);

  } catch (error) {
    console.error('Error fetching items:', error);
    res.status(500).json({message: 'Internal Server Error' });
  }
}

const getItemsByCategory = async (req, res) => {
  const { categoryId } = req.params;

  try {
    const items = await Item.find({ category: categoryId }).populate('owner', 'username email'); // Populate user details
    if (items.length === 0) {
      return res.status(404).json({ message: 'No items found in this category' });
    }
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch items by category', error: error.message });
  }
};

const getItemById = async (req, res) => {
  const { id } = req.params;
  
  try {
    const item = await Item.findById(id).populate('owner', 'username email').populate('category', 'name'); // Populate user details
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    res.status(200).json(item);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch item', error: error.message });
  }
};

const getItemOfUser = async (req, res) => {
  const { userId } = req.params;

  try {
    // Check if the authenticated user is trying to access their own items
    if (req.user._id.toString() !== userId) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. You can only view your own items' 
      });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid user ID format' 
      });
    }
    
    const items = await Item.find({ owner: userId })
      .populate('owner', 'username')
      .populate('category', 'name');

    res.status(200).json({ success: true, count: items.length,items});
    
  } catch (error) {
    console.error('Error fetching items:', error);
    res.status(500).json({ 
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

const addItem = async (req, res) => {
  const { title, description, price, location, images, category, features } = req.body;

  if (!images || images.length === 0) {
    return res.status(400).json({ 
      success: false,
      message: 'At least one image is required' 
    });
  }

  try {
    // Process images (optional: decode Base64 if needed for storage)
    // Checks if the image is already in a valid format
    const processedImages = images.map((image, index) => {
      if (image.startsWith('data:image')) {
        return image; // If prefixed with metadata, save as is
      } else {
        console.error(`Image at index ${index} is not in a valid format`);
        throw new Error('Invalid image format');
      }
    });

    // Create a new item with the authenticated user as owner
    const newItem = new Item({ 
      title, 
      description, 
      price: parseInt(price, 10),
      image: processedImages, 
      location, 
      category, 
      features,
      owner: req.user._id // Get owner ID from authenticated user
    });

    // Save the item to the database
    const savedItem = await newItem.save();

    res.status(201).json({ 
      success: true,
      message: 'Item added successfully', 
      item: savedItem
    });

  } catch (error) {
    console.error('Error adding item:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to add item', 
      error: error.message 
    });
  }
};

const deleteItem = async (req, res) => {
  const { id } = req.params;

  try {
    // No need to check ownership here since we're using the authorizeItemOwner middleware
    const deletedItem = await Item.findByIdAndDelete(id);

    if (!deletedItem) {
      return res.status(404).json({ 
        success: false, 
        message: 'Item not found' 
      });
    }

    res.status(200).json({ 
      success: true,
      message: 'Item deleted successfully', 
      deletedItem 
    });

  } catch (error) {
    console.error('Delete item error:', error);
    res.status(500).json({ 
      success: false,
      message: 'An error occurred while deleting the item', 
      error: error.message 
    });
  }
};

const updateItem = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // No need to check ownership here since we're using the authorizeItemOwner middleware
    // Update allowed fields only
    const allowedUpdates = ['title', 'description', 'price', 'location', 'features','image','status'];
    const updateData = {};
    
    Object.keys(updates).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updateData[key] = updates[key];
      }
    });
    
    // Update the item
    const updatedItem = await Item.findByIdAndUpdate(id,
      updateData, 
      { new: true, runValidators: true }
    ).populate('category owner');
    
    if (!updatedItem) {
      return res.status(404).json({ 
        success: false, 
        message: 'Item not found' 
      });
    }
    
    return res.status(200).json({
      success: true,
      message: 'Item updated successfully',
      item: updatedItem
    });
    
  } catch (error) {
    console.error('Update item error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update item',
      error: error.message
    });
  }
};

module.exports = { getItems, getFeaturedItems , getItemsByCategory, getItemById, getItemOfUser, addItem, deleteItem, updateItem };
