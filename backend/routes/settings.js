const express = require('express');
const { prisma } = require('../lib/prisma');
const { normalizeEmail, isValidEmail } = require('../lib/auth');

const router = express.Router();

const DEFAULT_SETTINGS = {
  id: 1,
  storeName: 'The House of Paramanna',
  supportEmail: 'support@paramanna.in',
  orderNotificationEmail: null,
  freeShippingThreshold: 499,
  flatShippingFee: 60,
  sandboxOrdersEnabled: true,
  announcementText: null,
};

/** GET /api/settings — Returns singleton store configuration from Neon DB. */
router.get('/', async (_req, res) => {
  try {
    const settings = await prisma.storeSettings.upsert({
      where: { id: 1 },
      update: {},
      create: DEFAULT_SETTINGS,
    });
    return res.status(200).json(settings);
  } catch (err) {
    console.error('Backend GET /api/settings error:', err);
    return res.status(500).json({ error: 'Failed to load store settings.' });
  }
});

/** PUT /api/settings — Persists validated store configuration to Neon DB. */
router.put('/', async (req, res) => {
  const body = req.body || {};

  const storeName =
    typeof body.storeName === 'string' && body.storeName.trim()
      ? body.storeName.trim().slice(0, 120)
      : undefined;

  let supportEmail;
  if (typeof body.supportEmail === 'string' && body.supportEmail.trim()) {
    const norm = normalizeEmail(body.supportEmail);
    if (!norm || !isValidEmail(norm)) {
      return res.status(400).json({ error: 'Please provide a valid support email.' });
    }
    supportEmail = norm;
  }

  let orderNotificationEmail;
  if (body.orderNotificationEmail !== undefined) {
    if (body.orderNotificationEmail === null || String(body.orderNotificationEmail).trim() === '') {
      orderNotificationEmail = null;
    } else {
      const norm = normalizeEmail(body.orderNotificationEmail);
      if (!norm || !isValidEmail(norm)) {
        return res.status(400).json({ error: 'Please provide a valid notification email.' });
      }
      orderNotificationEmail = norm;
    }
  }

  let freeShippingThreshold;
  if (body.freeShippingThreshold !== undefined) {
    const parsed = Math.floor(Number(body.freeShippingThreshold));
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100_000) {
      return res.status(400).json({ error: 'Free shipping threshold must be between ₹0 and ₹100,000.' });
    }
    freeShippingThreshold = parsed;
  }

  let flatShippingFee;
  if (body.flatShippingFee !== undefined) {
    const parsed = Math.floor(Number(body.flatShippingFee));
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 5_000) {
      return res.status(400).json({ error: 'Flat shipping fee must be between ₹0 and ₹5,000.' });
    }
    flatShippingFee = parsed;
  }

  const sandboxOrdersEnabled =
    typeof body.sandboxOrdersEnabled === 'boolean' ? body.sandboxOrdersEnabled : undefined;

  const announcementText =
    body.announcementText !== undefined
      ? typeof body.announcementText === 'string' && body.announcementText.trim()
        ? body.announcementText.trim().slice(0, 220)
        : null
      : undefined;

  try {
    const updated = await prisma.storeSettings.upsert({
      where: { id: 1 },
      update: {
        ...(storeName !== undefined ? { storeName } : {}),
        ...(supportEmail !== undefined ? { supportEmail } : {}),
        ...(orderNotificationEmail !== undefined ? { orderNotificationEmail } : {}),
        ...(freeShippingThreshold !== undefined ? { freeShippingThreshold } : {}),
        ...(flatShippingFee !== undefined ? { flatShippingFee } : {}),
        ...(sandboxOrdersEnabled !== undefined ? { sandboxOrdersEnabled } : {}),
        ...(announcementText !== undefined ? { announcementText } : {}),
      },
      create: {
        ...DEFAULT_SETTINGS,
        ...(storeName !== undefined ? { storeName } : {}),
        ...(supportEmail !== undefined ? { supportEmail } : {}),
        ...(orderNotificationEmail !== undefined ? { orderNotificationEmail } : {}),
        ...(freeShippingThreshold !== undefined ? { freeShippingThreshold } : {}),
        ...(flatShippingFee !== undefined ? { flatShippingFee } : {}),
        ...(sandboxOrdersEnabled !== undefined ? { sandboxOrdersEnabled } : {}),
        ...(announcementText !== undefined ? { announcementText } : {}),
      },
    });
    return res.status(200).json(updated);
  } catch (err) {
    console.error('Backend PUT /api/settings error:', err);
    return res.status(500).json({ error: 'Failed to save store settings.' });
  }
});

module.exports = router;
