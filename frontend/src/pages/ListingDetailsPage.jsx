import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Card from '../components/ui/Card';
import './ListingDetailsPage.css';

const UserCircleIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
    </svg>
);

const CalendarIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
        <line x1="16" y1="2" x2="16" y2="6"/>
        <line x1="8" y1="2" x2="8" y2="6"/>
        <line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
);

const ListingDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { userInfo } = useAuth();
    
    const [listing, setListing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [renting, setRenting] = useState(false);
    const [coverFailed, setCoverFailed] = useState(false);
    
    // Modal state for rental request
    const [showModal, setShowModal] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    useEffect(() => {
        const fetchListing = async () => {
            try {
                const { data } = await api.get(`/marketplace/books/${id}`);
                setListing(data);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load listing details.');
            } finally {
                setLoading(false);
            }
        };
        fetchListing();
    }, [id]);

    const handleRentRequest = async (e) => {
        e.preventDefault();
        if (!userInfo) {
            navigate('/login');
            return;
        }

        setRenting(true);
        try {
            await api.post('/rentals/request', {
                bookId: id,
                start_date: startDate,
                end_date: endDate
            });
            setShowModal(false);
            alert('Rental request sent successfully! You can track it in your Dashboard.');
            navigate('/dashboard');
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to send request');
        } finally {
            setRenting(false);
        }
    };

    if (loading) return (
        <div className="ld-page">
            <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                <div className="loading-ring"></div>
            </div>
        </div>
    );

    if (error) return (
        <div className="ld-page">
            <div className="container">
                <div className="error-state glass-card" style={{ padding: '4rem', textAlign: 'center' }}>
                    <h2 className="text-gradient" style={{ fontSize: '2.5rem' }}>Error</h2>
                    <p style={{ margin: '1rem 0 2rem' }}>{error}</p>
                    <Link to="/marketplace">
                        <Button variant="outline">Back to Marketplace</Button>
                    </Link>
                </div>
            </div>
        </div>
    );

    if (!listing) return null;

    const isOwner = userInfo && userInfo._id === listing.owner?._id;

    return (
        <div className="ld-page">
            <div className="container">
                <Link to="/marketplace" className="back-breadcrumb">
                    <span className="breadcrumb-arrow">←</span> Peer Marketplace
                </Link>

                <div className="ld-layout">
                    {/* Left: Visual Column */}
                    <div className="ld-visual-column">
                        <Card className="ld-main-card">
                            <div className="ld-cover-wrapper">
                                {coverFailed ? (
                                    <div className="ld-cover-placeholder">
                                        <span className="ld-placeholder-icon">📖</span>
                                        <p className="ld-placeholder-text">{listing.title}</p>
                                    </div>
                                ) : (
                                    <img 
                                        src={listing.cover_image || 'https://images.unsplash.com/photo-1543004471-240ce48a005f?auto=format&fit=crop&q=80&w=800'} 
                                        alt={listing.title} 
                                        className="ld-cover-img"
                                        onError={() => setCoverFailed(true)}
                                    />
                                )}
                                <div className="ld-cover-overlay"></div>
                            </div>
                        </Card>
                        
                        <div className="ld-status-row">
                            <Badge variant={listing.availability_status === 'Available' ? 'success' : 'danger'}>
                                {listing.availability_status}
                            </Badge>
                            <Badge variant="gold">{listing.condition} Condition</Badge>
                        </div>
                    </div>

                    {/* Right: Content Column */}
                    <div className="ld-content-column">
                        <header className="ld-header-section">
                            <div className="ld-category-row">
                                <Badge variant="info">{listing.category}</Badge>
                                <span className="ld-listing-id">REF: {listing._id.slice(-8).toUpperCase()}</span>
                            </div>
                            
                            <h1 className="ld-title-elite">{listing.title}</h1>
                            <p className="ld-author-elite">Authored by <span>{listing.author}</span></p>

                            <div className="ld-owner-strip gold-glow">
                                <UserCircleIcon />
                                <span>Curated by <strong>{listing.owner?.name || 'Peer Scholar'}</strong></span>
                            </div>
                        </header>

                        <div className="ld-pricing-grid">
                            <div className="price-card rental-option">
                                <span className="option-label">Scholarly Rental</span>
                                <div className="option-price">₹{listing.rental_price}<small>/day</small></div>
                                <Button 
                                    variant="primary" 
                                    style={{ width: '100%', padding: '1.25rem' }}
                                    disabled={listing.availability_status !== 'Available' || isOwner}
                                    onClick={() => userInfo ? setShowModal(true) : navigate('/login')}
                                >
                                    <CalendarIcon /> {isOwner ? 'Your Listing' : 'Request Access'}
                                </Button>
                            </div>

                            {listing.sale_price && (
                                <div className="price-card purchase-option">
                                    <span className="option-label">Permanent Acquisition</span>
                                    <div className="option-price">₹{listing.sale_price}</div>
                                    <Button 
                                        variant="outline" 
                                        style={{ width: '100%' }}
                                        disabled={listing.availability_status !== 'Available' || isOwner}
                                    >
                                        Buy Outright
                                    </Button>
                                </div>
                            )}
                        </div>

                        <div className="ld-description-section">
                            <h3 className="sub-title-elite">Description</h3>
                            <p className="description-text">{listing.description || 'No detailed description provided for this listing.'}</p>
                        </div>

                        {isOwner && (
                            <div className="ld-owner-notice glass-card">
                                <p>🛡️ You are the custodian of this volume. Manage requests in your <Link to="/dashboard">Dashboard</Link>.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal Redesigned */}
            {showModal && (
                <div className="modal-backdrop">
                    <div className="modal-content glass-card animate-slide-up">
                        <h2 className="modal-title-elite">Rental Duration</h2>
                        <p className="modal-subtitle-elite">Define the period for this academic acquisition.</p>
                        
                        <form onSubmit={handleRentRequest} className="modal-form-elite">
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Acquisition Start</label>
                                    <input 
                                        type="date" 
                                        value={startDate} 
                                        onChange={(e) => setStartDate(e.target.value)}
                                        min={new Date().toISOString().split('T')[0]}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Release Date</label>
                                    <input 
                                        type="date" 
                                        value={endDate} 
                                        onChange={(e) => setEndDate(e.target.value)}
                                        min={startDate || new Date().toISOString().split('T')[0]}
                                        required
                                    />
                                </div>
                            </div>
                            
                            <div className="modal-actions-elite">
                                <Button variant="ghost" type="button" onClick={() => setShowModal(false)}>
                                    Cancel
                                </Button>
                                <Button variant="primary" type="submit" loading={renting}>
                                    Send Rental Request
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ListingDetailsPage;

