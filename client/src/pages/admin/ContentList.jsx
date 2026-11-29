import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, formatDate } from '../../api.js';
import { useTitle } from '../../hooks.js';
import Pagination from '../../components/Pagination.jsx';

const KINDS = ['Events', 'Gallery', 'Programs', 'Stories'];

export default function ContentList() {
  const [params, setParams] = useSearchParams();
  const kind = KINDS.includes(params.get('kind')) ? params.get('kind') : 'Events';
  useTitle(kind, 'ACC Admin');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ q: '', status: '', category: '' });

  const load = useCallback(() => {
    setError('');
    api(`/api/admin/content?${params.toString() || `kind=${kind}`}`)
      .then(setData)
      .catch((e) => { setData(null); setError(e.message); });
  }, [params, kind]);

  useEffect(() => {
    setFilters({ q: params.get('q') || '', status: params.get('status') || '', category: params.get('category') || '' });
    load();
  }, [params, load]);

  const apply = (e) => {
    e.preventDefault();
    const next = { kind };
    for (const [k, v] of Object.entries(filters)) if (v) next[k] = v;
    setParams(next);
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this content permanently?')) return;
    try {
      await api(`/api/admin/content/${id}`, { method: 'DELETE' });
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const set = (k) => (e) => setFilters((f) => ({ ...f, [k]: e.target.value }));

  return (
    <>
      <div className="page-title">
        <div>
          <p className="eyebrow">Website content</p>
          <h1>{kind}</h1>
        </div>
        <Link className="button" to={`/Admin/Edit?kind=${kind}`}>+ Add content</Link>
      </div>
      <form className="filters" onSubmit={apply}>
        <input value={filters.q} onChange={set('q')} aria-label="Search" placeholder="Search title or location…" />
        <select value={filters.status} onChange={set('status')} aria-label="Status">
          <option value="">All status</option>
          <option>Published</option>
          <option>Draft</option>
        </select>
        <input value={filters.category} onChange={set('category')} placeholder="Category / album" aria-label="Category" />
        <button className="button">Apply filters</button>
        <Link to={`/Admin/Content?kind=${kind}`}>Reset</Link>
      </form>
      {error && <div className="validation">{error}</div>}
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Title</th><th>Category</th><th>Date / Location</th><th>Order</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {data?.items.map((item) => (
              <tr key={item._id}>
                <td>
                  {item.imagePath && <img className="thumb" src={item.imagePath} alt={item.altText} />}
                  <b>{item.title}</b>
                </td>
                <td>{item.category}</td>
                <td>{formatDate(item.date)}<br />{item.location}</td>
                <td>{item.sortOrder}</td>
                <td><span className="badge">{item.published ? 'Published' : 'Draft'}</span></td>
                <td>
                  <Link to={`/Admin/Edit/${item._id}`}>Edit</Link>{' '}
                  <button className="danger link-button" onClick={() => remove(item._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && data.items.length === 0 && <p className="empty">No content matches your filters.</p>}
      </div>
      {data && <Pagination page={data.page} total={data.total} pageSize={data.pageSize} />}
    </>
  );
}
