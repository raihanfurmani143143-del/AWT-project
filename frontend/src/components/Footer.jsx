import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logo">📚 BookShelf</div>
            <p>Your curated destination for discovering great books. Every story deserves a reader.</p>
            <div className="footer-socials">
              <a href="#" aria-label="Twitter">𝕏</a>
              <a href="#" aria-label="Instagram">📷</a>
              <a href="#" aria-label="Facebook">f</a>
            </div>
          </div>
          <div className="footer-col">
            <h4>Browse</h4>
            <Link to="/books">All Books</Link>
            <Link to="/books?genre=Fiction">Fiction</Link>
            <Link to="/books?genre=Non-Fiction">Non-Fiction</Link>
            <Link to="/books?genre=Science">Science</Link>
            <Link to="/books?bestseller=true">Bestsellers</Link>
            <Link to="/books?newArrival=true">New Arrivals</Link>
          </div>
          <div className="footer-col">
            <h4>Account</h4>
            <Link to="/login">Sign In</Link>
            <Link to="/register">Create Account</Link>
            <Link to="/orders">My Orders</Link>
            <Link to="/wishlist">Wishlist</Link>
            <Link to="/profile">Profile</Link>
          </div>
          <div className="footer-col">
            <h4>Support</h4>
            <a href="#">Help Center</a>
            <a href="#">Shipping Info</a>
            <a href="#">Returns</a>
            <a href="#">Contact Us</a>
            <a href="#">Privacy Policy</a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} BookShelf. All rights reserved.</p>
          <p>Free shipping on orders over ₹500 🎉</p>
        </div>
      </div>
    </footer>
  );
}
