import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/books?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false); setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    setDropOpen(false);
    window.location.href = '/login';
  };

  return (
    <>
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="nav-inner">
          <Link to="/" className="nav-logo">
            <span className="logo-icon">📚</span>
            <span className="logo-text">BookShelf</span>
          </Link>

          <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
            <NavLink to="/" end onClick={() => setMenuOpen(false)}>Home</NavLink>
            <NavLink to="/books" onClick={() => setMenuOpen(false)}>Browse</NavLink>
            <NavLink to="/about" onClick={() => setMenuOpen(false)}>About</NavLink>
          </div>

          <div className="nav-actions">
            <button className="nav-btn icon-btn" onClick={() => setSearchOpen(!searchOpen)}>🔍</button>

            <Link to="/cart" className="nav-btn icon-btn cart-btn">
              🛒
              {cartCount > 0 && <span className="notif-dot">{cartCount}</span>}
            </Link>

            {user ? (
              /* ── Profile button — shows when logged in ── */
              <div className="user-menu" ref={dropRef}>
                <button className="profile-trigger" onClick={() => setDropOpen(o => !o)}>
                  <div className="profile-avatar">
                    {user.avatar
                      ? <img src={user.avatar} alt={user.name} />
                      : <span>{user.name[0].toUpperCase()}</span>}
                  </div>
                  <div className="profile-info">
                    <span className="profile-name">{user.name.split(' ')[0]}</span>
                    <span className="profile-role">{user.role === 'admin' ? '⚙️ Admin' : '👤 Member'}</span>
                  </div>
                  <span className="profile-caret">{dropOpen ? '▴' : '▾'}</span>
                </button>

                {dropOpen && (
                  <div className="user-dropdown">
                    <div className="dropdown-header">
                      <div className="dh-avatar">{user.name[0].toUpperCase()}</div>
                      <div>
                        <div className="dh-name">{user.name}</div>
                        <div className="dh-email">{user.email}</div>
                        <span className={`dh-badge ${user.role === 'admin' ? 'badge-gold' : 'badge-green'}`}>
                          {user.role === 'admin' ? '⚙️ Admin' : '👤 Member'}
                        </span>
                      </div>
                    </div>
                    <div className="dropdown-divider" />
                    {user.role === 'admin' ? (
                      <>
                        <Link to="/admin" className="dropdown-item" onClick={() => setDropOpen(false)}>
                          ⚙️ Admin Dashboard
                        </Link>
                        <Link to="/admin" className="dropdown-item" onClick={() => setDropOpen(false)}>
                          📚 Manage Books
                        </Link>
                      </>
                    ) : (
                      <>
                        <Link to="/profile" className="dropdown-item" onClick={() => setDropOpen(false)}>👤 My Profile</Link>
                        <Link to="/orders" className="dropdown-item" onClick={() => setDropOpen(false)}>📦 My Orders</Link>
                        <Link to="/wishlist" className="dropdown-item" onClick={() => setDropOpen(false)}>❤️ Wishlist</Link>
                        <Link to="/cart" className="dropdown-item" onClick={() => setDropOpen(false)}>🛒 My Cart {cartCount > 0 && `(${cartCount})`}</Link>
                      </>
                    )}
                    <div className="dropdown-divider" />
                    <button className="dropdown-item logout" onClick={handleLogout}>🚪 Sign Out</button>
                  </div>
                )}
              </div>
            ) : (
              /* ── Auth buttons — shows when not logged in ── */
              <div className="auth-btns">
                <Link to="/login" className="btn btn-outline btn-sm">Sign In</Link>
                <Link to="/register" className="btn btn-gold btn-sm">Join Free</Link>
              </div>
            )}

            <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
              <span className={menuOpen ? 'open' : ''} />
              <span className={menuOpen ? 'open' : ''} />
              <span className={menuOpen ? 'open' : ''} />
            </button>
          </div>
        </div>
      </nav>

      {searchOpen && (
        <div className="search-overlay" onClick={() => setSearchOpen(false)}>
          <div className="search-box" onClick={e => e.stopPropagation()}>
            <form onSubmit={handleSearch}>
              <span className="search-icon">🔍</span>
              <input autoFocus type="text" placeholder="Search books, authors, genres..."
                value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              <button type="submit" className="btn btn-primary btn-sm">Search</button>
            </form>
            <button className="search-close" onClick={() => setSearchOpen(false)}>✕</button>
          </div>
        </div>
      )}
    </>
  );
}
