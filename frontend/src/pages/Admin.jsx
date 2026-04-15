import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './Admin.css';

const GENRES = ['Fiction','Non-Fiction','Science','History','Biography','Fantasy','Mystery','Romance','Self-Help','Technology','Children','Other'];

const EMPTY = {
  title:'', author:'', description:'', price:'', discountedPrice:'',
  genre:'Fiction', language:'English', pages:'', publisher:'', isbn:'',
  coverImage:'', stock:10, featured:false, bestseller:false, newArrival:false,
};

const STATUS_COLORS = {
  processing:'#b07d2a', confirmed:'#4a6741',
  shipped:'#1565c0', delivered:'#2e7d32', cancelled:'#8b3a2a',
};

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [tab, setTab]   = useState('books');
  const [books, setBooks]   = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers]   = useState([]);
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(false);

  // Book form state
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId]     = useState(null);
  const [form, setForm]         = useState(EMPTY);
  const [saving, setSaving]     = useState(false);
  const [search, setSearch]     = useState('');

  useEffect(() => { loadTab(tab); }, [tab]);

  const loadTab = async (t) => {
    setLoading(true);
    try {
      if (t === 'overview') {
        const r = await api.get('/analytics/overview');
        setStats(r.data);
      }
      if (t === 'books') {
        const r = await api.get('/books?limit=100');
        setBooks(r.data.books);
      }
      if (t === 'orders') {
        const r = await api.get('/orders?limit=100');
        setOrders(r.data.orders);
      }
      if (t === 'users') {
        const r = await api.get('/users?limit=100');
        setUsers(r.data.users);
      }
    } catch { toast.error('Failed to load data'); }
    finally  { setLoading(false); }
  };

  // ── Book CRUD ──────────────────────────────────────────────────
  const openAdd = () => {
    setForm(EMPTY); setEditId(null); setShowForm(true);
    setTimeout(() => document.getElementById('book-form-top')?.scrollIntoView({ behavior:'smooth' }), 50);
  };

  const openEdit = (book) => {
    setForm({
      ...book,
      price: String(book.price),
      discountedPrice: book.discountedPrice ? String(book.discountedPrice) : '',
      pages: book.pages ? String(book.pages) : '',
    });
    setEditId(book._id); setShowForm(true);
    setTimeout(() => document.getElementById('book-form-top')?.scrollIntoView({ behavior:'smooth' }), 50);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        discountedPrice: form.discountedPrice ? Number(form.discountedPrice) : null,
        pages: form.pages ? Number(form.pages) : null,
        stock: Number(form.stock),
      };
      if (editId) {
        const r = await api.put(`/books/${editId}`, payload);
        setBooks(prev => prev.map(b => b._id === editId ? r.data.book : b));
        toast.success('Book updated!');
      } else {
        const r = await api.post('/books', payload);
        setBooks(prev => [r.data.book, ...prev]);
        toast.success('Book added!');
      }
      setShowForm(false); setForm(EMPTY); setEditId(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await api.delete(`/books/${id}`);
      setBooks(prev => prev.filter(b => b._id !== id));
      toast.success('Book deleted');
    } catch { toast.error('Delete failed'); }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { orderStatus: status });
      setOrders(prev => prev.map(o => o._id === id ? { ...o, orderStatus: status } : o));
      toast.success('Order updated');
    } catch { toast.error('Update failed'); }
  };

  const filteredBooks = books.filter(b =>
    !search || b.title.toLowerCase().includes(search.toLowerCase()) ||
    b.author.toLowerCase().includes(search.toLowerCase())
  );

  const s = stats?.stats;

  return (
    <div className="admin-page">
      {/* ── Sidebar ── */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span>📚</span>
          <div>
            <div className="brand-name">BookShelf</div>
            <div className="brand-role">Admin Panel</div>
          </div>
        </div>

        <div className="admin-user-card">
          <div className="auc-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div>
            <div className="auc-name">{user?.name}</div>
            <div className="auc-email">{user?.email}</div>
          </div>
        </div>

        <nav className="admin-nav">
          {[
            { id:'overview', icon:'📊', label:'Overview' },
            { id:'books',    icon:'📚', label:'Manage Books' },
            { id:'orders',   icon:'📦', label:'Orders' },
            { id:'users',    icon:'👥', label:'Users' },
          ].map(item => (
            <button
              key={item.id}
              className={`anav-btn ${tab === item.id ? 'active' : ''}`}
              onClick={() => setTab(item.id)}
            >
              <span className="anav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <a href="/" className="anav-btn" target="_blank" rel="noreferrer">
            <span className="anav-icon">🌐</span>
            <span>View Store</span>
          </a>
          <button className="anav-btn logout" onClick={() => { logout(); window.location.href = '/login'; }}>
            <span className="anav-icon">🚪</span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <div className="admin-main">

        {/* ── OVERVIEW ── */}
        {tab === 'overview' && (
          <div className="admin-section">
            <div className="section-head"><h2>Dashboard Overview</h2></div>
            {loading || !s ? <div className="admin-loader"><div className="spinner" /></div> : (
              <>
                <div className="stat-cards">
                  {[
                    { label:'Total Books',   val: s.totalBooks,   icon:'📚', color:'#c8973a' },
                    { label:'Total Orders',  val: s.totalOrders,  icon:'📦', color:'#4a6741' },
                    { label:'Total Users',   val: s.totalUsers,   icon:'👥', color:'#1565c0' },
                    { label:'Revenue',       val:`₹${Number(s.totalRevenue||0).toLocaleString('en-IN')}`, icon:'💰', color:'#8b3a2a' },
                  ].map(c => (
                    <div key={c.label} className="stat-card">
                      <div className="stat-card-icon" style={{ background: c.color+'18', color: c.color }}>{c.icon}</div>
                      <div>
                        <div className="stat-card-val">{c.val}</div>
                        <div className="stat-card-label">{c.label}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="overview-row">
                  <div className="ov-card">
                    <h3>Recent Orders</h3>
                    <div className="ov-list">
                      {(stats?.recentOrders || []).map(o => (
                        <div key={o._id} className="ov-row">
                          <div className="ov-avatar">{o.user?.name?.[0]?.toUpperCase() || '?'}</div>
                          <div className="ov-info">
                            <div className="ov-name">{o.user?.name || 'Guest'}</div>
                            <div className="ov-sub">#{o._id.slice(-6).toUpperCase()}</div>
                          </div>
                          <span className="status-pill" style={{ background: STATUS_COLORS[o.orderStatus]+'18', color: STATUS_COLORS[o.orderStatus] }}>
                            {o.orderStatus}
                          </span>
                          <strong>₹{o.total?.toFixed(0)}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="ov-card">
                    <h3>Books by Genre</h3>
                    <div className="genre-bars">
                      {(stats?.genreStats || []).map((g, i) => (
                        <div key={g._id} className="gbar-row">
                          <span className="gbar-label">{g._id}</span>
                          <div className="gbar-track">
                            <div className="gbar-fill" style={{ width:`${(g.count/Math.max(...(stats?.genreStats||[{count:1}]).map(x=>x.count)))*100}%` }} />
                          </div>
                          <span className="gbar-val">{g.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── BOOKS MANAGEMENT ── */}
        {tab === 'books' && (
          <div className="admin-section" id="book-form-top">
            <div className="section-head">
              <div>
                <h2>Manage Books</h2>
                <p className="section-sub">{books.length} books in catalogue</p>
              </div>
              <button className="btn-add" onClick={showForm ? () => { setShowForm(false); setEditId(null); setForm(EMPTY); } : openAdd}>
                {showForm ? '✕ Cancel' : '+ Add New Book'}
              </button>
            </div>

            {/* ── Book Form ── */}
            {showForm && (
              <div className="book-form-wrap animate-up">
                <div className="book-form-head">
                  <h3>{editId ? '✏️ Edit Book' : '➕ Add New Book'}</h3>
                  {form.coverImage && (
                    <div className="form-cover-preview">
                      <img src={form.coverImage} alt="preview" onError={e => e.target.style.display='none'} />
                    </div>
                  )}
                </div>
                <form className="book-form" onSubmit={handleSave}>
                  <div className="bf-row">
                    <div className="bf-group">
                      <label>Title <span className="req">*</span></label>
                      <input value={form.title} onChange={e => setForm(p=>({...p,title:e.target.value}))} placeholder="Book title" required />
                    </div>
                    <div className="bf-group">
                      <label>Author <span className="req">*</span></label>
                      <input value={form.author} onChange={e => setForm(p=>({...p,author:e.target.value}))} placeholder="Author name" required />
                    </div>
                  </div>

                  <div className="bf-group">
                    <label>Description <span className="req">*</span></label>
                    <textarea rows={4} value={form.description} onChange={e => setForm(p=>({...p,description:e.target.value}))} placeholder="Write a compelling description..." required />
                  </div>

                  <div className="bf-row">
                    <div className="bf-group">
                      <label>Genre <span className="req">*</span></label>
                      <select value={form.genre} onChange={e => setForm(p=>({...p,genre:e.target.value}))}>
                        {GENRES.map(g => <option key={g}>{g}</option>)}
                      </select>
                    </div>
                    <div className="bf-group">
                      <label>Price (₹) <span className="req">*</span></label>
                      <input type="number" min="0" value={form.price} onChange={e => setForm(p=>({...p,price:e.target.value}))} placeholder="299" required />
                    </div>
                    <div className="bf-group">
                      <label>Sale Price (₹)</label>
                      <input type="number" min="0" value={form.discountedPrice} onChange={e => setForm(p=>({...p,discountedPrice:e.target.value}))} placeholder="Leave blank if no discount" />
                    </div>
                  </div>

                  <div className="bf-row">
                    <div className="bf-group bf-wide">
                      <label>Cover Image URL <span className="req">*</span></label>
                      <input value={form.coverImage} onChange={e => setForm(p=>({...p,coverImage:e.target.value}))} placeholder="https://covers.openlibrary.org/..." />
                      <span className="bf-hint">Paste any direct image URL. Try: covers.openlibrary.org</span>
                    </div>
                    <div className="bf-group">
                      <label>Stock</label>
                      <input type="number" min="0" value={form.stock} onChange={e => setForm(p=>({...p,stock:e.target.value}))} />
                    </div>
                  </div>

                  <div className="bf-row">
                    <div className="bf-group">
                      <label>Pages</label>
                      <input type="number" min="0" value={form.pages} onChange={e => setForm(p=>({...p,pages:e.target.value}))} placeholder="320" />
                    </div>
                    <div className="bf-group">
                      <label>Publisher</label>
                      <input value={form.publisher} onChange={e => setForm(p=>({...p,publisher:e.target.value}))} placeholder="Penguin Books" />
                    </div>
                    <div className="bf-group">
                      <label>Language</label>
                      <input value={form.language} onChange={e => setForm(p=>({...p,language:e.target.value}))} placeholder="English" />
                    </div>
                  </div>

                  <div className="bf-checks">
                    {[['featured','⭐ Featured on Home'],['bestseller','🏆 Bestseller'],['newArrival','✨ New Arrival']].map(([k,l]) => (
                      <label key={k} className="bf-check">
                        <input type="checkbox" checked={form[k]} onChange={e => setForm(p=>({...p,[k]:e.target.checked}))} />
                        {l}
                      </label>
                    ))}
                  </div>

                  <div className="bf-actions">
                    <button type="button" className="btn-cancel" onClick={() => { setShowForm(false); setForm(EMPTY); setEditId(null); }}>
                      Cancel
                    </button>
                    <button type="submit" className="btn-save" disabled={saving}>
                      {saving ? 'Saving…' : (editId ? '✓ Update Book' : '+ Add Book')}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* ── Search bar ── */}
            <div className="books-toolbar">
              <input
                className="books-search"
                placeholder="🔍  Search by title or author…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <span className="books-count">{filteredBooks.length} books</span>
            </div>

            {/* ── Books Grid ── */}
            {loading ? <div className="admin-loader"><div className="spinner" /></div> : (
              <div className="admin-books-grid">
                {filteredBooks.map(book => (
                  <div key={book._id} className="admin-book-card">
                    <div className="abc-cover">
                      <img
                        src={book.coverImage || 'https://via.placeholder.com/120x170/f0e8d8/8b6b3d?text=📚'}
                        alt={book.title}
                        onError={e => { e.target.src = 'https://via.placeholder.com/120x170/f0e8d8/8b6b3d?text=📚'; }}
                      />
                      <div className="abc-badges">
                        {book.featured   && <span className="mini-badge gold">Featured</span>}
                        {book.bestseller && <span className="mini-badge green">Bestseller</span>}
                        {book.newArrival && <span className="mini-badge blue">New</span>}
                      </div>
                    </div>
                    <div className="abc-info">
                      <div className="abc-genre">{book.genre}</div>
                      <div className="abc-title">{book.title}</div>
                      <div className="abc-author">by {book.author}</div>
                      <div className="abc-price">
                        {book.discountedPrice
                          ? <><span className="price-now">₹{book.discountedPrice}</span><span className="price-was">₹{book.price}</span></>
                          : <span className="price-now">₹{book.price}</span>
                        }
                      </div>
                      <div className="abc-stock">Stock: {book.stock}</div>
                    </div>
                    <div className="abc-actions">
                      <button className="abc-edit" onClick={() => openEdit(book)}>✏️ Edit</button>
                      <button className="abc-del"  onClick={() => handleDelete(book._id, book.title)}>🗑️ Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {!loading && filteredBooks.length === 0 && (
              <div className="empty-state">
                <div style={{ fontSize:48 }}>📚</div>
                <h3>No books found</h3>
                <p>Add your first book using the button above.</p>
              </div>
            )}
          </div>
        )}

        {/* ── ORDERS ── */}
        {tab === 'orders' && (
          <div className="admin-section">
            <div className="section-head">
              <h2>Orders</h2>
              <span className="section-sub">{orders.length} total orders</span>
            </div>
            {loading ? <div className="admin-loader"><div className="spinner" /></div> : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order ID</th><th>Customer</th><th>Items</th>
                      <th>Total</th><th>Payment</th><th>Status</th>
                      <th>Date</th><th>Update</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(o => (
                      <tr key={o._id}>
                        <td className="mono">#{o._id.slice(-6).toUpperCase()}</td>
                        <td>
                          <div className="td-user">
                            <div className="td-avatar">{o.user?.name?.[0]?.toUpperCase()||'?'}</div>
                            <div>
                              <div>{o.user?.name||'Guest'}</div>
                              <div className="td-sub">{o.user?.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>{o.items?.length}</td>
                        <td><strong>₹{o.total?.toFixed(0)}</strong></td>
                        <td className="capitalize">{o.paymentMethod}</td>
                        <td>
                          <span className="status-pill" style={{ background:STATUS_COLORS[o.orderStatus]+'18', color:STATUS_COLORS[o.orderStatus] }}>
                            {o.orderStatus}
                          </span>
                        </td>
                        <td className="td-date">{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                        <td>
                          <select value={o.orderStatus} onChange={e => updateOrderStatus(o._id, e.target.value)} className="status-select">
                            {['processing','confirmed','shipped','delivered','cancelled'].map(s => <option key={s}>{s}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── USERS ── */}
        {tab === 'users' && (
          <div className="admin-section">
            <div className="section-head">
              <h2>Registered Users</h2>
              <span className="section-sub">{users.length} users</span>
            </div>
            {loading ? <div className="admin-loader"><div className="spinner" /></div> : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr><th>User</th><th>Email</th><th>Role</th><th>Wishlist</th><th>Joined</th></tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u._id}>
                        <td>
                          <div className="td-user">
                            <div className="td-avatar">{u.name[0].toUpperCase()}</div>
                            <span>{u.name}</span>
                          </div>
                        </td>
                        <td>{u.email}</td>
                        <td>
                          <span className={`role-pill ${u.role === 'admin' ? 'role-admin' : 'role-user'}`}>
                            {u.role === 'admin' ? '⚙️ Admin' : '👤 User'}
                          </span>
                        </td>
                        <td>{u.wishlist?.length || 0} saved</td>
                        <td className="td-date">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
