import { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import api from '../services/api';
import MarketplaceCard from '../components/MarketplaceCard';
import Button from '../components/ui/Button';
import Chip from '../components/ui/Chip';
import Badge from '../components/ui/Badge';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import './MarketplacePage.css';

const CONDITIONS = ['All', 'New', 'Like New', 'Good', 'Acceptable'];

const FilterIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
    </svg>
);

const SearchIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"/>
        <line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
);

const MarketplacePage = () => {
    const location = useLocation();
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [categories, setCategories] = useState(['All']);

    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [category, setCategory] = useState('All');
    const [condition, setCondition] = useState('All');

    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const cat = queryParams.get('category');
        if (cat) {
            setCategory(cat);
        }
    }, [location]);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const { data } = await api.get('/marketplace/books');
                const uniqueCategories = [...new Set(data.map((listing) => listing.category).filter(Boolean))].sort();
                setCategories(['All', ...uniqueCategories]);
            } catch {
                setCategories(['All', 'Textbook']);
            }
        };

        fetchCategories();
    }, []);

    useEffect(() => {
        const fetchListings = async () => {
            setLoading(true);
            try {
                const params = new URLSearchParams();

                if (category !== 'All') params.set('category', category);
                if (condition !== 'All') params.set('condition', condition);
                if (searchTerm.trim()) params.set('search', searchTerm.trim());
                
                const url = params.toString() ? `/marketplace/books?${params.toString()}` : '/marketplace/books';
                const { data } = await api.get(url);
                setListings(data);
                setError(null);
            } catch (err) {
                setError('Failed to load marketplace data.');
            } finally {
                setLoading(false);
            }
        };

        const debounce = setTimeout(fetchListings, 300);
        return () => clearTimeout(debounce);
    }, [category, condition, searchTerm]);

    return (
        <div className="mp-page">
            <div className="container">
                <header className="mp-header-elite">
                    <div className="mp-header-left">
                        <Badge variant="gold">Student Exchange</Badge>
                        <h1 className="text-gradient">Marketplace</h1>
                        <p className="subtitle-elite">Acquire used volumes directly from your academic peers.</p>
                    </div>
                    
                    <div className="mp-header-actions">
                        <div className="mp-search-elite">
                            <SearchIcon />
                            <input
                                type="text"
                                placeholder="Search by title or author..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <Link to="/marketplace/add">
                            <Button variant="primary">+ List Volume</Button>
                        </Link>
                    </div>
                </header>

                <div className="mp-layout-elite">
                    {/* Filters Sidebar */}
                    <aside className="mp-sidebar">
                        <Card className="mp-filter-card">
                            <div className="mp-filter-head">
                                <FilterIcon />
                                <h3>Refine Search</h3>
                            </div>
                            
                            <div className="filter-divider"></div>

                            <div className="mp-section">
                                <h4 className="filter-label">Knowledge Category</h4>
                                <div className="mp-chip-list">
                                    {categories.map(cat => (
                                        <Chip 
                                            key={cat} 
                                            active={category === cat}
                                            onClick={() => setCategory(cat)}
                                        >
                                            {cat}
                                        </Chip>
                                    ))}
                                </div>
                            </div>

                            <div className="mp-section">
                                <h4 className="filter-label">Physical State</h4>
                                <div className="mp-chip-list">
                                    {CONDITIONS.map(cond => (
                                        <Chip 
                                            key={cond} 
                                            active={condition === cond}
                                            onClick={() => setCondition(cond)}
                                        >
                                            {cond}
                                        </Chip>
                                    ))}
                                </div>
                            </div>

                            <div className="mp-sidebar-footer">
                                <Button variant="ghost" size="sm" onClick={() => {
                                    setSearchTerm('');
                                    setCategory('All');
                                    setCondition('All');
                                }}>Reset All Filters</Button>
                            </div>
                        </Card>
                    </aside>

                    {/* Results Grid */}
                    <main className="mp-results-area">
                        {loading ? (
                            <div className="mp-loading-grid">
                                {[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: '350px', borderRadius: '12px' }} />)}
                            </div>
                        ) : error ? (
                            <div className="error-box-elite glass-card">
                                <p>{error}</p>
                                <Button variant="outline" onClick={() => window.location.reload()}>Retry Connection</Button>
                            </div>
                        ) : listings.length === 0 ? (
                            <div className="empty-state-elite glass-card">
                                <span className="empty-icon">📂</span>
                                <h3>No listings discovered.</h3>
                                <p>Try adjusting your search parameters to find available volumes.</p>
                            </div>
                        ) : (
                            <div className="mp-grid-elite">
                                {listings.map(listing => (
                                    <MarketplaceCard key={listing._id} listing={listing} />
                                ))}
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default MarketplacePage;
