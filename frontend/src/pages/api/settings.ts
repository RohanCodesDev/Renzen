import type { NextApiRequest, NextApiResponse } from 'next';
import { proxyToBackend, requireAdminSession } from '@/lib/backend';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-store');
    return proxyToBackend(req, res, '/api/settings');
  }

  if (req.method === 'PUT') {
    if (!(await requireAdminSession(req, res))) return;
    return proxyToBackend(req, res, '/api/settings');
  }

  res.setHeader('Allow', ['GET', 'PUT']);
  return res.status(405).end(`Method ${req.method} Not Allowed`);
}
