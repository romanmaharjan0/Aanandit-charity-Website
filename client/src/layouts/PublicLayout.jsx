import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useSettings } from '../settings.jsx';
import { useBodyClass, useFlash } from '../hooks.js';

const NAV = ['Home', 'About', 'Programs', 'Events', 'Gallery', 'GetInvolved', 'Contact'];

export default function PublicLayout() {
  useBodyClass('public-site');
  const { settings } = useSettings();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const { success: flash } = useFlash();
  const logo = settings.logo?.trim() ? settings.logo : '/images/acc-logo.png';
  const current = location.pathname.toLowerCase();

  useEffect(() => {
    setMenuOpen(false);
    if (!location.hash) window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="community-bar">
        <span>Aanandit Charity Centre <span className="bar-dot">•</span> Nepal</span>
        <Link to="/Volunteer">Give your time. Make a difference <span aria-hidden="true">↗</span></Link>
      </div>
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Aanandit Charity Centre home">
          <img className="site-logo" src={logo} alt="ACC logo" />
          <span className="brand-copy">Aanandit Charity Centre<small>Build the children. Build the community.</small></span>
        </Link>
        <button className="menu-toggle" aria-expanded={menuOpen} aria-controls="nav" onClick={() => setMenuOpen((o) => !o)}>
          Menu <span aria-hidden="true">☰</span>
        </button>
        <nav id="nav" aria-label="Main navigation" className={menuOpen ? 'open' : ''}>
          {NAV.map((item) => {
            const href = item === 'Home' ? '/' : `/${item}`;
            const active = current === href.toLowerCase();
            return (
              <Link key={item} to={href} className={active ? 'active' : ''} aria-current={active ? 'page' : undefined}>
                {item === 'GetInvolved' ? 'Get Involved' : item}
              </Link>
            );
          })}
        </nav>
        <Link className="button header-donate" to="/Donate">Donate Now <span aria-hidden="true">↗</span></Link>
      </header>
      <main id="main">
        {flash && <div className="notice" role="status">{flash}</div>}
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-about">
            <Link className="footer-logo" to="/"><img src={logo} alt="Aanandit Charity Centre" /></Link>
            <h3>Care today. Possibilities tomorrow.</h3>
            <p>A thoughtful space for care, education and opportunity.</p>
          </div>
          <div>
            <p className="footer-label">Explore ACC</p>
            <div className="footer-links">
              <Link to="/About">Our story</Link>
              <Link to="/Programs">Our programs</Link>
              <Link to="/Stories">News &amp; stories</Link>
              <Link to="/Events">Events</Link>
              <Link to="/Gallery">Gallery</Link>
            </div>
          </div>
          <div>
            <p className="footer-label">Be part of the story</p>
            <div className="footer-links">
              <Link to="/Volunteer">Volunteer with us ↗</Link>
              <Link to="/Donate">Support our work ↗</Link>
              <Link to="/Contact">Get in touch ↗</Link>
            </div>
          </div>
          <div>
            <p className="footer-label">Let’s connect</p>
            <a href={`mailto:${settings.email}`}>{settings.email}</a>
            <p>{settings.phone}</p>
            <p>{settings.address}</p>
            {settings.socialUrl && <a href={settings.socialUrl} target="_blank" rel="noopener noreferrer">Follow ACC ↗</a>}
          </div>
        </div>
        <div className="container copyright">
          <span>© {new Date().getFullYear()} Aanandit Charity Centre</span>
          <span>Care · Educate · Empower</span>
          <Link to="/Account/Login">Staff login</Link>
        </div>
      </footer>
    </>
  );
}
