import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import RatingDisplay from '../components/RatingDisplay';
import ReviewList from '../components/ReviewList';
import ReviewForm from '../components/ReviewForm';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Chip from '../components/ui/Chip';
import Card from '../components/ui/Card';
import RecommendationStrip from '../components/RecommendationStrip';
import useRecommendations from '../hooks/useRecommendations';
import { logActivity } from '../hooks/useRecommendations';
import './BookDetailsPage.css';


const BookDetailsPage = () => {
    const { id } = useParams();
    const [book, setBook] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [inWishlist, setInWishlist] = useState(false);
    const [wishlistLoading, setWishlistLoading] = useState(false);
    const [coverSrc, setCoverSrc] = useState(null);
    const [coverFailed, setCoverFailed] = useState(false);
    const { addToCart } = useCart();
    const { userInfo } = useAuth();

    // Recommendation strip for this book
    const { books: similarBooks, source: simSource, loading: simLoading } = useRecommendations(
        id ? `/recommendations/book/${id}` : null,
        { limit: 6 },
        [id]
    );

    const fetchBook = async () => {
        try {
            const { data } = await api.get(`/books/${id}`);
            setBook(data);
            // Log VIEW_BOOK activity for recommendation engine
            logActivity('VIEW_BOOK', id, {
                category: data.category,
                department: data.department,
                subject: data.subject,
                author: data.author,
                courseCodes: data.courseCodes,
                semesters: data.semesters,
            });
        } catch (err) {
            setError(err.response?.data?.message || 'Book not found');
        }
    };

    const fetchReviews = async () => {
        try {
            const { data } = await api.get(`/reviews/${id}`);
            setReviews(data);
        } catch (err) {
            console.error('Error fetching reviews:', err);
        }
    };

    const fetchWishlistStatus = async () => {
        if (!userInfo) return;
        try {
            const { data } = await api.get('/wishlist');
            setInWishlist(data.some(b => b._id === id));
        } catch (err) {
            console.error('Error checking wishlist:', err);
        }
    };

    const toggleWishlist = async () => {
        if (!userInfo) return alert('Please log in to add to wishlist');
        setWishlistLoading(true);
        try {
            if (inWishlist) {
                await api.delete(`/wishlist/${id}`);
                setInWishlist(false);
            } else {
                await api.post(`/wishlist/${id}`);
                setInWishlist(true);
            }
        } catch (err) {
            alert('Failed to update wishlist');
        } finally {
            setWishlistLoading(false);
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            await Promise.all([fetchBook(), fetchReviews(), fetchWishlistStatus()]);
            setLoading(false);
        };
        fetchData();
    }, [id, userInfo]);

    const handleReviewSubmitted = () => {
        fetchBook();
        fetchReviews();
    };

    if (loading) {
        return (
            <div className="book-details-page">
                <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                    <div className="loading-ring"></div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="book-details-page">
                <div className="container">
                    <div className="error-state glass-card" style={{ padding: '4rem', textAlign: 'center' }}>
                        <h2 className="text-gradient" style={{ fontSize: '2.5rem' }}>404</h2>
                        <p style={{ margin: '1rem 0 2rem' }}>{error}</p>
                        <Link to="/">
                            <Button variant="outline">Back to Library</Button>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const isOutOfStock = book.stock === 0;

    return (
        <div className="book-details-page">
            <div className="container">
                <Link to="/" className="back-breadcrumb">
                    <span className="breadcrumb-arrow">←</span> Volume Library
                </Link>

                <div className="book-details-layout">
                    {/* Left: Visual Section */}
                    <div className="book-visual-column">
                        <Card className="book-main-card">
                            <div className="book-cover-wrapper">
                                {coverFailed ? (
                                    <div className="book-cover-placeholder">
                                        <span className="book-cover-placeholder-icon">📖</span>
                                        <p className="book-cover-placeholder-title">{book.title}</p>
                                    </div>
                                ) : (
                                    <img
                                        src={coverSrc || book.image || (book.isbn ? `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg` : null)}
                                        alt={book.title}
                                        className="book-cover-img"
                                        onError={() => {
                                            const olUrl = book.isbn ? `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg` : null;
                                            if (olUrl && coverSrc !== olUrl) {
                                                setCoverSrc(olUrl);
                                            } else {
                                                setCoverFailed(true);
                                            }
                                        }}
                                    />
                                )}
                                <div className="book-cover-overlay"></div>
                            </div>
                        </Card>
                        
                        {/* Status Badges */}
                        <div className="book-status-row">
                             {book.stock > 0 ? (
                                <Badge variant="success">Available • {book.stock} left</Badge>
                            ) : (
                                <Badge variant="danger">Archived (Out of Stock)</Badge>
                            )}
                            {book.isRentable && <Badge variant="gold">Rental Enabled</Badge>}
                        </div>
                    </div>

                    {/* Right: Content Section */}
                    <div className="book-content-column">
                        <header className="book-header-section">
                            <div className="book-category-row">
                                <Badge variant="info">{book.category}</Badge>
                                <span className="book-isbn">ISBN: {book.isbn || '978-0-123456-78-9'}</span>
                            </div>
                            
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <h1 className="book-title-elite">{book.title}</h1>
                                <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    onClick={toggleWishlist} 
                                    disabled={wishlistLoading}
                                    className={`wishlist-toggle ${inWishlist ? 'active' : ''}`}
                                >
                                    {inWishlist ? '♥' : '♡'}
                                </Button>
                            </div>
                            
                            <p className="book-author-elite">Authored by <span>{book.author}</span></p>
                        </header>

                        <div className="book-pricing-grid">
                            <div className="price-card purchase-option">
                                <span className="option-label">Owner's Edition</span>
                                <div className="option-price">₹{book.price}</div>
                                <Button 
                                    variant="primary" 
                                    style={{ width: '100%' }}
                                    disabled={isOutOfStock}
                                    onClick={() => addToCart(book)}
                                >
                                    {isOutOfStock ? 'Sold Out' : 'Purchase New'}
                                </Button>
                            </div>

                            {book.isRentable && (
                                <div className="price-card rental-option">
                                    <span className="option-label">Terminal Rental</span>
                                    <div className="option-price">₹{book.rentalPrice}<small>/mo</small></div>
                                    <Button 
                                        variant="outline" 
                                        style={{ width: '100%' }}
                                        disabled={isOutOfStock}
                                    >
                                        Place Rental Order
                                    </Button>
                                </div>
                            )}
                        </div>

                        <div className="book-description-section">
                            <h3 className="sub-title-elite">Abstract</h3>
                            <p className="description-text">{book.description || 'No abstract available for this edition.'}</p>
                        </div>

                        {book.courseCodes && book.courseCodes.length > 0 && (
                            <div className="book-academic-section">
                                <h3 className="sub-title-elite">Syllabus Mapping</h3>
                                <div className="chip-cloud">
                                    {book.courseCodes.map((code, idx) => (
                                        <Link key={idx} to={`/courses?courseCode=${code}`}>
                                            <Chip active>{code}</Chip>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="book-specs-grid">
                             <div className="spec-item">
                                <span className="spec-label">Department</span>
                                <span className="spec-value">{book.department || 'General'}</span>
                             </div>
                             <div className="spec-item">
                                <span className="spec-label">Subject</span>
                                <span className="spec-value">{book.subject || 'Standard'}</span>
                             </div>
                             <div className="spec-item">
                                <span className="spec-label">Level</span>
                                <span className="spec-value">{book.learningLevel || 'Undergraduate'}</span>
                             </div>
                        </div>
                    </div>
                </div>

                {/* Reviews Section */}
                <section className="book-social-section">
                    <div className="section-divider"></div>
                    
                    <div className="reviews-layout">
                        <div className="reviews-header">
                            <h2 className="text-gradient">Peer Reviews</h2>
                            {book.ratings && <RatingDisplay ratings={book.ratings} />}
                        </div>

                        {userInfo ? (
                            <div className="review-composer glass-card">
                                <ReviewForm
                                    bookId={id}
                                    onReviewSubmitted={handleReviewSubmitted}
                                />
                            </div>
                        ) : (
                            <div className="login-prompt glass-card">
                                <p>Authenticate to share your academic peer review.</p>
                                <Link to="/login" state={{ from: `/book/${id}` }}>
                                    <Button variant="ghost">Sign In</Button>
                                </Link>
                            </div>
                        )}

                        <div className="reviews-list-container">
                            <ReviewList
                                reviews={reviews}
                                onReviewsUpdate={fetchReviews}
                            />
                        </div>
                    </div>
                </section>

                {/* More Like This */}
                <section className="book-details-recs">
                    <div className="container">
                        <RecommendationStrip
                            title="More Like This"
                            books={similarBooks}
                            source={simSource}
                            loading={simLoading}
                            maxVisible={6}
                            showReasons={true}
                        />
                    </div>
                </section>
            </div>
        </div>
    );
};

export default BookDetailsPage;
