import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import Card from './ui/Card';
import Badge from './ui/Badge';
import Button from './ui/Button';
import Chip from './ui/Chip';
import './BookCard.css';

const getInitialCover = (book) => {
    if (book.image) return book.image;
    if (book.isbn) return `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg`;
    return null;
};

const BookCard = ({ book }) => {
    const { addToCart } = useCart();
    const isOutOfStock = book.stock === 0;
    const [imgSrc, setImgSrc] = useState(() => getInitialCover(book));
    const [imgFailed, setImgFailed] = useState(false);

    const handleImgError = () => {
        const olUrl = book.isbn ? `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg` : null;
        if (olUrl && imgSrc !== olUrl) {
            setImgSrc(olUrl);
        } else {
            setImgFailed(true);
        }
    };

    return (
        <Card className="book-card-elite" hoverable>
            <div className="book-card__cover">
                {imgFailed || !imgSrc ? (
                    <div className="book-card__placeholder">
                        <span className="book-card__placeholder-icon">📖</span>
                        <span className="book-card__placeholder-title">{book.title}</span>
                    </div>
                ) : (
                    <img
                        src={imgSrc}
                        alt={book.title}
                        className="book-card__img"
                        onError={handleImgError}
                    />
                )}
                <div className="book-card__badges">
                    {book.category && <Badge variant="gold">{book.category}</Badge>}
                    {book.department && <Badge variant="info">{book.department}</Badge>}
                </div>
                <div className="book-card__overlay">
                    <Button 
                        variant="primary" 
                        size="sm" 
                        style={{ width: '100%' }}
                        disabled={isOutOfStock}
                        onClick={(e) => {
                            e.preventDefault();
                            addToCart(book);
                        }}
                    >
                        {isOutOfStock ? 'Sold Out' : 'Add to Cart'}
                    </Button>
                </div>
            </div>

            <div className="book-card__info">
                <Link to={`/book/${book._id}`}>
                    <h3 className="book-card__title">{book.title}</h3>
                </Link>
                <p className="book-card__author">by {book.author}</p>
                
                {book.courseCodes && book.courseCodes.length > 0 && (
                    <div className="book-card__courses">
                        {book.courseCodes.slice(0, 2).map(code => (
                            <Chip key={code} className="chip--sm" style={{ fontSize: '0.7rem', padding: '0.2rem 0.6rem' }}>
                                {code}
                            </Chip>
                        ))}
                    </div>
                )}

                <div className="book-card__footer">
                    <span className="book-card__price">₹{book.price}</span>
                    <Link to={`/book/${book._id}`} className="btn btn-ghost btn-sm">
                        Details
                    </Link>
                </div>
            </div>
        </Card>
    );
};

export default BookCard;
