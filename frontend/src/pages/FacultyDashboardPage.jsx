import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Card from '../components/ui/Card';
import './FacultyDashboardPage.css';

const FacultyDashboardPage = () => {
    const { userInfo } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({ totalRecs: 0, activeBooks: 0, featuredRecs: 0 });
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!userInfo || (userInfo.role !== 'faculty' && userInfo.role !== 'admin')) {
            navigate('/dashboard');
            return;
        }

        const fetchFacultyData = async () => {
            try {
                const { data } = await api.get('/faculty-recommendations');
                const myRecs = data.filter(r => {
                    const facultyId = r.faculty?._id || r.faculty;
                    if (facultyId && userInfo._id) {
                        return String(facultyId) === String(userInfo._id);
                    }
                    return r.facultyName === userInfo.name;
                });
                setRecommendations(myRecs);

                const uniqueBooks = new Set(
                    myRecs.flatMap(r => (r.books || []).map(b => String(b?._id || b))).filter(Boolean)
                );

                setStats({
                    totalRecs: myRecs.length,
                    activeBooks: uniqueBooks.size,
                    featuredRecs: myRecs.filter(r => r.isFeatured).length,
                });
            } catch (err) {
                console.error("Failed to load faculty dashboard", err);
            } finally {
                setLoading(false);
            }
        };

        fetchFacultyData();
    }, [userInfo, navigate]);

    if (loading) return (
        <div className="faculty-dash-page">
            <div className="container" style={{ display: 'flex', justifyContent: 'center', minHeight: '60vh', alignItems: 'center' }}>
                <div className="loading-ring"></div>
            </div>
        </div>
    );

    return (
        <div className="faculty-dash-page">
            <div className="container">
                <header className="fd-header-elite">
                    <Badge variant="gold">Faculty Command Center</Badge>
                    <h1 className="text-gradient">Scholarly Dashboard</h1>
                    <p className="subtitle-elite">Curate academic materials and monitor departmental impact.</p>
                </header>

                <div className="fd-stats-grid">
                    <Card className="fd-stat-card">
                        <span className="fd-stat-label">Endorsements</span>
                        <span className="fd-stat-value">{stats.totalRecs}</span>
                        <span className="fd-stat-desc">Active Collections</span>
                    </Card>
                    <Card className="fd-stat-card highlight">
                        <span className="fd-stat-label">Curated Volumes</span>
                        <span className="fd-stat-value">{stats.activeBooks}</span>
                        <span className="fd-stat-desc">Linked to Syllabus</span>
                    </Card>
                    <Card className="fd-stat-card">
                        <span className="fd-stat-label">Featured Picks</span>
                        <span className="fd-stat-value">{stats.featuredRecs}</span>
                        <span className="fd-stat-desc">Spotlighted Collections</span>
                    </Card>
                </div>

                <div className="fd-layout">
                    <main className="fd-main-content">
                        <Card className="fd-registry-card">
                            <div className="fd-card-header">
                                <h3>Active Recommendations</h3>
                                <Button variant="primary" size="sm">+ New Endorsement</Button>
                            </div>
                            
                            {recommendations.length === 0 ? (
                                <div className="fd-empty-state">
                                    <p>No active recommendations found in your registry.</p>
                                    <Button variant="ghost">Initialize First Collection</Button>
                                </div>
                            ) : (
                                <div className="fd-table-wrap">
                                    <table className="fd-table">
                                        <thead>
                                            <tr>
                                                <th>Course/Subject</th>
                                                <th>Department</th>
                                                <th>Books Count</th>
                                                <th>Control</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {recommendations.map(rec => (
                                                <tr key={rec._id}>
                                                    <td>
                                                        <div className="fd-rec-info">
                                                            <span className="fd-rec-title">{rec.courseCode || rec.subject}</span>
                                                            <span className="fd-rec-sub">{rec.note?.substring(0, 40)}...</span>
                                                        </div>
                                                    </td>
                                                    <td><Badge variant="info">{rec.department}</Badge></td>
                                                    <td className="fd-count-cell">{rec.books?.length || 0} Volumes</td>
                                                    <td>
                                                        <Button variant="ghost" size="sm">Manage</Button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </Card>
                    </main>

                    <aside className="fd-sidebar">
                        <Card className="fd-profile-card">
                            <div className="fd-profile-header">
                                <div className="fd-avatar-large">
                                    {userInfo?.name?.charAt(0)}
                                </div>
                                <div className="fd-profile-info">
                                    <h3>{userInfo?.name}</h3>
                                    <p>{userInfo?.designation || 'Senior Faculty'}</p>
                                </div>
                            </div>
                            <div className="fd-profile-meta">
                                <div className="meta-row">
                                    <span>Department</span>
                                    <span>{userInfo?.department || 'Academic'}</span>
                                </div>
                                <div className="meta-row">
                                    <span>Auth Level</span>
                                    <Badge variant="gold">Faculty</Badge>
                                </div>
                            </div>
                            <div className="fd-sidebar-actions">
                                <Button variant="outline" style={{width: '100%'}}>Edit Profile</Button>
                                <Button variant="ghost" style={{width: '100%'}}>Syllabus Sync</Button>
                            </div>
                        </Card>
                    </aside>
                </div>
            </div>
        </div>
    );
};

export default FacultyDashboardPage;
