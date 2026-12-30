import type { NextApiRequest, NextApiResponse } from 'next';
import { proxyToBackend, requireAdminSession } from '@/lib/backend';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  const productId = Array.isArray(id) ? id[0] : id;

  if (!productId) {
    return res.status(400).json({ error: 'Invalid product ID' });
  }

  if (req.method === 'PUT' || req.method === 'DELETE') {
    if (!(await requireAdminSession(req, res))) return;
    return proxyToBackend(req, res, `/api/products/${encodeURIComponent(productId)}`);
  }

  res.setHeader('Allow', ['PUT', 'DELETE']);
  return res.status(405).end(`Method ${req.method} Not Allowed`);
}
