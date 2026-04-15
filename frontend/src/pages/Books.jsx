import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import BookCard from '../components/BookCard';
import './Books.css';

const GENRES = ['Fiction', 'Non-Fiction', 'Science', 'History', 'Biography', 'Fantasy', 'Mystery', 'Romance', 'Self-Help', 'Technology', 'Children'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'title', label: 'Title A–Z' },
];

export default function Books() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    genre: searchParams.get('genre') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: searchParams.get('sort') || 'newest',
    bestseller: searchParams.get('bestseller') || '',
    newArrival: searchParams.get('newArrival') || '',
    featured: searchParams.get('featured') || '',
    page: Number(searchParams.get('page')) || 1,
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));
      const res = await api.get('/books', { params });
      setBooks(res.data.books);
      setPagination(res.data.pagination);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const clearFilters = () => {
    setFilters({ search: '', genre: '', minPrice: '', maxPrice: '', sort: 'newest', bestseller: '', newArrival: '', featured: '', page: 1 });
  };

  const hasFilters = filters.genre || filters.minPrice || filters.maxPrice || filters.bestseller || filters.newArrival || filters.featured;

  return (
    <div className="books-page">
      <div className="books-header">
        <div className="container">
          <h1 className="page-title">Browse Books</h1>
          {filters.search && <p className="search-result-info">Results for <em>"{filters.search}"</em> — {pagination.total || 0} found</p>}
          <div className="books-toolbar">
            <button className="btn btn-outline btn-sm filter-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
              ☰ Filters {hasFilters && <span className="filter-dot" />}
            </button>
            <div className="toolbar-right">
              <span className="result-count">{pagination.total || 0} books</span>
              <select value={filters.sort} onChange={e => updateFilter('sort', e.target.value)} className="sort-select">
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="container books-layout">
        {/* Sidebar */}
        <aside className={`filter-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-header">
            <h3>Filters</h3>
            {hasFilters && <button className="clear-filters" onClick={clearFilters}>Clear all</button>}
          </div>

          <div className="filter-group">
            <label>Genre</label>
            <div className="genre-filters">
              <button
                className={`genre-filter-btn ${!filters.genre ? 'active' : ''}`}
                onClick={() => updateFilter('genre', '')}
              >All</button>
              {GENRES.map(g => (
                <button
                  key={g}
                  className={`genre-filter-btn ${filters.genre === g ? 'active' : ''}`}
                  onClick={() => updateFilter('genre', g)}
                >{g}</button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <label>Price Range (₹)</label>
            <div className="price-inputs">
              <input type="number" placeholder="Min" value={filters.minPrice} onChange={e => updateFilter('minPrice', e.target.value)} />
              <span>—</span>
              <input type="number" placeholder="Max" value={filters.maxPrice} onChange={e => updateFilter('maxPrice', e.target.value)} />
            </div>
          </div>

          <div className="filter-group">
            <label>Collections</label>
            <div className="check-filters">
              {[
                { key: 'bestseller', label: '🏆 Bestsellers' },
                { key: 'newArrival', label: '✨ New Arrivals' },
                { key: 'featured', label: '⭐ Featured' },
              ].map(({ key, label }) => (
                <label key={key} className="check-label">
                  <input type="checkbox" checked={!!filters[key]} onChange={e => updateFilter(key, e.target.checked ? 'true' : '')} />
                  {label}
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Books grid */}
        <main className="books-main">
          {loading ? (
            <div className="page-loader">
              <div className="spinner" />
              <span>Loading books...</span>
            </div>
          ) : books.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <h3>No books found</h3>
              <p>Try adjusting your filters or search terms</p>
              <button className="btn btn-outline" onClick={clearFilters}>Clear Filters</button>
            </div>
          ) : (
            <>
              <div className="books-grid books-grid-3">
                {books.map((b, i) => <BookCard key={b._id} book={b} style={{ animationDelay: `${i * 0.05}s` }} />)}
              </div>

              {pagination.pages > 1 && (
                <div className="pagination">
                  <button
                    className="btn btn-outline btn-sm"
                    disabled={filters.page <= 1}
                    onClick={() => setFilters(p => ({ ...p, page: p.page - 1 }))}
                  >← Prev</button>
                  <div className="page-numbers">
                    {Array.from({ length: pagination.pages }, (_, i) => i + 1)
                      .filter(n => n === 1 || n === pagination.pages || Math.abs(n - filters.page) <= 2)
                      .map((n, idx, arr) => (
                        <>
                          {idx > 0 && arr[idx - 1] !== n - 1 && <span key={`e${n}`} className="page-ellipsis">…</span>}
                          <button
                            key={n}
                            className={`page-btn ${filters.page === n ? 'active' : ''}`}
                            onClick={() => setFilters(p => ({ ...p, page: n }))}
                          >{n}</button>
                        </>
                      ))}
                  </div>
                  <button
                    className="btn btn-outline btn-sm"
                    disabled={filters.page >= pagination.pages}
                    onClick={() => setFilters(p => ({ ...p, page: p.page + 1 }))}
                  >Next →</button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
