// Creates the site settings and the five starter programs if the database is empty.
// Safe to run more than once: it never overwrites edited content.
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDb } from '../src/db.js';
import SiteSettings from '../src/models/SiteSettings.js';
import Content from '../src/models/Content.js';
import User from '../src/models/User.js';
import Submission from '../src/models/Submission.js';

await connectDb();
await Promise.all([SiteSettings.init(), Content.init(), User.init(), Submission.init()]);

if (!(await SiteSettings.exists({}))) {
  await SiteSettings.create({});
  const titles = ['Children’s Home', 'Girls’ Hostel (Kisori Aawas)', 'Scholarship Pathway', 'Day Care', 'Livelihood Programs'];
  const summaries = [
    'A caring environment focused on children’s wellbeing, everyday needs and opportunities to learn and grow.',
    'A supportive space to help girls continue their education with care and encouragement.',
    'Helping make educational pathways more accessible to young people who need support.',
    'A welcoming setting for children’s daily care, play and early learning.',
    'Practical learning and livelihood opportunities to support families and communities.'
  ];
  await Content.insertMany(
    titles.map((title, i) => ({ kind: 'Programs', title, summary: summaries[i], body: summaries[i], published: true, sortOrder: i }))
  );
  console.log('Created site settings and 5 starter programs.');
} else {
  console.log('Settings already exist; nothing overwritten.');
}

console.log('Database initialized. Create the first staff login with: npm run create-admin');
await mongoose.disconnect();
