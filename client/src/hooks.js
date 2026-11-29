import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export function useTitle(title, suffix = 'Aanandit Charity Centre') {
  useEffect(() => {
    document.title = title ? `${title} · ${suffix}` : suffix;
  }, [title, suffix]);
}

export function useBodyClass(className) {
  useEffect(() => {
    document.body.className = className;
  }, [className]);
}

// One-time messages passed through navigation state (like TempData in the old site).
// The message is kept in component state and removed from history so a refresh doesn't repeat it.
export function useFlash() {
  const location = useLocation();
  const navigate = useNavigate();
  const here = location.pathname + location.search;
  const [flash, setFlash] = useState({ path: '', success: '', error: '' });

  useEffect(() => {
    const s = location.state;
    if (s?.flash || s?.error) {
      setFlash({ path: here, success: s.flash || '', error: s.error || '' });
      navigate(here, { replace: true, state: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  return flash.path === here ? flash : { success: '', error: '' };
}
