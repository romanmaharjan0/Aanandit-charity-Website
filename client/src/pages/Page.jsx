import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useTitle } from '../hooks.js';
import { useSettings } from '../settings.jsx';
import Cards from '../components/Cards.jsx';
import ContactDetails from '../components/ContactDetails.jsx';
import Enquiry from '../components/Enquiry.jsx';

export const PAGES = ['About', 'Programs', 'Events', 'Gallery', 'Stories', 'GetInvolved', 'Contact', 'Donate', 'Volunteer'];
const LISTS = ['Programs', 'Events', 'Gallery', 'Stories'];
const FORM_KIND = { Contact: 'Messages', Volunteer: 'Volunteers', Donate: 'Donations' };
const FORM_HEADING = {
  Donate: 'Your generosity opens doors',
  Volunteer: 'Bring your skills. Share your care.',
  Contact: 'Let’s start a conversation'
};

export default function Page({ page }) {
  const title = page === 'GetInvolved' ? 'Get Involved' : page;
  useTitle(title);
  const { settings } = useSettings();
  const [items, setItems] = useState(null);

  useEffect(() => {
    if (!LISTS.includes(page)) return;
    setItems(null);
    api(`/api/public/content?kind=${page}`).then(setItems).catch(() => setItems([]));
  }, [page]);

  let body;
  if (page === 'About') {
    body = (
      <div className="narrow">
        <h2>A brighter future begins with care</h2>
        <p>Aanandit Charity Centre supports children, families and communities through education, care and opportunity.</p>
        <h2>Our mission</h2>
        <p>{settings.mission}</p>
        <h2>Our vision</h2>
        <p>{settings.vision}</p>
        <Link className="button" to="/Programs">Explore our programs</Link>
      </div>
    );
  } else if (page === 'GetInvolved') {
    body = (
      <div className="cards two">
        <article className="card card-body">
          <h2>Give with care</h2>
          <p>Talk to our team about supporting ACC’s work.</p>
          <Link className="button" to="/Donate">Make a donation enquiry</Link>
        </article>
        <article className="card card-body">
          <h2>Share your time</h2>
          <p>Tell us about your skills, interests and availability.</p>
          <Link className="button outline" to="/Volunteer">Apply to volunteer</Link>
        </article>
      </div>
    );
  } else if (FORM_KIND[page]) {
    body = (
      <div className="contact-grid">
        <div>
          <h2>{FORM_HEADING[page]}</h2>
          <ContactDetails settings={settings} />
        </div>
        <Enquiry key={page} kind={FORM_KIND[page]} />
      </div>
    );
  } else if (items === null) {
    body = null;
  } else if (items.length) {
    body = <Cards items={items} />;
  } else {
    body = (
      <div className="empty">
        <h2>More to share soon</h2>
        <p>Our team will add approved {page.toLowerCase()} here. Stay in touch for updates.</p>
        <Link to="/Contact">Contact ACC →</Link>
      </div>
    );
  }

  return (
    <>
      <section className="page-head tint">
        <div className="container">
          <p className="eyebrow">Aanandit Charity Centre</p>
          <h1>{title}</h1>
          <p>Care, education and opportunity. Together.</p>
        </div>
      </section>
      <section className="container">{body}</section>
    </>
  );
}
