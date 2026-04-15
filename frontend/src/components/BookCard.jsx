import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './BookCard.css';

function StarRating({ rating = 0 }) {
  return (
    <div className="stars">
      {[1, 2, 3, 4, 5].map(n => (
        <span key={n} style={{ color: n <= Math.round(rating) ? 'var(--gold)' : 'var(--border)', fontSize: 13 }}>★</span>
      ))}
    </div>
  );
}

export default function BookCard({ book, style }) {
  const { addToCart } = useCart();
  const price = book.discountedPrice || book.price;
  const hasDiscount = book.discountedPrice && book.discountedPrice < book.price;
  const discountPct = hasDiscount ? Math.round((1 - book.discountedPrice / book.price) * 100) : 0;

  return (
    <div className="book-card" style={style}>
      <Link to={`/books/${book._id}`} className="book-cover-wrap">
        <img
          src={book.coverImage || 'https://via.placeholder.com/260x380/f0e8d8/8b6b3d?text=📚'}
          alt={book.title}
          className="book-cover"
          loading="lazy"
        />
        <div className="book-overlay">
          <span>View Details →</span>
        </div>
        <div className="book-badges">
          {book.bestseller && <span className="badge badge-gold">Bestseller</span>}
          {book.newArrival && <span className="badge badge-green">New</span>}
          {hasDiscount && <span className="badge badge-red">-{discountPct}%</span>}
          {book.stock === 0 && <span className="badge badge-red">Out of Stock</span>}
        </div>
      </Link>

      <div className="book-info">
        <div className="book-genre">{book.genre}</div>
        <Link to={`/books/${book._id}`} className="book-title">{book.title}</Link>
        <div className="book-author">by {book.author}</div>

        <div className="book-rating">
          <StarRating rating={book.ratings?.average} />
          <span className="rating-count">({book.ratings?.count || 0})</span>
        </div>

        <div className="book-footer">
          <div className="book-price">
            <span className="price-current">₹{price.toFixed(0)}</span>
            {hasDiscount && <span className="price-original">₹{book.price.toFixed(0)}</span>}
          </div>
          <button
            className="add-btn"
            onClick={() => addToCart(book)}
            disabled={book.stock === 0}
            title={book.stock === 0 ? 'Out of stock' : 'Add to cart'}
          >
            {book.stock === 0 ? '—' : '+ Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}

export { StarRating };
