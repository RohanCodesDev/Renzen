import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { getBackendUrl, getInternalHeaders } from '@/lib/backend';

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

  if (req.method !== 'GET' && req.method !== 'PATCH') {
    res.setHeader('Allow', ['GET', 'PATCH']);
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const upstream = await fetch(`${getBackendUrl()}/api/account/me`, {
      method: req.method,
      headers: getInternalHeaders({
        'x-user-email': session.user.email,
      }),
      ...(req.method === 'PATCH' ? { body: JSON.stringify(req.body || {}) } : {}),
      signal: AbortSignal.timeout(12_000),
    });

    const data = await upstream.json().catch(() => ({ error: 'Invalid backend response' }));
    return res.status(upstream.status).json(data);
  } catch (err) {
    console.error('Frontend proxy /api/account/me error:', err);
    return res.status(503).json({
      error: 'Backend server is unreachable. Please ensure the backend service is running on port 3001.',
    });
  }
}
