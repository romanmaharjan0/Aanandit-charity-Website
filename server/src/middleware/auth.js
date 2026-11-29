import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const COOKIE = 'acc_session';
const SESSION_HOURS = 8;

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) throw new Error('JWT_SECRET must be set to a random string of at least 32 characters.');
  return s;
}

export function setSessionCookie(res, user) {
  const token = jwt.sign({ sub: String(user._id), v: user.tokenVersion }, secret(), { expiresIn: `${SESSION_HOURS}h` });
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_HOURS * 3600 * 1000,
    path: '/'
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(COOKIE, { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/' });
}

// Reads the session cookie and re-checks the user in the database on every request,
// so disabling a user or changing their role/password takes effect immediately.
export async function loadUser(req, _res, next) {
  req.user = null;
  const token = req.cookies?.[COOKIE];
  if (!token) return next();
  try {
    const payload = jwt.verify(token, secret());
    const user = await User.findById(payload.sub);
    if (user && !user.disabled && user.tokenVersion === payload.v) req.user = user;
  } catch {
    /* invalid or expired token: treat as signed out */
  }
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please sign in.' });
  next();
}

export const requireRoles = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Please sign in.' });
  if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'You do not have permission to access this section.' });
  next();
};

// Same permission rules as the old site.
export const canEditContent = (user, kind) =>
  ['Administrator', 'ContentManager'].includes(user?.role) || (kind === 'Events' && user?.role === 'EventsEditor');

export const canReadInbox = (user, kind) =>
  user?.role === 'Administrator' || (kind === 'Volunteers' && user?.role === 'VolunteerEditor');

export const publicUser = (u) => ({ id: String(u._id), email: u.email, role: u.role });
