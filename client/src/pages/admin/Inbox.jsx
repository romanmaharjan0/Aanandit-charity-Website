import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, formatDateTime } from '../../api.js';
import { useTitle } from '../../hooks.js';
import Pagination from '../../components/Pagination.jsx';

const KINDS = ['Messages', 'Volunteers', 'Donations'];
const STATUSES = ['New', 'Read', 'Contacted', 'Accepted', 'Declined', 'Archived'];

function InboxItem({ item, onSaved }) {
  const [status, setStatus] = useState(item.status);
  const [error, setError] = useState('');
  useEffect(() => setStatus(item.status), [item.status]);

  const save = async (e) => {
    e.preventDefault();
    try {
      await api(`/api/admin/inbox/${item._id}`, { method: 'PATCH', body: { status } });
      onSaved();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <article className="card card-body inbox-item">
      <div className="page-title"><h3>{item.subject}</h3><span className="badge">{item.status}</span></div>
      <p><b>{item.name}</b> · <a href={`mailto:${item.email}`}>{item.email}</a> · {item.phone}</p>
      <small>
        {formatDateTime(item.createdAt)} UTC
        {item.amount != null && (
          <span> · Proposed NPR {Number(item.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (enquiry)</span>
        )}
      </small>
      <p className="prose">{item.message}</p>
      {error && <div className="validation">{error}</div>}
      <form className="actions" onSubmit={save}>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Update status">
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button className="button outline">Update status</button>
      </form>
    </article>
  );
}

export default function Inbox() {
  const [params, setParams] = useSearchParams();
  const kind = KINDS.includes(params.get('kind')) ? params.get('kind') : 'Messages';
  useTitle(kind, 'ACC Admin');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ q: '', status: '' });

  const load = useCallback(() => {
    setError('');
    api(`/api/admin/inbox?${params.toString() || `kind=${kind}`}`)
      .then(setData)
      .catch((e) => { setData(null); setError(e.message); });
  }, [params, kind]);

  useEffect(() => {
    setFilters({ q: params.get('q') || '', status: params.get('status') || '' });
    load();
  }, [params, load]);

  const apply = (e) => {
    e.preventDefault();
    const next = { kind };
    if (filters.q) next.q = filters.q;
    if (filters.status) next.status = filters.status;
    setParams(next);
  };

  return (
    <>
      <p className="eyebrow">Community connections</p>
      <h1>{kind}</h1>
      <form className="filters" onSubmit={apply}>
        <input value={filters.q} onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))} placeholder="Search name, email, subject" aria-label="Search" />
        <select value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))} aria-label="Status">
          <option value="">All status</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button className="button">Filter</button>
      </form>
      {error && <div className="validation">{error}</div>}
      {data?.items.map((item) => <InboxItem key={item._id} item={item} onSaved={load} />)}
      {data && data.items.length === 0 && <div className="empty">No enquiries match these filters.</div>}
      {data && <Pagination page={data.page} total={data.total} pageSize={data.pageSize} />}
    </>
  );
}
