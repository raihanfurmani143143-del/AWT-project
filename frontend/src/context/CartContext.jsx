import { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

function getKey() {
  try {
    const u = JSON.parse(localStorage.getItem('bs_user'));
    return u?._id ? `bs_cart_${u._id}` : 'bs_cart_guest';
  } catch { return 'bs_cart_guest'; }
}

export function CartProvider({ children }) {
  const [cartKey, setCartKey] = useState(getKey);
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem(getKey())) || []; } catch { return []; }
  });

  // When user logs in/out, reload cart for that user
  useEffect(() => {
    const key = getKey();
    setCartKey(key);
    try { setCart(JSON.parse(localStorage.getItem(key)) || []); } catch { setCart([]); }
  }, [localStorage.getItem('bs_user')]);

  useEffect(() => {
    localStorage.setItem(cartKey, JSON.stringify(cart));
  }, [cart, cartKey]);

  const addToCart = (book, qty = 1) => {
    setCart(prev => {
      const ex = prev.find(i => i._id === book._id);
      if (ex) {
        if (ex.quantity >= book.stock) { toast.error('Not enough stock'); return prev; }
        toast.success('Quantity updated');
        return prev.map(i => i._id === book._id ? { ...i, quantity: i.quantity + qty } : i);
      }
      toast.success(`"${book.title}" added to cart`);
      return [...prev, { ...book, quantity: qty }];
    });
  };

  const removeFromCart = id => { setCart(p => p.filter(i => i._id !== id)); toast.success('Removed'); };
  const updateQuantity = (id, qty) => { if (qty < 1) return removeFromCart(id); setCart(p => p.map(i => i._id === id ? { ...i, quantity: qty } : i)); };
  const clearCart = () => setCart([]);

  const cartTotal    = cart.reduce((s, i) => s + (i.discountedPrice || i.price) * i.quantity, 0);
  const cartCount    = cart.reduce((s, i) => s + i.quantity, 0);
  const shippingCost = cartTotal >= 500 ? 0 : (cart.length > 0 ? 50 : 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount, shippingCost }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
