import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import './Navbar.css';

/* ── Inline SVG Icons ────────────────────────────────── */
const LogoMark = () => (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M 6 26 C 6 26 8 10 16 10 C 24 10 26 26 26 26" stroke="#c49a38" strokeWidth="1.8" strokeLinecap="round"/>
        <path d="M 16 10 L 16 26" stroke="#c49a38" strokeWidth="1.4" strokeLinecap="round" opacity="0.5"/>
        <path d="M 2 26 L 30 26" stroke="#c49a38" strokeWidth="1.8" strokeLinecap="round"/>
        <circle cx="22" cy="7" r="2.5" fill="none" stroke="#c49a38" strokeWidth="1.2" opacity="0.7"/>
        <circle cx="22" cy="7" r="0.8" fill="#c49a38" opacity="0.7"/>
    </svg>
);

const CartIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
        <line x1="3" y1="6" x2="21" y2="6"/>
        <path d="M16 10a4 4 0 01-8 0"/>
    </svg>
);

const UserIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
    </svg>
);

const MenuIcon = () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
        <line x1="3" y1="6" x2="21" y2="6"/>
        <line x1="3" y1="12" x2="21" y2="12"/>
        <line x1="3" y1="18" x2="21" y2="18"/>
    </svg>
);

const CloseIcon = () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
        <line x1="18" y1="6" x2="6" y2="18"/>
        <line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
);

const ShieldIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
);

const LogOutIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
        <polyline points="16 17 21 12 16 7"/>
        <line x1="21" y1="12" x2="9" y2="12"/>
    </svg>
);

const BookIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
    </svg>
);

/* ─────────────────────────────────────────────────────── */

const NAV_LINKS = ['Fiction', 'Non-Fiction', 'Science', 'History'];

const Navbar = () => {
    const { userInfo, logout } = useAuth();
    const { cartItems } = useCart();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    /* Scroll-aware shrink */
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 40);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    /* Escape key + body lock */
    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') setMobileOpen(false); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, []);

    useEffect(() => {
        document.body.style.overflow = mobileOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [mobileOpen]);

    /* Close on route change */
    useEffect(() => { setMobileOpen(false); }, [location]);

    const handleLogout = () => { logout(); setMobileOpen(false); };

    return (
        <nav className={`navbar${scrolled ? ' navbar--scrolled' : ''}`} role="navigation" aria-label="Main navigation">
            <div className="navbar__inner">

                {/* ── Logo ── */}
                <Link to="/" className="navbar__logo" aria-label="Midnight Books home">
                    <LogoMark />
                    <span className="navbar__wordmark">Midnight Books</span>
                </Link>

                {/* ── Centre nav (desktop) ── */}
                <div className="navbar__centre" role="list">
                    <Link to="/marketplace" className={`navbar__link${location.pathname === '/marketplace' ? ' navbar__link--active' : ''}`} role="listitem">
                        Marketplace
                    </Link>
                    {NAV_LINKS.map(cat => (
                        <Link
                            key={cat}
                            to={`/?category=${cat}`}
                            role="listitem"
                            className={`navbar__link${location.search.includes(cat) ? ' navbar__link--active' : ''}`}
                        >
                            {cat}
                        </Link>
                    ))}
                </div>

                {/* ── Actions (desktop) ── */}
                <div className="navbar__actions">
                    <Link to="/cart" className="navbar__icon-btn" aria-label={`Cart — ${cartItems.length} items`}>
                        <CartIcon />
                        {cartItems.length > 0 && (
                            <span className="navbar__badge" aria-hidden="true">{cartItems.length}</span>
                        )}
                    </Link>

                    {userInfo ? (
                        <div className="navbar__user">
                            <button className="navbar__user-btn" aria-label="User menu">
                                <UserIcon />
                                <span className="navbar__user-name">{userInfo.name}</span>
                            </button>
                            <div className="navbar__dropdown">
                                <Link to="/dashboard" className="navbar__dropdown-item">
                                    <BookIcon /> Dashboard
                                </Link>
                                {userInfo.role === 'admin' && (
                                    <Link to="/admin" className="navbar__dropdown-item">
                                        <ShieldIcon /> Admin Panel
                                    </Link>
                                )}
                                <button onClick={handleLogout} className="navbar__dropdown-item navbar__dropdown-item--danger">
                                    <LogOutIcon /> Sign out
                                </button>
                            </div>
                        </div>
                    ) : (
                        <Link to="/login" className="btn btn-outline btn--nav">Sign in</Link>
                    )}

                    {/* Hamburger */}
                    <button
                        className="navbar__hamburger"
                        onClick={() => setMobileOpen(o => !o)}
                        aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                        aria-expanded={mobileOpen}
                        aria-controls="mobile-menu"
                    >
                        {mobileOpen ? <CloseIcon /> : <MenuIcon />}
                    </button>
                </div>
            </div>

            {/* ── Mobile Drawer ── */}
            {mobileOpen && <div className="navbar__backdrop" onClick={() => setMobileOpen(false)} aria-hidden="true" />}
            <div
                id="mobile-menu"
                className={`navbar__drawer${mobileOpen ? ' navbar__drawer--open' : ''}`}
                aria-hidden={!mobileOpen}
            >
                <div className="navbar__drawer-content">
                    <p className="navbar__drawer-label">Browse</p>
                    <Link to="/marketplace" className="navbar__drawer-link">Marketplace</Link>
                    {NAV_LINKS.map(cat => (
                        <Link key={cat} to={`/?category=${cat}`} className="navbar__drawer-link">{cat}</Link>
                    ))}
                    <hr className="navbar__drawer-divider" />
                    <Link to="/cart" className="navbar__drawer-link">
                        <CartIcon /> Cart
                        {cartItems.length > 0 && <span className="navbar__badge">{cartItems.length}</span>}
                    </Link>
                    {userInfo ? (
                        <>
                            <Link to="/dashboard" className="navbar__drawer-link"><BookIcon /> Dashboard</Link>
                            {userInfo.role === 'admin' && (
                                <Link to="/admin" className="navbar__drawer-link"><ShieldIcon /> Admin Panel</Link>
                            )}
                            <button onClick={handleLogout} className="navbar__drawer-link navbar__drawer-link--danger">
                                <LogOutIcon /> Sign out
                            </button>
                        </>
                    ) : (
                        <Link to="/login" className="btn btn-primary" style={{marginTop:'1rem'}}>Sign in</Link>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
