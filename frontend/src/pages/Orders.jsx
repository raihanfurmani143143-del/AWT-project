import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './Orders.css';

const STATUS_META = {
  processing:  { label: 'Processing',  color: '#b07d2a', bg: 'var(--gold-pale)',     icon: '⏳' },
  confirmed:   { label: 'Confirmed',   color: 'var(--sage)', bg: '#e8f5e9',          icon: '✅' },
  shipped:     { label: 'Shipped',     color: '#1565c0',  bg: '#e3f2fd',             icon: '🚚' },
  delivered:   { label: 'Delivered',   color: 'var(--sage)', bg: '#e8f5e9',          icon: '📦' },
  cancelled:   { label: 'Cancelled',   color: 'var(--rust)', bg: '#ffeaea',          icon: '✕' },
};

export function OrdersList() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/my').then(r => setOrders(r.data.orders)).finally(() => setLoading(false));
  }, []);

  if (!user) return <div className="orders-page"><div className="container"><div className="empty-state"><h3>Please sign in</h3><Link to="/login" className="btn btn-primary">Sign In</Link></div></div></div>;

  if (loading) return <div className="orders-page page-loader"><div className="spinner" /></div>;

  return (
    <div className="orders-page">
      <div className="container">
        <h1 className="page-title">My Orders</h1>
        {orders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <h3>No orders yet</h3>
            <p>Start shopping to see your orders here</p>
            <Link to="/books" className="btn btn-primary">Browse Books</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map(order => {
              const meta = STATUS_META[order.orderStatus] || STATUS_META.processing;
              return (
                <Link key={order._id} to={`/orders/${order._id}`} className="order-card">
                  <div className="order-card-top">
                    <div>
                      <div className="order-id">Order #{order._id.slice(-8).toUpperCase()}</div>
                      <div className="order-date">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                    </div>
                    <div className="order-status-badge" style={{ color: meta.color, background: meta.bg }}>
                      {meta.icon} {meta.label}
                    </div>
                  </div>
                  <div className="order-items-preview">
                    {order.items.slice(0, 3).map(item => (
                      <img key={item._id} src={item.book?.coverImage || item.coverImage || 'https://via.placeholder.com/48x64?text=📚'} alt={item.title} className="order-thumb" />
                    ))}
                    {order.items.length > 3 && <div className="order-more-items">+{order.items.length - 3}</div>}
                  </div>
                  <div className="order-card-bottom">
                    <span>{order.items.length} item{order.items.length !== 1 ? 's' : ''}</span>
                    <span className="order-total">₹{order.total.toFixed(0)}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    api.get(`/orders/${id}`).then(r => setOrder(r.data.order)).finally(() => setLoading(false));
  }, [id]);

  const cancelOrder = async () => {
    if (!window.confirm('Cancel this order?')) return;
    setCancelling(true);
    try {
      const r = await api.put(`/orders/${id}/cancel`);
      setOrder(r.data.order);
      toast.success('Order cancelled');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    } finally { setCancelling(false); }
  };

  if (loading) return <div className="orders-page page-loader"><div className="spinner" /></div>;
  if (!order) return <div className="orders-page container"><div className="empty-state"><h3>Order not found</h3><Link to="/orders" className="btn btn-primary">My Orders</Link></div></div>;

  const meta = STATUS_META[order.orderStatus] || STATUS_META.processing;

  const STEPS = ['processing', 'confirmed', 'shipped', 'delivered'];
  const currentStepIdx = order.orderStatus === 'cancelled' ? -1 : STEPS.indexOf(order.orderStatus);

  return (
    <div className="orders-page">
      <div className="container">
        <div className="order-detail-header">
          <Link to="/orders" className="back-link">← My Orders</Link>
          <h1>Order <span>#{order._id.slice(-8).toUpperCase()}</span></h1>
          <p className="order-detail-date">Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>

        <div className="order-detail-layout">
          <div className="order-detail-main">
            {/* Status tracker */}
            {order.orderStatus !== 'cancelled' && (
              <div className="order-tracker">
                <h3>Order Status</h3>
                <div className="tracker-steps">
                  {STEPS.map((s, i) => {
                    const sm = STATUS_META[s];
                    const done = i <= currentStepIdx;
                    return (
                      <div key={s} className={`tracker-step ${done ? 'done' : ''}`}>
                        <div className="tracker-dot">{done ? '✓' : i + 1}</div>
                        <span>{sm.label}</span>
                        {i < STEPS.length - 1 && <div className="tracker-line" />}
                      </div>
                    );
                  })}
                </div>
                {order.trackingNumber && <p className="tracking-num">Tracking: <strong>{order.trackingNumber}</strong></p>}
              </div>
            )}

            {order.orderStatus === 'cancelled' && (
              <div className="cancelled-banner">✕ This order has been cancelled</div>
            )}

            {/* Items */}
            <div className="order-items-card">
              <h3>Items Ordered</h3>
              {order.items.map(item => (
                <div key={item._id} className="order-item-row">
                  <img src={item.book?.coverImage || item.coverImage || 'https://via.placeholder.com/56x80?text=📚'} alt={item.title || item.book?.title} />
                  <div className="order-item-info">
                    <Link to={`/books/${item.book?._id || item.book}`} className="order-item-title">{item.title || item.book?.title}</Link>
                    <div className="order-item-qty">Quantity: {item.quantity}</div>
                  </div>
                  <div className="order-item-price">
                    <div>₹{item.price.toFixed(0)}</div>
                    <div className="order-item-subtotal">₹{(item.price * item.quantity).toFixed(0)}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Shipping */}
            <div className="order-info-card">
              <h3>Shipping Address</h3>
              <p>{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.street}</p>
              <p>{order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.zip}</p>
              <p>{order.shippingAddress.country}</p>
              {order.shippingAddress.phone && <p>📞 {order.shippingAddress.phone}</p>}
            </div>

            {['processing', 'confirmed'].includes(order.orderStatus) && (
              <button className="btn btn-danger" onClick={cancelOrder} disabled={cancelling}>
                {cancelling ? 'Cancelling...' : '✕ Cancel Order'}
              </button>
            )}
          </div>

          <div className="order-detail-sidebar">
            <div className="order-summary-card">
              <h3>Payment Summary</h3>
              <div className="summary-line"><span>Subtotal</span><span>₹{order.subtotal.toFixed(0)}</span></div>
              <div className="summary-line"><span>Shipping</span><span>{order.shippingCost === 0 ? <span style={{ color: 'var(--sage)' }}>FREE</span> : `₹${order.shippingCost}`}</span></div>
              {order.discount > 0 && <div className="summary-line"><span>Discount</span><span style={{ color: 'var(--sage)' }}>−₹{order.discount}</span></div>}
              <div className="divider" />
              <div className="summary-total"><span>Total</span><span>₹{order.total.toFixed(0)}</span></div>
              <div className="divider" style={{ marginTop: 20 }} />
              <div className="summary-line" style={{ marginTop: 8 }}>
                <span>Payment</span>
                <span>{{ cod: 'Cash on Delivery', stripe: 'Card', paypal: 'PayPal' }[order.paymentMethod]}</span>
              </div>
              <div className="summary-line">
                <span>Status</span>
                <span style={{ color: meta.color, fontWeight: 600 }}>{meta.icon} {meta.label}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
