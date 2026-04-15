import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import './Wishlist.css';

export default function Wishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    api.get('/cart/wishlist')
      .then(res => setWishlist(res.data.wishlist))
      .catch(() => toast.error('Failed to load wishlist'))
      .finally(() => setLoading(false));
  }, []);

  const removeFromWishlist = async (bookId) => {
    try {
      await api.post('/cart/wishlist/toggle', { bookId });
      setWishlist(prev => prev.filter(b => b._id !== bookId));
      toast.success('Removed from wishlist');
    } catch {
      toast.error('Failed to update wishlist');
    }
  };

  if (loading) return (
    <div className="wishlist-page">
      <div className="container">
        <div className="page-loader"><div className="spinner" /></div>
      </div>
    </div>
  );

  return (
    <div className="wishlist-page">
      <div className="container">
        <div className="wishlist-header">
          <h1>My Wishlist</h1>
          <span className="wishlist-count">{wishlist.length} {wishlist.length === 1 ? 'book' : 'books'}</span>
        </div>

        {wishlist.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">❤️</div>
            <h3>Your wishlist is empty</h3>
            <p>Save books you love to your wishlist and come back to them anytime.</p>
            <Link to="/books" className="btn btn-primary btn-lg">Browse Books</Link>
          </div>
        ) : (
          <div className="wishlist-grid">
            {wishlist.map((book, i) => {
              const price = book.discountedPrice || book.price;
              const hasDiscount = book.discountedPrice && book.discountedPrice < book.price;
              return (
                <div key={book._id} className="wishlist-card animate-up" style={{ animationDelay: `${i * 0.07}s` }}>
                  <button className="wishlist-remove" onClick={() => removeFromWishlist(book._id)} title="Remove from wishlist">✕</button>
                  <Link to={`/books/${book._id}`} className="wishlist-cover-wrap">
                    <img
                      src={book.coverImage || 'https://via.placeholder.com/200x300/f0e8d8/8b6b3d?text=📚'}
                      alt={book.title}
                      className="wishlist-cover"
                    />
                  </Link>
                  <div className="wishlist-info">
                    <span className="wishlist-genre">{book.genre}</span>
                    <Link to={`/books/${book._id}`} className="wishlist-title">{book.title}</Link>
                    <p className="wishlist-author">by {book.author}</p>
                    <div className="wishlist-rating">
                      {[1,2,3,4,5].map(n => (
                        <span key={n} style={{ color: n <= Math.round(book.ratings?.average || 0) ? 'var(--gold)' : 'var(--border)', fontSize: 12 }}>★</span>
                      ))}
                      <span style={{ fontSize: 11, color: 'var(--ink-light)', opacity: 0.6 }}>({book.ratings?.count || 0})</span>
                    </div>
                    <div className="wishlist-footer">
                      <div className="wishlist-price">
                        <span className="price-current">₹{price.toFixed(0)}</span>
                        {hasDiscount && <span className="price-original">₹{book.price.toFixed(0)}</span>}
                      </div>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => { addToCart(book); }}
                        disabled={book.stock === 0}
                      >
                        {book.stock === 0 ? 'Out of Stock' : '🛒 Add to Cart'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
