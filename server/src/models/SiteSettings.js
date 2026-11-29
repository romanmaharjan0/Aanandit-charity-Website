import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema(
  {
    heroTitle: { type: String, required: true, maxlength: 180, default: 'Together, we can build brighter futures' },
    heroSubtitle: {
      type: String, required: true, maxlength: 600,
      default: 'Supporting vulnerable children, families and communities through education, care and opportunity.'
    },
    email: { type: String, default: 'admin@accnepal.org' },
    phone: { type: String, maxlength: 60, default: '+977 1-5202035' },
    address: { type: String, maxlength: 300, default: 'Imadol-3, Mahalaxmi Municipality, Lalitpur, Nepal' },
    heroImage: { type: String, maxlength: 300, default: '/images/hero.jpg' },
    logo: { type: String, maxlength: 300, default: '' },
    mission: {
      type: String, maxlength: 2000,
      default: 'To support children and families through thoughtful care, learning opportunities and practical pathways toward greater independence.'
    },
    vision: {
      type: String, maxlength: 2000,
      default: 'A community where every child and family can feel supported, valued and able to imagine a brighter future.'
    },
    childrenSupported: { type: String, maxlength: 50, default: '' },
    familiesReached: { type: String, maxlength: 50, default: '' },
    partners: { type: String, maxlength: 50, default: '' },
    socialUrl: { type: String, maxlength: 300, default: '' }
  },
  { timestamps: true }
);

const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema);

// There is exactly one settings document; create it with defaults if missing.
export async function getSettings() {
  let doc = await SiteSettings.findOne();
  if (!doc) doc = await SiteSettings.create({});
  return doc;
}

export default SiteSettings;
