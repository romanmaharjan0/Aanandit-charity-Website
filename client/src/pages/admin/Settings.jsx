import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { useTitle } from '../../hooks.js';
import { useSettings } from '../../settings.jsx';
import Errors from '../../components/Errors.jsx';

export default function Settings() {
  useTitle('Homepage & Settings', 'ACC Admin');
  const { reload } = useSettings();
  const [model, setModel] = useState(null);
  const [errors, setErrors] = useState([]);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/api/admin/settings').then(setModel).catch((e) => setErrors(e.errors));
  }, []);

  if (!model) return <Errors errors={errors} />;

  const set = (k) => (e) => setModel((m) => ({ ...m, [k]: e.target.value }));
  const field = (key, label, { area = false, rows = 2, type = 'text' } = {}) => (
    <>
      <label htmlFor={key}>{label}</label>
      {area
        ? <textarea id={key} rows={rows} value={model[key] ?? ''} onChange={set(key)} />
        : <input id={key} type={type} value={model[key] ?? ''} onChange={set(key)} />}
    </>
  );

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors([]);
    setNotice('');
    try {
      setModel(await api('/api/admin/settings', { method: 'PUT', body: model }));
      setNotice('Settings saved.');
      reload();
    } catch (err) {
      setErrors(err.errors);
    } finally {
      setBusy(false);
      window.scrollTo(0, 0);
    }
  };

  return (
    <>
      {notice && <div className="notice">{notice}</div>}
      <p className="eyebrow">Make it your own</p>
      <h1>Homepage &amp; Settings</h1>
      <form className="card card-body editor" onSubmit={save}>
        <Errors errors={errors} />
        <div className="editor-grid">
          <div>
            <h2>Homepage</h2>
            {field('heroTitle', 'Hero title')}
            {field('heroSubtitle', 'Hero subtitle', { area: true })}
            {field('heroImage', 'Hero image path')}
            <p className="help">Upload images in Gallery, then copy the /uploads/ path from the editor.</p>
            {field('mission', 'Mission', { area: true, rows: 4 })}
            {field('vision', 'Vision', { area: true, rows: 4 })}
            <h3>Verified impact figures</h3>
            <p className="help">Leave blank until figures are approved.</p>
            {field('childrenSupported', 'Children supported')}
            {field('familiesReached', 'Families reached')}
            {field('partners', 'Partners')}
          </div>
          <div>
            <h2>Contact details</h2>
            {field('email', 'Email', { type: 'email' })}
            {field('phone', 'Phone')}
            {field('address', 'Address', { area: true })}
            <h3>Branding &amp; social</h3>
            {field('logo', 'Logo path (optional)')}
            {field('socialUrl', 'Social page (HTTPS, optional)', { type: 'url' })}
            <p>Contact details appear on the homepage and contact page.</p>
          </div>
        </div>
        <button className="button" disabled={busy}>Save changes</button>
      </form>
    </>
  );
}
