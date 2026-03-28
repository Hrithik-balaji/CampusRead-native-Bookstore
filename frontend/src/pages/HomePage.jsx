import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import BookCard from '../components/BookCard';
import BookScroll from '../components/BookScroll';
import Button from '../components/ui/Button';
import Chip from '../components/ui/Chip';
import Card from '../components/ui/Card';
import './HomePage.css';

const academicCategories = [
    'Computer Science', 
    'Engineering', 
    'Mathematics', 
    'Business', 
    'Medicine', 
    'Pure Sciences', 
    'Social Sciences'
];

const HomePage = () => {
    const [featuredBooks, setFeaturedBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchParams] = useSearchParams();

    useEffect(() => {
        const fetchFeatured = async () => {
            try {
                setLoading(true);
                // Fetch curated featured books
                const { data } = await api.get('/books/curated/featured');
                setFeaturedBooks(data.slice(0, 8));
                setLoading(false);
            } catch (err) {
                // Fallback to general books if curated endpoint fails
                try {
                    const { data } = await api.get('/books?limit=8');
                    setFeaturedBooks(data.books);
                } catch (innerErr) {
                    setError('Unable to load featured collections.');
                }
                setLoading(false);
            }
        };
        fetchFeatured();
    }, []);

    return (
        <div className="home-page">
            {/* Scrolly Hero Component */}
            <BookScroll />

            {/* Academic Entry Points - Precision Navigation */}
            <section className="section bg-deep">
                <div className="container">
                    <header className="home-header-center">
                        <h2 className="text-gradient">Academic Entry Points</h2>
                        <p className="subtitle-elite">Direct conduits to specific syllabus and faculty targets.</p>
                    </header>
                    
                    <div className="academic-nav-grid">
                        <Link to="/courses" className="academic-card glass-card">
                            <div className="academic-card-icon">📚</div>
                            <div className="academic-card-info">
                                <h3>Course Registry</h3>
                                <p>Locate volumes indexed by specific university course codes.</p>
                            </div>
                        </Link>
                        
                        <Link to="/semesters" className="academic-card glass-card">
                            <div className="academic-card-icon">🗓️</div>
                            <div className="academic-card-info">
                                <h3>Semester Bundles</h3>
                                <p>Acquire curated reading sets for the current academic term.</p>
                            </div>
                        </Link>
                        
                        <Link to="/faculty-picks" className="academic-card glass-card">
                            <div className="academic-card-icon">⭐</div>
                            <div className="academic-card-info">
                                <h3>Faculty Endorsed</h3>
                                <p>Discover high-impact texts recommended by senior faculty.</p>
                            </div>
                        </Link>

                        <Link to="/explore" className="academic-card glass-card highlight">
                            <div className="academic-card-icon">🔍</div>
                            <div className="academic-card-info">
                                <h3>Universal Search</h3>
                                <p>Access the full repository with advanced filtering and metadata.</p>
                            </div>
                        </Link>
                    </div>
                </div>
            </section>

            {/* Curated Spotlight */}
            <section className="section" id="featured">
                <div className="container">
                    <div className="section-title-row">
                        <div>
                            <h2 className="text-gradient">Featured Spotlight</h2>
                            <p className="subtitle-elite">Essential readings for the modern academic.</p>
                        </div>
                        <Link to="/explore">
                            <Button variant="outline" size="sm">Explore Full Library</Button>
                        </Link>
                    </div>

                    <div className="featured-categories-row">
                        {academicCategories.map(cat => (
                            <Link key={cat} to={`/explore?category=${encodeURIComponent(cat)}`}>
                                <Chip>{cat}</Chip>
                            </Link>
                        ))}
                    </div>

                    {loading ? (
                        <div className="loading-grid-elite">
                            {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: '380px', borderRadius: '12px' }} />)}
                        </div>
                    ) : error ? (
                        <div className="error-state-box">{error}</div>
                    ) : (
                        <div className="books-grid">
                            <AnimatePresence>
                                {featuredBooks.map(book => (
                                    <motion.div 
                                        key={book._id}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                    >
                                        <BookCard book={book} />
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            </section>

            {/* Campus Services Section */}
            <section className="section bg-surface">
                <div className="container">
                    <div className="campus-services-layout">
                        <div className="service-promo-card glass-card">
                            <h3 className="service-title">Used Marketplace</h3>
                            <p>Connect with peers to trade used textbooks at fair campus rates.</p>
                            <Link to="/marketplace">
                                <Button variant="primary">Access Marketplace</Button>
                            </Link>
                        </div>
                        
                        <div className="service-promo-card glass-card">
                            <h3 className="service-title">Study Groups</h3>
                            <p>Sync with students in your courses for collaborative learning.</p>
                            <Link to="/study-groups">
                                <Button variant="gold">Join a Group</Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HomePage;
