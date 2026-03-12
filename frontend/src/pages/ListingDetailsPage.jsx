import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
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

const CheckIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points="20 6 9 17 4 12"/>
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

    if (loading) return <div className="loading-screen"><div className="loading-ring"></div></div>;
    if (error) return <div className="error-state">{error}</div>;
    if (!listing) return null;

    const isOwner = userInfo && userInfo._id === listing.owner._id;

    return (
        <div className="ld-page">
            <div className="container ld-container">
                <div className="ld-grid">
                    {/* Left Col: Cover */}
                    <div className="ld-cover-wrap">
                        <img src={listing.cover_image} alt={listing.title} className="ld-cover" />
                    </div>

                    {/* Right Col: Details */}
                    <div className="ld-info">
                        <div className="ld-badges">
                            <span className="ld-badge ld-category">{listing.category}</span>
                            <span className="ld-badge ld-condition">{listing.condition}</span>
                        </div>
                        
                        <h1 className="ld-title">{listing.title}</h1>
                        <p className="ld-author">by {listing.author}</p>

                        <div className="ld-owner">
                            <UserCircleIcon /> 
                            <span>Owned by <strong>{listing.owner.name}</strong></span>
                        </div>

                        <div className="ld-pricing-card">
                            <div className="ld-price-row">
                                <span className="ld-price-label">Rental Price</span>
                                <span className="ld-price-amount">${listing.rental_price}<span className="ld-price-period">/day</span></span>
                            </div>
                            {listing.sale_price && (
                                <div className="ld-price-row">
                                    <span className="ld-price-label">Buy Outright</span>
                                    <span className="ld-price-amount">${listing.sale_price}</span>
                                </div>
                            )}
                        </div>

                        <div className="ld-desc">
                            <h3>Description</h3>
                            <p>{listing.description}</p>
                        </div>

                        <div className="ld-actions">
                            {isOwner ? (
                                <div className="ld-owner-alert">
                                    <CheckIcon /> This is your listing.
                                </div>
                            ) : listing.availability_status !== 'Available' ? (
                                <button className="btn btn-ghost" disabled style={{width: '100%', opacity: 0.5}}>
                                    Currently {listing.availability_status}
                                </button>
                            ) : (
                                <button 
                                    className="btn btn-primary" 
                                    style={{width: '100%', padding: '1.25rem', fontSize: '1.1rem'}}
                                    onClick={() => userInfo ? setShowModal(true) : navigate('/login')}
                                >
                                    <CalendarIcon /> Request to Rent
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Simple Modal for Requesting */}
            {showModal && (
                <div className="modal-backdrop">
                    <div className="modal-content glass-card">
                        <h2 style={{fontFamily: 'var(--font-display)', marginBottom: '1rem'}}>Request to Rent</h2>
                        <form onSubmit={handleRentRequest}>
                            <div className="form-group">
                                <label>Start Date</label>
                                <input 
                                    type="date" 
                                    value={startDate} 
                                    onChange={(e) => setStartDate(e.target.value)}
                                    min={new Date().toISOString().split('T')[0]}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>End Date</label>
                                <input 
                                    type="date" 
                                    value={endDate} 
                                    onChange={(e) => setEndDate(e.target.value)}
                                    min={startDate || new Date().toISOString().split('T')[0]}
                                    required
                                />
                            </div>
                            <div className="form-actions" style={{marginTop: '2rem'}}>
                                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={renting}>
                                    {renting ? 'Sending...' : 'Send Request'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ListingDetailsPage;
