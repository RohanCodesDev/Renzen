import type { NextApiRequest, NextApiResponse } from 'next';
import { proxyToBackend, requireAdminSession } from '@/lib/backend';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    if (!(await requireAdminSession(req, res))) return;
    return proxyToBackend(req, res, '/api/orders');
  }

  if (req.method === 'POST') {
    return proxyToBackend(req, res, '/api/orders');
  }

  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).end(`Method ${req.method} Not Allowed`);
}
