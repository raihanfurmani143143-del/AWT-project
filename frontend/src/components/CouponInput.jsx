import { useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './CouponInput.css';

export default function CouponInput({ subtotal, onApply, appliedCoupon }) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    try {
      const res = await api.post('/coupons/validate', { code, subtotal });
      onApply({ code: res.data.code, discount: res.data.discount, message: res.data.message });
      toast.success(res.data.message);
      setCode('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = () => {
    onApply(null);
    toast.success('Coupon removed');
  };

  if (appliedCoupon) {
    return (
      <div className="coupon-applied">
        <div className="coupon-applied-info">
          <span className="coupon-tag">🎟️ {appliedCoupon.code}</span>
          <span className="coupon-saving">−₹{appliedCoupon.discount} saved</span>
        </div>
        <button className="coupon-remove" onClick={handleRemove} type="button">Remove</button>
      </div>
    );
  }

  return (
    <form className="coupon-form" onSubmit={handleApply}>
      <div className="coupon-input-wrap">
        <input
          type="text"
          placeholder="Coupon code"
          value={code}
          onChange={e => setCode(e.target.value.toUpperCase())}
          maxLength={20}
        />
        <button type="submit" className="btn btn-outline btn-sm" disabled={loading || !code.trim()}>
          {loading ? '...' : 'Apply'}
        </button>
      </div>
    </form>
  );
}
