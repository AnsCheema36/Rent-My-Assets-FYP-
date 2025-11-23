const express = require("express");
const {
  addToWishlist,
  removeFromWishlist,
  getWishlist,
} = require("../controllers/wishlistController.js");

const router = express.Router();

router.post("/", addToWishlist);
router.delete("/:userId/:itemId", removeFromWishlist);
router.get("/:userId", getWishlist);

module.exports = router;
