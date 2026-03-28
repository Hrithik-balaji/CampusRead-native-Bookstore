import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import BookCard from '../components/BookCard';
import Badge from '../components/ui/Badge';
import Card from '../components/ui/Card';
import './FacultyRecommendationsPage.css';

const FacultyRecommendationsPage = () => {
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchRecs = async () => {
            try {
                const { data } = await api.get('/faculty-recommendations');
                setRecommendations(data);
                setError(null);
            } catch (err) {
                setError('Failed to load faculty recommendations.');
            } finally {
                setLoading(false);
            }
        };

        fetchRecs();
    }, []);

    if (loading) return (
        <div className="faculty-recs-page">
            <div className="container" style={{ display: 'flex', justifyContent: 'center', minHeight: '60vh', alignItems: 'center' }}>
                <div className="loading-ring"></div>
            </div>
        </div>
    );

    if (error) return (
        <div className="faculty-recs-page">
            <div className="container" style={{ textAlign: 'center', padding: '5rem' }}>
                <Card className="error-card glass-card">
                    <p>{error}</p>
                </Card>
            </div>
        </div>
    );

    return (
        <div className="faculty-recs-page">
            <div className="container">
                <header className="fr-header-elite">
                    <Badge variant="gold">Scholarly Endorsements</Badge>
                    <h1 className="text-gradient">Faculty Picks</h1>
                    <p className="subtitle-elite">Discover volumes meticulously vetted and endorsed by senior department professors.</p>
                </header>

                <main className="fr-main">
                    {recommendations.length === 0 ? (
                        <div className="empty-state-elite glass-card">
                            <span className="empty-icon">📂</span>
                            <h3>No active endorsements.</h3>
                            <p>Contact your department representative to nominate faculty recommendations.</p>
                        </div>
                    ) : (
                        <div className="fr-list-elite">
                            {recommendations.map(rec => (
                                <Card key={rec._id} className="fr-block-elite">
                                    <div className="fr-block-inner">
                                        <div className="fr-profile-sidebar">
                                            <div className="fr-avatar-wrapper">
                                                {rec.faculty?.avatar ? (
                                                    <img src={rec.faculty.avatar} alt={rec.facultyName} className="fr-avatar-img" />
                                                ) : (
                                                    <div className="fr-avatar-placeholder">
                                                        {rec.facultyName?.charAt(0) || 'F'}
                                                    </div>
                                                )}
                                                <div className="fr-status-dot"></div>
                                            </div>
                                            
                                            <div className="fr-identity">
                                                <h3 className="fr-name">{rec.facultyName}</h3>
                                                <p className="fr-role">{rec.designation}</p>
                                                <Badge variant="info" style={{ marginTop: '0.5rem' }}>{rec.department}</Badge>
                                            </div>
                                            
                                            <div className="fr-context-box">
                                                {rec.courseCode && (
                                                    <div className="fr-context-item">
                                                        <span className="label">Course Target</span>
                                                        <span className="value">{rec.courseCode}</span>
                                                    </div>
                                                )}
                                                {rec.subject && (
                                                    <div className="fr-context-item">
                                                        <span className="label">Domain</span>
                                                        <span className="value">{rec.subject}</span>
                                                    </div>
                                                )}
                                            </div>

                                            {rec.note && (
                                                <blockquote className="fr-quote-note">
                                                    "{rec.note}"
                                                </blockquote>
                                            )}
                                        </div>
                                        
                                        <div className="fr-recommendations-area">
                                            <div className="area-label">Endorsed Volumes</div>
                                            <div className="fr-books-grid-elite">
                                                {rec.books?.map(book => (
                                                    <BookCard key={book._id} book={book} />
                                                ))}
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

export default FacultyRecommendationsPage;
