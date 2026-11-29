import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { useTitle } from '../hooks.js';
import Errors from '../components/Errors.jsx';

export default function Login() {
  useTitle('Staff login');
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);
  const from = location.state?.from?.startsWith('/Admin') ? location.state.from : '/Admin';

  if (!loading && user) return <Navigate to={from} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors([]);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setErrors(err.errors);
      setPassword('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="container login">
      <form className="card card-body" onSubmit={submit}>
        <p className="eyebrow">ACC administration</p>
        <h1>Welcome back</h1>
        <p>Sign in to manage the website.</p>
        <Errors errors={errors} />
        <label htmlFor="email">Email</label>
        <input id="email" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="button" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </section>
  );
}
