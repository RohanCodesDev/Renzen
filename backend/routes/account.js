const express = require('express');
const { prisma } = require('../lib/prisma');
const { normalizeEmail, isValidEmail } = require('../lib/auth');

const router = express.Router();

function resolveEmailFromRequest(req) {
  const raw = req.headers['x-user-email'] || req.query.email || req.body?.email;
  const email = normalizeEmail(raw);
  return isValidEmail(email) ? email : '';
}

/** GET /api/account/me — Fetches customer profile and itemized order history. */
router.get('/me', async (req, res) => {
  const email = resolveEmailFromRequest(req);
  if (!email) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const customer = await prisma.customer.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        totalSpent: true,
        ordersCount: true,
        joinedAt: true,
        orders: {
          orderBy: { createdAt: 'desc' },
          include: {
            items: true,
          },
        },
      },
    });

    if (!customer) {
      return res.status(404).json({ error: 'Account not found' });
    }

    const { orders, ...profile } = customer;
    return res.status(200).json({ user: profile, orders });
  } catch (err) {
    console.error('Backend GET /api/account/me error:', err);
    return res.status(503).json({ error: 'Unable to load account details.' });
  }
});

/** PATCH /api/account/me — Updates saved name, phone, and delivery address. */
router.patch('/me', async (req, res) => {
  const email = resolveEmailFromRequest(req);
  if (!email) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const { name, phone, address } = req.body || {};
  const cleanName = typeof name === 'string' ? name.trim() : '';

  if (cleanName && cleanName.length < 2) {
    return res.status(400).json({ error: 'Name must be at least 2 characters.' });
  }

  try {
    const updated = await prisma.customer.update({
      where: { email },
      data: {
        ...(cleanName ? { name: cleanName } : {}),
        ...(typeof phone === 'string' ? { phone: phone.trim() || null } : {}),
        ...(typeof address === 'string' ? { address: address.trim() || null } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        totalSpent: true,
        ordersCount: true,
        joinedAt: true,
      },
    });

    return res.status(200).json({ user: updated });
  } catch (err) {
    console.error('Backend PATCH /api/account/me error:', err);
    return res.status(503).json({ error: 'Unable to update profile.' });
  }
});

module.exports = router;
