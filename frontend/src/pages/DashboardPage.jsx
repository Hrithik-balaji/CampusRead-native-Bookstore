import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Chip from '../components/ui/Chip';
import Card from '../components/ui/Card';
import './DashboardPage.css';

const UserIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
        <circle cx="12" cy="7" r="4"></circle>
    </svg>
);

const DashboardPage = () => {
    const { userInfo } = useAuth();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState('listings'); // listings, incoming, outgoing
    const [myListings, setMyListings] = useState([]);
    const [incomingRequests, setIncomingRequests] = useState([]);
    const [outgoingRequests, setOutgoingRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Filtering for listings
    const [listingFilter, setListingFilter] = useState('all'); 

    useEffect(() => {
        if (!userInfo) {
            navigate('/login');
            return;
        }

        const fetchDashboardData = async () => {
            try {
                const { data: allBooks } = await api.get('/marketplace/books');
                const userListings = allBooks.filter(b => b.owner?._id === userInfo._id);
                setMyListings(userListings);

                const { data: rentals } = await api.get('/rentals/user');
                setIncomingRequests(rentals.incoming || []);
                setOutgoingRequests(rentals.outgoing || []);
            } catch (err) {
                console.error("Failed to load dashboard data", err);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [userInfo, navigate]);

    const handleUpdateStatus = async (rentalId, newStatus) => {
        try {
            await api.put(`/rentals/${rentalId}/status`, { status: newStatus });
            const { data: rentals } = await api.get('/rentals/user');
            setIncomingRequests(rentals.incoming || []);
            setOutgoingRequests(rentals.outgoing || []);
        } catch (err) {
            console.error("Status update failed", err);
        }
    };

    if (loading) return (
        <div className="dashboard-page">
            <div className="container" style={{ display: 'flex', justifyContent: 'center', minHeight: '60vh', alignItems: 'center' }}>
                <div className="loading-ring"></div>
            </div>
        </div>
    );

    return (
        <div className="dashboard-page">
            <div className="container">
                <header className="dash-header-elite">
                    <div className="dash-profile-brief">
                        <div className="dash-avatar">
                            <UserIcon />
                        </div>
                        <div className="dash-user-info">
                            <h1 className="dash-welcome">The Academic Terminal</h1>
                            <p className="dash-user-name">{userInfo?.name} <Badge variant="gold">{userInfo?.role || 'Scholar'}</Badge></p>
                        </div>
                    </div>
                </header>

                <div className="dash-stats-row">
                    <Card className="stat-plate-elite">
                        <span className="plate-label">Portfolio Size</span>
                        <span className="plate-value">{myListings.length}</span>
                        <span className="plate-sub">Active Volumes</span>
                    </Card>
                    <Card className="stat-plate-elite highlight">
                        <span className="plate-label">Exchange Flux</span>
                        <span className="plate-value">{incomingRequests.length}</span>
                        <span className="plate-sub">Pending Requests</span>
                    </Card>
                    <Card className="stat-plate-elite">
                        <span className="plate-label">Leased Items</span>
                        <span className="plate-value">{outgoingRequests.length}</span>
                        <span className="plate-sub">Current Rentals</span>
                    </Card>
                </div>

                <div className="dash-tabs-elite">
                    {['listings', 'incoming', 'outgoing'].map(tab => (
                        <button 
                            key={tab}
                            className={`dash-tab-btn ${activeTab === tab ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab === 'listings' ? 'Repository' : tab === 'incoming' ? 'Incoming' : 'My Rentals'}
                        </button>
                    ))}
                </div>

                <main className="dash-content-elite">
                    {activeTab === 'listings' && (
                        <Card className="dash-registry-card">
                            <div className="registry-header">
                                <h3>Volume Registry</h3>
                                <div className="registry-actions">
                                    <select 
                                        className="elite-select-sm"
                                        value={listingFilter} 
                                        onChange={(e) => setListingFilter(e.target.value)}
                                    >
                                        <option value="all">All Statuses</option>
                                        <option value="available">Available</option>
                                        <option value="pending">Pending</option>
                                        <option value="sold">Sold</option>
                                    </select>
                                    <Link to="/marketplace/add">
                                        <Button variant="primary" size="sm">+ List Volume</Button>
                                    </Link>
                                </div>
                            </div>
                            
                            <div className="registry-table-scroll">
                                <table className="elite-table">
                                    <thead>
                                        <tr>
                                            <th>Manifest Title</th>
                                            <th>Category</th>
                                            <th>Status</th>
                                            <th>Yield</th>
                                            <th>Control</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {myListings
                                            .filter(book => listingFilter === 'all' ? true : book.availability_status.toLowerCase() === listingFilter)
                                            .map(book => (
                                            <tr key={book._id}>
                                                <td className="cell-title">
                                                    <Link to={`/marketplace/${book._id}`}>{book.title}</Link>
                                                </td>
                                                <td className="cell-meta">{book.category}</td>
                                                <td><Badge variant={book.availability_status === 'Available' ? 'success' : 'outline'}>{book.availability_status}</Badge></td>
                                                <td className="cell-yield">₹{book.rental_price}<small>/d</small></td>
                                                <td>
                                                    <Link to={`/marketplace/${book._id}`}>
                                                        <Button variant="ghost" size="sm">Inspect</Button>
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </Card>
                    )}

                    {activeTab === 'incoming' && (
                        <div className="dash-req-grid">
                            {incomingRequests.length === 0 ? (
                                <div className="dash-empty-state glass-card">
                                    <h3>No incoming transmissions.</h3>
                                    <p>Your volumes are awaiting scholarship requests.</p>
                                </div>
                            ) : (
                                incomingRequests.map(req => (
                                    <Card key={req._id} className="req-card-elite">
                                        <div className="req-header">
                                            <h4>{req.book?.title}</h4>
                                            <Badge variant={req.status === 'pending' ? 'gold' : 'info'}>{req.status}</Badge>
                                        </div>
                                        <div className="req-body">
                                            <div className="req-meta-item">
                                                <span className="label">Scholar</span>
                                                <span className="value">{req.renter.name}</span>
                                            </div>
                                            <div className="req-meta-item">
                                                <span className="label">Duration</span>
                                                <span className="value">{new Date(req.start_date).toLocaleDateString()} - {new Date(req.end_date).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                        <div className="req-footer">
                                            {req.status === 'pending' ? (
                                                <>
                                                    <Button variant="primary" size="sm" onClick={() => handleUpdateStatus(req._id, 'accepted')}>Authorize</Button>
                                                    <Button variant="ghost" size="sm" onClick={() => handleUpdateStatus(req._id, 'rejected')}>Dismiss</Button>
                                                </>
                                            ) : req.status === 'accepted' ? (
                                                <Button variant="outline" size="sm" style={{ width: '100%' }} onClick={() => handleUpdateStatus(req._id, 'returned')}>Register Return</Button>
                                            ) : (
                                                <span className="status-note">Transmission closed.</span>
                                            )}
                                        </div>
                                    </Card>
                                ))
                            )}
                        </div>
                    )}

                    {activeTab === 'outgoing' && (
                        <div className="dash-req-grid">
                            {outgoingRequests.length === 0 ? (
                                <div className="dash-empty-state glass-card">
                                    <h3>No active acquisitions.</h3>
                                    <p>Browse the marketplace to initiate a rental sequence.</p>
                                </div>
                            ) : (
                                outgoingRequests.map(req => (
                                    <Card key={req._id} className="req-card-elite">
                                        <div className="req-header">
                                            <h4>{req.book?.title}</h4>
                                            <Badge variant={req.status === 'pending' ? 'gold' : 'info'}>{req.status}</Badge>
                                        </div>
                                        <div className="req-body">
                                            <div className="req-meta-item">
                                                <span className="label">Patron</span>
                                                <span className="value">{req.owner.name}</span>
                                            </div>
                                            <div className="req-meta-item">
                                                <span className="label">Period</span>
                                                <span className="value">{new Date(req.start_date).toLocaleDateString()} - {new Date(req.end_date).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                        <div className="req-footer">
                                            <Button variant="ghost" size="sm" style={{ width: '100%' }}>Transaction Receipt</Button>
                                        </div>
                                    </Card>
                                ))
                            )}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default DashboardPage;
