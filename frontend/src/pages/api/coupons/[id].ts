import type { NextApiRequest, NextApiResponse } from 'next';
import { proxyToBackend, requireAdminSession } from '@/lib/backend';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  const couponId = Array.isArray(id) ? id[0] : id;

  if (!couponId) {
    return res.status(400).json({ error: 'Invalid coupon ID' });
  }

  if (req.method === 'PUT' || req.method === 'DELETE') {
    if (!(await requireAdminSession(req, res))) return;
    return proxyToBackend(req, res, `/api/coupons/${encodeURIComponent(couponId)}`);
  }

  res.setHeader('Allow', ['PUT', 'DELETE']);
  return res.status(405).end(`Method ${req.method} Not Allowed`);
}
