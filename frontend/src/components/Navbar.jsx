import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import Button from './ui/Button';
import './Navbar.css';

const LogoMark = () => (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M 6 26 C 6 26 8 10 16 10 C 24 10 26 26 26 26" stroke="url(#gold-grad)" strokeWidth="2" strokeLinecap="round"/>
        <path d="M 16 10 L 16 26" stroke="url(#gold-grad)" strokeWidth="1.5" strokeLinecap="round" opacity="0.3"/>
        <path d="M 2 26 L 30 26" stroke="url(#gold-grad)" strokeWidth="2" strokeLinecap="round"/>
        <defs>
            <linearGradient id="gold-grad" x1="6" y1="10" x2="26" y2="26" gradientUnits="userSpaceOnUse">
                <stop stopColor="#fef8e1" />
                <stop offset="1" stopColor="#c49a38" />
            </linearGradient>
        </defs>
    </svg>
);

const Navbar = () => {
    const { userInfo, logout } = useAuth();
    const { cartItems } = useCart();
    const location = useLocation();
    const [scrolled, setScrolled] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Close menu on route change
    useEffect(() => {
        setIsMenuOpen(false);
    }, [location.pathname]);

    // Prevent body scroll when menu is open
    useEffect(() => {
        if (isMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
    }, [isMenuOpen]);

    const navLinks = [
        { name: 'Explore', path: '/' },
        { name: 'Marketplace', path: '/marketplace' },
        { name: 'Courses', path: '/courses' },
        { name: 'Semesters', path: '/semesters' },
        { name: 'Faculty Picks', path: '/faculty-picks' },
        { name: 'Study Groups', path: '/study-groups' },
    ];

    return (
        <header className={`navbar-header ${scrolled ? 'is-scrolled' : ''}`}>
            <nav className="container navbar">
                {/* Left: Brand */}
                <div className="navbar__brand">
                    <Link to="/" className="navbar__logo">
                        <LogoMark />
                        <span className="navbar__wordmark">Midnight Books</span>
                    </Link>
                </div>

                {/* Centre: Desktop Links */}
                <div className="navbar__nav">
                    {navLinks.map((link) => (
                        <Link 
                            key={link.path} 
                            to={link.path} 
                            className={`navbar__link ${location.pathname === link.path ? 'is-active' : ''}`}
                        >
                            {link.name}
                        </Link>
                    ))}
                </div>

                {/* Right: Actions */}
                <div className="navbar__actions">
                    <Link to="/cart" className="navbar__action-icon" aria-label="View Cart">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
                        </svg>
                        {cartItems.length > 0 && <span className="navbar__cart-badge">{cartItems.length}</span>}
                    </Link>

                    <div className="navbar__auth desktop-only">
                        {userInfo ? (
                            <div className="navbar__profile-wrap">
                                <button className="navbar__profile-trigger">
                                    <span>{userInfo.name.split(' ')[0]}</span>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                                </button>
                                <div className="navbar__profile-dropdown">
                                    <Link to="/dashboard" className="dropdown-item">Dashboard</Link>
                                    {(userInfo.role === 'faculty' || userInfo.role === 'admin') && (
                                        <Link to="/faculty/dashboard" className="dropdown-item">Faculty Hub</Link>
                                    )}
                                    {userInfo.role === 'admin' && (
                                        <Link to="/admin" className="dropdown-item">Admin</Link>
                                    )}
                                    <button onClick={logout} className="dropdown-item logout">Sign Out</button>
                                </div>
                            </div>
                        ) : (
                            <Link to="/login" className="navbar__signin-link">
                                <Button variant="primary" size="md">Sign In</Button>
                            </Link>
                        )}
                    </div>

                    <button 
                        className={`navbar__hamburger ${isMenuOpen ? 'is-open' : ''}`}
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        aria-label="Toggle Menu"
                    >
                        <span></span>
                        <span></span>
                        <span></span>
                    </button>
                </div>
            </nav>

            {/* Mobile Navigation Drawer */}
            <div className={`navbar__drawer ${isMenuOpen ? 'is-visible' : ''}`}>
                <div className="navbar__drawer-content">
                    <div className="navbar__drawer-links">
                        {navLinks.map((link) => (
                            <Link 
                                key={link.path} 
                                to={link.path} 
                                className={`drawer-link ${location.pathname === link.path ? 'is-active' : ''}`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                {link.name}
                            </Link>
                        ))}
                    </div>
                    <div className="navbar__drawer-footer">
                        {userInfo ? (
                            <div className="drawer-user">
                                <span className="drawer-user-name">Welcome, {userInfo.name}</span>
                                <Link to="/dashboard" className="drawer-footer-link" onClick={() => setIsMenuOpen(false)}>Dashboard</Link>
                                <button onClick={() => { logout(); setIsMenuOpen(false); }} className="drawer-footer-link logout">Sign Out</button>
                            </div>
                        ) : (
                            <div className="drawer-signin-wrap">
                                <Link to="/login" className="drawer-signin-btn" onClick={() => setIsMenuOpen(false)}>
                                    <Button variant="primary" size="lg" block>Sign In</Button>
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
                <div className="navbar__drawer-overlay" onClick={() => setIsMenuOpen(false)}></div>
            </div>
        </header>
    );
};

export default Navbar;
