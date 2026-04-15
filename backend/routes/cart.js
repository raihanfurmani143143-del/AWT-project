const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// Cart is stored client-side (localStorage), but wishlist is server-side

// POST /api/cart/wishlist/toggle
router.post('/wishlist/toggle', protect, async (req, res) => {
  try {
    const { bookId } = req.body;
    const user = await User.findById(req.user._id);
    const index = user.wishlist.indexOf(bookId);
    if (index > -1) {
      user.wishlist.splice(index, 1);
    } else {
      user.wishlist.push(bookId);
    }
    await user.save();
    res.json({ success: true, wishlist: user.wishlist });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/cart/wishlist
router.get('/wishlist', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist');
    res.json({ success: true, wishlist: user.wishlist });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
