import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Chip from '../components/ui/Chip';
import Card from '../components/ui/Card';
import './StudyGroupsPage.css';

const UsersIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
        <circle cx="9" cy="7" r="4"></circle>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
    </svg>
);

const StudyGroupsPage = () => {
    const [allGroups, setAllGroups] = useState([]);
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { userInfo } = useAuth();

    // Filters
    const [department, setDepartment] = useState('All');
    const departments = ['All', ...new Set(allGroups.map(group => group.department).filter(Boolean))];

    useEffect(() => {
        const fetchGroups = async () => {
            setLoading(true);
            try {
                const { data } = await api.get('/study-groups');
                setAllGroups(data);
                setError(null);
            } catch (err) {
                setError('Failed to load study groups.');
            } finally {
                setLoading(false);
            }
        };
        fetchGroups();
    }, []);

    useEffect(() => {
        setGroups(
            department === 'All'
                ? allGroups
                : allGroups.filter((group) => group.department === department)
        );
    }, [allGroups, department]);

    return (
        <div className="sg-page">
            <div className="container">
                <header className="sg-header-elite">
                    <Badge variant="info">Sync & Solve</Badge>
                    <h1 className="text-gradient">Study Guilds</h1>
                    <p className="subtitle-elite">Collaborative ecosystems designed for collective academic mastery.</p>
                </header>

                <div className="sg-layout-elite">
                    {/* Sidebar Registry */}
                    <aside className="sg-sidebar">
                        <Card className="sg-sidebar-card">
                            <h3 className="sidebar-label">Active Branches</h3>
                            <div className="dept-filter-stack">
                                {departments.map(dept => (
                                    <Chip 
                                        key={dept} 
                                        active={department === dept}
                                        onClick={() => setDepartment(dept)}
                                    >
                                        {dept}
                                    </Chip>
                                ))}
                            </div>
                            
                            {userInfo && (
                                <div className="sg-sidebar-action">
                                    <p className="action-note">Can't find your caucus?</p>
                                    <Button variant="primary" style={{ width: '100%' }}>Establish New Guild</Button>
                                </div>
                            )}
                        </Card>
                    </aside>

                    {/* Content Area */}
                    <main className="sg-main-content">
                        {loading ? (
                            <div className="sg-loading-grid">
                                {[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: '300px', borderRadius: '12px' }} />)}
                            </div>
                        ) : error ? (
                            <Card className="sg-error-card glass-card">
                                <p>{error}</p>
                                <Button variant="outline" onClick={() => window.location.reload()}>Retry Search</Button>
                            </Card>
                        ) : groups.length === 0 ? (
                            <div className="empty-state-elite glass-card">
                                <span className="empty-icon">👥</span>
                                <h3>Guild Directory Empty</h3>
                                <p>No active study guilds were found in the {department} branch.</p>
                                <Button variant="ghost">Be the First to Organize</Button>
                            </div>
                        ) : (
                            <div className="sg-grid-elite">
                                {groups.map(group => (
                                    <Card key={group._id} className="sg-guild-card" hoverable>
                                        <div className="sg-card-content">
                                            <div className="sg-card-top">
                                                <div className="sg-badges-row">
                                                    <Badge variant="gold">{group.courseCode || 'General'}</Badge>
                                                    <Badge variant="outline">{group.department}</Badge>
                                                </div>
                                                <h3 className="sg-guild-title">{group.title}</h3>
                                                <p className="sg-guild-desc">{group.description}</p>
                                            </div>

                                            <div className="sg-card-mid">
                                                <div className="sg-member-stat">
                                                    <UsersIcon />
                                                    <span className="stat-count">{group.members?.length || 0} / {group.maxMembers}</span>
                                                    <span className="stat-label">Academics</span>
                                                </div>
                                                <div className="sg-progress-track">
                                                    <div 
                                                        className="sg-progress-bar" 
                                                        style={{ width: `${((group.members?.length || 0) / group.maxMembers) * 100}%` }}
                                                    ></div>
                                                </div>
                                            </div>

                                            <div className="sg-card-bottom">
                                                <div className="sg-lead-info">
                                                    <span className="lead-label">Lead</span>
                                                    <span className="lead-name">{group.owner?.name}</span>
                                                </div>
                                                <Link to={`/study-groups/${group._id}`}>
                                                    <Button variant="outline" size="sm">Enter Guild</Button>
                                                </Link>
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default StudyGroupsPage;
