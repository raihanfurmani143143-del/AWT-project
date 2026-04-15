import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './Profile.css';

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const { cartCount } = useCart();
  const [tab, setTab] = useState('profile');
  const [form, setForm] = useState({
    name: user?.name || '',
    address: {
      street:  user?.address?.street  || '',
      city:    user?.address?.city    || '',
      state:   user?.address?.state   || '',
      country: user?.address?.country || 'India',
      zip:     user?.address?.zip     || '',
    },
  });
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' });
  const [saving, setSaving] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/users/profile', { name: form.name, address: form.address });
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPass !== passwords.confirm) return toast.error('Passwords do not match');
    if (passwords.newPass.length < 6) return toast.error('Min 6 characters');
    setSaving(true);
    try {
      await api.put('/auth/update-password', { currentPassword: passwords.current, newPassword: passwords.newPass });
      toast.success('Password changed!');
      setPasswords({ current: '', newPass: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setSaving(false); }
  };

  return (
    <div className="profile-page">
      <div className="container">
        {/* Header */}
        <div className="profile-header">
          <div className="ph-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div className="ph-info">
            <h1>{user?.name}</h1>
            <p>{user?.email}</p>
            <div className="ph-meta">
              <span className="ph-badge">👤 Member</span>
              <span className="ph-stat">🛒 {cartCount} in cart</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="profile-tabs">
          {[
            { id: 'profile',  label: '👤 My Details' },
            { id: 'password', label: '🔒 Password' },
          ].map(t => (
            <button key={t.id} className={`ptab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Profile Details */}
        {tab === 'profile' && (
          <form className="pform animate-up" onSubmit={saveProfile}>
            <div className="pform-section">
              <h3>Personal Info</h3>
              <div className="pf-row">
                <div className="pf-group">
                  <label>Full Name</label>
                  <input value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))} required />
                </div>
                <div className="pf-group">
                  <label>Email (cannot change)</label>
                  <input value={user?.email} disabled />
                </div>
              </div>
            </div>
            <div className="pform-section">
              <h3>Shipping Address</h3>
              <div className="pf-group">
                <label>Street</label>
                <input value={form.address.street} placeholder="123 MG Road"
                  onChange={e => setForm(p => ({...p, address: {...p.address, street: e.target.value}}))} />
              </div>
              <div className="pf-row">
                <div className="pf-group">
                  <label>City</label>
                  <input value={form.address.city} placeholder="Mumbai"
                    onChange={e => setForm(p => ({...p, address: {...p.address, city: e.target.value}}))} />
                </div>
                <div className="pf-group">
                  <label>State</label>
                  <input value={form.address.state} placeholder="Maharashtra"
                    onChange={e => setForm(p => ({...p, address: {...p.address, state: e.target.value}}))} />
                </div>
              </div>
              <div className="pf-row">
                <div className="pf-group">
                  <label>Country</label>
                  <input value={form.address.country} placeholder="India"
                    onChange={e => setForm(p => ({...p, address: {...p.address, country: e.target.value}}))} />
                </div>
                <div className="pf-group">
                  <label>PIN Code</label>
                  <input value={form.address.zip} placeholder="400001"
                    onChange={e => setForm(p => ({...p, address: {...p.address, zip: e.target.value}}))} />
                </div>
              </div>
            </div>
            <div className="pform-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : '✓ Save Changes'}
              </button>
            </div>
          </form>
        )}

        {/* Password */}
        {tab === 'password' && (
          <form className="pform animate-up" onSubmit={changePassword}>
            <div className="pform-section">
              <h3>Change Password</h3>
              <div className="pf-group">
                <label>Current Password</label>
                <input type="password" value={passwords.current}
                  onChange={e => setPasswords(p => ({...p, current: e.target.value}))} required />
              </div>
              <div className="pf-row">
                <div className="pf-group">
                  <label>New Password</label>
                  <input type="password" value={passwords.newPass}
                    onChange={e => setPasswords(p => ({...p, newPass: e.target.value}))} required />
                </div>
                <div className="pf-group">
                  <label>Confirm New Password</label>
                  <input type="password" value={passwords.confirm}
                    onChange={e => setPasswords(p => ({...p, confirm: e.target.value}))} required />
                </div>
              </div>
            </div>
            <div className="pform-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Updating…' : '🔒 Update Password'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
