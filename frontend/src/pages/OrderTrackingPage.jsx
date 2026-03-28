import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Badge from '../components/ui/Badge';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import './OrderTrackingPage.css';

const OrderTrackingPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const { data } = await api.get('/orders/my');
                setOrders(data);
                setError(null);
            } catch (err) {
                setError('Failed to retrieve your transaction history.');
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    const getStatusStep = (order) => {
        if (order.isDelivered) return 4;
        if (order.isShipped) return 3;
        if (order.isPaid) return 2;
        return 1;
    };

    const getStatusText = (order) => {
        if (order.isDelivered) return 'Delivered';
        if (order.isShipped) return 'Shipped';
        if (order.isPaid) return 'Paid & Confirmed';
        return 'Order Placed';
    };

    const getStatusVariant = (order) => {
        if (order.isDelivered) return 'success';
        if (order.isShipped) return 'info';
        if (order.isPaid) return 'gold';
        return 'outline';
    };

    if (loading) return (
        <div className="orders-page">
            <div className="container" style={{ display: 'flex', justifyContent: 'center', minHeight: '60vh', alignItems: 'center' }}>
                <div className="loading-ring"></div>
            </div>
        </div>
    );

    return (
        <div className="orders-page">
            <div className="container">
                <header className="op-header-elite">
                    <Badge variant="gold">Acquisition Registry</Badge>
                    <h1 className="text-gradient">Order Manifest</h1>
                    <p className="subtitle-elite">A chronological ledger of your academic acquisitions and transfers.</p>
                </header>

                <main className="op-main-elite">
                    {error && (
                        <Card className="error-card glass-card">
                            <p>{error}</p>
                            <Button variant="outline" onClick={() => window.location.reload()}>Sync Ledger</Button>
                        </Card>
                    )}
                    
                    {orders.length === 0 && !error ? (
                        <div className="empty-state-elite glass-card">
                            <span className="empty-icon">📜</span>
                            <h3>No transactions recorded.</h3>
                            <p>Your acquisition history is currently blank. Explore the repository to begin.</p>
                            <Link to="/explore">
                                <Button variant="primary">Access Repository</Button>
                            </Link>
                        </div>
                    ) : (
                        <div className="op-list-elite">
                            {orders.map(order => (
                                <Card key={order._id} className="op-manifest-card">
                                    <div className="op-card-header">
                                        <div className="order-identity">
                                            <span className="order-id">TRANSACTION #{order._id.slice(-8).toUpperCase()}</span>
                                            <span className="order-date">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                                        </div>
                                        <div className="order-status-badge">
                                            <Badge variant={getStatusVariant(order)}>{getStatusText(order)}</Badge>
                                        </div>
                                    </div>

                                    <div className="op-card-body">
                                        {/* Cinematic Timeline */}
                                        <div className="op-timeline-elite">
                                            {[
                                                { label: 'Placed', step: 1 },
                                                { label: 'Confirmed', step: 2 },
                                                { label: 'Shipped', step: 3 },
                                                { label: 'Delivered', step: 4 }
                                            ].map((t, idx) => (
                                                <div key={t.label} className={`timeline-node ${getStatusStep(order) >= t.step ? 'active' : ''} ${getStatusStep(order) === t.step ? 'current' : ''}`}>
                                                    <div className="node-dot"></div>
                                                    <span className="node-label">{t.label}</span>
                                                    {idx < 3 && <div className="node-connector"></div>}
                                                </div>
                                            ))}
                                        </div>

                                        <div className="op-content-grid">
                                            <div className="op-items-list">
                                                <h4 className="section-label">Inventory Manifest</h4>
                                                {order.orderItems.map((item, idx) => (
                                                    <div key={idx} className="op-item-row">
                                                        <div className="item-visual-mini">
                                                            <img src={item.image || 'https://images.unsplash.com/photo-1543004471-240ce48a005f?auto=format&fit=crop&q=80&w=100'} alt={item.name || item.title} />
                                                        </div>
                                                        <div className="item-info-mini">
                                                            <h5 className="item-title-mini">{item.name || item.title}</h5>
                                                            <p className="item-meta-mini">Qty: {item.qty} × ₹{item.price}</p>
                                                        </div>
                                                        <div className="item-subtotal-mini">
                                                            ₹{item.qty * item.price}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="op-summary-box">
                                                <h4 className="section-label">Financial Recapitulation</h4>
                                                <div className="summary-details">
                                                    <div className="summary-row">
                                                        <span>Subtotal</span>
                                                        <span>₹{order.totalPrice - (order.shippingPrice || 0) - (order.taxPrice || 0)}</span>
                                                    </div>
                                                    <div className="summary-row">
                                                        <span>Logistics</span>
                                                        <span>₹{order.shippingPrice || 0}</span>
                                                    </div>
                                                    <div className="summary-row total-row">
                                                        <span>Total Amount</span>
                                                        <span className="total-value">₹{order.totalPrice}</span>
                                                    </div>
                                                </div>
                                                <div className="op-actions-mini">
                                                    <Button variant="ghost" size="sm" style={{ width: '100%' }}>Download Invoice</Button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default OrderTrackingPage;
