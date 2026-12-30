const express = require('express');
const { prisma } = require('../lib/prisma');

const router = express.Router();

/** GET /api/customers — Returns sanitized customer list for admin portal. */
router.get('/', async (req, res) => {
  try {
    const customers = await prisma.customer.findMany({
      orderBy: { joinedAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        ordersCount: true,
        totalSpent: true,
        joinedAt: true,
      },
    });

    const formatted = customers.map((c) => ({
      id: c.id,
      name: c.name,
      email: c.email,
      phone: c.phone,
      address: c.address,
      role: c.role,
      orders: c.ordersCount,
      spent: c.totalSpent,
      joined: c.joinedAt,
      ordersCount: c.ordersCount,
      totalSpent: c.totalSpent,
      joinedAt: c.joinedAt,
    }));

    return res.status(200).json(formatted);
  } catch (err) {
    console.error('Backend GET /api/customers error:', err);
    return res.status(500).json({ error: 'Failed to fetch customers' });
  }
});

module.exports = router;
