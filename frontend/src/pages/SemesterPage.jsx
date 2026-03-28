import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import './SemesterPage.css';

const SemesterPage = () => {
    const [collections, setCollections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchCollections = async () => {
            try {
                const { data } = await api.get('/semesters');
                // Group by department for display
                const grouped = data.reduce((acc, curr) => {
                    const dept = curr.department || 'General';
                    if (!acc[dept]) acc[dept] = [];
                    acc[dept].push(curr);
                    return acc;
                }, {});
                setCollections(grouped);
                setError(null);
            } catch (err) {
                setError('Failed to load semester collections.');
            } finally {
                setLoading(false);
            }
        };

        fetchCollections();
    }, []);

    if (loading) return <div className="loading-screen"><div className="loading-ring"></div></div>;
    if (error) return <div className="error-state">{error}</div>;

    return (
        <div className="semester-page">
            <header className="sp-header">
                <div className="container sp-header__inner">
                    <h1 className="sp-title">Semester Collections</h1>
                    <p className="sp-subtitle">Curated reading lists organized by academic term.</p>
                </div>
            </header>

            <main className="container sp-main">
                {Object.keys(collections).length === 0 ? (
                    <div className="empty-state">No semester collections published yet.</div>
                ) : (
                    Object.entries(collections).map(([dept, colList]) => (
                        <section key={dept} className="sp-department-section">
                            <h2 className="section-title">{dept}</h2>
                            <div className="sp-grid">
                                {colList.map(collection => (
                                    <Card key={collection._id} className="sp-card-elite" hoverable>
                                        <div className="sp-card-content">
                                            <div className="sp-card-header">
                                                <Badge variant="gold">Semester {collection.semester}</Badge>
                                            </div>
                                            <h3 className="sp-card-title">{collection.title}</h3>
                                            <p className="sp-card-desc">{collection.description}</p>
                                            
                                            <div className="sp-card-stats">
                                                <div className="stat-item">
                                                    <span className="stat-label">Books</span>
                                                    <span className="stat-value">{collection.books?.length || 0}</span>
                                                </div>
                                                <div className="stat-item">
                                                    <span className="stat-label">Courses</span>
                                                    <span className="stat-value">{collection.courseCodes?.length || 0}</span>
                                                </div>
                                            </div>
                                            
                                            <Link 
                                                to={`/explore?semester=${collection.semester}&department=${encodeURIComponent(dept)}`} 
                                                className="btn btn-primary btn-sm" 
                                                style={{width: '100%', marginTop: 'auto'}}
                                            >
                                                View Collection
                                            </Link>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </section>
                    ))
                )}
            </main>
        </div>
    );
};

export default SemesterPage;
