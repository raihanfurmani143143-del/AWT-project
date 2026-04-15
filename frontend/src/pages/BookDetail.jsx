import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { StarRating } from '../components/BookCard';
import toast from 'react-hot-toast';
import './BookDetail.css';

export default function BookDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [bRes, rRes] = await Promise.all([
          api.get(`/books/${id}`),
          api.get(`/reviews/${id}`),
        ]);
        setBook(bRes.data.book);
        setReviews(rRes.data.reviews);
        const relRes = await api.get(`/books?genre=${bRes.data.book.genre}&limit=4`);
        setRelated(relRes.data.books.filter(b => b._id !== id));
      } finally {
        setLoading(false);
      }
    };
    load();
    window.scrollTo(0, 0);
  }, [id]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please log in to write a review');
    setSubmitting(true);
    try {
      const res = await api.post(`/reviews/${id}`, reviewForm);
      setReviews(prev => [res.data.review, ...prev]);
      setReviewForm({ rating: 5, title: '', comment: '' });
      toast.success('Review posted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post review');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="page-loader" style={{ paddingTop: 120 }}><div className="spinner" /></div>;
  if (!book) return <div className="empty-state" style={{ paddingTop: 120 }}><h3>Book not found</h3><Link to="/books" className="btn btn-primary">Browse Books</Link></div>;

  const price = book.discountedPrice || book.price;
  const hasDiscount = book.discountedPrice && book.discountedPrice < book.price;
  const discountPct = hasDiscount ? Math.round((1 - book.discountedPrice / book.price) * 100) : 0;

  return (
    <div className="book-detail-page">
      <div className="container">
        <div className="breadcrumb">
          <Link to="/">Home</Link> / <Link to="/books">Books</Link> / <Link to={`/books?genre=${book.genre}`}>{book.genre}</Link> / <span>{book.title}</span>
        </div>

        <div className="detail-grid">
          {/* Cover */}
          <div className="detail-cover-col">
            <div className="detail-cover">
              <img src={book.coverImage} alt={book.title} />
              {hasDiscount && <div className="discount-ribbon">-{discountPct}%</div>}
            </div>
            <div className="detail-badges">
              {book.bestseller && <span className="badge badge-gold">🏆 Bestseller</span>}
              {book.newArrival && <span className="badge badge-green">✨ New Arrival</span>}
              {book.featured && <span className="badge badge-gold">⭐ Featured</span>}
            </div>
          </div>

          {/* Info */}
          <div className="detail-info">
            <div className="detail-genre tag">{book.genre}</div>
            <h1 className="detail-title">{book.title}</h1>
            <p className="detail-author">by <strong>{book.author}</strong></p>

            <div className="detail-rating">
              <StarRating rating={book.ratings?.average} />
              <span className="rating-num">{book.ratings?.average?.toFixed(1) || '0.0'}</span>
              <span className="rating-cnt">({book.ratings?.count || 0} reviews)</span>
            </div>

            <div className="detail-price-row">
              <span className="detail-price">₹{price.toFixed(0)}</span>
              {hasDiscount && <span className="detail-price-orig">₹{book.price.toFixed(0)}</span>}
              {hasDiscount && <span className="detail-save">Save ₹{(book.price - book.discountedPrice).toFixed(0)}</span>}
            </div>

            <div className="detail-stock">
              {book.stock > 0 ? (
                <span className="in-stock">✓ In Stock ({book.stock} left)</span>
              ) : (
                <span className="out-stock">✗ Out of Stock</span>
              )}
            </div>

            <div className="detail-actions">
              <div className="qty-control">
                <button onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                <span>{qty}</span>
                <button onClick={() => setQty(q => Math.min(book.stock, q + 1))}>+</button>
              </div>
              <button
                className="btn btn-primary btn-lg"
                onClick={() => { addToCart(book, qty); }}
                disabled={book.stock === 0}
              >🛒 Add to Cart</button>
              <Link to="/cart" className="btn btn-gold btn-lg">Buy Now</Link>
            </div>

            <div className="detail-meta">
              {book.publisher && <div><span>Publisher</span><strong>{book.publisher}</strong></div>}
              {book.pages && <div><span>Pages</span><strong>{book.pages}</strong></div>}
              {book.language && <div><span>Language</span><strong>{book.language}</strong></div>}
              {book.isbn && <div><span>ISBN</span><strong>{book.isbn}</strong></div>}
              {book.publishedDate && <div><span>Published</span><strong>{new Date(book.publishedDate).getFullYear()}</strong></div>}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="detail-tabs">
          <div className="tab-nav">
            {['description', 'reviews'].map(tab => (
              <button
                key={tab}
                className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >{tab === 'description' ? 'Description' : `Reviews (${reviews.length})`}</button>
            ))}
          </div>

          {activeTab === 'description' && (
            <div className="tab-content">
              <p className="description-text">{book.description}</p>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="tab-content">
              {user && (
                <form className="review-form" onSubmit={handleSubmitReview}>
                  <h3>Write a Review</h3>
                  <div className="form-group">
                    <label>Your Rating</label>
                    <div className="rating-input">
                      {[1, 2, 3, 4, 5].map(n => (
                        <button type="button" key={n}
                          className={`star-btn ${n <= reviewForm.rating ? 'lit' : ''}`}
                          onClick={() => setReviewForm(p => ({ ...p, rating: n }))}
                        >★</button>
                      ))}
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Review Title</label>
                    <input value={reviewForm.title} onChange={e => setReviewForm(p => ({ ...p, title: e.target.value }))} placeholder="Summarize your review..." />
                  </div>
                  <div className="form-group">
                    <label>Your Review *</label>
                    <textarea rows={4} value={reviewForm.comment} onChange={e => setReviewForm(p => ({ ...p, comment: e.target.value }))} placeholder="What did you think of this book?" required />
                  </div>
                  <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? 'Posting...' : 'Post Review'}</button>
                </form>
              )}

              {reviews.length === 0 ? (
                <p style={{ color: 'var(--ink-light)', opacity: 0.6, padding: '24px 0' }}>No reviews yet. Be the first to review!</p>
              ) : (
                <div className="reviews-list">
                  {reviews.map(r => (
                    <div key={r._id} className="review-card">
                      <div className="review-header">
                        <div className="reviewer-avatar">{r.user?.name?.[0]?.toUpperCase() || '?'}</div>
                        <div>
                          <div className="reviewer-name">{r.user?.name}</div>
                          <div className="review-date">{new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                        </div>
                        <div className="review-stars">
                          <StarRating rating={r.rating} />
                        </div>
                      </div>
                      {r.title && <h4 className="review-title">{r.title}</h4>}
                      <p className="review-comment">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
