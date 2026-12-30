const crypto = require('crypto');
const express = require('express');
const { prisma } = require('../lib/prisma');
const { hashPassword, verifyPassword, normalizeEmail, isValidEmail } = require('../lib/auth');
const { createRateLimiter } = require('../lib/rateLimit');

const router = express.Router();
const authLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 20,
  message: 'Too many authentication attempts. Please wait a minute before trying again.',
});

function safeEqualString(a, b) {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/** POST /api/auth/register — Creates a customer account or upgrades a guest checkout row. */
router.post('/register', authLimiter, async (req, res) => {
  const { name, email, password, phone, address } = req.body || {};

  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = typeof email === 'string' ? normalizeEmail(email) : '';
  const cleanPassword = typeof password === 'string' ? password : '';
  const cleanPhone = typeof phone === 'string' && phone.trim() ? phone.trim().slice(0, 32) : null;
  const cleanAddress = typeof address === 'string' && address.trim() ? address.trim().slice(0, 500) : null;

  if (cleanName.length < 2 || cleanName.length > 100) {
    return res.status(400).json({ error: 'Please enter your full name (2 to 100 characters).' });
  }

  if (!cleanEmail || !isValidEmail(cleanEmail) || cleanEmail.length > 254) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  if (cleanPassword.length < 6 || cleanPassword.length > 128) {
    return res.status(400).json({ error: 'Password must be between 6 and 128 characters long.' });
  }

  const adminEmail = normalizeEmail(process.env.ADMIN_EMAIL || 'admin@renzen.com');
  if (cleanEmail === adminEmail) {
    return res.status(409).json({ error: 'This email address is reserved.' });
  }

  try {
    const existing = await prisma.customer.findUnique({
      where: { email: cleanEmail },
      select: {
        id: true,
        passwordHash: true,
        phone: true,
        address: true,
      },
    });

    if (existing && existing.passwordHash) {
      return res.status(409).json({
        error: 'An account with this email already exists. Please sign in instead.',
      });
    }

    const passwordHash = hashPassword(cleanPassword);

    const customer = existing
      ? await prisma.customer.update({
          where: { id: existing.id },
          data: {
            name: cleanName,
            passwordHash,
            role: 'customer',
            phone: cleanPhone ?? existing.phone,
            address: cleanAddress ?? existing.address,
          },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        })
      : await prisma.customer.create({
          data: {
            name: cleanName,
            email: cleanEmail,
            passwordHash,
            role: 'customer',
            phone: cleanPhone,
            address: cleanAddress,
          },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        });

    return res.status(201).json({ user: customer });
  } catch (err) {
    console.error('Backend /api/auth/register error:', err);
    return res.status(503).json({
      error: 'Unable to create account right now. Please try again shortly.',
    });
  }
});

/** POST /api/auth/login — Verifies customer or admin credentials against PostgreSQL / env. */
router.post('/login', authLimiter, async (req, res) => {
  const { email, password, loginType } = req.body || {};

  const cleanEmail = normalizeEmail(email);
  const cleanPassword = typeof password === 'string' ? password : '';

  if (!cleanEmail || !isValidEmail(cleanEmail) || !cleanPassword || cleanPassword.length > 128) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const adminEmail = normalizeEmail(process.env.ADMIN_EMAIL || 'admin@renzen.com');
  const adminPassword = (process.env.ADMIN_PASSWORD || '').trim();

  if (adminPassword && cleanEmail === adminEmail && safeEqualString(cleanPassword, adminPassword)) {
    return res.status(200).json({
      user: {
        id: 'admin-1',
        name: 'Renzen Admin',
        email: adminEmail,
        role: 'admin',
      },
    });
  }

  if (loginType === 'admin') {
    return res.status(401).json({ error: 'Invalid admin credentials.' });
  }

  try {
    const customer = await prisma.customer.findUnique({
      where: { email: cleanEmail },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
        role: true,
      },
    });

    if (!customer || !customer.passwordHash) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = verifyPassword(cleanPassword, customer.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    return res.status(200).json({
      user: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        role: customer.role || 'customer',
      },
    });
  } catch (err) {
    console.error('Backend /api/auth/login error:', err);
    return res.status(503).json({ error: 'Authentication service unavailable.' });
  }
});

module.exports = router;
