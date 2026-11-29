import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { canEditContent, canEditSettings, canReadInbox, isAdmin, useAuth } from '../auth.jsx';
import { useBodyClass, useFlash } from '../hooks.js';

const CONTENT_LABELS = { Events: 'Events', Gallery: 'Gallery & Media', Programs: 'Programs', Stories: 'News & Stories' };

export default function AdminLayout() {
  useBodyClass('admin');
  const { user, loading, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { success: flash, error: flashError } = useFlash();

  if (loading) return null;
  if (!user) return <Navigate to="/Account/Login" replace state={{ from: location.pathname + location.search }} />;

  const signOut = async () => {
    await logout();
    navigate('/');
  };

  return (
    <>
      <aside>
        <Link className="admin-brand" to="/Admin">
          <img className="admin-logo" src="/images/acc-logo.png" alt="Aanandit Charity Centre" />
          <span>Aanandit Charity Centre</span>
        </Link>
        <Link to="/Admin">⌂ Dashboard</Link>
        {Object.keys(CONTENT_LABELS).filter((k) => canEditContent(user, k)).map((k) => (
          <Link key={k} to={`/Admin/Content?kind=${k}`}>{CONTENT_LABELS[k]}</Link>
        ))}
        {canEditSettings(user) && <Link to="/Admin/Settings">Homepage &amp; Settings</Link>}
        {['Messages', 'Volunteers', 'Donations'].filter((k) => canReadInbox(user, k)).map((k) => (
          <Link key={k} to={`/Admin/Inbox?kind=${k}`}>{k}</Link>
        ))}
        {isAdmin(user) && <Link to="/Admin/Users">Users</Link>}
        <div className="aside-bottom">Care · Educate · Empower</div>
      </aside>
      <div className="admin-shell">
        <header>
          <span>Content management</span>
          <div className="actions">
            <a className="button outline" href="/" target="_blank" rel="noreferrer">Preview Website ↗</a>
            <span>{user.email}</span>
            <Link to="/Account/ChangePassword">Password</Link>
            <button className="link-button" onClick={signOut}>Sign out</button>
          </div>
        </header>
        <main id="main">
          {flash && <div className="notice">{flash}</div>}
          {flashError && <div className="validation">{flashError}</div>}
          <Outlet />
        </main>
      </div>
    </>
  );
}
