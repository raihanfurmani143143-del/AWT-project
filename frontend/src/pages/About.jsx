import { Link } from 'react-router-dom';
import './About.css';

export default function About() {
  return (
    <div className="about-page">
      {/* Hero Section */}
      <section className="about-hero">
        <div className="container">
          <h1>About BookShelf</h1>
          <p>Your curated destination for discovering great books and connecting with fellow readers.</p>
        </div>
      </section>

      {/* Our Story */}
      <section className="about-section">
        <div className="container">
          <div className="section-content">
            <div className="content-text">
              <h2>📚 Our Story</h2>
              <p>
                BookShelf was founded with a simple mission: to make quality books accessible to everyone 
                and to create a vibrant community of book lovers. We believe that every book has a story, 
                and every reader deserves to find their next favorite book.
              </p>
              <p>
                What started as a passion project has grown into a thriving online bookstore serving 
                thousands of readers across the country. We're committed to curating the finest selection 
                of books across all genres and connecting readers with stories that inspire, educate, and entertain.
              </p>
            </div>
            <div className="content-image">
              <div className="image-placeholder">📖</div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Mission */}
      <section className="about-section alt">
        <div className="container">
          <div className="section-content reverse">
            <div className="content-image">
              <div className="image-placeholder">🎯</div>
            </div>
            <div className="content-text">
              <h2>🎯 Our Mission</h2>
              <p>
                To democratize access to literature and foster a passionate community of readers by offering:
              </p>
              <ul className="mission-list">
                <li>✨ Curated collection of bestsellers and hidden gems</li>
                <li>💰 Competitive pricing with special offers and discounts</li>
                <li>🚚 Fast, reliable shipping across the country</li>
                <li>👥 A vibrant community for book lovers to connect and share</li>
                <li>📚 Expert recommendations and personalized suggestions</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="about-section">
        <div className="container">
          <h2 className="section-title">🌟 Why Choose BookShelf?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📚</div>
              <h3>Massive Selection</h3>
              <p>Explore thousands of books across all genres and categories, from classics to latest releases.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💎</div>
              <h3>Quality Assurance</h3>
              <p>Every book is carefully selected to ensure quality content and genuine editions.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🚀</div>
              <h3>Fast Delivery</h3>
              <p>Quick and reliable shipping to get your books to you when you need them.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💬</div>
              <h3>Community Reviews</h3>
              <p>Read authentic reviews from other readers and share your own thoughts.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🎁</div>
              <h3>Special Offers</h3>
              <p>Enjoy exclusive discounts, deals, and loyalty rewards for our valued customers.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💳</div>
              <h3>Secure Payment</h3>
              <p>Shop with confidence with our secure payment gateway and buyer protection.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Team/Values */}
      <section className="about-section alt">
        <div className="container">
          <h2 className="section-title">💫 Our Values</h2>
          <div className="values-grid">
            <div className="value-card">
              <h3>Passion for Reading</h3>
              <p>We're book lovers first, and it shows in everything we do.</p>
            </div>
            <div className="value-card">
              <h3>Customer First</h3>
              <p>Your satisfaction and experience are at the heart of our decisions.</p>
            </div>
            <div className="value-card">
              <h3>Quality & Integrity</h3>
              <p>We stand by genuine editions and honest reviews from real readers.</p>
            </div>
            <div className="value-card">
              <h3>Community Building</h3>
              <p>We believe in fostering connections between readers and authors.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="about-cta">
        <div className="container">
          <h2>Ready to Start Your Reading Journey?</h2>
          <p>Discover thousands of amazing books and join our community of passionate readers.</p>
          <Link to="/books" className="btn btn-gold btn-lg">Explore Books Now →</Link>
        </div>
      </section>
    </div>
  );
}
