import { useEffect, useState } from 'react';
import { api, formatDate } from '../../api.js';
import { useTitle } from '../../hooks.js';

export default function Dashboard() {
  useTitle('Dashboard', 'ACC Admin');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/api/admin/dashboard').then(setData).catch((e) => setError(e.message));
  }, []);

  const c = data?.counts || {};
  const metrics = [['Events', c.events], ['Media', c.media], ['Programs', c.programs], ['New enquiries', c.newEnquiries]];

  return (
    <>
      <p className="eyebrow">Welcome to ACC</p>
      <h1>Dashboard</h1>
      <p>Keep your community informed and connected.</p>
      {error && <div className="validation">{error}</div>}
      <div className="cards four">
        {metrics.map(([label, value]) => (
          <div className="card card-body" key={label}>
            <span className="eyebrow">{label}</span>
            <strong className="metric">{value ?? '…'}</strong>
          </div>
        ))}
      </div>
      <div className="cards two">
        <article className="card card-body">
          <h2>Events overview</h2>
          {data?.events?.map((item) => (
            <p key={item._id}>
              <b>{item.title}</b><br />
              {formatDate(item.date)} · {item.location} <span className="badge">{item.published ? 'Published' : 'Draft'}</span>
            </p>
          ))}
          {data && !data.events.length && <p>No events yet.</p>}
        </article>
        <article className="card card-body">
          <h2>Your next steps</h2>
          <p>Create content as a draft, then publish when it’s ready.</p>
          <p>Only published content is shown to website visitors.</p>
          <a className="text-link" href="/" target="_blank" rel="noreferrer">View public website →</a>
        </article>
      </div>
    </>
  );
}
