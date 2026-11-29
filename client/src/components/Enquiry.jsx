import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import Errors from './Errors.jsx';

const PAGE_FOR = { Volunteers: '/Volunteer', Donations: '/Donate', Messages: '/Contact' };
const EMPTY = { name: '', email: '', phone: '', subject: '', amount: '', message: '', consent: false, website: '' };

export default function Enquiry({ kind = 'Messages' }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState([]);
  const [sending, setSending] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    setErrors([]);
    try {
      const body = { ...form, kind, amount: kind === 'Donations' ? form.amount : '' };
      const { message } = await api('/api/public/submissions', { method: 'POST', body });
      setForm(EMPTY);
      navigate(PAGE_FOR[kind], { state: { flash: message } });
    } catch (err) {
      setErrors(err.errors);
    } finally {
      setSending(false);
    }
  };

  const title = kind === 'Volunteers' ? 'Volunteer application' : kind === 'Donations' ? 'Donation enquiry' : 'Send us a message';

  return (
    <form className="card card-body enquiry" onSubmit={submit} noValidate={false}>
      <h3>{title}</h3>
      <Errors errors={errors} />
      <div className="honeypot" aria-hidden="true">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} /></label>
      </div>
      <label htmlFor={`${kind}-name`}>Name</label>
      <input id={`${kind}-name`} required maxLength={100} autoComplete="name" value={form.name} onChange={set('name')} />
      <label htmlFor={`${kind}-email`}>Email</label>
      <input id={`${kind}-email`} required type="email" maxLength={200} autoComplete="email" value={form.email} onChange={set('email')} />
      <label htmlFor={`${kind}-phone`}>Phone</label>
      <input id={`${kind}-phone`} maxLength={40} autoComplete="tel" value={form.phone} onChange={set('phone')} />
      <label htmlFor={`${kind}-subject`}>{kind === 'Volunteers' ? 'Areas of interest' : 'Subject'}</label>
      <input id={`${kind}-subject`} maxLength={200} value={form.subject} onChange={set('subject')} />
      {kind === 'Donations' && (
        <>
          <label htmlFor={`${kind}-amount`}>Proposed amount (NPR, optional)</label>
          <input id={`${kind}-amount`} type="number" min="1" max="100000000" step="0.01" value={form.amount} onChange={set('amount')} />
          <p className="help">This sends an enquiry to ACC. No payment is collected.</p>
        </>
      )}
      <label htmlFor={`${kind}-message`}>Message</label>
      <textarea id={`${kind}-message`} required maxLength={5000} rows={5} value={form.message} onChange={set('message')} />
      <label className="check">
        <input type="checkbox" required checked={form.consent} onChange={set('consent')} /> I agree that ACC may store these details and contact me about this enquiry.
      </label>
      <button className="button" type="submit" disabled={sending}>
        {sending ? 'Sending…' : kind === 'Messages' ? 'Send Message' : 'Submit enquiry'}
      </button>
    </form>
  );
}
