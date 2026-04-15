import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Books from './pages/Books';
import BookDetail from './pages/BookDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import { Login, Register } from './pages/Auth';
import About from './pages/About';
import { OrdersList, OrderDetail } from './pages/Orders';
import Profile from './pages/Profile';
import Wishlist from './pages/Wishlist';
import AdminDashboard from './pages/Admin';

function Loader() {
  return <div className="page-loader"><div className="spinner" /></div>;
}

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function RequireAdmin({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

// If already logged-in, bounce away from /login and /register
function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (!user) return children;
  return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />;
}

// Storefront layout (Navbar + Footer)
function StoreLayout({ children }) {
  return (
    <>
      <Navbar />
      <main style={{ paddingTop: 68 }}>{children}</main>
      <Footer />
    </>
  );
}

function AppRoutes() {
  return (
    <Routes>
      {/* ── Admin panel: fullscreen, no Navbar/Footer ── */}
      <Route path="/admin" element={<RequireAdmin><AdminDashboard /></RequireAdmin>} />

      {/* ── Public + User storefront ── */}
      <Route path="/" element={<StoreLayout><Home /></StoreLayout>} />
      <Route path="/about" element={<StoreLayout><About /></StoreLayout>} />
      <Route path="/books" element={<StoreLayout><Books /></StoreLayout>} />
      <Route path="/books/:id" element={<StoreLayout><BookDetail /></StoreLayout>} />
      <Route path="/cart" element={<StoreLayout><Cart /></StoreLayout>} />

      <Route path="/login"    element={<GuestOnly><Login /></GuestOnly>} />
      <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />

      <Route path="/checkout"   element={<RequireAuth><StoreLayout><Checkout /></StoreLayout></RequireAuth>} />
      <Route path="/orders"     element={<RequireAuth><StoreLayout><OrdersList /></StoreLayout></RequireAuth>} />
      <Route path="/orders/:id" element={<RequireAuth><StoreLayout><OrderDetail /></StoreLayout></RequireAuth>} />
      <Route path="/profile"    element={<RequireAuth><StoreLayout><Profile /></StoreLayout></RequireAuth>} />
      <Route path="/wishlist"   element={<RequireAuth><StoreLayout><Wishlist /></StoreLayout></RequireAuth>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <AppRoutes />
          <Toaster position="top-right" toastOptions={{
            style: {
              fontFamily: 'DM Sans, sans-serif', fontSize: '14px',
              background: '#1a1208', color: '#faf6ef',
              borderRadius: '8px', border: '1px solid rgba(200,151,58,0.3)',
            },
            success: { iconTheme: { primary: '#c8973a', secondary: '#1a1208' } },
            duration: 3000,
          }} />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
