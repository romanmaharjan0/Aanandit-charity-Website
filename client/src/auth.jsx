import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const { user: u } = await api('/api/auth/me');
      setUser(u);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const login = async (email, password) => {
    const { user: u } = await api('/api/auth/login', { method: 'POST', body: { email, password } });
    setUser(u);
    return u;
  };

  const logout = async () => {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, logout, refresh }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

// Same permission rules as the server.
export const canEditContent = (user, kind) =>
  ['Administrator', 'ContentManager'].includes(user?.role) || (kind === 'Events' && user?.role === 'EventsEditor');
export const canReadInbox = (user, kind) =>
  user?.role === 'Administrator' || (kind === 'Volunteers' && user?.role === 'VolunteerEditor');
export const canEditSettings = (user) => ['Administrator', 'ContentManager'].includes(user?.role);
export const isAdmin = (user) => user?.role === 'Administrator';
