require('dotenv/config');
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const accountRoutes = require('./routes/account');
const productsRoutes = require('./routes/products');
const ordersRoutes = require('./routes/orders');
const customersRoutes = require('./routes/customers');
const messagesRoutes = require('./routes/messages');
const uploadsRoutes = require('./routes/uploads');
const settingsRoutes = require('./routes/settings');
const couponsRoutes = require('./routes/coupons');
const { prisma } = require('./lib/prisma');
const { requireInternalSecret } = require('./lib/internalAuth');

const app = express();
const port = process.env.PORT || 3001;

app.disable('x-powered-by');
app.set('trust proxy', 1);

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
  next();
});

app.use(
  cors({
    origin(origin, callback) {
      // Allow server-to-server requests (no Origin header) or configured frontend origins
      if (!origin) return callback(null, true);
      const clean = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(clean)) return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'x-internal-secret', 'x-user-email'],
  })
);
app.use(express.json({ limit: '10mb' }));

app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON request payload.' });
  }
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request payload exceeds maximum allowed size.' });
  }
  return next(err);
});

app.get('/', (req, res) => {
  res.json({ service: 'renzen-paramanna-backend', status: 'ok' });
});

app.get('/api/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    console.error('Healthcheck DB error:', err);
    res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});

app.use('/api/auth', requireInternalSecret, authRoutes);
app.use('/api/account', requireInternalSecret, accountRoutes);
app.use('/api/products', requireInternalSecret, productsRoutes);
app.use('/api/orders', requireInternalSecret, ordersRoutes);
app.use('/api/customers', requireInternalSecret, customersRoutes);
app.use('/api/messages', requireInternalSecret, messagesRoutes);
app.use('/api/uploads', requireInternalSecret, uploadsRoutes);
app.use('/api/settings', requireInternalSecret, settingsRoutes);
app.use('/api/coupons', requireInternalSecret, couponsRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found.' });
});

if (require.main === module) {
  const server = app.listen(port, () => {
    console.log(`Renzen backend listening on port ${port}`);
  });
  server.requestTimeout = 30_000;
  server.headersTimeout = 15_000;

  const shutdown = async () => {
    server.close(async () => {
      await prisma.$disconnect().catch(() => {});
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

module.exports = app;
