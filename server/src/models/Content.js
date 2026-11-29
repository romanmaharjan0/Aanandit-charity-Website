import mongoose from 'mongoose';

export const CONTENT_KINDS = ['Events', 'Gallery', 'Programs', 'Stories'];

const contentSchema = new mongoose.Schema(
  {
    kind: { type: String, required: true, enum: CONTENT_KINDS, default: 'Programs' },
    title: { type: String, required: true, maxlength: 180 },
    summary: { type: String, default: '', maxlength: 600 },
    body: { type: String, default: '', maxlength: 15000 },
    category: { type: String, default: '', maxlength: 200 },
    location: { type: String, default: '', maxlength: 200 },
    date: { type: Date, default: null },
    startTime: { type: String, default: '' }, // "HH:mm"
    endTime: { type: String, default: '' },
    imagePath: { type: String, default: '', maxlength: 300 },
    altText: { type: String, default: '', maxlength: 300 },
    published: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0, min: 0, max: 10000 },
    legacyId: { type: Number, index: true, sparse: true } // Id from the old SQL Server site
  },
  { timestamps: true }
);

contentSchema.index({ kind: 1, published: 1, sortOrder: 1 });

export default mongoose.model('Content', contentSchema);
