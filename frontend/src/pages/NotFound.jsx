import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import './NotFound.css';

export default function NotFound() {
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(8);

  useEffect(() => {
    const t = setInterval(() => {
      setCountdown(n => {
        if (n <= 1) { clearInterval(t); navigate('/'); return 0; }
        return n - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [navigate]);

  return (
    <div className="notfound-page">
      <div className="notfound-inner animate-up">
        <div className="notfound-books">
          {'📚📖📕📗📘'.split('').filter(c => c.trim()).map((e, i) => (
            <span key={i} className="nf-book" style={{ animationDelay: `${i * 0.15}s` }}>{e}</span>
          ))}
        </div>

        <div className="notfound-404">404</div>
        <h1 className="notfound-title">Page Not Found</h1>
        <p className="notfound-sub">
          Looks like this page wandered off the shelf. Don't worry — there are thousands of other great books waiting for you.
        </p>

        <div className="notfound-actions">
          <Link to="/" className="btn btn-primary btn-lg">🏠 Go Home</Link>
          <Link to="/books" className="btn btn-gold btn-lg">📚 Browse Books</Link>
        </div>

        <p className="notfound-redirect">
          Redirecting to home in <strong>{countdown}</strong>s…
        </p>
      </div>
    </div>
  );
}
