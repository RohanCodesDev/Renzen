import type { NextApiRequest, NextApiResponse } from 'next';
import { proxyToBackend, requireAdminSession } from '@/lib/backend';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  const orderId = Array.isArray(id) ? id[0] : id;

  if (!orderId) {
    return res.status(400).json({ error: 'Invalid order ID' });
  }

  if (req.method === 'PUT') {
    if (!(await requireAdminSession(req, res))) return;
    return proxyToBackend(req, res, `/api/orders/${encodeURIComponent(orderId)}`);
  }

  res.setHeader('Allow', ['PUT']);
  return res.status(405).end(`Method ${req.method} Not Allowed`);
}
