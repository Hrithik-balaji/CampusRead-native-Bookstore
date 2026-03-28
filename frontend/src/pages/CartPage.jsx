import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import './CartPage.css';

const CartPage = () => {
    const { cartItems, removeFromCart, updateQty, clearCart, cartTotal } = useCart();
    const { userInfo } = useAuth();
    const navigate = useNavigate();
    const [checkingOut, setCheckingOut] = useState(false);

    const handleCheckout = async () => {
        if (!userInfo) {
            navigate('/login', { state: { from: { pathname: '/cart' } } });
            return;
        }

        setCheckingOut(true);
        try {
            const orderItems = cartItems.map(item => ({
                name: item.title,
                qty: item.qty,
                image: item.image,
                price: item.price,
                product: item._id
            }));

            await api.post('/orders', {
                orderItems,
                shippingAddress: { 
                    address: 'Main Campus, Building A', 
                    city: 'Academic City', 
                    postalCode: '110022', 
                    country: 'India' 
                },
                paymentMethod: 'Pay on Collection',
                itemsPrice: cartTotal,
                shippingPrice: 0,
                totalPrice: cartTotal
            });

            clearCart();
            navigate('/orders');
        } catch (error) {
            alert(error.response?.data?.message || 'Checkout failed');
        } finally {
            setCheckingOut(false);
        }
    };

    if (cartItems.length === 0) {
        return (
            <div className="cart-page">
                <div className="container">
                    <Card className="empty-cart-card">
                        <div className="empty-cart-content">
                            <span className="empty-icon">📂</span>
                            <h2 className="text-gradient">Cart is Empty</h2>
                            <p>You haven't added any academic volumes to your collection yet.</p>
                            <Link to="/">
                                <Button variant="primary">Browse Library</Button>
                            </Link>
                        </div>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="cart-page">
            <div className="container">
                <header className="page-header-elite">
                    <h1 className="text-gradient">Your Collection</h1>
                    <p className="subtitle-elite">Review your items before finalizing the acquisition.</p>
                </header>

                <div className="cart-layout">
                    {/* Items Column */}
                    <div className="cart-items-column">
                        <div className="item-list">
                            {cartItems.map((item) => (
                                <Card key={item._id} className="cart-item-card">
                                    <div className="cart-item-inner">
                                        <div className="item-visual">
                                            <img
                                                src={item.image || 'https://images.unsplash.com/photo-1543004471-240ce48a005f?auto=format&fit=crop&q=80&w=200'}
                                                alt={item.title}
                                            />
                                        </div>
                                        
                                        <div className="item-details">
                                            <Link to={`/book/${item._id}`} className="item-title-link">
                                                {item.title}
                                            </Link>
                                            <span className="item-meta">by {item.author}</span>
                                            <div className="item-price-unit">₹{item.price} per unit</div>
                                        </div>

                                        <div className="item-controls">
                                            <div className="qty-picker-elite">
                                                <button 
                                                    onClick={() => updateQty(item._id, Math.max(1, item.qty - 1))}
                                                    className="qty-btn-elite"
                                                >
                                                    −
                                                </button>
                                                <span className="qty-display">{item.qty}</span>
                                                <button 
                                                    onClick={() => updateQty(item._id, item.qty + 1)}
                                                    className="qty-btn-elite"
                                                >
                                                    +
                                                </button>
                                            </div>
                                            <div className="item-subtotal-elite">
                                                ₹{(item.price * item.qty).toFixed(2)}
                                            </div>
                                            <Button 
                                                variant="ghost" 
                                                size="sm" 
                                                onClick={() => removeFromCart(item._id)}
                                                className="item-remove-btn"
                                            >
                                                ✕
                                            </Button>
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                        
                        <div className="cart-actions-row">
                             <Button variant="outline" size="sm" onClick={clearCart}>
                                Clear All Items
                             </Button>
                             <Link to="/">
                                <Button variant="ghost" size="sm">← Return to Library</Button>
                             </Link>
                        </div>
                    </div>

                    {/* Summary Column */}
                    <aside className="cart-summary-column">
                        <Card className="summary-card-elite">
                            <h3 className="summary-title-elite">Acquisition Summary</h3>
                            
                            <div className="summary-details">
                                <div className="summary-line">
                                    <span>Volume Subtotal</span>
                                    <span>₹{cartTotal.toFixed(2)}</span>
                                </div>
                                <div className="summary-line">
                                    <span>Campus Delivery</span>
                                    <Badge variant="success">Gratis</Badge>
                                </div>
                                <div className="summary-divider"></div>
                                <div className="summary-line total-line">
                                    <span>Estimate Total</span>
                                    <span className="total-gold">₹{cartTotal.toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="checkout-notice">
                                <p>🔒 Secure academic acquisition processed via Terminal.</p>
                            </div>

                            <Button 
                                variant="primary" 
                                style={{ width: '100%', padding: '1.25rem' }} 
                                onClick={handleCheckout}
                                disabled={checkingOut}
                                loading={checkingOut}
                            >
                                Finalize Acquisition
                            </Button>
                            
                            {!userInfo && (
                                <p className="auth-alert-elite">
                                    * Identity verification required at checkout.
                                </p>
                            )}
                        </Card>
                    </aside>
                </div>
            </div>
        </div>
    );
};

export default CartPage;
