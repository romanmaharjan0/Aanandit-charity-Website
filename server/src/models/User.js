import mongoose from 'mongoose';

export const ROLES = ['Administrator', 'ContentManager', 'EventsEditor', 'VolunteerEditor'];

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    // 'bcrypt' for new passwords; 'identity' for hashes imported from ASP.NET Identity
    // (upgraded to bcrypt automatically the next time that person signs in).
    passwordFormat: { type: String, enum: ['bcrypt', 'identity'], default: 'bcrypt' },
    role: { type: String, enum: ROLES, required: true },
    disabled: { type: Boolean, default: false },
    failedLogins: { type: Number, default: 0 },
    lockoutUntil: { type: Date, default: null },
    // Incremented on password/role/disable changes so existing sessions are signed out.
    tokenVersion: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
