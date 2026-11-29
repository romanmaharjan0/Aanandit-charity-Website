import { Router } from 'express';
import { uploadsBucket } from '../db.js';
import { contentTypeFor } from '../lib/uploads.js';

const router = Router();

// Streams an uploaded image out of MongoDB GridFS at /uploads/<file-name>.
router.get('/:name', async (req, res, next) => {
  const name = req.params.name;
  if (!/^[\w-]+\.(jpg|jpeg|png|webp)$/i.test(name)) return res.status(404).end();
  try {
    const files = await uploadsBucket().find({ filename: name }).limit(1).toArray();
    if (!files.length) return res.status(404).end();
    const file = files[0];
    const etag = `"${file._id}"`;
    if (req.headers['if-none-match'] === etag) return res.status(304).end();
    res.set({
      'Content-Type': file.metadata?.contentType || contentTypeFor(name),
      'Content-Length': file.length,
      'Cache-Control': 'public, max-age=31536000, immutable', // names are random, never reused
      ETag: etag
    });
    uploadsBucket().openDownloadStream(file._id).on('error', next).pipe(res);
  } catch (e) {
    next(e);
  }
});

export default router;
