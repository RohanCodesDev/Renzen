import type { NextApiRequest, NextApiResponse } from 'next';
import { proxyToBackend, requireAdminSession } from '@/lib/backend';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET' || req.method === 'POST') {
    if (!(await requireAdminSession(req, res))) return;
    return proxyToBackend(req, res, '/api/uploads');
  }

  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).end(`Method ${req.method} Not Allowed`);
}
