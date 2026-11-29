import 'dotenv/config';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { connectDb } from './db.js';
import { loadUser } from './middleware/auth.js';
import publicRoutes from './routes/public.js';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import uploadRoutes from './routes/uploads.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(__dirname, '../../client/dist');
const isProd = process.env.NODE_ENV === 'production';

const app = express();
app.set('trust proxy', 1); // correct client IPs behind Render/Railway/Nginx (rate limiting)
app.disable('x-powered-by');
app.use(helmet({ referrerPolicy: { policy: 'strict-origin-when-cross-origin' } }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use(loadUser);

// CSRF protection: session cookies are SameSite=Strict, and every state-changing API call
// must carry a custom header that browsers will not send cross-site without permission.
app.use('/api', (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  if (req.get('X-Requested-With') !== 'fetch') return res.status(403).json({ error: 'Request rejected.' });
  next();
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/public', publicRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/uploads', uploadRoutes);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

// In production the same server also serves the built React app.
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist, { index: false, maxAge: isProd ? '7d' : 0 }));
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
} else if (!isProd) {
  // Development: the React site runs on Vite (port 5173). Send browsers there.
  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    res.redirect(`http://localhost:5173${req.originalUrl}`);
  });
}

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request too large.' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' });
  res.status(500).json({ error: 'Something went wrong. Please try again shortly.' });
});

const port = Number(process.env.PORT) || 5000;
connectDb()
  .then(() => app.listen(port, () => console.log(`ACC server running on http://localhost:${port}`)))
  .catch((err) => {
    console.error('Could not start:', err.message);
    process.exit(1);
  });
