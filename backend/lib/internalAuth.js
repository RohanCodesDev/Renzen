const crypto = require('crypto');

/**
 * Validates the shared x-internal-secret header between Next.js API proxies and the Express backend.
 * When INTERNAL_API_SECRET is configured, rejects unauthenticated direct calls with 403.
 */
function requireInternalSecret(req, res, next) {
  const expected = (process.env.INTERNAL_API_SECRET || '').trim();
  if (!expected) {
    if (process.env.NODE_ENV === 'production') {
      return res.status(503).json({ error: 'Backend internal secret is not configured.' });
    }
    return next();
  }

  const provided = typeof req.headers['x-internal-secret'] === 'string'
    ? req.headers['x-internal-secret'].trim()
    : '';

  const expectedBuf = Buffer.from(expected, 'utf8');
  const providedBuf = Buffer.from(provided, 'utf8');

  if (
    expectedBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, providedBuf)
  ) {
    return res.status(403).json({ error: 'Forbidden: invalid internal service credentials.' });
  }

  return next();
}

module.exports = { requireInternalSecret };
