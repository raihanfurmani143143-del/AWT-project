const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, maxlength: 100 },
  comment: { type: String, required: true, maxlength: 1000 },
  helpful: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now },
});

reviewSchema.index({ book: 1, user: 1 }, { unique: true });

// Update book ratings after save
reviewSchema.post('save', async function () {
  const Book = require('./Book');
  const reviews = await this.constructor.find({ book: this.book });
  const avg = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
  await Book.findByIdAndUpdate(this.book, {
    'ratings.average': Math.round(avg * 10) / 10,
    'ratings.count': reviews.length,
  });
});

module.exports = mongoose.model('Review', reviewSchema);
