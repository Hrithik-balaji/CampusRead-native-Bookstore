import { Link } from 'react-router-dom';
import './MarketplaceCard.css';

const UserCircleIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
    </svg>
);

const ViewIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
        <circle cx="12" cy="12" r="3"/>
    </svg>
);

const MarketplaceCard = ({ listing }) => {
    // Determine condition color
    const getConditionClass = (cond) => {
        switch (cond) {
            case 'New': return 'cond-new';
            case 'Like New': return 'cond-like-new';
            case 'Good': return 'cond-good';
            default: return 'cond-acceptable';
        }
    };

    return (
        <article className="mp-card">
            <div className="mp-card__cover">
                <Link to={`/marketplace/${listing._id}`} className="mp-card__cover-link" tabIndex="-1" aria-hidden="true">
                    <img
                        src={listing.cover_image}
                        alt={`Cover of ${listing.title}`}
                        className="mp-card__img"
                        loading="lazy"
                    />
                </Link>

                <div className="mp-card__tray">
                    <Link to={`/marketplace/${listing._id}`} className="btn btn-primary" style={{ width: '100%' }}>
                        <ViewIcon /> View Details
                    </Link>
                </div>

                <div className={`mp-card__condition ${getConditionClass(listing.condition)}`}>
                    {listing.condition}
                </div>
            </div>

            <div className="mp-card__info">
                <Link to={`/marketplace/${listing._id}`} className="mp-card__title-link">
                    <h3 className="mp-card__title">{listing.title}</h3>
                </Link>
                <p className="mp-card__author">{listing.author}</p>

                <div className="mp-card__footer">
                    <div className="mp-card__owner">
                        <UserCircleIcon /> <span>{listing.owner?.name?.split(' ')[0] || 'User'}</span>
                    </div>
                    <div className="mp-card__prices">
                        <span className="mp-card__price-rent">${listing.rental_price}/day</span>
                    </div>
                </div>
            </div>
        </article>
    );
};

export default MarketplaceCard;
