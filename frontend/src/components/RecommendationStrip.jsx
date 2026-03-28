import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Card from './ui/Card';
import Badge from './ui/Badge';
import './RecommendationStrip.css';

const SkeletonCard = () => (
    <div className="rec-skeleton-card">
        <div className="rec-skeleton-img" />
        <div className="rec-skeleton-body">
            <div className="rec-skeleton-line long" />
            <div className="rec-skeleton-line short" />
            <div className="rec-skeleton-line med" />
        </div>
    </div>
);

const sourceLabels = {
    'personalized': 'Personalized for You',
    'personalized+trending': 'Based on Your History',
    'trending': 'Trending Now',
    'course-based': 'For This Course',
    'semester-based': 'For This Semester',
    'book-similarity': 'More Like This',
    'curated': 'Curated Selection',
    'faculty-picks': 'Faculty Picks',
};

/**
 * RecommendationStrip — reusable premium recommendation section.
 * 
 * Props:
 *  - title: Section heading
 *  - books: Array of book objects with optional _reasons[]
 *  - source: API source string (used for automatic sub-label)
 *  - loading: boolean
 *  - error: string
 *  - maxVisible: number (default 6)
 *  - showReasons: boolean — show why the book was recommended
 *  - variant: 'card' | 'row' (layout variant)
 */
const RecommendationStrip = ({
    title = 'Recommended',
    books = [],
    source = '',
    loading = false,
    error = null,
    maxVisible = 6,
    showReasons = false,
    variant = 'card',
}) => {
    const subLabel = sourceLabels[source] || '';

    if (error) return null; // silently fail — don't disrupt page layout
    if (!loading && books.length === 0) return null;

    return (
        <section className="rec-strip">
            <div className="rec-strip-header">
                <div>
                    <h2 className="rec-strip-title">{title}</h2>
                    {subLabel && <span className="rec-strip-source">{subLabel}</span>}
                </div>
            </div>

            <div className={`rec-strip-grid ${variant === 'row' ? 'row-variant' : ''}`}>
                {loading
                    ? Array.from({ length: maxVisible }).map((_, i) => <SkeletonCard key={i} />)
                    : books.slice(0, maxVisible).map((book, i) => (
                        <motion.div
                            key={book._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05, duration: 0.4 }}
                        >
                            <Link to={`/book/${book._id}`} className="rec-card-link">
                                <Card className="rec-book-card">
                                    <div className="rec-card-img">
                                        <img
                                            src={book.image || 'https://images.unsplash.com/photo-1543004471-240ce48a005f?auto=format&fit=crop&q=80&w=300'}
                                            alt={book.title}
                                            onError={(e) => {
                                                e.currentTarget.onerror = null;
                                                e.currentTarget.src = 'https://images.unsplash.com/photo-1543004471-240ce48a005f?auto=format&fit=crop&q=80&w=300';
                                            }}
                                        />
                                        {book._reasons?.length > 0 && showReasons && (
                                            <div className="rec-reason-chip">
                                                {book._reasons[0]}
                                            </div>
                                        )}
                                        {book.isFeatured && (
                                            <div className="rec-featured-badge">◆ Featured</div>
                                        )}
                                    </div>
                                    <div className="rec-card-body">
                                        <div className="rec-card-top">
                                            {book.department && <Badge variant="info">{book.department}</Badge>}
                                        </div>
                                        <h4 className="rec-card-title">{book.title}</h4>
                                        <p className="rec-card-author">by {book.author}</p>
                                        <div className="rec-card-footer">
                                            <span className="rec-card-price">₹{book.price?.toFixed(0)}</span>
                                            {book.ratings?.average > 0 && (
                                                <span className="rec-card-rating">
                                                    ★ {book.ratings.average.toFixed(1)}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </Card>
                            </Link>
                        </motion.div>
                    ))
                }
            </div>
        </section>
    );
};

export default RecommendationStrip;
