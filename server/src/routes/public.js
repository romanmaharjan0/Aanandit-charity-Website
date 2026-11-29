import { Router } from 'express';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import Content, { CONTENT_KINDS } from '../models/Content.js';
import Submission, { SUBMISSION_KINDS } from '../models/Submission.js';
import { getSettings } from '../models/SiteSettings.js';
import { cleanSubmission } from '../lib/validate.js';

const router = Router();

// 8 form submissions per minute per IP, like the old site.
export const formsLimiter = rateLimit({
  windowMs: 60_000,
  limit: 8,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many requests. Please wait a minute and try again.' }
});

const publicSettings = (s) => {
  const o = s.toObject();
  delete o.__v;
  return o;
};

router.get('/settings', async (_req, res) => {
  res.json(publicSettings(await getSettings()));
});

// Everything the home page needs in one request.
router.get('/home', async (_req, res) => {
  const [settings, items] = await Promise.all([
    getSettings(),
    Content.find({ published: true }).sort({ sortOrder: 1, _id: 1 }).lean()
  ]);
  res.json({ settings: publicSettings(settings), items });
});

router.get('/content', async (req, res) => {
  const kind = String(req.query.kind || '');
  if (!CONTENT_KINDS.includes(kind)) return res.json([]);
  res.json(await Content.find({ published: true, kind }).sort({ sortOrder: 1, _id: 1 }).lean());
});

// Accepts new MongoDB ids and the old numeric ids, so old links keep working.
router.get('/content/:id', async (req, res) => {
  const { id } = req.params;
  let item = null;
  if (mongoose.isValidObjectId(id)) item = await Content.findOne({ _id: id, published: true }).lean();
  else if (/^\d+$/.test(id)) item = await Content.findOne({ legacyId: Number(id), published: true }).lean();
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
});

router.post('/submissions', formsLimiter, async (req, res) => {
  const body = req.body || {};
  if (body.website) return res.status(400).json({ error: 'Bad request' }); // honeypot
  if (!SUBMISSION_KINDS.includes(body.kind)) return res.status(400).json({ error: 'Bad request' });
  const { value, errors } = cleanSubmission(body);
  if (errors.length) return res.status(400).json({ errors });
  await Submission.create({ ...value, status: 'New', createdAt: new Date() });
  res.status(201).json({ message: 'Thank you. Your enquiry has been received by ACC.' });
});

export default router;
