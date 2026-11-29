import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from './api.js';

const DEFAULTS = {
  email: 'admin@accnepal.org',
  phone: '+977 1-5202035',
  address: 'Imadol-3, Mahalaxmi Municipality, Lalitpur, Nepal',
  logo: '',
  socialUrl: '',
  mission: '',
  vision: ''
};

const SettingsContext = createContext({ settings: DEFAULTS, reload: () => {} });

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULTS);
  const reload = useCallback(() => {
    api('/api/public/settings').then((s) => setSettings({ ...DEFAULTS, ...s })).catch(() => {});
  }, []);
  useEffect(() => { reload(); }, [reload]);
  return <SettingsContext.Provider value={{ settings, setSettings, reload }}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
