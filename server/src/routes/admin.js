import { Router } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import Content, { CONTENT_KINDS } from '../models/Content.js';
import Submission, { SUBMISSION_KINDS, SUBMISSION_STATUSES } from '../models/Submission.js';
import SiteSettings, { getSettings } from '../models/SiteSettings.js';
import User, { ROLES } from '../models/User.js';
import { canEditContent, canReadInbox, publicUser, requireAuth, requireRoles } from '../middleware/auth.js';
import { cleanContent, cleanSettings, escapeRegex, isEmail, str, trimmed } from '../lib/validate.js';
import { hashPassword, passwordProblems } from '../lib/passwords.js';
import { MAX_UPLOAD_BYTES, saveImage } from '../lib/uploads.js';

const router = Router();
const PAGE_SIZE = 10;
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 } });

router.use(requireAuth);

const pageOf = (q) => Math.max(Number.parseInt(q, 10) || 1, 1);
const validId = (id) => mongoose.isValidObjectId(id);

// ---------- Dashboard ----------
router.get('/dashboard', async (req, res) => {
  const [events, media, programs, newEnquiries, upcoming] = await Promise.all([
    Content.countDocuments({ kind: 'Events' }),
    Content.countDocuments({ kind: 'Gallery' }),
    Content.countDocuments({ kind: 'Programs' }),
    req.user.role === 'Administrator' ? Submission.countDocuments({ status: 'New' }) : 0,
    Content.find({ kind: 'Events' }).sort({ date: 1 }).limit(5).lean()
  ]);
  res.json({ counts: { events, media, programs, newEnquiries }, events: upcoming });
});

// ---------- Content (Events, Gallery, Programs, Stories) ----------
router.get('/content', async (req, res) => {
  const kind = str(req.query.kind || 'Events');
  if (!CONTENT_KINDS.includes(kind)) return res.status(404).json({ error: 'Not found' });
  if (!canEditContent(req.user, kind)) return res.status(403).json({ error: 'Forbidden' });

  const filter = { kind };
  const q = trimmed(req.query.q);
  if (q) {
    const re = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ title: re }, { location: re }];
  }
  if (req.query.status === 'Published') filter.published = true;
  if (req.query.status === 'Draft') filter.published = false;
  const category = trimmed(req.query.category);
  if (category) filter.category = new RegExp(escapeRegex(category), 'i');

  const page = pageOf(req.query.page);
  const [total, items] = await Promise.all([
    Content.countDocuments(filter),
    Content.find(filter).sort({ sortOrder: 1, _id: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean()
  ]);
  res.json({ items, total, page, pageSize: PAGE_SIZE });
});

router.get('/content/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(404).json({ error: 'Not found' });
  const item = await Content.findById(req.params.id).lean();
  if (!item) return res.status(404).json({ error: 'Not found' });
  if (!canEditContent(req.user, item.kind)) return res.status(403).json({ error: 'Forbidden' });
  res.json(item);
});

router.post('/content', async (req, res) => {
  const kind = str(req.body?.kind);
  if (!CONTENT_KINDS.includes(kind) || !canEditContent(req.user, kind)) return res.status(403).json({ error: 'Forbidden' });
  const { value, errors } = cleanContent(req.body || {});
  if (errors.length) return res.status(400).json({ errors });
  const item = await Content.create({ ...value, kind });
  res.status(201).json(item);
});

router.put('/content/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(404).json({ error: 'Not found' });
  const row = await Content.findById(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  if (!canEditContent(req.user, row.kind)) return res.status(403).json({ error: 'Forbidden' });
  if (req.body?.kind && req.body.kind !== row.kind) return res.status(400).json({ error: 'Kind cannot be changed.' });
  const { value, errors } = cleanContent(req.body || {});
  if (errors.length) return res.status(400).json({ errors });
  row.set(value);
  await row.save();
  res.json(row);
});

router.delete('/content/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(404).json({ error: 'Not found' });
  const row = await Content.findById(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  if (!canEditContent(req.user, row.kind)) return res.status(403).json({ error: 'Forbidden' });
  await row.deleteOne();
  res.json({ ok: true });
});

// ---------- Image upload ----------
router.post('/uploads', (req, res, next) => {
  if (!CONTENT_KINDS.some((k) => canEditContent(req.user, k))) return res.status(403).json({ error: 'Forbidden' });
  upload.single('photo')(req, res, async (err) => {
    if (err) return res.status(400).json({ errors: ['Choose a valid JPG, PNG or WebP up to 10 MB.'] });
    try {
      const path = req.file ? await saveImage(req.file.buffer) : null;
      if (!path) return res.status(400).json({ errors: ['Choose a valid JPG, PNG or WebP up to 10 MB.'] });
      res.status(201).json({ path });
    } catch (e) {
      next(e);
    }
  });
});

// ---------- Inbox (Messages, Volunteers, Donations) ----------
router.get('/inbox', async (req, res) => {
  const kind = str(req.query.kind || 'Messages');
  if (!SUBMISSION_KINDS.includes(kind)) return res.status(404).json({ error: 'Not found' });
  if (!canReadInbox(req.user, kind)) return res.status(403).json({ error: 'Forbidden' });

  const filter = { kind };
  const q = trimmed(req.query.q);
  if (q) {
    const re = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ name: re }, { email: re }, { subject: re }];
  }
  const status = str(req.query.status);
  if (status && SUBMISSION_STATUSES.includes(status)) filter.status = status;

  const page = pageOf(req.query.page);
  const [total, items] = await Promise.all([
    Submission.countDocuments(filter),
    Submission.find(filter).sort({ createdAt: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean()
  ]);
  res.json({ items, total, page, pageSize: PAGE_SIZE });
});

router.patch('/inbox/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(404).json({ error: 'Not found' });
  const row = await Submission.findById(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  if (!canReadInbox(req.user, row.kind)) return res.status(403).json({ error: 'Forbidden' });
  const status = str(req.body?.status);
  if (!SUBMISSION_STATUSES.includes(status)) return res.status(400).json({ error: 'Invalid status' });
  row.status = status;
  await row.save();
  res.json(row);
});

// ---------- Homepage & Settings ----------
router.get('/settings', requireRoles('Administrator', 'ContentManager'), async (_req, res) => {
  res.json(await getSettings());
});

router.put('/settings', requireRoles('Administrator', 'ContentManager'), async (req, res) => {
  const { value, errors } = cleanSettings(req.body || {});
  if (errors.length) return res.status(400).json({ errors });
  const row = await getSettings();
  row.set(value);
  await row.save();
  res.json(row);
});

// ---------- Users ----------
router.get('/users', requireRoles('Administrator'), async (_req, res) => {
  const users = await User.find().sort({ email: 1 }).lean();
  res.json({
    roles: ROLES,
    users: users.map((u) => ({ id: String(u._id), email: u.email, role: u.role, disabled: u.disabled }))
  });
});

router.post('/users', requireRoles('Administrator'), async (req, res) => {
  const email = trimmed(req.body?.email).toLowerCase();
  const password = str(req.body?.password);
  const role = str(req.body?.role);
  if (!ROLES.includes(role)) return res.status(400).json({ errors: ['Choose a valid role.'] });
  const errors = [];
  if (!isEmail(email)) errors.push('Enter a valid email address.');
  errors.push(...passwordProblems(password));
  if (!errors.length && (await User.exists({ email }))) errors.push(`Email '${email}' is already taken.`);
  if (errors.length) return res.status(400).json({ errors });
  const user = await User.create({ email, role, passwordHash: await hashPassword(password) });
  res.status(201).json(publicUser(user));
});

router.put('/users/:id', requireRoles('Administrator'), async (req, res) => {
  const role = str(req.body?.role);
  if (!ROLES.includes(role)) return res.status(400).json({ errors: ['Choose a valid role.'] });
  if (!validId(req.params.id)) return res.status(404).json({ error: 'Not found' });
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ error: 'Not found' });
  if (String(user._id) === String(req.user._id)) {
    return res.status(400).json({ errors: ['You cannot change your own access here.'] });
  }
  user.role = role;
  user.disabled = req.body?.disabled === true;
  user.tokenVersion += 1; // sign them out so the change applies at once
  await user.save();
  res.json({ message: 'User access updated.' });
});

export default router;
