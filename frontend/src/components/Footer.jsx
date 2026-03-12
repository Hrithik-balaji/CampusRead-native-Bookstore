import { Link } from 'react-router-dom';
import './Footer.css';

/* ── Inline SVG Icons ── */
const LogoMark = () => (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M 6 26 C 6 26 8 10 16 10 C 24 10 26 26 26 26" stroke="#c49a38" strokeWidth="1.8" strokeLinecap="round"/>
        <path d="M 16 10 L 16 26" stroke="#c49a38" strokeWidth="1.4" strokeLinecap="round" opacity="0.5"/>
        <path d="M 2 26 L 30 26" stroke="#c49a38" strokeWidth="1.8" strokeLinecap="round"/>
        <circle cx="22" cy="7" r="2.5" fill="none" stroke="#c49a38" strokeWidth="1.2" opacity="0.7"/>
        <circle cx="22" cy="7" r="0.8" fill="#c49a38" opacity="0.7"/>
    </svg>
);

const TwitterIcon = () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/>
    </svg>
);

const InstagramIcon = () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
        <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/>
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
    </svg>
);

const GoodreadsIcon = () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/>
        <path d="M8 12a4 4 0 108 0 4 4 0 00-8 0z"/>
    </svg>
);

const MailIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
        <polyline points="22,6 12,13 2,6"/>
    </svg>
);

const PhoneIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 014.69 12 19.79 19.79 0 011.65 3.44 2 2 0 013.62 1h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L7.91 8.54a16 16 0 006.55 6.55l.91-.91a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
    </svg>
);

const ArrowRightIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <line x1="5" y1="12" x2="19" y2="12"/>
        <polyline points="12 5 19 12 12 19"/>
    </svg>
);

const CATEGORIES = ['Fiction', 'Non-Fiction', 'Science', 'History', 'Biography', 'Fantasy'];

const Footer = () => {
    return (
        <footer className="footer" role="contentinfo">
            {/* Newsletter strip */}
            <div className="footer__newsletter">
                <div className="footer__newsletter-inner">
                    <div className="footer__newsletter-copy">
                        <h4 className="footer__newsletter-title">Stories arrive weekly.</h4>
                        <p className="footer__newsletter-sub">New arrivals, curated picks, and reading guides — straight to your inbox.</p>
                    </div>
                    <form className="footer__newsletter-form" onSubmit={e => e.preventDefault()} aria-label="Newsletter signup">
                        <input
                            type="email"
                            placeholder="your@email.com"
                            className="footer__newsletter-input"
                            aria-label="Email address for newsletter"
                        />
                        <button type="submit" className="footer__newsletter-btn">
                            Subscribe <ArrowRightIcon />
                        </button>
                    </form>
                </div>
            </div>

            {/* Main grid */}
            <div className="footer__main">
                <div className="footer__col footer__col--brand">
                    <Link to="/" className="footer__logo" aria-label="Midnight Books home">
                        <LogoMark />
                        <span className="footer__wordmark">Midnight Books</span>
                    </Link>
                    <p className="footer__tagline">
                        Paper. Ink. Craft.<br />
                        Stories that stay with you.
                    </p>
                    <div className="footer__social">
                        <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="footer__social-link" aria-label="Twitter">
                            <TwitterIcon />
                        </a>
                        <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="footer__social-link" aria-label="Instagram">
                            <InstagramIcon />
                        </a>
                        <a href="https://goodreads.com" target="_blank" rel="noopener noreferrer" className="footer__social-link" aria-label="Goodreads">
                            <GoodreadsIcon />
                        </a>
                    </div>
                </div>

                <div className="footer__col">
                    <h5 className="footer__col-title">Browse</h5>
                    <ul className="footer__list">
                        {CATEGORIES.map(cat => (
                            <li key={cat}>
                                <Link to={`/?category=${cat}`} className="footer__link">{cat}</Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="footer__col">
                    <h5 className="footer__col-title">Account</h5>
                    <ul className="footer__list">
                        <li><Link to="/login" className="footer__link">Sign in</Link></li>
                        <li><Link to="/cart" className="footer__link">Your Cart</Link></li>
                    </ul>
                </div>

                <div className="footer__col">
                    <h5 className="footer__col-title">Contact</h5>
                    <ul className="footer__list">
                        <li>
                            <a href="mailto:info@midnightbooks.com" className="footer__link footer__link--icon">
                                <MailIcon /> info@midnightbooks.com
                            </a>
                        </li>
                        <li>
                            <a href="tel:+1234567890" className="footer__link footer__link--icon">
                                <PhoneIcon /> +1 234 567 890
                            </a>
                        </li>
                    </ul>
                </div>
            </div>

            {/* Bottom bar */}
            <div className="footer__bottom">
                <p className="footer__copy">
                    &copy; {new Date().getFullYear()} Midnight Books. All rights reserved.
                </p>
                <div className="footer__bottom-links">
                    <a href="#" className="footer__link">Privacy</a>
                    <a href="#" className="footer__link">Terms</a>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
