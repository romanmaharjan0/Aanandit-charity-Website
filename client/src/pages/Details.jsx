import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, formatDate } from '../api.js';
import { useTitle } from '../hooks.js';
import NotFound from './NotFound.jsx';

export default function Details() {
  const { id } = useParams();
  const [item, setItem] = useState(undefined);
  useTitle(item?.title || '');

  useEffect(() => {
    setItem(undefined);
    api(`/api/public/content/${encodeURIComponent(id)}`).then(setItem).catch(() => setItem(null));
  }, [id]);

  if (item === undefined) return <section className="container narrow" aria-busy="true" />;
  if (item === null) return <NotFound />;

  const when = [item.date && formatDate(item.date, true), item.startTime, item.endTime, item.location].filter(Boolean).join(' · ');

  return (
    <section className="container narrow">
      <Link to={`/${item.kind}`}>← Back to {item.kind}</Link>
      <p className="eyebrow">{item.category}</p>
      <h1>{item.title}</h1>
      {item.date && <p>{when}</p>}
      {item.imagePath && <img className="detail-image" src={item.imagePath} alt={item.altText} />}
      <p className="lead">{item.summary}</p>
      <div className="prose">{item.body}</div>
    </section>
  );
}
