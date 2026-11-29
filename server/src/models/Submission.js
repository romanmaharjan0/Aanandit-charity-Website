import mongoose from 'mongoose';

export const SUBMISSION_KINDS = ['Messages', 'Volunteers', 'Donations'];
export const SUBMISSION_STATUSES = ['New', 'Read', 'Contacted', 'Accepted', 'Declined', 'Archived'];

const submissionSchema = new mongoose.Schema({
  kind: { type: String, required: true, enum: SUBMISSION_KINDS },
  name: { type: String, required: true, maxlength: 100 },
  email: { type: String, required: true, maxlength: 200 },
  phone: { type: String, default: '', maxlength: 40 },
  subject: { type: String, default: '', maxlength: 200 },
  message: { type: String, required: true, maxlength: 5000 },
  amount: { type: Number, default: null, min: 1, max: 100000000 },
  consent: { type: Boolean, default: false },
  status: { type: String, enum: SUBMISSION_STATUSES, default: 'New' },
  createdAt: { type: Date, default: Date.now },
  legacyId: { type: Number }
});

submissionSchema.index({ kind: 1, createdAt: -1 });

export default mongoose.model('Submission', submissionSchema);
