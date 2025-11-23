const Wishlist = require("../models/Wishlist");

 const addToWishlist = async (req, res) => {
  try {
    const { userId, itemId } = req.body;

    let wishlist = await Wishlist.findOne({ userId });
    if (!wishlist) {
      wishlist = new Wishlist({ userId, itemIds: [itemId] });
    } else {
      if (wishlist.itemIds.includes(itemId)) {
        return res.status(400).json({ message: "Item already in wishlist" });
      }
      wishlist.itemIds.push(itemId);
    }

    await wishlist.save();
    res.status(201).json({ message: "Item added to wishlist" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

 const removeFromWishlist = async (req, res) => {
  try {
    const { userId, itemId } = req.params;
    const wishlist = await Wishlist.findOne({ userId });

    if (!wishlist) {
      return res.status(404).json({ message: "Wishlist not found" });
    }

    wishlist.itemIds = wishlist.itemIds.filter(
      (id) => id.toString() !== itemId
    );
    await wishlist.save();
    res.status(200).json({ message: "Item removed from wishlist" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

 const getWishlist = async (req, res) => {
  try {
    const { userId } = req.params;
    const wishlist = await Wishlist.findOne({ userId }).populate("itemIds");
    if (!wishlist) {
      return res.status(404).json({ message: "Wishlist not found" });
    }
    res.status(200).json(wishlist.itemIds);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { addToWishlist, removeFromWishlist, getWishlist };