import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, toDateInput } from '../../api.js';
import { useTitle } from '../../hooks.js';
import Errors from '../../components/Errors.jsx';

const KINDS = ['Events', 'Gallery', 'Programs', 'Stories'];
const blank = (kind) => ({
  kind, title: '', summary: '', body: '', category: '', location: '', date: '', startTime: '', endTime: '',
  imagePath: '', altText: '', published: false, sortOrder: 0
});

export default function Edit() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const newKind = KINDS.includes(params.get('kind')) ? params.get('kind') : 'Events';
  const [model, setModel] = useState(id ? null : blank(newKind));
  const [photo, setPhoto] = useState(null);
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);
  useTitle(`Edit ${model?.kind || ''}`, 'ACC Admin');

  useEffect(() => {
    if (!id) { setModel(blank(newKind)); return; }
    api(`/api/admin/content/${id}`)
      .then((item) => setModel({ ...blank(item.kind), ...item, date: toDateInput(item.date) }))
      .catch((e) => setErrors(e.errors));
  }, [id, newKind]);

  if (!model) return <><Errors errors={errors} /></>;

  const set = (k) => (e) => setModel((m) => ({ ...m, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors([]);
    try {
      let imagePath = model.imagePath;
      if (photo) {
        const form = new FormData();
        form.append('photo', photo);
        imagePath = (await api('/api/admin/uploads', { method: 'POST', form })).path;
        setModel((m) => ({ ...m, imagePath }));
        setPhoto(null);
      }
      const body = { ...model, imagePath };
      if (id) await api(`/api/admin/content/${id}`, { method: 'PUT', body });
      else await api('/api/admin/content', { method: 'POST', body });
      navigate(`/Admin/Content?kind=${model.kind}`, { state: { flash: 'Content saved.' } });
    } catch (err) {
      setErrors(err.errors);
      window.scrollTo(0, 0);
    } finally {
      setBusy(false);
    }
  };

  const k = model.kind;
  return (
    <>
      <Link to={`/Admin/Content?kind=${k}`}>← {k}</Link>
      <h1>{id ? 'Edit' : 'Add'} content</h1>
      <form className="card card-body editor" onSubmit={save}>
        <Errors errors={errors} />
        <div className="editor-grid">
          <div>
            <label htmlFor="title">Title</label>
            <input id="title" required maxLength={180} value={model.title} onChange={set('title')} />
            <label htmlFor="summary">Short summary / caption</label>
            <textarea id="summary" rows={3} maxLength={600} value={model.summary} onChange={set('summary')} />
            <label htmlFor="body">Full description</label>
            <textarea id="body" rows={12} maxLength={15000} value={model.body} onChange={set('body')} />
            <p className="help">Use line breaks for paragraphs.</p>
            <label htmlFor="category">Category / album / tags</label>
            <input id="category" maxLength={200} value={model.category} onChange={set('category')} />
            <label htmlFor="sortOrder">Display order (lower numbers first)</label>
            <input id="sortOrder" type="number" min={0} max={10000} value={model.sortOrder} onChange={set('sortOrder')} />
          </div>
          <div>
            <h3>Cover photo</h3>
            {model.imagePath && (
              <>
                <img className="detail-image" src={model.imagePath} alt={model.altText} />
                <p className="help">{model.imagePath}</p>
              </>
            )}
            <label htmlFor="photo">Upload / replace image</label>
            <input type="file" id="photo" accept="image/png,image/jpeg,image/webp" onChange={(e) => setPhoto(e.target.files?.[0] || null)} />
            <p className="help">JPG, PNG or WebP up to 10 MB. Recommended: 1200 × 675. Upload approved images only.</p>
            <label htmlFor="altText">Image description</label>
            <input id="altText" maxLength={300} value={model.altText} onChange={set('altText')} />
            {(k === 'Events' || k === 'Stories') && (
              <>
                <label htmlFor="date">Date</label>
                <input id="date" type="date" value={model.date} onChange={set('date')} />
              </>
            )}
            {k === 'Events' && (
              <>
                <label htmlFor="startTime">Start time</label>
                <input id="startTime" type="time" value={model.startTime} onChange={set('startTime')} />
                <label htmlFor="endTime">End time</label>
                <input id="endTime" type="time" value={model.endTime} onChange={set('endTime')} />
                <label htmlFor="location">Location</label>
                <input id="location" maxLength={200} value={model.location} onChange={set('location')} />
              </>
            )}
            <label className="check">
              <input type="checkbox" checked={model.published} onChange={set('published')} /> Published (visible on the website)
            </label>
          </div>
        </div>
        <div className="actions">
          <button className="button" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
          <Link className="button outline" to={`/Admin/Content?kind=${k}`}>Cancel</Link>
        </div>
      </form>
    </>
  );
}
