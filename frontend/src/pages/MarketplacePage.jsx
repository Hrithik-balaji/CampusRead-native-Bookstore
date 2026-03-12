import { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import api from '../services/api';
import MarketplaceCard from '../components/MarketplaceCard';
import './MarketplacePage.css';

const CATEGORIES = ['All', 'Fiction', 'Non-Fiction', 'Science', 'History', 'Biography', 'Fantasy'];
const CONDITIONS = ['All', 'New', 'Like New', 'Good', 'Acceptable'];

const FilterIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
    </svg>
);

const SearchIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="8"/>
        <line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
);

const MarketplacePage = () => {
    const location = useLocation();
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [category, setCategory] = useState('All');
    const [condition, setCondition] = useState('All');

    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const cat = queryParams.get('category');
        if (cat && CATEGORIES.includes(cat)) {
            setCategory(cat);
        }
    }, [location]);

    useEffect(() => {
        const fetchListings = async () => {
            setLoading(true);
            try {
                let url = '/marketplace/books?';
                if (category !== 'All') url += `category=${category}&`;
                if (condition !== 'All') url += `condition=${condition}&`;
                if (searchTerm) url += `search=${searchTerm}&`;
                
                const { data } = await api.get(url);
                setListings(data);
                setError(null);
            } catch (err) {
                setError('Failed to load marketplace listings.');
            } finally {
                setLoading(false);
            }
        };

        const debounce = setTimeout(fetchListings, 300);
        return () => clearTimeout(debounce);
    }, [category, condition, searchTerm]);

    return (
        <div className="mp-page">
            {/* Header Section */}
            <header className="mp-header">
                <div className="container mp-header__inner">
                    <h1 className="mp-title">Peer-to-Peer Marketplace</h1>
                    <p className="mp-subtitle">Rent, read, and share stories with the Midnight Books community.</p>
                    
                    <div className="mp-actions">
                        <div className="mp-search">
                            <SearchIcon />
                            <input
                                type="text"
                                placeholder="Search books, authors..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="mp-search__input"
                            />
                        </div>
                        <Link to="/marketplace/add" className="btn btn-primary">
                            List a Book
                        </Link>
                    </div>
                </div>
            </header>

            <main className="container mp-main">
                {/* Sidebar Filters */}
                <aside className="mp-filters">
                    <div className="mp-filter-group">
                        <h3 className="mp-filter-title"><FilterIcon /> Categories</h3>
                        <div className="mp-pill-list">
                            {CATEGORIES.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setCategory(cat)}
                                    className={`mp-pill ${category === cat ? 'active' : ''}`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mp-filter-group" style={{ marginTop: '2rem' }}>
                        <h3 className="mp-filter-title">Condition</h3>
                        <div className="mp-pill-list">
                            {CONDITIONS.map(cond => (
                                <button
                                    key={cond}
                                    onClick={() => setCondition(cond)}
                                    className={`mp-pill ${condition === cond ? 'active' : ''}`}
                                >
                                    {cond}
                                </button>
                            ))}
                        </div>
                    </div>
                </aside>

                {/* Grid */}
                <section className="mp-grid-wrapper">
                    {loading ? (
                        <div className="loading-screen">
                            <div className="loading-ring"></div>
                            <p>Loading listings...</p>
                        </div>
                    ) : error ? (
                        <div className="error-state">{error}</div>
                    ) : listings.length === 0 ? (
                        <div className="empty-state">
                            <h3>No books found.</h3>
                            <p>Try adjusting your search or filters.</p>
                        </div>
                    ) : (
                        <div className="mp-grid">
                            {listings.map(listing => (
                                <MarketplaceCard key={listing._id} listing={listing} />
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
};

export default MarketplacePage;
