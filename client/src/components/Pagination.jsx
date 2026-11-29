import { Link, useSearchParams } from 'react-router-dom';

export default function Pagination({ page, total, pageSize = 10 }) {
  const [params] = useSearchParams();
  const linkTo = (p) => {
    const next = new URLSearchParams(params);
    next.set('page', String(p));
    return `?${next.toString()}`;
  };
  return (
    <div className="pagination">
      <span>{total} records · Page {page}</span>
      {page > 1 && <Link to={linkTo(page - 1)}>← Previous</Link>}
      {page * pageSize < total && <Link to={linkTo(page + 1)}>Next →</Link>}
    </div>
  );
}
