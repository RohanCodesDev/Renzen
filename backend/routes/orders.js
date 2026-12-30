const express = require('express');
const { prisma } = require('../lib/prisma');
const { normalizeEmail, isValidEmail } = require('../lib/auth');
const {
  sendOrderConfirmationEmail,
  sendAdminNotificationEmail,
  sendOrderShippedEmail,
} = require('../lib/email');
const { createRateLimiter } = require('../lib/rateLimit');
const { computeCouponDiscount } = require('./coupons');

const router = express.Router();
const orderLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 20,
  message: 'Too many order submissions. Please wait a minute before retrying.',
});

const ALLOWED_ORDER_STATUSES = new Set(['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']);
const ALLOWED_PAYMENT_STATUSES = new Set(['Pending', 'Paid', 'Failed', 'Refunded']);

function isSafeTrackingUrl(val) {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  if (!trimmed) return true;
  return /^https?:\/\/.+/i.test(trimmed) && trimmed.length <= 1024;
}

/** GET /api/orders — Lists orders with sanitized customer info, items, and shipping details. */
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

/** POST /api/orders — Validates items, DB pricing, StoreSettings shipping rules, DB coupons, and atomic stock deduction. */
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
    const names = Array.from(new Set(sanitizedItems.map((it) => it.productName)));
    const [dbProducts, settings] = await Promise.all([
      prisma.product.findMany({
        where: { name: { in: names } },
        select: { id: true, name: true, price: true, stock: true, status: true },
      }),
      prisma.storeSettings.upsert({
        where: { id: 1 },
        update: {},
        create: {
          id: 1,
          storeName: 'The House of Paramanna',
          supportEmail: 'support@paramanna.in',
          freeShippingThreshold: 499,
          flatShippingFee: 60,
          sandboxOrdersEnabled: true,
        },
      }),
    ]);

    if (!settings.sandboxOrdersEnabled) {
      return res.status(503).json({
        error: 'Storefront direct checkout is currently paused by the administrator.',
      });
    }

    const productByName = new Map(dbProducts.map((p) => [p.name, p]));

    let subtotal = 0;
    const verifiedItems = [];
    const stockUpdates = [];

    for (const it of sanitizedItems) {
      const dbMatch = productByName.get(it.productName);
      if (dbMatch) {
        if (dbMatch.status === 'Out of Stock' || dbMatch.stock < it.qty) {
          return res.status(409).json({
            error:
              dbMatch.stock === 0
                ? `${dbMatch.name} is currently out of stock.`
                : `${dbMatch.name} only has ${dbMatch.stock} left in stock.`,
          });
        }
        stockUpdates.push({ id: dbMatch.id, name: dbMatch.name, qty: it.qty });
      }
      const unitPrice = dbMatch ? Number(dbMatch.price) : it.clientPrice;
      subtotal += unitPrice * it.qty;
      verifiedItems.push({
        productId: dbMatch ? dbMatch.id : null,
        productName: it.productName,
        qty: it.qty,
        price: unitPrice,
      });
    }

    const normalizedCoupon =
      typeof couponCode === 'string' ? couponCode.trim().toUpperCase() : '';
    let appliedCouponRecord = null;
    let discountAmount = 0;

    if (normalizedCoupon) {
      const dbCoupon = await prisma.coupon.findUnique({ where: { code: normalizedCoupon } });
      if (
        dbCoupon &&
        dbCoupon.isActive &&
        (!dbCoupon.expiresAt || new Date(dbCoupon.expiresAt).getTime() >= Date.now()) &&
        (dbCoupon.maxUses === null || dbCoupon.usedCount < dbCoupon.maxUses) &&
        subtotal >= dbCoupon.minOrderAmount
      ) {
        appliedCouponRecord = dbCoupon;
        discountAmount = computeCouponDiscount(dbCoupon, subtotal);
      }
    }

    const discountedSubtotal = Math.max(0, subtotal - discountAmount);
    const freeThreshold = Math.max(0, Number(settings.freeShippingThreshold) || 0);
    const flatFee = Math.max(0, Number(settings.flatShippingFee) || 0);
    const shippingFee = discountedSubtotal >= freeThreshold ? 0 : flatFee;
    const authoritativeTotal = discountedSubtotal + shippingFee;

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

          const updatedProducts = await tx.product.findMany({
            where: { id: { in: stockUpdates.map((u) => u.id) } },
            select: { id: true, stock: true, status: true },
          });

          await Promise.all(
            updatedProducts.map((p) => {
              if (p.status === 'Hidden' || p.status === 'Archived') return Promise.resolve();
              const nextStatus = p.stock <= 0 ? 'Out of Stock' : p.stock <= 5 ? 'Low Stock' : 'In Stock';
              if (nextStatus === p.status) return Promise.resolve();
              return tx.product.update({
                where: { id: p.id },
                data: { status: nextStatus },
              });
            })
          );
        }

        if (appliedCouponRecord) {
          const couponWhere =
            appliedCouponRecord.maxUses !== null
              ? { id: appliedCouponRecord.id, usedCount: { lt: appliedCouponRecord.maxUses } }
              : { id: appliedCouponRecord.id };
          await tx.coupon.updateMany({
            where: couponWhere,
            data: { usedCount: { increment: 1 } },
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
            couponCode: appliedCouponRecord ? appliedCouponRecord.code : null,
            discountAmount,
            shippingFee,
            stockDeducted: stockUpdates.length > 0,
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
      `Order #${result.order.id.substring(0, 8).toUpperCase()} was placed by ${result.customer.name} for ₹${result.authoritativeTotal}.`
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

/**
 * PUT /api/orders/:id — Updates status, paymentStatus, courier/tracking info, adminNotes,
 * and atomically restores/re-deducts product stock when cancelling or un-cancelling orders.
 */
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const {
    status,
    paymentStatus,
    courierName,
    trackingNumber,
    trackingUrl,
    adminNotes,
  } = req.body || {};

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Invalid order ID' });
  }

  if (status !== undefined && !ALLOWED_ORDER_STATUSES.has(status)) {
    return res.status(400).json({ error: 'Unsupported fulfillment status.' });
  }
  if (paymentStatus !== undefined && !ALLOWED_PAYMENT_STATUSES.has(paymentStatus)) {
    return res.status(400).json({ error: 'Unsupported payment status.' });
  }
  if (trackingUrl !== undefined && trackingUrl !== null && !isSafeTrackingUrl(String(trackingUrl))) {
    return res.status(400).json({ error: 'Tracking URL must start with http:// or https://.' });
  }

  const hasAnyField =
    status !== undefined ||
    paymentStatus !== undefined ||
    courierName !== undefined ||
    trackingNumber !== undefined ||
    trackingUrl !== undefined ||
    adminNotes !== undefined;

  if (!hasAnyField) {
    return res.status(400).json({ error: 'At least one order update field is required.' });
  }

  try {
    const existing = await prisma.order.findUnique({
      where: { id },
      include: { items: true, customer: true },
    });

    if (!existing) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const nextStatus = status !== undefined ? status : existing.status;
    const shouldRestoreStock = nextStatus === 'Cancelled' && existing.stockDeducted;
    const shouldRedeductStock =
      existing.status === 'Cancelled' &&
      nextStatus !== 'Cancelled' &&
      !existing.stockDeducted &&
      existing.items.length > 0;

    const updatedOrder = await prisma.$transaction(
      async (tx) => {
        if (shouldRestoreStock && existing.items.length > 0) {
          for (const item of existing.items) {
            const product = item.productId
              ? await tx.product.findUnique({ where: { id: item.productId } })
              : await tx.product.findFirst({ where: { name: item.productName } });
            if (product) {
              const restoredStock = product.stock + item.qty;
              const restoredStatus =
                product.status === 'Hidden' || product.status === 'Archived'
                  ? product.status
                  : restoredStock <= 5
                  ? 'Low Stock'
                  : 'In Stock';
              await tx.product.update({
                where: { id: product.id },
                data: { stock: restoredStock, status: restoredStatus },
              });
            }
          }
          if (existing.customer) {
            await tx.customer.update({
              where: { id: existing.customerId },
              data: {
                ordersCount: Math.max(0, existing.customer.ordersCount - 1),
                totalSpent: Math.max(0, existing.customer.totalSpent - existing.total),
              },
            });
          }
        } else if (shouldRedeductStock) {
          for (const item of existing.items) {
            const product = item.productId
              ? await tx.product.findUnique({ where: { id: item.productId } })
              : await tx.product.findFirst({ where: { name: item.productName } });
            if (product) {
              if (product.stock < item.qty) {
                throw new Error(`INSUFFICIENT_STOCK:${product.name}`);
              }
              const nextStock = product.stock - item.qty;
              const nextProdStatus =
                product.status === 'Hidden' || product.status === 'Archived'
                  ? product.status
                  : nextStock <= 0
                  ? 'Out of Stock'
                  : nextStock <= 5
                  ? 'Low Stock'
                  : 'In Stock';
              await tx.product.update({
                where: { id: product.id },
                data: { stock: nextStock, status: nextProdStatus },
              });
            }
          }
          if (existing.customer) {
            await tx.customer.update({
              where: { id: existing.customerId },
              data: {
                ordersCount: existing.customer.ordersCount + 1,
                totalSpent: existing.customer.totalSpent + existing.total,
              },
            });
          }
        }

        const updatePayload = {
          ...(status !== undefined ? { status } : {}),
          ...(paymentStatus !== undefined ? { paymentStatus } : {}),
          ...(courierName !== undefined
            ? { courierName: typeof courierName === 'string' && courierName.trim() ? courierName.trim().slice(0, 80) : null }
            : {}),
          ...(trackingNumber !== undefined
            ? { trackingNumber: typeof trackingNumber === 'string' && trackingNumber.trim() ? trackingNumber.trim().slice(0, 100) : null }
            : {}),
          ...(trackingUrl !== undefined
            ? { trackingUrl: typeof trackingUrl === 'string' && trackingUrl.trim() ? trackingUrl.trim().slice(0, 1024) : null }
            : {}),
          ...(adminNotes !== undefined
            ? { adminNotes: typeof adminNotes === 'string' && adminNotes.trim() ? adminNotes.trim().slice(0, 500) : null }
            : {}),
          ...(shouldRestoreStock ? { stockDeducted: false } : {}),
          ...(shouldRedeductStock ? { stockDeducted: true } : {}),
        };

        return tx.order.update({
          where: { id },
          data: updatePayload,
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
      },
      { maxWait: 10_000, timeout: 15_000 }
    );

    if (existing.status !== 'Shipped' && updatedOrder.status === 'Shipped' && updatedOrder.customer?.email) {
      sendOrderShippedEmail(updatedOrder.customer.email, updatedOrder.id, {
        courierName: updatedOrder.courierName,
        trackingNumber: updatedOrder.trackingNumber,
        trackingUrl: updatedOrder.trackingUrl,
      });
    }

    return res.status(200).json(updatedOrder);
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('INSUFFICIENT_STOCK:')) {
      const prod = err.message.split(':')[1] || 'Item';
      return res.status(409).json({ error: `Cannot restore order: ${prod} has insufficient stock.` });
    }
    if (err && err.code === 'P2025') {
      return res.status(404).json({ error: 'Order not found' });
    }
    console.error('Backend PUT /api/orders/:id error:', err);
    return res.status(500).json({ error: 'Failed to update order' });
  }
});

module.exports = router;
