import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './BookCard.css';

/* ── Inline SVG Icons ── */
const CartPlusIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
        <line x1="3" y1="6" x2="21" y2="6"/>
        <path d="M16 10a4 4 0 01-8 0"/>
    </svg>
);

const EyeIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
        <circle cx="12" cy="12" r="3"/>
    </svg>
);

const StarIcon = ({ filled }) => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
    </svg>
);

/* ── Component ── */
const BookCard = ({ book }) => {
    const { addToCart } = useCart();
    const isOutOfStock = book.stock === 0;
    const rating = book.rating || 0;
    const ratingRounded = Math.round(rating);

    return (
        <article className="book-card">
            {/* Cover */}
            <div className="book-card__cover">
                <Link to={`/book/${book._id}`} className="book-card__cover-link" tabIndex="-1" aria-hidden="true">
                    <img
                        src={book.image || '/placeholder-book.png'}
                        alt={`Cover of ${book.title}`}
                        className="book-card__img"
                        loading="lazy"
                    />
                </Link>

                {/* Hover action tray */}
                <div className="book-card__tray" aria-label="Quick actions">
                    <Link to={`/book/${book._id}`} className="book-card__tray-btn" aria-label={`View details for ${book.title}`}>
                        <EyeIcon />
                        <span>View</span>
                    </Link>
                    <button
                        className="book-card__tray-btn book-card__tray-btn--primary"
                        onClick={() => addToCart(book)}
                        disabled={isOutOfStock}
                        aria-label={isOutOfStock ? 'Out of stock' : `Add ${book.title} to cart`}
                    >
                        <CartPlusIcon />
                        <span>{isOutOfStock ? 'Sold out' : 'Add to cart'}</span>
                    </button>
                </div>

                {/* Category badge */}
                {book.category && (
                    <span className="book-card__category">{book.category}</span>
                )}
            </div>

            {/* Info */}
            <div className="book-card__info">
                <Link to={`/book/${book._id}`} className="book-card__title-link">
                    <h3 className="book-card__title">{book.title}</h3>
                </Link>
                <p className="book-card__author">{book.author}</p>

                <div className="book-card__footer">
                    {rating > 0 && (
                        <div className="book-card__rating" aria-label={`Rating: ${rating} out of 5`}>
                            {[1,2,3,4,5].map(n => (
                                <span key={n} className={`book-card__star${n <= ratingRounded ? ' book-card__star--filled' : ''}`}>
                                    <StarIcon filled={n <= ratingRounded} />
                                </span>
                            ))}
                        </div>
                    )}
                    <span className="book-card__price">${book.price?.toFixed(2)}</span>
                </div>
            </div>
        </article>
    );
};

export default BookCard;
