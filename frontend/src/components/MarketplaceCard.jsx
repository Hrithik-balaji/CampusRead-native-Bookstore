import { Link } from 'react-router-dom';
import Badge from './ui/Badge';
import Card from './ui/Card';
import Button from './ui/Button';
import './MarketplaceCard.css';

const UserCircleIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
    </svg>
);

const ViewIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
        <circle cx="12" cy="12" r="3"/>
    </svg>
);

const MarketplaceCard = ({ listing }) => {
    // Determine condition badge variant
    const getConditionVariant = (cond) => {
        switch (cond) {
            case 'New': return 'success';
            case 'Like New': return 'info';
            case 'Good': return 'gold';
            default: return 'outline';
        }
    };

    return (
        <Card className="mp-elite-card" hoverable>
            <div className="mp-card-visual">
                 <Link to={`/marketplace/${listing._id}`} className="mp-card-link">
                    <img
                        src={listing.cover_image || 'https://images.unsplash.com/photo-1543004471-240ce48a005f?auto=format&fit=crop&q=80&w=400'}
                        alt={listing.title}
                        className="mp-card-img"
                        loading="lazy"
                    />
                    <div className="mp-card-overlay">
                         <div className="mp-price-overlay">
                             ₹{listing.rental_price}<small>/day</small>
                         </div>
                    </div>
                </Link>
                
                <div className="mp-condition-tag">
                    <Badge variant={getConditionVariant(listing.condition)}>{listing.condition}</Badge>
                </div>
            </div>

            <div className="mp-card-details">
                <div className="mp-card-header">
                    <h3 className="mp-item-title">{listing.title}</h3>
                    <p className="mp-item-author">by {listing.author}</p>
                </div>

                <div className="mp-card-footer-elite">
                    <div className="mp-owner-info">
                        <UserCircleIcon />
                        <span className="owner-name">{listing.owner?.name?.split(' ')[0] || 'Peer'}</span>
                    </div>
                    
                    <Link to={`/marketplace/${listing._id}`}>
                        <Button variant="ghost" size="sm" className="mp-view-btn">
                            <ViewIcon /> Details
                        </Button>
                    </Link>
                </div>
            </div>
        </Card>
    );
};

export default MarketplaceCard;
