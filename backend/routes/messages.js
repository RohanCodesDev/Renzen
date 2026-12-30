const express = require('express');
const { prisma } = require('../lib/prisma');
const { normalizeEmail, isValidEmail } = require('../lib/auth');
const { sendAdminNotificationEmail } = require('../lib/email');
const { createRateLimiter } = require('../lib/rateLimit');

const router = express.Router();
const messageLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 15,
  message: 'Too many messages submitted. Please wait a moment.',
});

/** GET /api/messages — Lists customer concierge queries newest first. */
router.get('/', async (req, res) => {
  try {
    const rawLimit = Number.parseInt(String(req.query.limit || ''), 10);
    const take = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 200) : 200;

    const messages = await prisma.message.findMany({
      orderBy: { createdAt: 'desc' },
      take,
    });
    return res.status(200).json(messages);
  } catch (err) {
    console.error('Backend GET /api/messages error:', err);
    return res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

/** POST /api/messages — Stores a new concierge message or newsletter inquiry. */
router.post('/', messageLimiter, async (req, res) => {
  const { name, email, message } = req.body || {};
  const cleanName = typeof name === 'string' && name.trim() ? name.trim().slice(0, 120) : 'Patron';
  const cleanEmail = normalizeEmail(email);
  const cleanMessage = typeof message === 'string' ? message.trim().slice(0, 2000) : '';

  if (!cleanEmail || !isValidEmail(cleanEmail) || cleanEmail.length > 254 || !cleanMessage) {
    return res.status(400).json({ error: 'Valid email and message are required.' });
  }

  try {
    const created = await prisma.message.create({
      data: {
        name: cleanName,
        email: cleanEmail,
        message: cleanMessage,
      },
    });

    sendAdminNotificationEmail(
      'New Customer Message',
      `You received a new message from ${cleanName} (${cleanEmail}):\n\n${cleanMessage}`
    );

    return res.status(201).json(created);
  } catch (err) {
    console.error('Backend POST /api/messages error:', err);
    return res.status(500).json({ error: 'Failed to create message' });
  }
});

/** PUT /api/messages/:id — Marks a message as read. */
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Invalid message ID' });
  }
  try {
    const updated = await prisma.message.update({
      where: { id },
      data: { isRead: true },
    });
    return res.status(200).json(updated);
  } catch (err) {
    if (err && err.code === 'P2025') {
      return res.status(404).json({ error: 'Message not found' });
    }
    console.error('Backend PUT /api/messages/:id error:', err);
    return res.status(500).json({ error: 'Failed to update message' });
  }
});

module.exports = router;
