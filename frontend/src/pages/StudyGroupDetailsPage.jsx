import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import BookCard from '../components/BookCard';
import './StudyGroupsPage.css'; // Inheriting styles

const StudyGroupDetailsPage = () => {
    const { id } = useParams();
    const { userInfo } = useAuth();
    const [group, setGroup] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [joining, setJoining] = useState(false);

    useEffect(() => {
        const fetchGroup = async () => {
            try {
                const { data } = await api.get(`/study-groups/${id}`);
                setGroup(data);
            } catch (err) {
                setError('Failed to load study group details.');
            } finally {
                setLoading(false);
            }
        };
        fetchGroup();
    }, [id]);

    const handleJoin = async () => {
        if (!userInfo) return alert('Please login to join this group');
        setJoining(true);
        try {
            await api.post(`/study-groups/${id}/join`);
            // Optimistic update
            setGroup(prev => ({
                ...prev,
                members: [...prev.members, { user: userInfo }]
            }));
            alert('Successfully joined the group!');
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to join group');
        } finally {
            setJoining(false);
        }
    };

    const handleLeave = async () => {
        if (!window.confirm('Are you sure you want to leave this group?')) return;
        setJoining(true);
        try {
            await api.post(`/study-groups/${id}/leave`);
            // Optimistic update
            setGroup(prev => ({
                ...prev,
                members: prev.members.filter(m => m.user._id !== userInfo._id)
            }));
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to leave group');
        } finally {
            setJoining(false);
        }
    };

    if (loading) return <div className="loading-screen"><div className="loading-ring"></div></div>;
    if (error) return <div className="error-state">{error}</div>;
    if (!group) return null;

    const getMemberUser = (member) => {
        if (!member?.user || typeof member.user !== 'object') {
            return null;
        }

        return member.user;
    };

    const visibleMembers = (group.members || [])
        .map((member) => ({ ...member, user: getMemberUser(member) }))
        .filter((member) => member.user);

    const isMember = userInfo && visibleMembers.some(m => m.user._id === userInfo._id);
    const isOwner = userInfo && group.owner._id === userInfo._id;
    const isFull = visibleMembers.length >= group.maxMembers;

    return (
        <div className="sg-page" style={{ paddingBottom: '4rem' }}>
            <header className="sg-header">
                <div className="container sg-header__inner" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                    <div className="sg-badges" style={{ marginBottom: '1rem' }}>
                        {group.courseCode && <span className="sg-badge code">{group.courseCode}</span>}
                        {group.department && <span className="sg-badge dept">{group.department}</span>}
                    </div>
                    <h1 className="sg-title">{group.title}</h1>
                    <p className="sg-owner" style={{ fontSize: '1rem', marginTop: '0.5rem' }}>Organized by <strong>{group.owner.name}</strong></p>
                </div>
            </header>

            <main className="container">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '3rem' }}>
                    
                    {/* Main Content */}
                    <div className="sg-content-col">
                        <section className="sg-section" style={{ marginBottom: '3rem' }}>
                            <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem' }}>About this Group</h2>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>{group.description || 'No description provided.'}</p>
                        </section>

                        <section className="sg-section">
                            <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem' }}>Related Material</h2>
                            {group.books && group.books.length > 0 ? (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.5rem' }}>
                                    {group.books.map(book => (
                                        <BookCard key={book._id} book={book} />
                                    ))}
                                </div>
                            ) : (
                                <div className="empty-state">No books connected to this study group yet.</div>
                            )}
                        </section>
                    </div>

                    {/* Sidebar */}
                    <aside className="sg-sidebar">
                        <div className="sg-meta card-hover-fx" style={{ border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div>
                                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', fontFamily: 'var(--font-display)' }}>Membership</h3>
                                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                    <span>Current Members</span>
                                    <strong>{visibleMembers.length} / {group.maxMembers}</strong>
                                </div>
                                <div style={{ width: '100%', height: '6px', background: 'var(--bg-secondary)', borderRadius: '3px', marginTop: '0.5rem', overflow: 'hidden' }}>
                                    <div style={{ width: `${(visibleMembers.length / group.maxMembers) * 100}%`, height: '100%', background: 'var(--accent-primary)', borderRadius: '3px' }}></div>
                                </div>
                            </div>

                            <div className="sg-actions">
                                {isOwner ? (
                                    <button className="btn btn-outline" style={{ width: '100%' }} disabled>You are the Owner</button>
                                ) : isMember ? (
                                    <button className="btn btn-outline" style={{ width: '100%', color: 'var(--danger-color)', borderColor: 'var(--danger-color)' }} onClick={handleLeave} disabled={joining}>
                                        {joining ? 'Leaving...' : 'Leave Group'}
                                    </button>
                                ) : isFull ? (
                                    <button className="btn btn-primary" style={{ width: '100%', opacity: 0.5 }} disabled>Group is Full</button>
                                ) : (
                                    <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleJoin} disabled={joining}>
                                        {joining ? 'Joining...' : 'Join Group'}
                                    </button>
                                )}
                            </div>

                            <div>
                                <h3 style={{ fontSize: '0.9rem', marginBottom: '1rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Members List</h3>
                                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                                    {visibleMembers.map(m => (
                                        <li key={m.user._id} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 'bold' }}>
                                                {m.user.name.charAt(0)}
                                            </div>
                                            <span style={{ fontSize: '0.9rem' }}>{m.user.name}</span>
                                            {m.user._id === group.owner._id && <span style={{ fontSize: '0.7rem', background: 'var(--accent-light)', color: 'var(--accent-primary)', padding: '0.1rem 0.4rem', borderRadius: '1rem', marginLeft: 'auto' }}>Owner</span>}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </aside>
                </div>
            </main>
        </div>
    );
};

export default StudyGroupDetailsPage;
