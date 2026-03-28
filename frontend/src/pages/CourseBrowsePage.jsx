import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';
import BookCard from '../components/BookCard';
import Button from '../components/ui/Button';
import Chip from '../components/ui/Chip';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';
import Card from '../components/ui/Card';
import './CourseBrowsePage.css';

const CourseBrowsePage = () => {
    const location = useLocation();
    const [allCourses, setAllCourses] = useState([]);
    const [courses, setCourses] = useState([]);
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [booksLoading, setBooksLoading] = useState(false);
    const [error, setError] = useState(null);
    
    // Filters
    const [department, setDepartment] = useState('All');
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [selectedCourseCode, setSelectedCourseCode] = useState('');

    const departmentOptions = ['All', ...new Set(allCourses.map(course => course.department).filter(Boolean))];

    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const dep = queryParams.get('department');
        const courseCode = queryParams.get('courseCode');

        setDepartment(dep || 'All');
        setSelectedCourseCode(courseCode ? courseCode.toUpperCase() : '');
    }, [location]);

    useEffect(() => {
        const fetchCourses = async () => {
            setLoading(true);
            try {
                const { data } = await api.get('/course-codes');
                setAllCourses(data);
                setError(null);
            } catch (err) {
                setError('Failed to load course catalog.');
            } finally {
                setLoading(false);
            }
        };
        fetchCourses();
    }, []);

    useEffect(() => {
        const filteredCourses = department === 'All'
            ? allCourses
            : allCourses.filter((course) => course.department === department);

        setCourses(filteredCourses);

        if (filteredCourses.length === 0) {
            setSelectedCourse(null);
            return;
        }

        const querySelected = selectedCourseCode
            ? filteredCourses.find((course) => course.code === selectedCourseCode)
            : null;

        if (querySelected) {
            setSelectedCourse(querySelected);
            return;
        }

        if (!selectedCourse || !filteredCourses.some((course) => course._id === selectedCourse._id)) {
            setSelectedCourse(filteredCourses[0]);
        }
    }, [allCourses, department, selectedCourseCode]);

    useEffect(() => {
        if (!selectedCourse) return;
        const fetchBooks = async () => {
            setBooksLoading(true);
            try {
                const { data } = await api.get(`/course-codes/${selectedCourse.code}/books`);
                setBooks(data);
            } catch (err) {
                console.error('Failed to load course books', err);
            } finally {
                setBooksLoading(false);
            }
        };
        fetchBooks();
    }, [selectedCourse]);

    return (
        <div className="course-browse-page">
            <div className="container">
                <header className="cb-header">
                    <Badge variant="gold">Curriculum Registry</Badge>
                    <h1 className="text-gradient">Course Syllabi</h1>
                    <p className="subtitle-elite">Discover volumes meticulously cross-referenced with university course codes.</p>
                </header>

                <div className="cb-layout">
                    {/* Sidebar: Navigation */}
                    <aside className="cb-sidebar">
                        <Card className="cb-sidebar-card">
                            <div className="cb-sidebar-section">
                                <h3 className="sidebar-label">Department Branch</h3>
                                <div className="dept-chips">
                                    {departmentOptions.map(dept => (
                                        <Chip 
                                            key={dept} 
                                            active={department === dept}
                                            onClick={() => {
                                                setDepartment(dept);
                                                setSelectedCourse(null);
                                            }}
                                        >
                                            {dept}
                                        </Chip>
                                    ))}
                                </div>
                            </div>

                            <div className="cb-sidebar-section">
                                <h3 className="sidebar-label">Active Course Codes</h3>
                                <div className="course-selector-list">
                                    {loading ? (
                                        [...Array(6)].map((_, i) => <Skeleton key={i} height="50px" style={{ marginBottom: '0.75rem' }} />)
                                    ) : courses.length === 0 ? (
                                        <div className="cb-empty-sidebar">No active codes found.</div>
                                    ) : (
                                        courses.map(course => (
                                            <button
                                                key={course._id}
                                                onClick={() => setSelectedCourse(course)}
                                                className={`cb-course-item ${selectedCourse?._id === course._id ? 'active' : ''}`}
                                            >
                                                <span className="cb-item-code">{course.code}</span>
                                                <span className="cb-item-name">{course.name}</span>
                                            </button>
                                        ))
                                    )}
                                </div>
                            </div>
                        </Card>
                    </aside>

                    {/* Content Section */}
                    <main className="cb-main-content">
                        {loading && !selectedCourse ? (
                            <div className="cb-loading-grid">
                                {[...Array(6)].map((_, i) => <Card key={i} style={{ height: '350px' }}><Skeleton height="100%" /></Card>)}
                            </div>
                        ) : error ? (
                            <Card className="cb-error-card">
                                <p>{error}</p>
                                <Button variant="outline" onClick={() => window.location.reload()}>Retry Connection</Button>
                            </Card>
                        ) : selectedCourse ? (
                            <div className="cb-content-inner">
                                <header className="cb-selected-info">
                                    <div className="cb-info-header">
                                        <h2 className="selected-code-display">{selectedCourse.code}</h2>
                                        <Badge variant="info">{selectedCourse.department || 'General'}</Badge>
                                    </div>
                                    <h3 className="selected-name-display">{selectedCourse.name}</h3>
                                    <p className="selected-desc-display">{selectedCourse.description}</p>
                                </header>
                                
                                <div className="cb-results-section">
                                    <h4 className="results-label">Prescribed Material</h4>
                                    
                                    {booksLoading ? (
                                        <div className="cb-books-loading">
                                            {[...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: '380px', borderRadius: '12px' }} />)}
                                        </div>
                                    ) : books.length === 0 ? (
                                        <div className="cb-empty-state glass-card">
                                            <span className="empty-icon">📂</span>
                                            <h3>No materials mapped yet.</h3>
                                            <p>Our academic curators are currently indexing volumes for {selectedCourse.code}.</p>
                                            <Button variant="ghost">Notify My Class</Button>
                                        </div>
                                    ) : (
                                        <div className="cb-books-grid">
                                            {books.map(book => (
                                                <BookCard key={book._id} book={book} />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="cb-placeholder-state glass-card">
                                <p>Select a course code from the registry to view prescribed materials.</p>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default CourseBrowsePage;
