import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './Cart.css';

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, cartTotal, cartCount, shippingCost, clearCart } = useCart();

  if (cart.length === 0) return (
    <div className="cart-page">
      <div className="container">
        <div className="empty-state">
          <div className="empty-icon">🛒</div>
          <h3>Your cart is empty</h3>
          <p>Add some books to get started</p>
          <Link to="/books" className="btn btn-primary btn-lg">Browse Books</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="cart-page">
      <div className="container">
        <div className="cart-header">
          <h1>Shopping Cart <span>({cartCount} {cartCount === 1 ? 'item' : 'items'})</span></h1>
          <button className="btn btn-outline btn-sm" onClick={clearCart}>Clear Cart</button>
        </div>

        <div className="cart-layout">
          <div className="cart-items">
            {cart.map(item => {
              const price = item.discountedPrice || item.price;
              return (
                <div key={item._id} className="cart-item">
                  <Link to={`/books/${item._id}`}>
                    <img src={item.coverImage || 'https://via.placeholder.com/80x120?text=📚'} alt={item.title} className="cart-item-img" />
                  </Link>
                  <div className="cart-item-info">
                    <Link to={`/books/${item._id}`} className="cart-item-title">{item.title}</Link>
                    <p className="cart-item-author">by {item.author}</p>
                    <span className="tag">{item.genre}</span>
                  </div>
                  <div className="cart-item-controls">
                    <div className="qty-control">
                      <button onClick={() => updateQuantity(item._id, item.quantity - 1)}>−</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item._id, item.quantity + 1)} disabled={item.quantity >= item.stock}>+</button>
                    </div>
                    <div className="cart-item-price">₹{(price * item.quantity).toFixed(0)}</div>
                    {item.quantity > 1 && <div className="cart-item-unit">₹{price.toFixed(0)} each</div>}
                    <button className="remove-btn" onClick={() => removeFromCart(item._id)} title="Remove">✕</button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>
            <div className="summary-line"><span>Subtotal ({cartCount} items)</span><span>₹{cartTotal.toFixed(0)}</span></div>
            <div className="summary-line"><span>Shipping</span><span>{shippingCost === 0 ? <span style={{ color: 'var(--sage)' }}>FREE</span> : `₹${shippingCost}`}</span></div>
            {shippingCost > 0 && (
              <p className="shipping-hint">Add ₹{(500 - cartTotal).toFixed(0)} more for free shipping!</p>
            )}
            <div className="divider" />
            <div className="summary-total"><span>Total</span><span>₹{(cartTotal + shippingCost).toFixed(0)}</span></div>
            <Link to="/checkout" className="btn btn-gold btn-lg" style={{ width: '100%', justifyContent: 'center', marginTop: 20 }}>
              Proceed to Checkout →
            </Link>
            <Link to="/books" className="btn btn-outline btn-sm" style={{ width: '100%', justifyContent: 'center', marginTop: 10 }}>
              Continue Shopping
            </Link>
            <div className="secure-badge">🔒 Secure & encrypted checkout</div>
          </div>
        </div>
      </div>
    </div>
  );
}
