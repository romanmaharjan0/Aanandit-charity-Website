// Creates an Administrator account. The password is typed privately and stored only as a hash.
//   npm run create-admin
import 'dotenv/config';
import readline from 'node:readline';
import mongoose from 'mongoose';
import { connectDb } from '../src/db.js';
import User from '../src/models/User.js';
import { hashPassword, passwordProblems } from '../src/lib/passwords.js';
import { isEmail } from '../src/lib/validate.js';

function ask(question, hidden = false) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      rl._writeToOutput = (s) => { if (s.includes(question)) rl.output.write(s); };
    }
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write('\n');
      resolve(answer.trim());
    });
  });
}

await connectDb();
const email = (await ask('Admin email: ')).toLowerCase();
if (!isEmail(email)) { console.error('That is not a valid email.'); process.exit(1); }
if (await User.exists({ email })) { console.log('A user with that email already exists. Nothing changed.'); process.exit(0); }

const password = await ask('Choose a password (hidden): ', true);
const problems = passwordProblems(password);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
const confirm = await ask('Confirm password (hidden): ', true);
if (confirm !== password) { console.error('Passwords do not match.'); process.exit(1); }

await User.create({ email, role: 'Administrator', passwordHash: await hashPassword(password) });
console.log(`Administrator ${email} created. Sign in at /Account/Login`);
await mongoose.disconnect();
