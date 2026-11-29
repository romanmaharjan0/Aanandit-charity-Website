import { Route, Routes } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import Home from './pages/Home.jsx';
import Page, { PAGES } from './pages/Page.jsx';
import Details from './pages/Details.jsx';
import Login from './pages/Login.jsx';
import ChangePassword from './pages/ChangePassword.jsx';
import NotFound from './pages/NotFound.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import ContentList from './pages/admin/ContentList.jsx';
import Edit from './pages/admin/Edit.jsx';
import Inbox from './pages/admin/Inbox.jsx';
import Settings from './pages/admin/Settings.jsx';
import Users from './pages/admin/Users.jsx';

// URLs match the old .NET site, so existing links and bookmarks keep working.
export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        {PAGES.map((p) => (
          <Route key={p} path={`/${p}`} element={<Page page={p} />} />
        ))}
        <Route path="/Home/Details/:id" element={<Details />} />
        <Route path="/Account/Login" element={<Login />} />
        <Route path="/Account/ChangePassword" element={<ChangePassword />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="/Admin" element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="Content" element={<ContentList />} />
        <Route path="Edit" element={<Edit />} />
        <Route path="Edit/:id" element={<Edit />} />
        <Route path="Inbox" element={<Inbox />} />
        <Route path="Settings" element={<Settings />} />
        <Route path="Users" element={<Users />} />
      </Route>
    </Routes>
  );
}
