const express = require('express');
const { prisma } = require('../lib/prisma');

const router = express.Router();

const DEFAULT_PRODUCT_IMAGE = 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&q=80';

function isSafeImageSrc(val) {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  if (/^https?:\/\//i.test(trimmed)) return trimmed.length <= 2048;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//') && trimmed.length <= 512;
  return /^data:image\/(webp|png|jpeg|jpg|gif|avif);base64,[A-Za-z0-9+/=]+$/.test(trimmed);
}

function resolveStockStatus(stock, requestedStatus) {
  const clean = typeof requestedStatus === 'string' ? requestedStatus.trim() : '';
  if (clean === 'Hidden' || clean === 'Archived') return clean;
  if (stock <= 0) return 'Out of Stock';
  if (stock <= 5) return 'Low Stock';
  return 'In Stock';
}

/** GET /api/products — Lists catalog products ordered newest first (with optional bounded pagination). */
router.get('/', async (req, res) => {
  try {
    const rawLimit = Number.parseInt(String(req.query.limit || ''), 10);
    const rawPage = Number.parseInt(String(req.query.page || ''), 10);
    const hasPagination = Number.isFinite(rawLimit) && rawLimit > 0;
    const take = hasPagination ? Math.min(rawLimit, 200) : 500;
    const skip = hasPagination && Number.isFinite(rawPage) && rawPage > 1 ? (rawPage - 1) * take : 0;

    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
      take,
      skip,
    });
    return res.status(200).json(products);
  } catch (err) {
    console.error('Backend GET /api/products error:', err);
    return res.status(500).json({ error: 'Failed to fetch products' });
  }
});

/** POST /api/products — Creates a new validated catalog product. */
router.post('/', async (req, res) => {
  const data = req.body || {};
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const price = Number(data.price);
  const stock = data.stock !== undefined ? Math.floor(Number(data.stock)) : 25;

  if (!name || name.length > 160 || !Number.isFinite(price) || price < 0 || price > 100_000) {
    return res.status(400).json({ error: 'Valid product name and price are required.' });
  }
  if (!Number.isFinite(stock) || stock < 0 || stock > 100_000) {
    return res.status(400).json({ error: 'Invalid stock count.' });
  }

  let originalPrice = null;
  if (data.originalPrice !== undefined && data.originalPrice !== null && data.originalPrice !== '') {
    const parsedOrig = Number(data.originalPrice);
    if (!Number.isFinite(parsedOrig) || parsedOrig < 0 || parsedOrig > 100_000) {
      return res.status(400).json({ error: 'Invalid original price.' });
    }
    originalPrice = parsedOrig > 0 ? parsedOrig : null;
  }

  let image = DEFAULT_PRODUCT_IMAGE;
  if (typeof data.image === 'string' && data.image.trim()) {
    if (!isSafeImageSrc(data.image)) {
      return res.status(400).json({ error: 'Invalid or unsupported product image URL.' });
    }
    image = data.image.trim();
  }

  try {
    const product = await prisma.product.create({
      data: {
        name,
        subtitle: typeof data.subtitle === 'string' ? data.subtitle.trim().slice(0, 300) : '',
        price,
        originalPrice,
        image,
        category:
          typeof data.category === 'string' && data.category.trim()
            ? data.category.trim().slice(0, 80)
            : 'Coffee',
        subCategory:
          typeof data.subCategory === 'string' && data.subCategory.trim()
            ? data.subCategory.trim().slice(0, 80)
            : null,
        badge: typeof data.badge === 'string' && data.badge.trim() ? data.badge.trim().slice(0, 48) : null,
        badgeType:
          typeof data.badgeType === 'string' && data.badgeType.trim()
            ? data.badgeType.trim().slice(0, 32)
            : null,
        status: resolveStockStatus(stock, data.status),
        stock,
      },
    });
    return res.status(201).json(product);
  } catch (err) {
    console.error('Backend POST /api/products error:', err);
    return res.status(500).json({ error: 'Failed to create product' });
  }
});

/** PUT /api/products/:id — Updates product catalog details and inventory count/status. */
router.put('/:id', async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  if (Number.isNaN(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid product ID' });
  }

  const data = req.body || {};
  if (data.price !== undefined) {
    const numericPrice = Number(data.price);
    if (!Number.isFinite(numericPrice) || numericPrice < 0 || numericPrice > 100_000) {
      return res.status(400).json({ error: 'Invalid product price.' });
    }
  }
  if (data.originalPrice !== undefined && data.originalPrice !== null && data.originalPrice !== '') {
    const numericOrig = Number(data.originalPrice);
    if (!Number.isFinite(numericOrig) || numericOrig < 0 || numericOrig > 100_000) {
      return res.status(400).json({ error: 'Invalid original price.' });
    }
  }
  if (data.stock !== undefined) {
    const numericStock = Number(data.stock);
    if (!Number.isFinite(numericStock) || numericStock < 0 || numericStock > 100_000) {
      return res.status(400).json({ error: 'Invalid stock count.' });
    }
  }
  if (typeof data.image === 'string' && data.image.trim() && !isSafeImageSrc(data.image)) {
    return res.status(400).json({ error: 'Invalid or unsupported product image URL.' });
  }

  try {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const nextStock =
      data.stock !== undefined && Number.isFinite(Number(data.stock))
        ? Math.max(0, Math.floor(Number(data.stock)))
        : existing.stock;

    const nextStatus =
      typeof data.status === 'string'
        ? resolveStockStatus(nextStock, data.status)
        : data.stock !== undefined
        ? resolveStockStatus(nextStock, existing.status)
        : existing.status;

    const nextOriginalPrice =
      data.originalPrice === null || data.originalPrice === ''
        ? null
        : data.originalPrice !== undefined
        ? Number(data.originalPrice) > 0
          ? Number(data.originalPrice)
          : null
        : undefined;

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...(typeof data.name === 'string' && data.name.trim() ? { name: data.name.trim().slice(0, 160) } : {}),
        ...(typeof data.subtitle === 'string' ? { subtitle: data.subtitle.trim().slice(0, 300) } : {}),
        ...(data.price !== undefined ? { price: Number(data.price) } : {}),
        ...(nextOriginalPrice !== undefined ? { originalPrice: nextOriginalPrice } : {}),
        ...(typeof data.image === 'string' && data.image.trim() ? { image: data.image.trim() } : {}),
        ...(typeof data.category === 'string' && data.category.trim() ? { category: data.category.trim().slice(0, 80) } : {}),
        ...(data.subCategory !== undefined
          ? { subCategory: typeof data.subCategory === 'string' && data.subCategory.trim() ? data.subCategory.trim().slice(0, 80) : null }
          : {}),
        ...(data.badge !== undefined
          ? { badge: typeof data.badge === 'string' && data.badge.trim() ? data.badge.trim().slice(0, 48) : null }
          : {}),
        ...(data.badgeType !== undefined
          ? { badgeType: typeof data.badgeType === 'string' && data.badgeType.trim() ? data.badgeType.trim().slice(0, 32) : null }
          : {}),
        ...(data.stock !== undefined ? { stock: nextStock } : {}),
        ...(data.stock !== undefined || typeof data.status === 'string' ? { status: nextStatus } : {}),
      },
    });
    return res.status(200).json(product);
  } catch (err) {
    if (err && err.code === 'P2025') {
      return res.status(404).json({ error: 'Product not found' });
    }
    console.error('Backend PUT /api/products/:id error:', err);
    return res.status(500).json({ error: 'Failed to update product' });
  }
});

/** DELETE /api/products/:id — Removes a product from inventory. */
router.delete('/:id', async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  if (Number.isNaN(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid product ID' });
  }

  try {
    await prisma.product.delete({ where: { id } });
    return res.status(200).json({ message: 'Product deleted successfully' });
  } catch (err) {
    if (err && err.code === 'P2025') {
      return res.status(404).json({ error: 'Product not found' });
    }
    console.error('Backend DELETE /api/products/:id error:', err);
    return res.status(500).json({ error: 'Failed to delete product' });
  }
});

module.exports = router;
