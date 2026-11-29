import { Router } from 'express';
import User from '../models/User.js';
import { formsLimiter } from './public.js';
import { hashPassword, passwordProblems, verifyPassword } from '../lib/passwords.js';
import { clearSessionCookie, publicUser, requireAuth, setSessionCookie } from '../middleware/auth.js';
import { str, trimmed } from '../lib/validate.js';

const router = Router();
const MAX_FAILED = 5;
const LOCKOUT_MS = 5 * 60_000;
const FAIL = 'Login unsuccessful. Check your details or try again later.';

router.get('/me', (req, res) => {
  res.json({ user: req.user ? publicUser(req.user) : null });
});

router.post('/login', formsLimiter, async (req, res) => {
  const email = trimmed(req.body?.email).toLowerCase();
  const password = str(req.body?.password);
  if (!email || !password) return res.status(400).json({ errors: ['Email and password are required.'] });

  const user = await User.findOne({ email });
  if (!user || user.disabled) return res.status(401).json({ errors: [FAIL] });
  if (user.lockoutUntil && user.lockoutUntil > new Date()) return res.status(401).json({ errors: [FAIL] });

  const ok = await verifyPassword(user, password);
  if (!ok) {
    user.failedLogins += 1;
    if (user.failedLogins >= MAX_FAILED) {
      user.lockoutUntil = new Date(Date.now() + LOCKOUT_MS);
      user.failedLogins = 0;
    }
    await user.save();
    return res.status(401).json({ errors: [FAIL] });
  }

  user.failedLogins = 0;
  user.lockoutUntil = null;
  if (user.passwordFormat !== 'bcrypt') {
    // Upgrade an imported ASP.NET Identity hash to bcrypt now that we know the password.
    user.passwordHash = await hashPassword(password);
    user.passwordFormat = 'bcrypt';
  }
  await user.save();
  setSessionCookie(res, user);
  res.json({ user: publicUser(user) });
});

router.post('/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

router.post('/change-password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body || {};
  const errors = [];
  if (!currentPassword) errors.push('The Current password field is required.');
  errors.push(...passwordProblems(newPassword));
  if (newPassword !== confirmPassword) errors.push("'Confirm new password' and 'New password' do not match.");
  if (errors.length) return res.status(400).json({ errors });

  const user = req.user;
  if (!(await verifyPassword(user, str(currentPassword)))) return res.status(400).json({ errors: ['Incorrect password.'] });
  user.passwordHash = await hashPassword(newPassword);
  user.passwordFormat = 'bcrypt';
  user.tokenVersion += 1; // signs out other sessions
  await user.save();
  setSessionCookie(res, user);
  res.json({ message: 'Password updated.' });
});

export default router;
