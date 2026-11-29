import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useTitle } from '../hooks.js';
import { useSettings } from '../settings.jsx';
import Cards from '../components/Cards.jsx';
import ContactDetails from '../components/ContactDetails.jsx';
import Enquiry from '../components/Enquiry.jsx';
import HeroSlider from '../components/HeroSlider.jsx';

export default function Home() {
  useTitle('Home');
  const { settings: cached } = useSettings();
  const [data, setData] = useState(null);

  useEffect(() => {
    api('/api/public/home').then(setData).catch(() => setData({ settings: cached, items: [] }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const settings = data?.settings || cached;
  const items = data?.items || [];
  const ofKind = (k) => items.filter((x) => x.kind === k);
  const programs = ofKind('Programs');
  const stories = ofKind('Stories');
  // Keep published events visible after their date has passed or when no date is set.
  const events = ofKind('Events')
    .slice()
    .sort((a, b) => (!!b.date - !!a.date) || (new Date(b.date || 0) - new Date(a.date || 0)))
    .slice(0, 3);
  const gallery = ofKind('Gallery');

  return (
    <>
      <div className="hero-wrap">
        <section className="hero container">
          <div className="hero-copy">
            <p className="eyebrow"><span className="live-dot"></span> Care · Educate · Empower</p>
            <h1>{settings.heroTitle}</h1>
            <p className="lead">{settings.heroSubtitle}</p>
            <div className="actions">
              <Link className="button" to="/Donate">Help build a brighter future <span aria-hidden="true">↗</span></Link>
              <Link className="hero-explore" to="/Programs">Explore our programs <span aria-hidden="true">→</span></Link>
            </div>
            <div className="hero-values">
              <span><i aria-hidden="true">✓</i> A place to belong</span>
              <span><i aria-hidden="true">✓</i> A chance to grow</span>
            </div>
          </div>
          <HeroSlider />
        </section>
      </div>

      <section className="about-section tint">
        <div className="container about-grid">
          <div>
            <p className="eyebrow">Rooted in care</p>
            <h2>A little care can open<br />a world of possibility.</h2>
            <p className="intro">Aanandit Charity Centre is guided by a simple belief: care and opportunity can help people move toward a more hopeful future.</p>
            <Link className="text-link" to="/About">Discover our story <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="mission-vision">
            <article className="purpose-card">
              <span className="purpose-number">01 / OUR MISSION</span>
              <h3>Care that helps people grow</h3>
              <p>{settings.mission}</p>
            </article>
            <article className="purpose-card">
              <span className="purpose-number">02 / OUR VISION</span>
              <h3>A future with room for everyone</h3>
              <p>{settings.vision}</p>
            </article>
          </div>
        </div>
      </section>

      <section className="container programs-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">How we help</p>
            <h2>Different paths.<br />One shared purpose.</h2>
          </div>
          <div>
            <p>Care, learning and practical opportunities for children, families and communities.</p>
            <Link className="text-link" to="/Programs">Explore all programs ↗</Link>
          </div>
        </div>
        <div className="program-collection">
          <Cards items={programs} />
        </div>
      </section>

      <section className="impact">
        <div className="container impact-grid">
          <div>
            <p className="eyebrow">Impact at a glance</p>
            <h2>Small acts.<br />Lasting possibilities.</h2>
            <p>Building a community where care creates opportunity.</p>
          </div>
          <div>
            <div className="cards">
              {[
                [settings.childrenSupported, 'Children supported'],
                [settings.familiesReached, 'Families reached'],
                [settings.partners, 'Community partners']
              ].map(([value, label]) => (
                <article className="stat" key={label}>
                  <strong>{value || '—'}</strong>
                  <p>{label}</p>
                </article>
              ))}
            </div>
            {!settings.childrenSupported && (
              <p className="impact-footnote">Verified impact figures will be shared as they become available.</p>
            )}
          </div>
        </div>
      </section>

      <section className="container stories-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Stories of hope</p>
            <h2>Every story deserves care.</h2>
          </div>
          <Link className="text-link" to="/Stories">News &amp; stories ↗</Link>
        </div>
        {stories.length ? (
          <Cards items={stories.slice(0, 2)} />
        ) : (
          <div className="editorial-empty">
            <span className="editorial-symbol" aria-hidden="true">“</span>
            <div>
              <h3>There is always more to our story.</h3>
              <p>Updates and approved stories from our community will appear here.</p>
            </div>
            <Link className="button outline" to="/About">Get to know ACC ↗</Link>
          </div>
        )}
      </section>

      <section className="rose">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Coming together</p>
              <h2>Good things happen together.</h2>
            </div>
            <Link className="text-link" to="/Events">View events ↗</Link>
          </div>
          {events.length ? (
            <Cards items={events} />
          ) : (
            <div className="event-empty">
              <span className="outline-icon" aria-hidden="true">↗</span>
              <div>
                <h3>Our next community gathering starts here.</h3>
                <p>We’ll share upcoming events as they are confirmed.</p>
              </div>
              <Link className="text-link" to="/Contact">Stay in touch →</Link>
            </div>
          )}
        </div>
      </section>

      <section className="container">
        <div className="section-heading">
          <div>
            <p className="eyebrow">A window into ACC</p>
            <h2>Moments that bring us closer.</h2>
          </div>
          <Link className="text-link" to="/Gallery">Explore the gallery ↗</Link>
        </div>
        {gallery.length ? (
          <Cards items={gallery.slice(0, 6)} />
        ) : (
          <div className="gallery-empty">
            <div className="gallery-frame" aria-hidden="true">
              <svg viewBox="0 0 64 64" fill="none">
                <rect x="9" y="12" width="46" height="40" rx="6" />
                <circle cx="24" cy="26" r="5" />
                <path d="m11 44 14-11 10 8 9-7 10 10" />
              </svg>
            </div>
            <div>
              <h3>A place for our shared moments.</h3>
              <p>Approved photographs from the ACC community will be added soon.</p>
            </div>
          </div>
        )}
      </section>

      <section className="involvement-section">
        <div className="container callout">
          <div>
            <p className="eyebrow">There’s a place for you here</p>
            <h2>Make room for<br />more possibilities.</h2>
            <p>Stand alongside children, families and communities.</p>
          </div>
          <div className="callout-actions">
            <Link className="button" to="/Donate">Support our work ↗</Link>
            <Link className="button outline" to="/Volunteer">Give your time ↗</Link>
            <span>Every act of care matters.</span>
          </div>
        </div>
      </section>

      <section className="container contact-grid">
        <div className="contact-copy">
          <p className="eyebrow">Let’s connect</p>
          <h2>A conversation can<br />be the beginning.</h2>
          <ContactDetails settings={settings} />
        </div>
        <Enquiry kind="Messages" />
      </section>
    </>
  );
}
