const crypto = require('crypto');

const KEY_LENGTH = 64;

/** Hashes a plaintext password with a random 16-byte salt using scrypt. */
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, KEY_LENGTH).toString('hex');
  return `${salt}:${derivedKey}`;
}

/** Verifies a plaintext password against a stored `salt:hash` string in constant time. */
function verifyPassword(password, storedHash) {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;

  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  const expectedBuffer = Buffer.from(keyHex, 'hex');
  const actualBuffer = crypto.scryptSync(password, salt, KEY_LENGTH);

  if (expectedBuffer.length !== actualBuffer.length) return false;
  return crypto.timingSafeEqual(expectedBuffer, actualBuffer);
}

/** Normalizes user emails consistently for storage and lookup. */
function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

/** Basic RFC-style email format check. */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

module.exports = {
  hashPassword,
  verifyPassword,
  normalizeEmail,
  isValidEmail,
};
