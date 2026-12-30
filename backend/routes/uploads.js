const crypto = require('crypto');
const express = require('express');
const sharp = require('sharp');
const { createRateLimiter } = require('../lib/rateLimit');

const router = express.Router();
const uploadLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 25,
  message: 'Upload rate limit reached. Please wait a moment.',
});

const MAX_DIMENSION = 1400;
const WEBP_QUALITY = 82;
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const ALLOWED_RASTER_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'image/avif',
]);

function getCloudinaryConfig() {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();
  const folder = (process.env.CLOUDINARY_FOLDER || 'house-of-paramanna/products').trim();

  return {
    configured: Boolean(cloudName && apiKey && apiSecret),
    cloudName,
    apiKey,
    apiSecret,
    folder,
  };
}

function parseImageDataUrl(dataUrl) {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/.exec(dataUrl);
  if (!match) return null;
  const mimeType = match[1].toLowerCase();
  if (!ALLOWED_RASTER_MIMES.has(mimeType)) {
    return { error: 'UNSUPPORTED_MIME' };
  }
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > MAX_UPLOAD_BYTES) {
    return { error: 'FILE_TOO_LARGE' };
  }
  return { mimeType, buffer };
}

/**
 * Decodes validated raster buffers, strips metadata, auto-rotates, resizes inside 1400px,
 * and encodes cleanly into WebP. Disallows SVGs to prevent stored-XSS payloads.
 */
async function convertToWebpDataUrl(dataUrl) {
  const parsed = parseImageDataUrl(dataUrl);
  if (!parsed || parsed.error || !parsed.buffer || parsed.buffer.length === 0) {
    throw new Error(parsed?.error || 'INVALID_IMAGE');
  }

  const originalBytes = parsed.buffer.length;
  const webpBuffer = await sharp(parsed.buffer)
    .rotate()
    .resize({
      width: MAX_DIMENSION,
      height: MAX_DIMENSION,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .webp({ quality: WEBP_QUALITY, effort: 4 })
    .toBuffer();

  return {
    dataUrl: `data:image/webp;base64,${webpBuffer.toString('base64')}`,
    format: 'webp',
    originalBytes,
    webpBytes: webpBuffer.length,
  };
}

/** GET /api/uploads — Reports WebP converter & Media CDN status. */
router.get('/', (req, res) => {
  const { configured, folder } = getCloudinaryConfig();
  return res.status(200).json({
    configured,
    provider: 'cloudinary',
    folder,
    autoWebp: true,
  });
});

/** POST /api/uploads — Converts uploaded raster image to WebP and uploads to Cloudinary CDN (or returns inline WebP). */
router.post('/', uploadLimiter, async (req, res) => {
  const { dataUrl, folder } = req.body || {};
  if (typeof dataUrl !== 'string') {
    return res.status(400).json({ error: 'Valid base64 raster image dataUrl is required.' });
  }

  let converted;
  try {
    converted = await convertToWebpDataUrl(dataUrl);
  } catch (err) {
    if (err instanceof Error && err.message === 'FILE_TOO_LARGE') {
      return res.status(413).json({ error: 'Image exceeds 8MB limit.' });
    }
    if (err instanceof Error && err.message === 'UNSUPPORTED_MIME') {
      return res.status(400).json({ error: 'Only PNG, JPEG, WebP, GIF, or AVIF images are allowed.' });
    }
    return res.status(400).json({ error: 'Unsupported or corrupted image file.' });
  }

  const cfg = getCloudinaryConfig();
  if (!cfg.configured) {
    return res.status(200).json({
      url: converted.dataUrl,
      hosted: 'inline-webp',
      format: converted.format,
      originalBytes: converted.originalBytes,
      webpBytes: converted.webpBytes,
    });
  }

  const rawFolder = typeof folder === 'string' && folder.trim() ? folder.trim() : cfg.folder;
  const targetFolder = /^[a-zA-Z0-9/_-]+$/.test(rawFolder) ? rawFolder : cfg.folder;
  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = `folder=${targetFolder}&timestamp=${timestamp}${cfg.apiSecret}`;
  const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

  try {
    const form = new FormData();
    form.append('file', converted.dataUrl);
    form.append('api_key', cfg.apiKey);
    form.append('timestamp', String(timestamp));
    form.append('folder', targetFolder);
    form.append('signature', signature);

    const uploadRes = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/image/upload`,
      {
        method: 'POST',
        body: form,
        signal: AbortSignal.timeout(15_000),
      }
    );

    const data = await uploadRes.json().catch(() => null);
    if (!uploadRes.ok || !data?.secure_url) {
      return res.status(uploadRes.status || 502).json({
        error: data?.error?.message || 'Cloudinary upload failed.',
      });
    }

    return res.status(200).json({
      url: data.secure_url,
      publicId: data.public_id,
      hosted: 'cloudinary',
      format: converted.format,
      originalBytes: converted.originalBytes,
      webpBytes: converted.webpBytes,
      width: data.width,
      height: data.height,
    });
  } catch (err) {
    console.error('Backend POST /api/uploads error:', err);
    return res.status(502).json({ error: 'Failed to reach Media CDN.' });
  }
});

module.exports = router;
