import { Link } from 'react-router-dom';
import './Footer.css';

const LogoMark = () => (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M 6 26 C 6 26 8 10 16 10 C 24 10 26 26 26 26" stroke="#c49a38" strokeWidth="2" strokeLinecap="round"/>
        <path d="M 16 10 L 16 26" stroke="#c49a38" strokeWidth="1.5" strokeLinecap="round" opacity="0.3"/>
        <path d="M 2 26 L 30 26" stroke="#c49a38" strokeWidth="2" strokeLinecap="round"/>
    </svg>
);

const Footer = () => {
    return (
        <footer className="footer">
            <div className="container">
                {/* Newsletter */}
                <div className="footer__newsletter">
                    <div className="footer__newsletter-inner">
                        <div>
                            <h4 className="footer__newsletter-title">Stories arrive weekly.</h4>
                            <p className="footer__newsletter-sub">New arrivals and curated academic guides.</p>
                        </div>
                        <form className="footer__form" onSubmit={e => e.preventDefault()}>
                            <input type="email" placeholder="your@email.com" className="input-field" style={{ minWidth: '240px' }} />
                            <button type="submit" className="btn btn-primary">Subscribe</button>
                        </form>
                    </div>
                </div>

                {/* Main Grid */}
                <div className="footer__main">
                    <div className="footer__col-brand">
                        <Link to="/" className="footer__logo">
                            <LogoMark />
                            <span className="footer__wordmark">Midnight Books</span>
                        </Link>
                        <p className="footer__tagline">
                            Academic excellence.<br />
                            Curated by experts.
                        </p>
                        <div className="footer__social">
                            <a href="#" className="footer__social-link">Twitter</a>
                            <a href="#" className="footer__social-link">Instagram</a>
                        </div>
                    </div>

                    <div>
                        <h5 className="footer__col-title">Academic</h5>
                        <ul className="footer__list">
                            <li><Link to="/courses" className="footer__link">Course Codes</Link></li>
                            <li><Link to="/semesters" className="footer__link">Semester Sets</Link></li>
                            <li><Link to="/faculty-picks" className="footer__link">Faculty Picks</Link></li>
                            <li><Link to="/study-groups" className="footer__link">Study Groups</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h5 className="footer__col-title">Services</h5>
                        <ul className="footer__list">
                            <li><Link to="/marketplace" className="footer__link">Used Marketplace</Link></li>
                            <li><Link to="/marketplace" className="footer__link">Book Rentals</Link></li>
                            <li><Link to="/dashboard" className="footer__link">My Dashboard</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h5 className="footer__col-title">Contact</h5>
                        <ul className="footer__list">
                            <li><a href="mailto:info@midnightbooks.com" className="footer__link">info@midnightbooks.com</a></li>
                            <li><a href="tel:+1234567890" className="footer__link">+1 234 567 890</a></li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="footer__bottom">
                    <p className="footer__copy">
                        &copy; {new Date().getFullYear()} Midnight Books & Co. Academic Bookstore.
                    </p>
                    <div className="footer__bottom-links">
                        <Link to="#" className="footer__link" style={{fontSize: '0.8rem'}}>Privacy Policy</Link>
                        <Link to="#" className="footer__link" style={{fontSize: '0.8rem', marginLeft: '1.5rem'}}>Terms of Service</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
