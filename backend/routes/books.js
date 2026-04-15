const express = require('express');
const router = express.Router();
const Book = require('../models/Book');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/books - List with filters, search, pagination
router.get('/', async (req, res) => {
  try {
    const { search, genre, minPrice, maxPrice, sort, page = 1, limit = 12, featured, bestseller, newArrival } = req.query;
    const query = {};

    if (search) query.$text = { $search: search };
    if (genre) query.genre = genre;
    if (minPrice || maxPrice) query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
    if (featured === 'true') query.featured = true;
    if (bestseller === 'true') query.bestseller = true;
    if (newArrival === 'true') query.newArrival = true;

    const sortOptions = {
      'price-asc': { price: 1 },
      'price-desc': { price: -1 },
      'rating': { 'ratings.average': -1 },
      'newest': { createdAt: -1 },
      'title': { title: 1 },
    };
    const sortBy = sortOptions[sort] || { createdAt: -1 };

    const skip = (page - 1) * limit;
    const [books, total] = await Promise.all([
      Book.find(query).sort(sortBy).skip(skip).limit(Number(limit)),
      Book.countDocuments(query),
    ]);

    res.json({
      success: true,
      books,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit), limit: Number(limit) },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/books/genres
router.get('/genres', async (req, res) => {
  try {
    const genres = await Book.distinct('genre');
    res.json({ success: true, genres });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/books/:id
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
    res.json({ success: true, book });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/books (admin)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const book = await Book.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, book });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT /api/books/:id (admin)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
    res.json({ success: true, book });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE /api/books/:id (admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
    res.json({ success: true, message: 'Book deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
