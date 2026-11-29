// Imports the data exported from the old SQL Server site into MongoDB Atlas.
//
//   1. On the PC with SQL Server, run   migration/export-sqlserver.ps1
//      (writes migration/export/*.json)
//   2. Then run                           npm run import-sql
//
// Options:
//   --uploads <folder>   folder of old uploaded images (default: ../Aanandit.Web/wwwroot/uploads)
//   --replace            delete existing content/enquiries/users in MongoDB before importing
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { connectDb, uploadsBucket } from '../src/db.js';
import Content, { CONTENT_KINDS } from '../src/models/Content.js';
import Submission, { SUBMISSION_KINDS, SUBMISSION_STATUSES } from '../src/models/Submission.js';
import SiteSettings from '../src/models/SiteSettings.js';
import User, { ROLES } from '../src/models/User.js';
import { saveImage } from '../src/lib/uploads.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '../..');
const exportDir = path.join(root, 'migration', 'export');
const args = process.argv.slice(2);
const argValue = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const uploadsDir = path.resolve(argValue('--uploads') || path.join(root, '..', 'Aanandit.Web', 'wwwroot', 'uploads'));
const replace = args.includes('--replace');

function readJson(name) {
  const file = path.join(exportDir, `${name}.json`);
  if (!fs.existsSync(file)) { console.warn(`  (skipped: ${file} not found)`); return []; }
  const text = fs.readFileSync(file, 'utf8').replace(/^﻿/, '');
  const data = JSON.parse(text || '[]');
  return Array.isArray(data) ? data : [data];
}

const s = (v) => (v == null ? '' : String(v));
// SQL "time" columns arrive as "HH:mm:ss" or as an object with Hours/Minutes.
function hhmm(v) {
  if (v == null || v === '') return '';
  if (typeof v === 'object') return `${String(v.Hours ?? 0).padStart(2, '0')}:${String(v.Minutes ?? 0).padStart(2, '0')}`;
  const m = /^(\d{1,2}):(\d{2})/.exec(String(v));
  return m ? `${m[1].padStart(2, '0')}:${m[2]}` : '';
}
function date(v) {
  if (v == null || v === '') return null;
  const ms = /\/Date\((-?\d+)\)\//.exec(String(v));
  const d = ms ? new Date(Number(ms[1])) : new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}
const bool = (v) => v === true || v === 1 || v === 'true' || v === 'True' || v === '1';

await connectDb();

if (replace) {
  console.log('Removing existing content, enquiries, settings and users…');
  await Promise.all([Content.deleteMany({}), Submission.deleteMany({}), SiteSettings.deleteMany({}), User.deleteMany({})]);
}

// --- Uploaded images ---
console.log(`Uploading images from ${uploadsDir}`);
let imageCount = 0;
if (fs.existsSync(uploadsDir)) {
  for (const name of fs.readdirSync(uploadsDir)) {
    if (!/\.(jpg|jpeg|png|webp)$/i.test(name)) continue;
    const exists = await uploadsBucket().find({ filename: name }).limit(1).toArray();
    if (exists.length) continue;
    const saved = await saveImage(fs.readFileSync(path.join(uploadsDir, name)), name);
    if (saved) imageCount++;
    else console.warn(`  skipped ${name} (not a valid image)`);
  }
} else {
  console.warn('  uploads folder not found; skipping images');
}
console.log(`  ${imageCount} images uploaded`);

// --- Site settings ---
const settingsRows = readJson('SiteSettings');
if (settingsRows.length) {
  const r = settingsRows[0];
  const doc = {
    heroTitle: s(r.HeroTitle), heroSubtitle: s(r.HeroSubtitle), email: s(r.Email), phone: s(r.Phone),
    address: s(r.Address), heroImage: s(r.HeroImage) || '/images/hero.jpg', logo: s(r.Logo), mission: s(r.Mission),
    vision: s(r.Vision), childrenSupported: s(r.ChildrenSupported), familiesReached: s(r.FamiliesReached),
    partners: s(r.Partners), socialUrl: s(r.SocialUrl)
  };
  await SiteSettings.deleteMany({});
  await SiteSettings.create(doc);
  console.log('Site settings imported');
}

// --- Content ---
let contentCount = 0;
for (const r of readJson('Contents')) {
  if (!CONTENT_KINDS.includes(r.Kind)) continue;
  if (await Content.exists({ legacyId: r.Id })) continue;
  await Content.create({
    legacyId: r.Id, kind: r.Kind, title: s(r.Title), summary: s(r.Summary), body: s(r.Body), category: s(r.Category),
    location: s(r.Location), date: date(r.Date), startTime: hhmm(r.StartTime), endTime: hhmm(r.EndTime),
    imagePath: s(r.ImagePath), altText: s(r.AltText), published: bool(r.Published), sortOrder: Number(r.SortOrder) || 0
  });
  contentCount++;
}
console.log(`${contentCount} content items imported`);

// --- Enquiries ---
let subCount = 0;
for (const r of readJson('Submissions')) {
  if (!SUBMISSION_KINDS.includes(r.Kind)) continue;
  if (await Submission.exists({ legacyId: r.Id })) continue;
  const amount = r.Amount == null || r.Amount === '' ? null : Number(r.Amount);
  await Submission.collection.insertOne({
    legacyId: r.Id, kind: r.Kind, name: s(r.Name), email: s(r.Email), phone: s(r.Phone), subject: s(r.Subject),
    message: s(r.Message), amount: Number.isFinite(amount) ? amount : null, consent: bool(r.Consent),
    status: SUBMISSION_STATUSES.includes(r.Status) ? r.Status : 'New', createdAt: date(r.CreatedUtc) || new Date()
  });
  subCount++;
}
console.log(`${subCount} enquiries imported`);

// --- Staff users (existing passwords keep working) ---
let userCount = 0;
for (const r of readJson('Users')) {
  const email = s(r.Email || r.UserName).toLowerCase();
  if (!email || !r.PasswordHash) continue;
  if (await User.exists({ email })) continue;
  const role = ROLES.find((x) => s(r.Roles).split(',').map((y) => y.trim()).includes(x)) || 'ContentManager';
  const lockoutEnd = date(r.LockoutEnd);
  const disabled = !!lockoutEnd && lockoutEnd.getTime() > Date.now() + 365 * 24 * 3600 * 1000;
  await User.create({ email, role, passwordHash: s(r.PasswordHash), passwordFormat: 'identity', disabled });
  userCount++;
}
console.log(`${userCount} staff users imported`);

console.log('Import finished.');
await mongoose.disconnect();
