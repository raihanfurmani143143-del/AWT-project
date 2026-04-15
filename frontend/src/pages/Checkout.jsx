import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './Checkout.css';

const STEPS = ['Shipping', 'Payment', 'Review'];

export default function Checkout() {
  const { cart, cartTotal, shippingCost, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [placing, setPlacing] = useState(false);

  const [shipping, setShipping] = useState({
    fullName: user?.name || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    country: user?.address?.country || 'India',
    zip: user?.address?.zip || '',
    phone: '',
  });
  const [payment, setPayment] = useState('cod');

  if (!user) return (
    <div className="checkout-page"><div className="container">
      <div className="empty-state">
        <h3>Please sign in to checkout</h3>
        <Link to="/login" state={{ from: '/checkout' }} className="btn btn-primary">Sign In</Link>
      </div>
    </div></div>
  );
  if (cart.length === 0) return (
    <div className="checkout-page"><div className="container">
      <div className="empty-state">
        <div className="empty-icon">🛒</div>
        <h3>Your cart is empty</h3>
        <Link to="/books" className="btn btn-primary">Browse Books</Link>
      </div>
    </div></div>
  );

  const handlePlaceOrder = async () => {
    setPlacing(true);
    try {
      const res = await api.post('/orders', {
        items: cart.map(i => ({ book: i._id, quantity: i.quantity })),
        shippingAddress: shipping,
        paymentMethod: payment,
      });
      clearCart();
      toast.success('Order placed successfully! 🎉');
      navigate(`/orders/${res.data.order._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  const total = cartTotal + shippingCost;

  return (
    <div className="checkout-page">
      <div className="container">
        <h1 className="checkout-title">Checkout</h1>

        {/* Stepper */}
        <div className="stepper">
          {STEPS.map((s, i) => (
            <div key={s} className={`step ${i === step ? 'active' : ''} ${i < step ? 'done' : ''}`}>
              <div className="step-num">{i < step ? '✓' : i + 1}</div>
              <span>{s}</span>
              {i < STEPS.length - 1 && <div className="step-line" />}
            </div>
          ))}
        </div>

        <div className="checkout-layout">
          <div className="checkout-main">
            {/* Step 0: Shipping */}
            {step === 0 && (
              <div className="checkout-card animate-up">
                <h2>Shipping Address</h2>
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input value={shipping.fullName} onChange={e => setShipping(p => ({ ...p, fullName: e.target.value }))} placeholder="John Doe" required />
                  </div>
                  <div className="form-group">
                    <label>Phone Number</label>
                    <input value={shipping.phone} onChange={e => setShipping(p => ({ ...p, phone: e.target.value }))} placeholder="+91 9876543210" />
                  </div>
                </div>
                <div className="form-group">
                  <label>Street Address *</label>
                  <input value={shipping.street} onChange={e => setShipping(p => ({ ...p, street: e.target.value }))} placeholder="House No., Street, Area" required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>City *</label>
                    <input value={shipping.city} onChange={e => setShipping(p => ({ ...p, city: e.target.value }))} placeholder="Mumbai" required />
                  </div>
                  <div className="form-group">
                    <label>State *</label>
                    <input value={shipping.state} onChange={e => setShipping(p => ({ ...p, state: e.target.value }))} placeholder="Maharashtra" required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>PIN Code *</label>
                    <input value={shipping.zip} onChange={e => setShipping(p => ({ ...p, zip: e.target.value }))} placeholder="400001" required />
                  </div>
                  <div className="form-group">
                    <label>Country</label>
                    <input value={shipping.country} onChange={e => setShipping(p => ({ ...p, country: e.target.value }))} placeholder="India" />
                  </div>
                </div>
                <button
                  className="btn btn-primary btn-lg"
                  onClick={() => {
                    if (!shipping.fullName || !shipping.street || !shipping.city || !shipping.state || !shipping.zip) {
                      return toast.error('Please fill all required fields');
                    }
                    setStep(1);
                  }}
                >Continue to Payment →</button>
              </div>
            )}

            {/* Step 1: Payment */}
            {step === 1 && (
              <div className="checkout-card animate-up">
                <h2>Payment Method</h2>
                <div className="payment-options">
                  {[
                    { value: 'cod', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when your order arrives' },
                    { value: 'stripe', label: 'Credit / Debit Card', icon: '💳', desc: 'Secure payment via Stripe' },
                    { value: 'paypal', label: 'PayPal', icon: '🅿️', desc: 'Fast & secure PayPal checkout' },
                  ].map(opt => (
                    <label key={opt.value} className={`payment-opt ${payment === opt.value ? 'selected' : ''}`}>
                      <input type="radio" name="payment" value={opt.value} checked={payment === opt.value} onChange={() => setPayment(opt.value)} />
                      <span className="payment-icon">{opt.icon}</span>
                      <div>
                        <div className="payment-label">{opt.label}</div>
                        <div className="payment-desc">{opt.desc}</div>
                      </div>
                      {payment === opt.value && <span className="payment-check">✓</span>}
                    </label>
                  ))}
                </div>
                {payment === 'stripe' && (
                  <div className="card-inputs">
                    <p className="card-note">🔒 Card details are handled securely by Stripe (demo mode)</p>
                    <div className="form-group"><label>Card Number</label><input placeholder="4242 4242 4242 4242" /></div>
                    <div className="form-row">
                      <div className="form-group"><label>Expiry</label><input placeholder="MM/YY" /></div>
                      <div className="form-group"><label>CVV</label><input placeholder="123" /></div>
                    </div>
                  </div>
                )}
                <div className="step-btns">
                  <button className="btn btn-outline" onClick={() => setStep(0)}>← Back</button>
                  <button className="btn btn-primary btn-lg" onClick={() => setStep(2)}>Review Order →</button>
                </div>
              </div>
            )}

            {/* Step 2: Review */}
            {step === 2 && (
              <div className="checkout-card animate-up">
                <h2>Review Your Order</h2>
                <div className="review-section">
                  <h3>Shipping To</h3>
                  <p>{shipping.fullName}</p>
                  <p>{shipping.street}, {shipping.city}, {shipping.state} - {shipping.zip}</p>
                  {shipping.phone && <p>📞 {shipping.phone}</p>}
                </div>
                <div className="review-section">
                  <h3>Payment</h3>
                  <p>{{ cod: '💵 Cash on Delivery', stripe: '💳 Credit/Debit Card', paypal: '🅿️ PayPal' }[payment]}</p>
                </div>
                <div className="review-section">
                  <h3>Items ({cart.length})</h3>
                  {cart.map(item => (
                    <div key={item._id} className="review-item">
                      <img src={item.coverImage} alt={item.title} />
                      <div>
                        <div className="review-item-title">{item.title}</div>
                        <div className="review-item-meta">by {item.author} · Qty: {item.quantity}</div>
                      </div>
                      <span className="review-item-price">₹{((item.discountedPrice || item.price) * item.quantity).toFixed(0)}</span>
                    </div>
                  ))}
                </div>
                <div className="step-btns">
                  <button className="btn btn-outline" onClick={() => setStep(1)}>← Back</button>
                  <button className="btn btn-gold btn-lg" onClick={handlePlaceOrder} disabled={placing}>
                    {placing ? 'Placing Order...' : `🎉 Place Order — ₹${total.toFixed(0)}`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order summary sidebar */}
          <div className="checkout-sidebar">
            <div className="checkout-summary">
              <h3>Order Summary</h3>
              {cart.map(item => (
                <div key={item._id} className="summary-item">
                  <span className="summary-item-name">{item.title} <span className="summary-qty">×{item.quantity}</span></span>
                  <span>₹{((item.discountedPrice || item.price) * item.quantity).toFixed(0)}</span>
                </div>
              ))}
              <div className="divider" />
              <div className="summary-line"><span>Subtotal</span><span>₹{cartTotal.toFixed(0)}</span></div>
              <div className="summary-line">
                <span>Shipping</span>
                <span>{shippingCost === 0 ? <span style={{ color: 'var(--sage)' }}>FREE</span> : `₹${shippingCost}`}</span>
              </div>
              <div className="divider" />
              <div className="summary-total"><span>Total</span><span>₹{total.toFixed(0)}</span></div>
              <div className="secure-badge">🔒 Secure & encrypted</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
