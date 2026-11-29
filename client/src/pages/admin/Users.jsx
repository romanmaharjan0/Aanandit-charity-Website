import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api.js';
import { useAuth } from '../../auth.jsx';
import { useTitle } from '../../hooks.js';
import Errors from '../../components/Errors.jsx';

function UserRow({ row, roles, isSelf, onDone }) {
  const [role, setRole] = useState(row.role);
  const [disabled, setDisabled] = useState(row.disabled);

  const save = async (e) => {
    e.preventDefault();
    try {
      const { message } = await api(`/api/admin/users/${row.id}`, { method: 'PUT', body: { role, disabled } });
      onDone({ success: message });
    } catch (err) {
      onDone({ errors: err.errors });
    }
  };

  return (
    <tr>
      <td>{row.email}</td>
      <td>{row.role}{row.disabled ? ' (disabled)' : ''}</td>
      <td>
        {isSelf ? <span>Your account</span> : (
          <form className="actions" onSubmit={save}>
            <select value={role} onChange={(e) => setRole(e.target.value)} aria-label={`Role for ${row.email}`}>
              {roles.map((r) => <option key={r}>{r}</option>)}
            </select>
            <label className="check">
              <input type="checkbox" checked={disabled} onChange={(e) => setDisabled(e.target.checked)} /> Disabled
            </label>
            <button className="button outline">Save access</button>
          </form>
        )}
      </td>
    </tr>
  );
}

export default function Users() {
  useTitle('Users', 'ACC Admin');
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [errors, setErrors] = useState([]);
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState({ email: '', password: '', role: 'ContentManager' });

  const load = useCallback(() => {
    api('/api/admin/users').then(setData).catch((e) => setErrors(e.errors));
  }, []);
  useEffect(() => { load(); }, [load]);

  const done = ({ success, errors: errs }) => {
    setNotice(success || '');
    setErrors(errs || []);
    load();
  };

  const create = async (e) => {
    e.preventDefault();
    try {
      await api('/api/admin/users', { method: 'POST', body: form });
      setForm({ email: '', password: '', role: form.role });
      done({ success: 'User created.' });
    } catch (err) {
      done({ errors: err.errors });
    }
  };

  return (
    <>
      {notice && <div className="notice">{notice}</div>}
      <Errors errors={errors} />
      <h1>Users &amp; access</h1>
      {data && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Email</th><th>Role</th><th>Manage access</th></tr></thead>
            <tbody>
              {data.users.map((row) => (
                <UserRow key={`${row.id}-${row.role}-${row.disabled}`} row={row} roles={data.roles} isSelf={row.id === user?.id} onDone={done} />
              ))}
            </tbody>
          </table>
        </div>
      )}
      <form className="card card-body login" onSubmit={create}>
        <h2>Add a staff user</h2>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" required value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
        <label htmlFor="password">Initial password</label>
        <input id="password" type="password" minLength={12} required autoComplete="new-password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} />
        <p className="help">At least 12 characters with uppercase, lowercase, number and symbol.</p>
        <label htmlFor="role">Role</label>
        <select id="role" value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}>
          {(data?.roles || ['Administrator', 'ContentManager', 'EventsEditor', 'VolunteerEditor']).map((r) => <option key={r}>{r}</option>)}
        </select>
        <button className="button">Create user</button>
      </form>
    </>
  );
}
