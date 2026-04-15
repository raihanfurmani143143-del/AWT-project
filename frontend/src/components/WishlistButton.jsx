import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../hooks/useBooks';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import './WishlistButton.css';

export default function WishlistButton({ bookId, size = 'md' }) {
  const { user } = useAuth();
  const { isInWishlist, toggle } = useWishlist();
  const navigate = useNavigate();
  const saved = isInWishlist(bookId);

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error('Sign in to save to wishlist');
      navigate('/login');
      return;
    }
    await toggle(bookId);
    toast.success(saved ? 'Removed from wishlist' : 'Saved to wishlist ❤️');
  };

  return (
    <button
      className={`wishlist-btn wishlist-btn-${size} ${saved ? 'saved' : ''}`}
      onClick={handleClick}
      title={saved ? 'Remove from wishlist' : 'Save to wishlist'}
      aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
    >
      {saved ? '❤️' : '🤍'}
    </button>
  );
}
