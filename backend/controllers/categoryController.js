const Category = require("../models/Category")

const getCategory = async (req, res) => {
    try {
      const categories = await Category.find(); // Fetch all categories
      res.status(200).json(categories);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch categories', error: error.message });
    }
  }


module.exports = { getCategory };