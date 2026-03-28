import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import BookCard from '../components/BookCard';
import Button from '../components/ui/Button';
import Chip from '../components/ui/Chip';
import Badge from '../components/ui/Badge';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import './ExplorePage.css';

const categories = ['All', 'Textbook'];
const departments = [
    'Computer Science and Engineering',
    'Electronics and Communication Engineering',
    'Mechanical Engineering',
    'Mathematics',
    'Artificial Intelligence and Data Science'
];

const ExplorePage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // Filters State
    const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
    const [category, setCategory] = useState(searchParams.get('category') || 'All');
    const [department, setDepartment] = useState(searchParams.get('department') || '');
    const [semester, setSemester] = useState(searchParams.get('semester') || '');
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);

    useEffect(() => {
        setKeyword(searchParams.get('keyword') || '');
        setCategory(searchParams.get('category') || 'All');
        setDepartment(searchParams.get('department') || '');
        setSemester(searchParams.get('semester') || '');
        setPage(Number(searchParams.get('page')) || 1);
    }, [searchParams]);

    const fetchBooks = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (keyword) params.append('keyword', keyword);
            if (category && category !== 'All') params.append('category', category);
            if (department) params.append('department', department);
            if (semester) params.append('semester', semester);
            params.append('page', page);
            
            const { data } = await api.get(`/books?${params.toString()}`);
            setBooks(data.books);
            setPages(data.pages);
            setLoading(false);
        } catch (err) {
            setError('Failed to load the volumes. Please try again.');
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBooks();
    }, [page, searchParams]);

    const handleSearch = (e) => {
        e.preventDefault();
        const newParams = {};
        if (keyword) newParams.keyword = keyword;
        if (category && category !== 'All') newParams.category = category;
        if (department) newParams.department = department;
        if (semester) newParams.semester = semester;
        newParams.page = '1';
        setSearchParams(newParams);
        setPage(1);
    };

    const resetFilters = () => {
        setKeyword('');
        setCategory('All');
        setDepartment('');
        setSemester('');
        setSearchParams({});
        setPage(1);
    };

    return (
        <div className="explore-page">
            <div className="container">
                <header className="explore-header">
                    <h1 className="text-gradient">Universal Search</h1>
                    <p className="subtitle-elite">Sift through thousands of academic volumes via advanced terminal.</p>
                </header>

                <div className="explore-layout">
                    {/* Sidebar Filters */}
                    <aside className="explore-sidebar">
                        <Card className="filter-card-elite">
                            <h3 className="filter-title-elite">Filters</h3>
                            
                            <div className="filter-group">
                                <label>Keyword Search</label>
                                <form onSubmit={handleSearch}>
                                    <Input 
                                        placeholder="Title, local author, or ISBN..."
                                        value={keyword}
                                        onChange={(e) => setKeyword(e.target.value)}
                                    />
                                </form>
                            </div>

                            <div className="filter-group">
                                <label>Knowledge Domain</label>
                                <div className="chip-list-vertical">
                                    {categories.map(cat => (
                                        <Chip 
                                            key={cat} 
                                            active={category === cat}
                                            onClick={() => setCategory(cat)}
                                        >
                                            {cat}
                                        </Chip>
                                    ))}
                                </div>
                            </div>

                            <div className="filter-group">
                                <label>Department Branch</label>
                                <select 
                                    className="elite-select"
                                    value={department}
                                    onChange={(e) => setDepartment(e.target.value)}
                                >
                                    <option value="">All Departments</option>
                                    {departments.map(dept => (
                                        <option key={dept} value={dept}>{dept}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="filter-group">
                                <label>Semester</label>
                                <select
                                    className="elite-select"
                                    value={semester}
                                    onChange={(e) => setSemester(e.target.value)}
                                >
                                    <option value="">All Semesters</option>
                                    {[1, 2, 3, 4, 5, 6, 7, 8].map(value => (
                                        <option key={value} value={String(value)}>{`Semester ${value}`}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="filter-actions">
                                <Button variant="primary" style={{ width: '100%' }} onClick={handleSearch}>Apply Filters</Button>
                                <Button variant="ghost" style={{ width: '100%' }} onClick={resetFilters}>Clear All</Button>
                            </div>
                        </Card>
                    </aside>

                    {/* Content Area */}
                    <main className="explore-main">
                        <div className="explore-toolbar">
                            <div className="results-count">
                                {loading ? 'Scanning...' : `${books.length} Volumes found`}
                            </div>
                            <div className="active-filters">
                                {department && <Badge variant="info">Dept: {department}</Badge>}
                                {category !== 'All' && <Badge variant="gold">{category}</Badge>}
                                {semester && <Badge variant="outline">Semester {semester}</Badge>}
                            </div>
                        </div>

                        {loading ? (
                            <div className="explore-grid">
                                {[...Array(6)].map((_, i) => (
                                    <div key={i} className="skeleton" style={{ height: '400px', borderRadius: '12px' }} />
                                ))}
                            </div>
                        ) : error ? (
                            <div className="error-state glass-card">
                                <p>{error}</p>
                                <Button variant="outline" onClick={fetchBooks}>Retry Search</Button>
                            </div>
                        ) : books.length === 0 ? (
                            <div className="empty-state glass-card">
                                <span className="empty-icon">🔍</span>
                                <h3>No Volumes Found</h3>
                                <p>Try adjusting your filters or keyword to find what you're looking for.</p>
                                <Button variant="ghost" onClick={resetFilters}>Reset All Search Parameters</Button>
                            </div>
                        ) : (
                            <>
                                <div className="explore-grid">
                                    <AnimatePresence>
                                        {books.map(book => (
                                            <motion.div 
                                                key={book._id}
                                                initial={{ opacity: 0, scale: 0.9 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.9 }}
                                                layout
                                            >
                                                <BookCard book={book} />
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                </div>

                                {pages > 1 && (
                                    <div className="explore-pagination">
                                        {[...Array(pages).keys()].map(x => (
                                            <Button 
                                                key={x + 1} 
                                                variant={page === x + 1 ? 'primary' : 'ghost'}
                                                onClick={() => setPage(x + 1)}
                                                className="page-btn"
                                            >
                                                {x + 1}
                                            </Button>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default ExplorePage;
