const express = require('express');
const { prisma } = require('../lib/prisma');
const { normalizeEmail, isValidEmail } = require('../lib/auth');
const { sendOrderConfirmationEmail, sendAdminNotificationEmail } = require('../lib/email');
const { createRateLimiter } = require('../lib/rateLimit');

const router = express.Router();
const orderLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 20,
  message: 'Too many order submissions. Please wait a minute before retrying.',
});

const FREE_SHIPPING_THRESHOLD = 499;
const SHIPPING_FEE = 60;
const VALID_COUPONS = {
  RENZEN20: 0.2,
  PARAMANNA10: 0.1,
  PARAMANNO10: 0.1,
  FIRSTORDER: 0.15,
};
const ALLOWED_ORDER_STATUSES = new Set(['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']);
const ALLOWED_PAYMENT_STATUSES = new Set(['Pending', 'Paid', 'Failed', 'Refunded']);

/** GET /api/orders — Lists orders with sanitized customer info and items. */
router.get('/', async (req, res) => {
  try {
    const rawLimit = Number.parseInt(String(req.query.limit || ''), 10);
    const rawPage = Number.parseInt(String(req.query.page || ''), 10);
    const hasPagination = Number.isFinite(rawLimit) && rawLimit > 0;
    const take = hasPagination ? Math.min(rawLimit, 200) : 250;
    const skip = hasPagination && Number.isFinite(rawPage) && rawPage > 1 ? (rawPage - 1) * take : 0;

    const orders = await prisma.order.findMany({
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            address: true,
          },
        },
        items: true,
      },
      orderBy: { createdAt: 'desc' },
      take,
      skip,
    });
    return res.status(200).json(orders);
  } catch (err) {
    console.error('Backend GET /api/orders error:', err);
    return res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

/** POST /api/orders — Validates items, verifies DB pricing & stock, and creates the order atomically. */
router.post('/', orderLimiter, async (req, res) => {
  const { customerName, customerEmail, customerAddress, couponCode, total, items } = req.body || {};

  if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
    return res.status(400).json({ error: 'Order must contain between 1 and 50 line items.' });
  }

  const sanitizedItems = [];
  for (const item of items) {
    const productName = typeof item?.productName === 'string' ? item.productName.trim().slice(0, 160) : '';
    const qty = Math.floor(Number(item?.qty));
    const clientPrice = Number(item?.price);
    if (
      !productName ||
      !Number.isFinite(qty) ||
      qty < 1 ||
      qty > 99 ||
      !Number.isFinite(clientPrice) ||
      clientPrice < 0 ||
      clientPrice > 100_000
    ) {
      return res.status(400).json({ error: 'One or more cart items contain invalid values.' });
    }
    sanitizedItems.push({ productName, qty, clientPrice });
  }

  const numericClientTotal = Number(total);
  if (!Number.isFinite(numericClientTotal) || numericClientTotal < 0) {
    return res.status(400).json({ error: 'Invalid order total.' });
  }

  const cleanName =
    typeof customerName === 'string' && customerName.trim()
      ? customerName.trim().slice(0, 100)
      : 'Guest User';
  const normalized = normalizeEmail(customerEmail);
  if (customerEmail && (!normalized || !isValidEmail(normalized))) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  const resolvedEmail = normalized || `guest_${Date.now()}@example.com`;
  const cleanAddress =
    typeof customerAddress === 'string' && customerAddress.trim()
      ? customerAddress.trim().slice(0, 500)
      : 'N/A';

  try {
    // Batch fetch matching catalog products once prior to transaction (avoids N+1 queries)
    const names = Array.from(new Set(sanitizedItems.map((it) => it.productName)));
    const dbProducts = await prisma.product.findMany({
      where: { name: { in: names } },
      select: { id: true, name: true, price: true, stock: true },
    });
    const productByName = new Map(dbProducts.map((p) => [p.name, p]));

    let subtotal = 0;
    const verifiedItems = [];
    const stockUpdates = [];

    for (const it of sanitizedItems) {
      const dbMatch = productByName.get(it.productName);
      if (dbMatch && dbMatch.stock > 0) {
        if (dbMatch.stock < it.qty) {
          return res.status(409).json({ error: `${dbMatch.name} does not have enough stock remaining.` });
        }
        stockUpdates.push({ id: dbMatch.id, name: dbMatch.name, qty: it.qty });
      }
      const unitPrice = dbMatch ? Number(dbMatch.price) : it.clientPrice;
      subtotal += unitPrice * it.qty;
      verifiedItems.push({
        productName: it.productName,
        qty: it.qty,
        price: unitPrice,
      });
    }

    const normalizedCoupon =
      typeof couponCode === 'string' ? couponCode.trim().toUpperCase() : '';
    const discountRate = normalizedCoupon ? VALID_COUPONS[normalizedCoupon] || 0 : 0;
    const discount = Math.round(subtotal * discountRate);
    const discountedSubtotal = Math.max(0, subtotal - discount);
    const shipping = discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const authoritativeTotal = discountedSubtotal + shipping;

    const result = await prisma.$transaction(
      async (tx) => {
        if (stockUpdates.length > 0) {
          const updateResults = await Promise.all(
            stockUpdates.map((upd) =>
              tx.product.updateMany({
                where: { id: upd.id, stock: { gte: upd.qty } },
                data: { stock: { decrement: upd.qty } },
              })
            )
          );
          for (let i = 0; i < updateResults.length; i += 1) {
            if (updateResults[i].count === 0) {
              throw new Error(`INSUFFICIENT_STOCK:${stockUpdates[i].name}`);
            }
          }
          await tx.product.updateMany({
            where: {
              id: { in: stockUpdates.map((u) => u.id) },
              stock: 0,
            },
            data: { status: 'Out of Stock' },
          });
        }

        let customer = await tx.customer.findUnique({ where: { email: resolvedEmail } });

        if (!customer) {
          customer = await tx.customer.create({
            data: {
              name: cleanName,
              email: resolvedEmail,
              address: cleanAddress,
            },
          });
        } else if (
          (cleanAddress !== 'N/A' && (!customer.address || customer.address === 'N/A')) ||
          (cleanName !== 'Guest User' && customer.name === 'Guest User')
        ) {
          customer = await tx.customer.update({
            where: { id: customer.id },
            data: {
              ...(cleanAddress !== 'N/A' && (!customer.address || customer.address === 'N/A')
                ? { address: cleanAddress }
                : {}),
              ...(cleanName !== 'Guest User' && customer.name === 'Guest User'
                ? { name: cleanName }
                : {}),
            },
          });
        }

        const order = await tx.order.create({
          data: {
            customerId: customer.id,
            total: authoritativeTotal,
            items: {
              create: verifiedItems,
            },
          },
          include: {
            customer: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                address: true,
              },
            },
            items: true,
          },
        });

        await tx.customer.update({
          where: { id: customer.id },
          data: {
            ordersCount: { increment: 1 },
            totalSpent: { increment: authoritativeTotal },
          },
        });

        return { order, customer, authoritativeTotal };
      },
      { maxWait: 10_000, timeout: 15_000 }
    );

    sendOrderConfirmationEmail(result.customer.email, result.order.id, result.authoritativeTotal);
    sendAdminNotificationEmail(
      'New Order Placed',
      `A new order (${result.order.id}) was placed by ${result.customer.name} for ₹${result.authoritativeTotal}.`
    );

    return res.status(201).json(result.order);
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('INSUFFICIENT_STOCK:')) {
      const prod = err.message.split(':')[1] || 'Item';
      return res.status(409).json({ error: `${prod} does not have enough stock remaining.` });
    }
    console.error('Backend POST /api/orders error:', err);
    return res.status(500).json({ error: 'Failed to create order' });
  }
});

/** PUT /api/orders/:id — Updates order fulfillment or payment status cleanly. */
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { status, paymentStatus } = req.body || {};

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Invalid order ID' });
  }

  if (status !== undefined && !ALLOWED_ORDER_STATUSES.has(status)) {
    return res.status(400).json({ error: 'Unsupported fulfillment status.' });
  }
  if (paymentStatus !== undefined && !ALLOWED_PAYMENT_STATUSES.has(paymentStatus)) {
    return res.status(400).json({ error: 'Unsupported payment status.' });
  }
  if (status === undefined && paymentStatus === undefined) {
    return res.status(400).json({ error: 'Status update value is required.' });
  }

  try {
    const order = await prisma.order.update({
      where: { id },
      data: {
        ...(status !== undefined ? { status } : {}),
        ...(paymentStatus !== undefined ? { paymentStatus } : {}),
      },
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            address: true,
          },
        },
        items: true,
      },
    });
    return res.status(200).json(order);
  } catch (err) {
    if (err && err.code === 'P2025') {
      return res.status(404).json({ error: 'Order not found' });
    }
    console.error('Backend PUT /api/orders/:id error:', err);
    return res.status(500).json({ error: 'Failed to update order status' });
  }
});

module.exports = router;
