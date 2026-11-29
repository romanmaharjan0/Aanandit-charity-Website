import { Link } from 'react-router-dom';
import { formatDate } from '../api.js';

const PROGRAM_ICONS = ['⌂', '✧', '↗', '☀', '❋'];

export default function Cards({ items }) {
  return (
    <div className="cards">
      {items.map((item) => (
        <article className="card" key={item._id}>
          {item.imagePath && <img src={item.imagePath} alt={item.altText} loading="lazy" />}
          <div className="card-body">
            {item.kind === 'Programs' && (
              <span className="program-icon">{PROGRAM_ICONS[Math.abs(item.sortOrder || 0) % 5]}</span>
            )}
            {item.date && <span className="badge">{formatDate(item.date)}</span>}
            <h3>{item.title}</h3>
            <p>{item.summary}</p>
            {item.location && <p>{item.location}</p>}
            {item.kind !== 'Gallery' && <Link className="text-link" to={`/Home/Details/${item._id}`}>Learn more →</Link>}
          </div>
        </article>
      ))}
    </div>
  );
}
