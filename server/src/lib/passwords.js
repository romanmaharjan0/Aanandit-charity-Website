import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';

// Same policy as the old site: 12+ chars with upper, lower, number and symbol.
export function passwordProblems(password) {
  const p = typeof password === 'string' ? password : '';
  const problems = [];
  if (p.length < 12) problems.push('Passwords must be at least 12 characters.');
  if (!/[a-z]/.test(p)) problems.push('Passwords must have at least one lowercase letter.');
  if (!/[A-Z]/.test(p)) problems.push('Passwords must have at least one uppercase letter.');
  if (!/[0-9]/.test(p)) problems.push('Passwords must have at least one digit.');
  if (!/[^a-zA-Z0-9]/.test(p)) problems.push('Passwords must have at least one non-alphanumeric character.');
  return problems;
}

export function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

// Verifies ASP.NET Core Identity password hashes (V2 and V3 formats) so staff
// imported from the old SQL Server database can keep their existing passwords.
function verifyIdentityHash(hashB64, password) {
  let buf;
  try { buf = Buffer.from(hashB64, 'base64'); } catch { return false; }
  if (buf.length < 1) return false;

  let digest, iterations, salt, expected;
  if (buf[0] === 0x00) {
    // V2: PBKDF2 HMAC-SHA1, 1000 iterations, 16-byte salt, 32-byte subkey
    if (buf.length !== 49) return false;
    digest = 'sha1'; iterations = 1000;
    salt = buf.subarray(1, 17); expected = buf.subarray(17, 49);
  } else if (buf[0] === 0x01) {
    // V3: 0x01 | prf (uint32 BE) | iterations | saltLength | salt | subkey
    if (buf.length < 13) return false;
    const prf = buf.readUInt32BE(1);
    iterations = buf.readUInt32BE(5);
    const saltLen = buf.readUInt32BE(9);
    digest = ['sha1', 'sha256', 'sha512'][prf];
    if (!digest || saltLen < 16 || buf.length < 13 + saltLen + 16) return false;
    salt = buf.subarray(13, 13 + saltLen);
    expected = buf.subarray(13 + saltLen);
  } else {
    return false;
  }
  const actual = crypto.pbkdf2Sync(password, salt, iterations, expected.length, digest);
  return crypto.timingSafeEqual(actual, expected);
}

export async function verifyPassword(user, password) {
  if (typeof password !== 'string' || !password) return false;
  if (user.passwordFormat === 'identity') return verifyIdentityHash(user.passwordHash, password);
  return bcrypt.compare(password, user.passwordHash);
}
