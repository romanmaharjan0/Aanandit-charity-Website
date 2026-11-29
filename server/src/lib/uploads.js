import crypto from 'node:crypto';
import { Readable } from 'node:stream';
import { uploadsBucket } from '../db.js';

export const MAX_UPLOAD_BYTES = 10_000_000;

const TYPES = { '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };

// Detect the real file type from its first bytes (never trust the file name).
export function detectImageExt(b) {
  if (b.length > 8 && b[0] === 137 && b[1] === 80 && b[2] === 78 && b[3] === 71) return '.png';
  if (b.length > 3 && b[0] === 255 && b[1] === 216 && b[2] === 255) return '.jpg';
  if (b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return '.webp';
  return null;
}

export function contentTypeFor(name) {
  const ext = name.slice(name.lastIndexOf('.')).toLowerCase();
  return TYPES[ext === '.jpeg' ? '.jpg' : ext] || 'application/octet-stream';
}

// Saves an image buffer into GridFS. Returns its public path, or null if invalid.
export async function saveImage(buffer, fileName) {
  if (!buffer || buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) return null;
  const ext = detectImageExt(buffer);
  if (!ext) return null;
  const name = fileName || `${crypto.randomUUID()}${ext}`;
  await new Promise((resolve, reject) => {
    Readable.from(buffer)
      .pipe(uploadsBucket().openUploadStream(name, { metadata: { contentType: TYPES[ext] } }))
      .on('finish', resolve)
      .on('error', reject);
  });
  return `/uploads/${name}`;
}
