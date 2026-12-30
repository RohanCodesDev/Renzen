const express = require('express');
const { prisma } = require('../lib/prisma');
const { createRateLimiter } = require('../lib/rateLimit');

const router = express.Router();
const validateLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 60,
  message: 'Too many coupon checks. Please slow down briefly.',
});

const CODE_REGEX = /^[A-Z0-9_-]{2,32}$/;

function computeCouponDiscount(coupon, subtotal) {
  const safeSubtotal = Math.max(0, Number(subtotal) || 0);
  if (coupon.discountType === 'flat') {
    return Math.min(safeSubtotal, Math.round(coupon.discountValue));
  }
  const rate = Math.min(100, Math.max(0, coupon.discountValue)) / 100;
  return Math.round(safeSubtotal * rate);
}

/** GET /api/coupons — Lists all coupons for admin management. */
router.get('/', async (_req, res) => {
  try {
    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    return res.status(200).json(coupons);
  } catch (err) {
    console.error('Backend GET /api/coupons error:', err);
    return res.status(500).json({ error: 'Failed to fetch coupons.' });
  }
});

/** POST /api/coupons/validate — Validates a promo code against active DB rules and returns discount info. */
router.post('/validate', validateLimiter, async (req, res) => {
  const rawCode = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
  const subtotal = Math.max(0, Number(req.body?.subtotal) || 0);

  if (!rawCode) {
    return res.status(400).json({ valid: false, error: 'Please enter a coupon code.' });
  }

  try {
    const coupon = await prisma.coupon.findUnique({ where: { code: rawCode } });
    if (!coupon || !coupon.isActive) {
      return res.status(404).json({ valid: false, error: 'Coupon code is invalid or inactive.' });
    }
    if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
      return res.status(400).json({ valid: false, error: 'This coupon has expired.' });
    }
    if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
      return res.status(400).json({ valid: false, error: 'This coupon has reached its redemption limit.' });
    }
    if (subtotal < coupon.minOrderAmount) {
      return res.status(400).json({
        valid: false,
        error: `Minimum order of ₹${coupon.minOrderAmount} required for ${coupon.code}.`,
      });
    }

    const discountAmount = computeCouponDiscount(coupon, subtotal);
    const label =
      coupon.discountType === 'flat'
        ? `₹${coupon.discountValue} off`
        : `${coupon.discountValue}% off`;

    return res.status(200).json({
      valid: true,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minOrderAmount: coupon.minOrderAmount,
      discountAmount,
      message: `Coupon ${coupon.code} applied! (${label})`,
    });
  } catch (err) {
    console.error('Backend POST /api/coupons/validate error:', err);
    return res.status(500).json({ valid: false, error: 'Unable to verify coupon right now.' });
  }
});

/** POST /api/coupons — Creates a new promo code. */
router.post('/', async (req, res) => {
  const body = req.body || {};
  const code = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
  const discountType = body.discountType === 'flat' ? 'flat' : 'percent';
  const discountValue = Number(body.discountValue);
  const minOrderAmount = body.minOrderAmount !== undefined ? Math.max(0, Number(body.minOrderAmount)) : 0;
  const maxUses =
    body.maxUses !== undefined && body.maxUses !== null && body.maxUses !== ''
      ? Math.floor(Number(body.maxUses))
      : null;

  if (!CODE_REGEX.test(code)) {
    return res.status(400).json({ error: 'Code must be 2-32 characters (A-Z, 0-9, _ or -).' });
  }
  if (!Number.isFinite(discountValue) || discountValue <= 0) {
    return res.status(400).json({ error: 'Discount value must be greater than 0.' });
  }
  if (discountType === 'percent' && discountValue > 90) {
    return res.status(400).json({ error: 'Percentage discount cannot exceed 90%.' });
  }
  if (discountType === 'flat' && discountValue > 50_000) {
    return res.status(400).json({ error: 'Flat discount cannot exceed ₹50,000.' });
  }
  if (!Number.isFinite(minOrderAmount) || minOrderAmount > 100_000) {
    return res.status(400).json({ error: 'Invalid minimum order amount.' });
  }
  if (maxUses !== null && (!Number.isFinite(maxUses) || maxUses < 1 || maxUses > 1_000_000)) {
    return res.status(400).json({ error: 'Max uses must be at least 1.' });
  }

  let expiresAt = null;
  if (body.expiresAt) {
    const parsedDate = new Date(body.expiresAt);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ error: 'Invalid expiry date.' });
    }
    expiresAt = parsedDate;
  }

  try {
    const coupon = await prisma.coupon.create({
      data: {
        code,
        description:
          typeof body.description === 'string' && body.description.trim()
            ? body.description.trim().slice(0, 160)
            : null,
        discountType,
        discountValue,
        minOrderAmount,
        maxUses,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
        expiresAt,
      },
    });
    return res.status(201).json(coupon);
  } catch (err) {
    if (err && err.code === 'P2002') {
      return res.status(409).json({ error: `Coupon "${code}" already exists.` });
    }
    console.error('Backend POST /api/coupons error:', err);
    return res.status(500).json({ error: 'Failed to create coupon.' });
  }
});

/** PUT /api/coupons/:id — Toggles or updates an existing coupon. */
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const body = req.body || {};
  if (!id) {
    return res.status(400).json({ error: 'Invalid coupon ID.' });
  }

  const updateData = {};
  if (typeof body.isActive === 'boolean') updateData.isActive = body.isActive;
  if (body.description !== undefined) {
    updateData.description =
      typeof body.description === 'string' && body.description.trim()
        ? body.description.trim().slice(0, 160)
        : null;
  }
  if (body.discountType === 'flat' || body.discountType === 'percent') {
    updateData.discountType = body.discountType;
  }
  if (body.discountValue !== undefined) {
    const val = Number(body.discountValue);
    if (!Number.isFinite(val) || val <= 0 || val > 50_000) {
      return res.status(400).json({ error: 'Invalid discount value.' });
    }
    updateData.discountValue = val;
  }
  if (body.minOrderAmount !== undefined) {
    const min = Math.max(0, Number(body.minOrderAmount));
    if (!Number.isFinite(min) || min > 100_000) {
      return res.status(400).json({ error: 'Invalid minimum order amount.' });
    }
    updateData.minOrderAmount = min;
  }
  if (body.maxUses !== undefined) {
    updateData.maxUses =
      body.maxUses === null || body.maxUses === '' ? null : Math.max(1, Math.floor(Number(body.maxUses)));
  }
  if (body.expiresAt !== undefined) {
    updateData.expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;
  }

  try {
    const updated = await prisma.coupon.update({
      where: { id },
      data: updateData,
    });
    return res.status(200).json(updated);
  } catch (err) {
    if (err && err.code === 'P2025') {
      return res.status(404).json({ error: 'Coupon not found.' });
    }
    console.error('Backend PUT /api/coupons/:id error:', err);
    return res.status(500).json({ error: 'Failed to update coupon.' });
  }
});

/** DELETE /api/coupons/:id — Permanently deletes a coupon. */
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.coupon.delete({ where: { id } });
    return res.status(200).json({ deleted: true });
  } catch (err) {
    if (err && err.code === 'P2025') {
      return res.status(404).json({ error: 'Coupon not found.' });
    }
    console.error('Backend DELETE /api/coupons/:id error:', err);
    return res.status(500).json({ error: 'Failed to delete coupon.' });
  }
});

module.exports = router;
module.exports.computeCouponDiscount = computeCouponDiscount;
