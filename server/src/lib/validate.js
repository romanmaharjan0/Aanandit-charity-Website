// Small validation helpers. Each returns a list of human-readable error messages.

export const str = (v) => (typeof v === 'string' ? v : v == null ? '' : String(v));
export const trimmed = (v) => str(v).trim();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const isEmail = (v) => EMAIL_RE.test(str(v)) && str(v).length <= 254;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function escapeRegex(s) {
  return str(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function maxLen(errors, label, value, max) {
  if (str(value).length > max) errors.push(`${label} must be ${max} characters or fewer.`);
}

export function cleanContent(body) {
  const errors = [];
  const c = {
    title: trimmed(body.title),
    summary: str(body.summary),
    body: str(body.body),
    category: trimmed(body.category),
    location: trimmed(body.location),
    imagePath: trimmed(body.imagePath),
    altText: trimmed(body.altText),
    published: body.published === true || body.published === 'true',
    sortOrder: Number.parseInt(body.sortOrder ?? 0, 10),
    startTime: trimmed(body.startTime),
    endTime: trimmed(body.endTime),
    date: null
  };
  if (!c.title) errors.push('The Title field is required.');
  maxLen(errors, 'Title', c.title, 180);
  maxLen(errors, 'Summary', c.summary, 600);
  maxLen(errors, 'Full description', c.body, 15000);
  maxLen(errors, 'Category', c.category, 200);
  maxLen(errors, 'Location', c.location, 200);
  maxLen(errors, 'Image description', c.altText, 300);
  if (!Number.isFinite(c.sortOrder) || c.sortOrder < 0 || c.sortOrder > 10000) {
    errors.push('Display order must be between 0 and 10000.');
    c.sortOrder = 0;
  }
  if (body.date) {
    const d = new Date(body.date);
    if (Number.isNaN(d.getTime())) errors.push('Date is not valid.');
    else c.date = d;
  }
  for (const [label, key] of [['Start time', 'startTime'], ['End time', 'endTime']]) {
    if (c[key] && !TIME_RE.test(c[key])) errors.push(`${label} must be in HH:mm format.`);
  }
  if (c.startTime && c.endTime && c.endTime < c.startTime) errors.push('End time must follow start time.');
  if (c.imagePath && !c.imagePath.startsWith('/uploads/')) errors.push('Use an uploaded image.');
  return { value: c, errors };
}

export function cleanSubmission(body) {
  const errors = [];
  const s = {
    kind: trimmed(body.kind),
    name: trimmed(body.name),
    email: trimmed(body.email),
    phone: trimmed(body.phone),
    subject: trimmed(body.subject),
    message: str(body.message).trim(),
    consent: body.consent === true || body.consent === 'true',
    amount: null
  };
  if (!s.name) errors.push('The Name field is required.');
  maxLen(errors, 'Name', s.name, 100);
  if (!s.email) errors.push('The Email field is required.');
  else if (!isEmail(s.email)) errors.push('The Email field is not a valid e-mail address.');
  maxLen(errors, 'Email', s.email, 200);
  maxLen(errors, 'Phone', s.phone, 40);
  maxLen(errors, 'Subject', s.subject, 200);
  if (!s.message) errors.push('The Message field is required.');
  maxLen(errors, 'Message', s.message, 5000);
  if (body.amount !== undefined && body.amount !== null && body.amount !== '') {
    const a = Number(body.amount);
    if (!Number.isFinite(a) || a < 1 || a > 100000000) errors.push('Proposed amount must be between 1 and 100,000,000.');
    else s.amount = Math.round(a * 100) / 100;
  }
  if (!s.consent) errors.push('Please agree to be contacted about your enquiry.');
  return { value: s, errors };
}

const localImage = (v, prefixes) => prefixes.some((p) => v.startsWith(p));

export function cleanSettings(body) {
  const errors = [];
  const fields = {
    heroTitle: 180, heroSubtitle: 600, email: 254, phone: 60, address: 300, heroImage: 300, logo: 300,
    mission: 2000, vision: 2000, childrenSupported: 50, familiesReached: 50, partners: 50, socialUrl: 300
  };
  const labels = {
    heroTitle: 'Hero title', heroSubtitle: 'Hero subtitle', email: 'Email', phone: 'Phone', address: 'Address',
    heroImage: 'Hero image path', logo: 'Logo path', mission: 'Mission', vision: 'Vision',
    childrenSupported: 'Children supported', familiesReached: 'Families reached', partners: 'Partners',
    socialUrl: 'Social page'
  };
  const s = {};
  for (const [key, max] of Object.entries(fields)) {
    s[key] = ['mission', 'vision', 'heroSubtitle', 'address'].includes(key) ? str(body[key]) : trimmed(body[key]);
    maxLen(errors, labels[key], s[key], max);
  }
  if (!s.heroTitle) errors.push('The Hero title field is required.');
  if (!s.heroSubtitle.trim()) errors.push('The Hero subtitle field is required.');
  if (s.email && !isEmail(s.email)) errors.push('The Email field is not a valid e-mail address.');
  if (!localImage(s.heroImage, ['/images/', '/uploads/'])) errors.push('Hero image: use a local image path.');
  if (s.logo && !localImage(s.logo, ['/images/', '/uploads/'])) errors.push('Logo: use a local uploaded image path.');
  if (s.socialUrl) {
    let ok = false;
    try { ok = new URL(s.socialUrl).protocol === 'https:'; } catch { ok = false; }
    if (!ok) errors.push('Social page: use an HTTPS URL.');
  }
  return { value: s, errors };
}
