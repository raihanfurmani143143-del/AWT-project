import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../utils/api';

/**
 * useBooks — generic hook for fetching paginated, filtered books.
 *
 * Usage:
 *   const { books, loading, error, pagination, refetch } = useBooks({ genre: 'Fiction', limit: 8 });
 */
export function useBooks(initialParams = {}) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({});
  const [params, setParams] = useState(initialParams);
  const abortRef = useRef(null);

  const fetch = useCallback(async (overrides = {}) => {
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    setError(null);
    try {
      const merged = { ...params, ...overrides };
      const clean = Object.fromEntries(Object.entries(merged).filter(([, v]) => v !== '' && v !== null && v !== undefined));
      const res = await api.get('/books', { params: clean, signal: abortRef.current.signal });
      setBooks(res.data.books);
      setPagination(res.data.pagination);
    } catch (err) {
      if (err.name !== 'CanceledError' && err.name !== 'AbortError') {
        setError(err.response?.data?.message || 'Failed to load books');
      }
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => { fetch(); }, [fetch]);

  const updateParams = useCallback((updates) => {
    setParams(prev => ({ ...prev, ...updates, page: updates.page ?? 1 }));
  }, []);

  return { books, loading, error, pagination, params, updateParams, refetch: fetch };
}

/**
 * useSingleBook — fetch one book by id.
 */
export function useSingleBook(id) {
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.get(`/books/${id}`)
      .then(r => setBook(r.data.book))
      .catch(e => setError(e.response?.data?.message || 'Book not found'))
      .finally(() => setLoading(false));
  }, [id]);

  return { book, loading, error };
}

/**
 * useWishlist — manages wishlist state with server sync.
 */
export function useWishlist() {
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { setLoading(false); return; }
    api.get('/cart/wishlist')
      .then(r => setWishlistIds(r.data.wishlist.map(b => b._id || b)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggle = useCallback(async (bookId) => {
    const wasIn = wishlistIds.includes(bookId);
    setWishlistIds(prev => wasIn ? prev.filter(id => id !== bookId) : [...prev, bookId]);
    try {
      await api.post('/cart/wishlist/toggle', { bookId });
    } catch {
      // revert optimistic update
      setWishlistIds(prev => wasIn ? [...prev, bookId] : prev.filter(id => id !== bookId));
    }
  }, [wishlistIds]);

  const isInWishlist = useCallback((bookId) => wishlistIds.includes(bookId), [wishlistIds]);

  return { wishlistIds, toggle, isInWishlist, loading };
}
