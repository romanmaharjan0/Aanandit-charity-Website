import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useTitle } from '../hooks.js';
import Errors from '../components/Errors.jsx';

export default function ChangePassword() {
  useTitle('Change password');
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  if (loading) return null;
  if (!user) return <Navigate to="/Account/Login" replace state={{ from: '/Account/ChangePassword' }} />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors([]);
    try {
      const { message } = await api('/api/auth/change-password', { method: 'POST', body: form });
      navigate('/Admin', { state: { flash: message } });
    } catch (err) {
      setErrors(err.errors);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="container login">
      <form className="card card-body" onSubmit={submit}>
        <h1>Change password</h1>
        <Errors errors={errors} />
        <label htmlFor="cur">Current password</label>
        <input id="cur" type="password" required autoComplete="current-password" value={form.currentPassword} onChange={set('currentPassword')} />
        <label htmlFor="new">New password</label>
        <input id="new" type="password" required minLength={12} autoComplete="new-password" value={form.newPassword} onChange={set('newPassword')} />
        <label htmlFor="confirm">Confirm new password</label>
        <input id="confirm" type="password" required autoComplete="new-password" value={form.confirmPassword} onChange={set('confirmPassword')} />
        <button className="button" disabled={busy}>Update password</button>
      </form>
    </section>
  );
}
