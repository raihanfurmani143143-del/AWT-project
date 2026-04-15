import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import BookCard from '../components/BookCard';
import './Home.css';

const GENRES = ['Fiction', 'Non-Fiction', 'Science', 'History', 'Biography', 'Fantasy', 'Mystery', 'Self-Help', 'Technology', 'Children'];
const GENRE_ICONS = { Fiction: '🌟', 'Non-Fiction': '📖', Science: '🔬', History: '🏛️', Biography: '👤', Fantasy: '🐉', Mystery: '🔍', 'Self-Help': '💪', Technology: '💻', Children: '🧸' };

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const [f, b, n] = await Promise.all([
          api.get('/books?featured=true&limit=4'),
          api.get('/books?bestseller=true&limit=8'),
          api.get('/books?newArrival=true&limit=4'),
        ]);
        setFeatured(f.data.books);
        setBestsellers(b.data.books);
        setNewArrivals(n.data.books);
      } finally {
        setLoading(false);
      }
    };
    fetchBooks();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/books?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-bg" />
        <div className="container">
          <div className="hero-content">
            <div className="hero-badge animate-up">✦ Curated Book Collection</div>
            <h1 className="hero-title animate-up" style={{ animationDelay: '0.1s' }}>
              Find Your Next<br />
              <em>Great Read</em>
            </h1>
            <p className="hero-subtitle animate-up" style={{ animationDelay: '0.2s' }}>
              Thousands of books across every genre. From timeless classics to contemporary masterpieces — your story starts here.
            </p>
            <form className="hero-search animate-up" style={{ animationDelay: '0.3s' }} onSubmit={handleSearch}>
              <input
                type="text"
                placeholder="Search by title, author, or genre..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-gold btn-lg">Search</button>
            </form>
            <div className="hero-stats animate-up" style={{ animationDelay: '0.4s' }}>
              <div className="stat"><strong>10,000+</strong><span>Books</span></div>
              <div className="stat-div" />
              <div className="stat"><strong>500+</strong><span>Authors</span></div>
              <div className="stat-div" />
              <div className="stat"><strong>50+</strong><span>Genres</span></div>
            </div>
          </div>
          <div className="hero-visual animate-up" style={{ animationDelay: '0.2s' }}>
            <div className="hero-books">
              {['📚', '📗', '📕', '📘', '📙'].map((e, i) => (
                <div key={i} className="hero-book-float" style={{ animationDelay: `${i * 0.2}s` }}>{e}</div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Genres */}
      <section className="section-sm genres-section">
        <div className="container">
          <div className="genre-scroll">
            {GENRES.map(g => (
              <Link key={g} to={`/books?genre=${encodeURIComponent(g)}`} className="genre-chip">
                <span>{GENRE_ICONS[g]}</span> {g}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="divider-gold" style={{ maxWidth: 1280, margin: '0 auto' }} />

      {/* Featured */}
      {featured.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <div>
                <h2 className="section-title">Featured Books</h2>
                <p className="section-subtitle">Handpicked by our editors for exceptional reading</p>
              </div>
              <Link to="/books?featured=true" className="btn btn-outline btn-sm">View All →</Link>
            </div>
            <div className="books-grid books-grid-4">
              {featured.map((b, i) => <BookCard key={b._id} book={b} style={{ animationDelay: `${i * 0.1}s` }} />)}
            </div>
          </div>
        </section>
      )}

      {/* Banner */}
      <section className="promo-banner">
        <div className="container">
          <div className="promo-inner">
            <div>
              <h3>Free Shipping on Orders Over ₹500</h3>
              <p>Delivered straight to your doorstep. No hidden charges.</p>
            </div>
            <Link to="/books" className="btn btn-gold btn-lg">Shop Now</Link>
          </div>
        </div>
      </section>

      {/* Bestsellers */}
      {bestsellers.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <div>
                <h2 className="section-title">Bestsellers</h2>
                <p className="section-subtitle">Books readers can't stop talking about</p>
              </div>
              <Link to="/books?bestseller=true" className="btn btn-outline btn-sm">View All →</Link>
            </div>
            <div className="books-grid books-grid-4">
              {bestsellers.slice(0, 8).map((b, i) => <BookCard key={b._id} book={b} style={{ animationDelay: `${i * 0.08}s` }} />)}
            </div>
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="section" style={{ background: 'var(--parchment-dark)', margin: '0 -24px', padding: '80px 24px' }}>
          <div className="container" style={{ maxWidth: 1280 }}>
            <div className="section-header">
              <div>
                <h2 className="section-title">New Arrivals</h2>
                <p className="section-subtitle">Fresh off the shelves — just for you</p>
              </div>
              <Link to="/books?newArrival=true" className="btn btn-outline btn-sm">View All →</Link>
            </div>
            <div className="books-grid books-grid-4">
              {newArrivals.map((b, i) => <BookCard key={b._id} book={b} style={{ animationDelay: `${i * 0.1}s` }} />)}
            </div>
          </div>
        </section>
      )}

      {/* Trust */}
      <section className="section-sm trust-section">
        <div className="container">
          <div className="trust-grid">
            {[
              { icon: '🚚', title: 'Fast Delivery', desc: '2–5 business days nationwide' },
              { icon: '🔒', title: 'Secure Payments', desc: '100% safe & encrypted checkout' },
              { icon: '↩️', title: 'Easy Returns', desc: '7-day hassle-free returns' },
              { icon: '🎧', title: '24/7 Support', desc: 'We\'re here whenever you need us' },
            ].map(item => (
              <div key={item.title} className="trust-card">
                <span className="trust-icon">{item.icon}</span>
                <h4>{item.title}</h4>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
