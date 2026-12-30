import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { prisma } from '@/lib/prisma';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);
  if (!session?.user?.email) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  if (session.user.role === 'admin') {
    if (req.method === 'GET') {
      return res.status(200).json({
        user: {
          id: session.user.id,
          name: session.user.name || 'Renzen Admin',
          email: session.user.email,
          role: 'admin',
          phone: null,
          address: null,
          totalSpent: 0,
          ordersCount: 0,
          joinedAt: null,
        },
        orders: [],
      });
    }
    return res.status(403).json({ error: 'Admin profile cannot be modified here.' });
  }

  if (req.method === 'GET') {
    try {
      const customer = await prisma.customer.findUnique({
        where: { email: session.user.email },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          address: true,
          role: true,
          totalSpent: true,
          ordersCount: true,
          joinedAt: true,
          orders: {
            orderBy: { createdAt: 'desc' },
            include: {
              items: true,
            },
          },
        },
      });

      if (!customer) {
        return res.status(404).json({ error: 'Account not found' });
      }

      const { orders, ...profile } = customer;
      return res.status(200).json({ user: profile, orders });
    } catch (error) {
      console.error('GET /api/account/me failed:', error);
      return res.status(503).json({ error: 'Unable to load account details.' });
    }
  }

  if (req.method === 'PATCH') {
    const { name, phone, address } = (req.body || {}) as {
      name?: string;
      phone?: string;
      address?: string;
    };

    const cleanName = typeof name === 'string' ? name.trim() : '';
    if (cleanName && cleanName.length < 2) {
      return res.status(400).json({ error: 'Name must be at least 2 characters.' });
    }

    try {
      const updated = await prisma.customer.update({
        where: { email: session.user.email },
        data: {
          ...(cleanName ? { name: cleanName } : {}),
          phone: typeof phone === 'string' ? phone.trim() || null : undefined,
          address: typeof address === 'string' ? address.trim() || null : undefined,
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          address: true,
          role: true,
          totalSpent: true,
          ordersCount: true,
          joinedAt: true,
        },
      });

      return res.status(200).json({ user: updated });
    } catch (error) {
      console.error('PATCH /api/account/me failed:', error);
      return res.status(503).json({ error: 'Unable to update profile.' });
    }
  }

  res.setHeader('Allow', ['GET', 'PATCH']);
  return res.status(405).json({ error: 'Method not allowed' });
}
