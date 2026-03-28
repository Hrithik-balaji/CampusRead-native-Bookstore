import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import './AdminPage.css';

// ─── Icon Set ─────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} />
    </svg>
);

const OverviewTab = ({ data }) => {
    if (!data) return <div className="admin-loading"><div className="loading-ring" /></div>;
    const plates = [
        { label: 'Total Users', value: data.users, sub: `${data.activeUsers} active`, variant: 'default' },
        { label: 'Catalog Books', value: data.books, sub: 'Indexed volumes', variant: 'default' },
        { label: 'Orders Placed', value: data.orders, sub: 'All time', variant: 'default' },
        { label: 'Active Rentals', value: data.rentals, sub: 'Lease agreements', variant: 'default' },
        { label: 'Peer Listings', value: data.listings, sub: 'Marketplace', variant: 'default' },
        { label: 'Gross Revenue', value: `₹${Number(data.revenue || 0).toFixed(0)}`, sub: 'Paid orders', variant: 'gold' },
        { label: 'Pending Review', value: data.pendingModeration, sub: 'Listings in queue', variant: data.pendingModeration > 0 ? 'alert' : 'default' },
        { label: 'Stock Alerts', value: data.lowStockBooks + data.outOfStockBooks, sub: `${data.outOfStockBooks} out of stock`, variant: data.outOfStockBooks > 0 ? 'alert' : 'default' },
    ];
    return (
        <div className="overview-grid">
            {plates.map(p => (
                <Card key={p.label} className={`kpi-plate ${p.variant}`}>
                    <span className="kpi-label">{p.label}</span>
                    <span className="kpi-value">{p.value}</span>
                    <span className="kpi-sub">{p.sub}</span>
                </Card>
            ))}
        </div>
    );
};

const RevenueTab = ({ revenue }) => {
    if (!revenue) return <div className="admin-loading"><div className="loading-ring" /></div>;
    const max = Math.max(...revenue.map(r => r.revenue), 1);
    return (
        <div className="revenue-section">
            <Card className="revenue-chart-card">
                <h3 className="section-title">Monthly Revenue</h3>
                <div className="bar-chart-elite">
                    {revenue.slice(0, 12).reverse().map(r => (
                        <div key={r._id} className="bar-group">
                            <div className="bar-wrap">
                                <div className="bar-tooltip">₹{r.revenue.toFixed(0)}<br />{r.count} orders</div>
                                <div className="bar" style={{ height: `${(r.revenue / max) * 100}%` }} />
                            </div>
                            <span className="bar-label">{r._id.slice(5)}</span>
                        </div>
                    ))}
                </div>
            </Card>
            <Card className="revenue-table-card">
                <h3 className="section-title">Monthly Breakdown</h3>
                <table className="admin-elite-table">
                    <thead><tr><th>Period</th><th>Orders</th><th>Revenue</th></tr></thead>
                    <tbody>
                        {revenue.map(r => (
                            <tr key={r._id}>
                                <td className="cell-primary">{r._id}</td>
                                <td>{r.count}</td>
                                <td className="cell-gold">₹{r.revenue.toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Card>
        </div>
    );
};

const InventoryTab = ({ inventory, onRefresh }) => {
    if (!inventory) return <div className="admin-loading"><div className="loading-ring" /></div>;
    return (
        <div className="inventory-section">
            <div className="section-header-row">
                <h3>Inventory Alerts</h3>
                <Button variant="ghost" size="sm" onClick={onRefresh}>↻ Refresh</Button>
            </div>
            <div className="inventory-columns">
                <Card className="inventory-alert-card danger">
                    <div className="alert-card-head">
                        <span className="alert-dot red" />
                        <h4>Out of Stock ({inventory.outOfStock?.length})</h4>
                    </div>
                    {inventory.outOfStock?.length === 0 ? (
                        <p className="none-msg">All volumes are in stock. ✓</p>
                    ) : inventory.outOfStock?.map(b => (
                        <div key={b._id} className="inventory-row">
                            <img src={b.image || 'https://images.unsplash.com/photo-1543004471-240ce48a005f?auto=format&fit=crop&q=80&w=60'} alt={b.title} />
                            <div className="inv-info">
                                <span className="inv-title">{b.title}</span>
                                <span className="inv-dept">{b.department}</span>
                            </div>
                            <Badge variant="outline">0 left</Badge>
                        </div>
                    ))}
                </Card>
                <Card className="inventory-alert-card warning">
                    <div className="alert-card-head">
                        <span className="alert-dot amber" />
                        <h4>Low Stock ({inventory.lowStock?.length})</h4>
                    </div>
                    {inventory.lowStock?.length === 0 ? (
                        <p className="none-msg">All stocks are healthy. ✓</p>
                    ) : inventory.lowStock?.map(b => (
                        <div key={b._id} className="inventory-row">
                            <img src={b.image || 'https://images.unsplash.com/photo-1543004471-240ce48a005f?auto=format&fit=crop&q=80&w=60'} alt={b.title} />
                            <div className="inv-info">
                                <span className="inv-title">{b.title}</span>
                                <span className="inv-dept">{b.department}</span>
                            </div>
                            <Badge variant="gold">{b.stock} left</Badge>
                        </div>
                    ))}
                </Card>
            </div>
        </div>
    );
};

const PopularBooksTab = ({ books }) => {
    if (!books) return <div className="admin-loading"><div className="loading-ring" /></div>;
    const max = Math.max(...books.map(b => b.purchaseCount || 0), 1);
    return (
        <Card className="popular-books-card">
            <h3 className="section-title">Top Performing Volumes</h3>
            <div className="pop-books-list">
                {books.length === 0 ? <p className="none-msg">No purchase data yet.</p> : books.map((b, i) => (
                    <div key={b._id} className="pop-book-row">
                        <span className="pop-rank">#{i + 1}</span>
                        <img src={b.image || 'https://images.unsplash.com/photo-1543004471-240ce48a005f?auto=format&fit=crop&q=80&w=60'} alt={b.title} />
                        <div className="pop-info">
                            <span className="pop-title">{b.title}</span>
                            <span className="pop-author">by {b.author}</span>
                            <div className="pop-bar-wrap">
                                <div className="pop-bar" style={{ width: `${((b.purchaseCount || 0) / max) * 100}%` }} />
                            </div>
                        </div>
                        <div className="pop-stats">
                            <span className="pop-count">{b.purchaseCount || 0}</span>
                            <span className="pop-count-label">sales</span>
                            <span className="pop-views">{b.viewCount || 0} views</span>
                        </div>
                    </div>
                ))}
            </div>
        </Card>
    );
};

const AcademicInsightsTab = ({ departments, courses }) => {
    return (
        <div className="academic-grid">
            <Card className="dept-chart-card">
                <h3 className="section-title">Books by Department</h3>
                {!departments ? <div className="admin-loading"><div className="loading-ring" /></div> : (
                    <div className="dept-bars">
                        {departments.map((d, i) => {
                            const max = departments[0]?.count || 1;
                            return (
                                <div key={d._id} className="dept-row">
                                    <span className="dept-name">{d._id || 'Uncategorized'}</span>
                                    <div className="dept-bar-track">
                                        <div className="dept-bar-fill" style={{ width: `${(d.count / max) * 100}%` }} />
                                    </div>
                                    <span className="dept-count">{d.count}</span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </Card>
            <Card className="course-chart-card">
                <h3 className="section-title">Popular Course Codes</h3>
                {!courses ? <div className="admin-loading"><div className="loading-ring" /></div> : (
                    <div className="course-tags">
                        {courses.map(c => (
                            <div key={c._id} className="course-tag-elite">
                                <span className="course-code">{c._id}</span>
                                <Badge variant="outline">{c.count} books</Badge>
                            </div>
                        ))}
                    </div>
                )}
            </Card>
        </div>
    );
};

const ModerationTab = ({ onAction }) => {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchListings = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/marketplace/books');
            setListings(Array.isArray(data) ? data.filter(l => l.moderationStatus === 'pending') : []);
        } catch (e) { setListings([]); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchListings(); }, [fetchListings]);

    const handleModerate = async (id, action) => {
        // Backend expects 'Approved' or 'Rejected' (capitalized)
        const statusMap = { approved: 'Approved', rejected: 'Rejected' };
        try { await api.patch(`/marketplace/${id}/moderate`, { status: statusMap[action] || action }); fetchListings(); }
        catch (e) { console.error(e); }
    };

    if (loading) return <div className="admin-loading"><div className="loading-ring" /></div>;

    return (
        <div className="moderation-section">
            <div className="section-header-row">
                <h3>Listings Pending Review ({listings.length})</h3>
                <Button variant="ghost" size="sm" onClick={fetchListings}>↻ Refresh</Button>
            </div>
            {listings.length === 0 ? (
                <Card className="empty-state-admin">
                    <span className="empty-icon">✓</span>
                    <h3>No listings awaiting moderation.</h3>
                </Card>
            ) : (
                <div className="mod-grid">
                    {listings.map(l => (
                        <Card key={l._id} className="mod-card">
                            <div className="mod-card-img">
                                <img src={l.cover_image || 'https://images.unsplash.com/photo-1543004471-240ce48a005f?auto=format&fit=crop&q=80&w=200'} alt={l.title} />
                            </div>
                            <div className="mod-card-body">
                                <h4>{l.title}</h4>
                                <p>by {l.author}</p>
                                <div className="mod-meta">
                                    <Badge variant="gold">{l.condition}</Badge>
                                    <Badge variant="info">{l.category}</Badge>
                                </div>
                                <p className="mod-owner">Listed by: {l.owner?.name || 'Unknown'}</p>
                                <p className="mod-price">₹{l.rental_price}/day</p>
                            </div>
                            <div className="mod-actions">
                                <Button variant="primary" size="sm" style={{ flex: 1 }} onClick={() => handleModerate(l._id, 'approved')}>Approve</Button>
                                <Button variant="ghost" size="sm" style={{ flex: 1 }} onClick={() => handleModerate(l._id, 'rejected')}>Reject</Button>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};

const FacultyRecsTab = () => {
    const [recs, setRecs] = useState([]);
    const [allBooks, setAllBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState('');
    const [form, setForm] = useState({
        facultyName: '', designation: '', department: '',
        subject: '', courseCode: '', note: '',
        isFeatured: false, selectedBooks: [],
    });

    const fetchRecs = useCallback(async () => {
        setLoading(true);
        try {
            const [recsRes, booksRes] = await Promise.all([
                api.get('/faculty-recommendations?all=true'),
                api.get('/books?limit=100'),
            ]);
            setRecs(Array.isArray(recsRes.data) ? recsRes.data : []);
            setAllBooks(Array.isArray(booksRes.data?.books) ? booksRes.data.books : []);
        } catch (e) { setRecs([]); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchRecs(); }, [fetchRecs]);

    const handleToggle = async (id, isActive) => {
        try { await api.put(`/faculty-recommendations/${id}`, { isActive: !isActive }); fetchRecs(); }
        catch (e) { console.error(e); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this recommendation?')) return;
        try { await api.delete(`/faculty-recommendations/${id}`); fetchRecs(); }
        catch (e) { console.error(e); }
    };

    const handleBookToggle = (bookId) => {
        setForm(prev => ({
            ...prev,
            selectedBooks: prev.selectedBooks.includes(bookId)
                ? prev.selectedBooks.filter(id => id !== bookId)
                : [...prev.selectedBooks, bookId],
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError('');
        if (!form.facultyName.trim()) return setFormError('Faculty name is required.');
        if (!form.department.trim()) return setFormError('Department is required.');
        if (form.selectedBooks.length === 0) return setFormError('Select at least one book.');
        setSaving(true);
        try {
            await api.post('/faculty-recommendations', {
                facultyName: form.facultyName,
                designation: form.designation,
                department: form.department,
                subject: form.subject,
                courseCode: form.courseCode,
                note: form.note,
                isFeatured: form.isFeatured,
                books: form.selectedBooks,
            });
            setShowForm(false);
            setForm({ facultyName: '', designation: '', department: '', subject: '', courseCode: '', note: '', isFeatured: false, selectedBooks: [] });
            fetchRecs();
        } catch (e) {
            setFormError(e.response?.data?.message || 'Failed to create recommendation.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="admin-loading"><div className="loading-ring" /></div>;

    return (
        <div className="recs-section">
            <div className="section-header-row">
                <h3>Faculty Recommendations ({recs.length})</h3>
                <Button variant="primary" size="sm" onClick={() => setShowForm(v => !v)}>
                    {showForm ? 'Cancel' : '+ Add Faculty Pick'}
                </Button>
            </div>

            {showForm && (
                <Card style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                    <h4 style={{ marginBottom: '1rem', color: 'var(--gold-400)' }}>New Faculty Recommendation</h4>
                    {formError && <p style={{ color: 'var(--danger)', marginBottom: '0.75rem', fontSize: '0.875rem' }}>{formError}</p>}
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                            <div>
                                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Faculty Name *</label>
                                <Input value={form.facultyName} onChange={e => setForm(p => ({ ...p, facultyName: e.target.value }))} placeholder="Dr. Ramesh Kumar" />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Designation</label>
                                <Input value={form.designation} onChange={e => setForm(p => ({ ...p, designation: e.target.value }))} placeholder="Associate Professor" />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Department *</label>
                                <Input value={form.department} onChange={e => setForm(p => ({ ...p, department: e.target.value }))} placeholder="Computer Science and Engineering" />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Subject</label>
                                <Input value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))} placeholder="Data Structures" />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Course Code</label>
                                <Input value={form.courseCode} onChange={e => setForm(p => ({ ...p, courseCode: e.target.value }))} placeholder="CSE301" />
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', paddingTop: '1.4rem' }}>
                                <input type="checkbox" id="fr-featured" checked={form.isFeatured} onChange={e => setForm(p => ({ ...p, isFeatured: e.target.checked }))} />
                                <label htmlFor="fr-featured" style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>Mark as Featured</label>
                            </div>
                        </div>
                        <div>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Note (optional)</label>
                            <textarea
                                value={form.note}
                                onChange={e => setForm(p => ({ ...p, note: e.target.value }))}
                                placeholder="A short message from the faculty about these picks..."
                                maxLength={500}
                                rows={2}
                                style={{ width: '100%', background: 'var(--bg-raised)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '0.5rem 0.75rem', color: 'var(--text-primary)', fontSize: '0.875rem', resize: 'vertical' }}
                            />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>Select Books * ({form.selectedBooks.length} selected)</label>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.5rem', maxHeight: '220px', overflowY: 'auto', padding: '0.5rem', background: 'var(--bg-raised)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
                                {allBooks.map(book => (
                                    <label key={book._id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', padding: '0.4rem', borderRadius: 'var(--radius-sm)', background: form.selectedBooks.includes(book._id) ? 'var(--bg-surface)' : 'transparent', border: form.selectedBooks.includes(book._id) ? '1px solid var(--gold-500)' : '1px solid transparent' }}>
                                        <input type="checkbox" checked={form.selectedBooks.includes(book._id)} onChange={() => handleBookToggle(book._id)} style={{ accentColor: 'var(--gold-500)' }} />
                                        <span style={{ fontSize: '0.78rem', color: 'var(--text-primary)', lineHeight: 1.3 }}>{book.title}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                            <Button variant="ghost" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
                            <Button variant="primary" size="sm" disabled={saving}>{saving ? 'Saving…' : 'Create Faculty Pick'}</Button>
                        </div>
                    </form>
                </Card>
            )}

            <div className="admin-table-wrap">
                <table className="admin-elite-table">
                    <thead>
                        <tr>
                            <th>Faculty</th>
                            <th>Department</th>
                            <th>Course</th>
                            <th>Books</th>
                            <th>Status</th>
                            <th>Featured</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {recs.length === 0 && (
                            <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No recommendations yet. Click "+ Add Faculty Pick" above.</td></tr>
                        )}
                        {recs.map(r => (
                            <tr key={r._id}>
                                <td>
                                    <div className="cell-user">
                                        <span className="cell-primary">{r.facultyName}</span>
                                        <span className="cell-sub">{r.designation}</span>
                                    </div>
                                </td>
                                <td><Badge variant="info">{r.department}</Badge></td>
                                <td className="cell-primary">{r.courseCode || r.subject || '—'}</td>
                                <td>{r.books?.length || 0} volumes</td>
                                <td>
                                    <Badge variant={r.isActive ? 'success' : 'outline'}>
                                        {r.isActive ? 'Active' : 'Inactive'}
                                    </Badge>
                                </td>
                                <td>
                                    <Badge variant={r.isFeatured ? 'gold' : 'outline'}>
                                        {r.isFeatured ? 'Featured' : 'Normal'}
                                    </Badge>
                                </td>
                                <td className="action-cell">
                                    <Button variant="ghost" size="sm" onClick={() => handleToggle(r._id, r.isActive)}>
                                        {r.isActive ? 'Deactivate' : 'Activate'}
                                    </Button>
                                    <Button variant="ghost" size="sm" className="btn-danger" onClick={() => handleDelete(r._id)}>Delete</Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const SemestersTab = () => {
    const [collections, setCollections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ name: '', department: '', semester: '', description: '', isActive: true });

    const fetch = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/semesters?all=true');
            setCollections(Array.isArray(data) ? data : []);
        } catch (e) { setCollections([]); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { fetch(); }, [fetch]);

    const handleCreate = async (e) => {
        e.preventDefault();
        try { await api.post('/semesters', formData); setShowForm(false); setFormData({ name: '', department: '', semester: '', description: '', isActive: true }); fetch(); }
        catch (err) { console.error(err); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this semester collection?')) return;
        try { await api.delete(`/semesters/${id}`); fetch(); }
        catch (e) { console.error(e); }
    };

    const handleToggle = async (id, isActive) => {
        try { await api.put(`/semesters/${id}`, { isActive: !isActive }); fetch(); }
        catch (e) { console.error(e); }
    };

    if (loading) return <div className="admin-loading"><div className="loading-ring" /></div>;

    return (
        <div className="semesters-section">
            <div className="section-header-row">
                <h3>Semester Collections ({collections.length})</h3>
                <Button variant="primary" size="sm" onClick={() => setShowForm(!showForm)}>
                    {showForm ? 'Cancel' : '+ New Collection'}
                </Button>
            </div>

            {showForm && (
                <Card className="admin-form-card">
                    <h4>Create New Semester Collection</h4>
                    <form onSubmit={handleCreate} className="admin-form-grid">
                        <Input label="Collection Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                        <Input label="Department" value={formData.department} onChange={e => setFormData({ ...formData, department: e.target.value })} required />
                        <Input label="Semester Number" type="number" value={formData.semester} onChange={e => setFormData({ ...formData, semester: e.target.value })} />
                        <Input label="Description" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                        <div className="form-submit-row">
                            <Button type="submit" variant="primary">Create Collection</Button>
                        </div>
                    </form>
                </Card>
            )}

            <div className="admin-table-wrap">
                <table className="admin-elite-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Department</th>
                            <th>Semester</th>
                            <th>Books</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {collections.map(c => (
                            <tr key={c._id}>
                                <td className="cell-primary">{c.name}</td>
                                <td><Badge variant="info">{c.department}</Badge></td>
                                <td>{c.semester ? `Sem ${c.semester}` : '—'}</td>
                                <td>{c.books?.length || 0} volumes</td>
                                <td>
                                    <Badge variant={c.isActive ? 'success' : 'outline'}>
                                        {c.isActive ? 'Active' : 'Inactive'}
                                    </Badge>
                                </td>
                                <td className="action-cell">
                                    <Button variant="ghost" size="sm" onClick={() => handleToggle(c._id, c.isActive)}>
                                        {c.isActive ? 'Deactivate' : 'Activate'}
                                    </Button>
                                    <Button variant="ghost" size="sm" className="btn-danger" onClick={() => handleDelete(c._id)}>Delete</Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const UsersTab = ({ users }) => {
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    if (!users) return <div className="admin-loading"><div className="loading-ring" /></div>;

    const filtered = users.filter(u => {
        const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
        const matchRole = roleFilter === 'all' || u.role === roleFilter;
        return matchSearch && matchRole;
    });

    return (
        <div className="users-section">
            <div className="section-header-row">
                <h3>User Registry ({filtered.length})</h3>
                <div className="users-filters">
                    <input className="admin-search-input" placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} />
                    <select className="elite-select-sm" value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
                        <option value="all">All Roles</option>
                        <option value="customer">Students</option>
                        <option value="faculty">Faculty</option>
                        <option value="admin">Admin</option>
                    </select>
                </div>
            </div>
            <Card className="users-table-card">
                <div className="admin-table-wrap">
                    <table className="admin-elite-table">
                        <thead>
                            <tr>
                                <th>User</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Department</th>
                                <th>Joined</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map(u => (
                                <tr key={u._id}>
                                    <td>
                                        <div className="user-cell-avatar">
                                            <div className="mini-avatar">{u.name.charAt(0)}</div>
                                            <span className="cell-primary">{u.name}</span>
                                        </div>
                                    </td>
                                    <td className="cell-sub">{u.email}</td>
                                    <td>
                                        <Badge variant={u.role === 'admin' ? 'gold' : u.role === 'faculty' ? 'info' : 'outline'}>
                                            {u.role}
                                        </Badge>
                                    </td>
                                    <td className="cell-sub">{u.department || '—'}</td>
                                    <td className="cell-sub">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

const BooksTab = () => {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingBook, setEditingBook] = useState(null);
    const [formData, setFormData] = useState({ title: '', author: '', price: '', category: '', description: '', stock: '', image: '', isbn: '', department: '', subject: '' });
    const categories = ['Fiction', 'Non-Fiction', 'Science', 'History', 'Biography', 'Fantasy', 'Mystery', 'Romance', 'Engineering', 'Mathematics'];

    const fetchBooks = useCallback(async () => {
        try {
            const { data } = await api.get('/books?limit=100');
            setBooks(Array.isArray(data.books) ? data.books : []);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchBooks(); }, [fetchBooks]);

    const resetForm = () => {
        setFormData({ title: '', author: '', price: '', category: '', description: '', stock: '', image: '', isbn: '', department: '', subject: '' });
        setEditingBook(null);
        setShowForm(false);
    };

    const handleEdit = (book) => {
        setEditingBook(book);
        setFormData({ title: book.title, author: book.author, price: book.price, category: book.category, description: book.description || '', stock: book.stock, image: book.image || '', isbn: book.isbn || '', department: book.department || '', subject: book.subject || '' });
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const payload = { ...formData, price: Number(formData.price), stock: Number(formData.stock) };
        try {
            if (editingBook) { await api.put(`/books/${editingBook._id}`, payload); }
            else { await api.post('/books', payload); }
            fetchBooks(); resetForm();
        } catch (err) { console.error(err); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this book from catalog?')) return;
        try { await api.delete(`/books/${id}`); fetchBooks(); }
        catch (e) { console.error(e); }
    };

    if (loading) return <div className="admin-loading"><div className="loading-ring" /></div>;

    return (
        <div className="books-section">
            <div className="section-header-row">
                <h3>Book Catalog ({books.length} volumes)</h3>
                <Button variant={showForm ? 'outline' : 'primary'} size="sm" onClick={() => { if (showForm) resetForm(); else setShowForm(true); }}>
                    {showForm ? 'Cancel' : '+ Add Volume'}
                </Button>
            </div>

            {showForm && (
                <Card className="admin-form-card">
                    <h4>{editingBook ? 'Edit Catalog Entry' : 'New Catalog Entry'}</h4>
                    <form onSubmit={handleSubmit} className="admin-form-grid">
                        <Input label="Title" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} required />
                        <Input label="Author" value={formData.author} onChange={e => setFormData({ ...formData, author: e.target.value })} required />
                        <Input label="Price (₹)" type="number" step="0.01" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} required />
                        <Input label="Stock" type="number" value={formData.stock} onChange={e => setFormData({ ...formData, stock: e.target.value })} required />
                        <div className="input-group-elite">
                            <label className="input-label-elite">Category</label>
                            <select className="elite-select" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} required>
                                <option value="">Select Category</option>
                                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                            </select>
                        </div>
                        <Input label="ISBN" value={formData.isbn} onChange={e => setFormData({ ...formData, isbn: e.target.value })} />
                        <Input label="Department" value={formData.department} onChange={e => setFormData({ ...formData, department: e.target.value })} />
                        <Input label="Subject" value={formData.subject} onChange={e => setFormData({ ...formData, subject: e.target.value })} />
                        <div className="form-full-col">
                            <Input label="Image URL" value={formData.image} onChange={e => setFormData({ ...formData, image: e.target.value })} placeholder="https://..." />
                        </div>
                        <div className="form-full-col">
                            <label className="input-label-elite">Description</label>
                            <textarea className="elite-textarea" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} rows="3" />
                        </div>
                        <div className="form-submit-row">
                            <Button type="submit" variant="primary">{editingBook ? 'Commit Changes' : 'Add to Catalog'}</Button>
                        </div>
                    </form>
                </Card>
            )}

            <Card className="admin-table-card">
                <div className="admin-table-wrap">
                    <table className="admin-elite-table">
                        <thead>
                            <tr><th>Cover</th><th>Title</th><th>Department</th><th>Price</th><th>Stock</th><th>Actions</th></tr>
                        </thead>
                        <tbody>
                            {books.map(b => (
                                <tr key={b._id}>
                                    <td><div className="table-book-thumb"><img src={b.image || 'https://images.unsplash.com/photo-1543004471-240ce48a005f?auto=format&fit=crop&q=80&w=60'} alt={b.title} /></div></td>
                                    <td>
                                        <div className="cell-user">
                                            <span className="cell-primary">{b.title}</span>
                                            <span className="cell-sub">by {b.author}</span>
                                        </div>
                                    </td>
                                    <td>{b.department ? <Badge variant="info">{b.department}</Badge> : <span className="cell-sub">—</span>}</td>
                                    <td className="cell-gold">₹{b.price?.toFixed(2)}</td>
                                    <td>
                                        <Badge variant={b.stock === 0 ? 'outline' : b.stock <= 5 ? 'gold' : 'success'}>
                                            {b.stock} left
                                        </Badge>
                                    </td>
                                    <td className="action-cell">
                                        <Button variant="ghost" size="sm" onClick={() => handleEdit(b)}>Edit</Button>
                                        <Button variant="ghost" size="sm" className="btn-danger" onClick={() => handleDelete(b._id)}>Remove</Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

// ─── MAIN ADMIN PAGE ────────────────────────────────────────────────────────────
const TABS = [
    { id: 'overview', label: '⬡ Overview' },
    { id: 'books', label: '📚 Books' },
    { id: 'revenue', label: '₹ Revenue' },
    { id: 'inventory', label: '⚠ Inventory' },
    { id: 'popular', label: '★ Popular' },
    { id: 'academic', label: '🎓 Academic' },
    { id: 'moderation', label: '⚖ Moderation' },
    { id: 'faculty', label: '👨‍🏫 Faculty Recs' },
    { id: 'semesters', label: '📅 Semesters' },
    { id: 'users', label: '👥 Users' },
];

const AdminPage = () => {
    const { userInfo } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview');
    const [overview, setOverview] = useState(null);
    const [revenue, setRevenue] = useState(null);
    const [inventory, setInventory] = useState(null);
    const [popularBooks, setPopularBooks] = useState(null);
    const [departments, setDepartments] = useState(null);
    const [courses, setCourses] = useState(null);
    const [users, setUsers] = useState(null);

    useEffect(() => {
        if (!userInfo || userInfo.role !== 'admin') {
            navigate('/login');
            return;
        }
        // Eagerly load overview and revenue
        api.get('/admin/analytics/overview').then(({ data }) => setOverview(data)).catch(console.error);
        api.get('/admin/analytics/revenue').then(({ data }) => setRevenue(data)).catch(console.error);
    }, [userInfo, navigate]);

    // Lazy-load per tab
    useEffect(() => {
        if (activeTab === 'inventory' && !inventory) {
            api.get('/admin/analytics/inventory').then(({ data }) => setInventory(data)).catch(console.error);
        }
        if (activeTab === 'popular' && !popularBooks) {
            api.get('/admin/analytics/books').then(({ data }) => setPopularBooks(data)).catch(console.error);
        }
        if (activeTab === 'academic' && !departments) {
            api.get('/admin/analytics/departments').then(({ data }) => setDepartments(data)).catch(console.error);
            api.get('/admin/analytics/courses').then(({ data }) => setCourses(data)).catch(console.error);
        }
        if (activeTab === 'users' && !users) {
            api.get('/admin/analytics/users').then(({ data }) => setUsers(data)).catch(console.error);
        }
    }, [activeTab]);

    const refreshInventory = async () => {
        const { data } = await api.get('/admin/analytics/inventory');
        setInventory(data);
    };

    if (!userInfo || userInfo.role !== 'admin') return null;

    return (
        <div className="admin-page-v2">
            {/* Sidebar */}
            <aside className="admin-sidebar-elite">
                <div className="sidebar-brand">
                    <span className="brand-icon">⬡</span>
                    <div>
                        <span className="brand-name">Admin Console</span>
                        <span className="brand-sub">Midnight Platform</span>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    {TABS.map(tab => (
                        <button
                            key={tab.id}
                            className={`sidebar-nav-item ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            {tab.label}
                            {tab.id === 'moderation' && overview?.pendingModeration > 0 && (
                                <span className="nav-badge">{overview.pendingModeration}</span>
                            )}
                            {tab.id === 'inventory' && overview && (overview.outOfStockBooks > 0 || overview.lowStockBooks > 0) && (
                                <span className="nav-badge alert">{overview.outOfStockBooks + overview.lowStockBooks}</span>
                            )}
                        </button>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <div className="sidebar-user">
                        <div className="mini-avatar gold">{userInfo?.name?.charAt(0)}</div>
                        <div>
                            <span className="sidebar-user-name">{userInfo?.name}</span>
                            <Badge variant="gold">Admin</Badge>
                        </div>
                    </div>
                    <Link to="/" className="back-link">← Back to Store</Link>
                </div>
            </aside>

            {/* Main content */}
            <main className="admin-main-elite">
                <div className="admin-main-header">
                    <div>
                        <h1 className="admin-page-title">{TABS.find(t => t.id === activeTab)?.label}</h1>
                        <p className="admin-page-subtitle">Platform Administration Console</p>
                    </div>
                    <div className="admin-header-meta">
                        <span className="live-indicator"><span className="live-dot" />LIVE</span>
                    </div>
                </div>

                <div className="admin-tab-content">
                    {activeTab === 'overview' && <OverviewTab data={overview} />}
                    {activeTab === 'books' && <BooksTab />}
                    {activeTab === 'revenue' && <RevenueTab revenue={revenue} />}
                    {activeTab === 'inventory' && <InventoryTab inventory={inventory} onRefresh={refreshInventory} />}
                    {activeTab === 'popular' && <PopularBooksTab books={popularBooks} />}
                    {activeTab === 'academic' && <AcademicInsightsTab departments={departments} courses={courses} />}
                    {activeTab === 'moderation' && <ModerationTab />}
                    {activeTab === 'faculty' && <FacultyRecsTab />}
                    {activeTab === 'semesters' && <SemestersTab />}
                    {activeTab === 'users' && <UsersTab users={users} />}
                </div>
            </main>
        </div>
    );
};

export default AdminPage;
