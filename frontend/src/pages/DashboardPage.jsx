import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import './DashboardPage.css';

const DashboardPage = () => {
    const { userInfo } = useAuth();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState('listings'); // listings, incoming, outgoing
    const [myListings, setMyListings] = useState([]);
    const [incomingRequests, setIncomingRequests] = useState([]);
    const [outgoingRequests, setOutgoingRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!userInfo) {
            navigate('/login');
            return;
        }

        const fetchDashboardData = async () => {
            try {
                // Fetch user's listings
                // We'll reuse the marketplace browse but filter by owner via query or just fetch all and filter client side.
                // Wait, we don't have a specific `GET /api/marketplace/books/me` route, 
                // but we can just filter by user ID on the client for this simulation if we have to,
                // actually, let's create a specialized route if needed, OR just fetch all and filter, since it's a test app.
                // It's cleaner to add an owner query to the backend: /api/marketplace/books?owner=xyz
                // Wait, our marketplace getListings API doesn't support owner query directly yet. 
                // It's fine to fetch all and filter for now:
                const { data: allBooks } = await api.get('/marketplace/books');
                const userListings = allBooks.filter(b => b.owner._id === userInfo._id);
                setMyListings(userListings);

                // Fetch rentals
                const { data: rentals } = await api.get('/rentals/user');
                setIncomingRequests(rentals.incoming);
                setOutgoingRequests(rentals.outgoing);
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
            // Refresh
            const { data: rentals } = await api.get('/rentals/user');
            setIncomingRequests(rentals.incoming);
            setOutgoingRequests(rentals.outgoing);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update status');
        }
    };

    if (loading) return <div className="loading-screen"><div className="loading-ring"></div></div>;

    return (
        <div className="dashboard-page">
            <div className="container dashboard-container">
                <header className="dashboard-header">
                    <h1 className="dashboard-title">Dashboard</h1>
                    <p className="dashboard-sub">Manage your listings, track rentals, and view your activity.</p>
                </header>

                <div className="dashboard-tabs">
                    <button className={`tab-btn ${activeTab === 'listings' ? 'active' : ''}`} onClick={() => setActiveTab('listings')}>
                        My Listings ({myListings.length})
                    </button>
                    <button className={`tab-btn ${activeTab === 'incoming' ? 'active' : ''}`} onClick={() => setActiveTab('incoming')}>
                        Incoming Requests ({incomingRequests.length})
                    </button>
                    <button className={`tab-btn ${activeTab === 'outgoing' ? 'active' : ''}`} onClick={() => setActiveTab('outgoing')}>
                        My Rentals ({outgoingRequests.length})
                    </button>
                </div>

                <div className="dashboard-content">
                    {activeTab === 'listings' && (
                        <div className="dash-section">
                            <div className="dash-section-header">
                                <h2>Your Book Listings</h2>
                                <Link to="/marketplace/add" className="btn btn-ghost" style={{padding: '0.4rem 1rem'}}>+ New Listing</Link>
                            </div>
                            
                            {myListings.length === 0 ? (
                                <div className="empty-state">You haven't listed any books yet.</div>
                            ) : (
                                <div className="dash-table-wrap">
                                    <table className="dash-table">
                                        <thead>
                                            <tr>
                                                <th>Title</th>
                                                <th>Category</th>
                                                <th>Status</th>
                                                <th>Rental Price</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {myListings.map(book => (
                                                <tr key={book._id}>
                                                    <td>
                                                        <Link to={`/marketplace/${book._id}`} className="dash-link">
                                                            {book.title}
                                                        </Link>
                                                    </td>
                                                    <td>{book.category}</td>
                                                    <td><span className={`status-badge status-${book.availability_status.toLowerCase()}`}>{book.availability_status}</span></td>
                                                    <td>${book.rental_price}/day</td>
                                                    <td>
                                                        {/* In a real app we'd have edit/delete here */}
                                                        <Link to={`/marketplace/${book._id}`} className="dash-link">View</Link>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'incoming' && (
                        <div className="dash-section">
                            <div className="dash-section-header">
                                <h2>Incoming Rental Requests</h2>
                            </div>
                            {incomingRequests.length === 0 ? (
                                <div className="empty-state">No one has requested to rent your books yet.</div>
                            ) : (
                                <div className="dash-grid">
                                    {incomingRequests.map(req => (
                                        <div key={req._id} className="dash-card">
                                            <div className="dash-card-header">
                                                <h4>{req.book?.title}</h4>
                                                <span className={`status-badge status-${req.status}`}>{req.status}</span>
                                            </div>
                                            <div className="dash-card-body">
                                                <p><strong>Renter:</strong> {req.renter.name} ({req.renter.email})</p>
                                                <p><strong>Period:</strong> {new Date(req.start_date).toLocaleDateString()} — {new Date(req.end_date).toLocaleDateString()}</p>
                                            </div>
                                            {req.status === 'pending' && (
                                                <div className="dash-card-actions">
                                                    <button onClick={() => handleUpdateStatus(req._id, 'accepted')} className="btn btn-primary btn-sm">Accept</button>
                                                    <button onClick={() => handleUpdateStatus(req._id, 'rejected')} className="btn btn-ghost btn-sm">Reject</button>
                                                </div>
                                            )}
                                            {req.status === 'accepted' && (
                                                <div className="dash-card-actions">
                                                    <button onClick={() => handleUpdateStatus(req._id, 'returned')} className="btn btn-ghost btn-sm">Mark as Returned</button>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'outgoing' && (
                        <div className="dash-section">
                            <div className="dash-section-header">
                                <h2>Books You've Requested</h2>
                            </div>
                            {outgoingRequests.length === 0 ? (
                                <div className="empty-state">You haven't requested any books.</div>
                            ) : (
                                <div className="dash-grid">
                                    {outgoingRequests.map(req => (
                                        <div key={req._id} className="dash-card">
                                            <div className="dash-card-header">
                                                <h4>{req.book?.title}</h4>
                                                <span className={`status-badge status-${req.status}`}>{req.status}</span>
                                            </div>
                                            <div className="dash-card-body">
                                                <p><strong>Owner:</strong> {req.owner.name} ({req.owner.email})</p>
                                                <p><strong>Period:</strong> {new Date(req.start_date).toLocaleDateString()} — {new Date(req.end_date).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
