import type { NextApiRequest, NextApiResponse } from 'next';
import { proxyToBackend } from '@/lib/backend';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    return proxyToBackend(req, res, '/api/coupons/validate');
  }

  res.setHeader('Allow', ['POST']);
  return res.status(405).end(`Method ${req.method} Not Allowed`);
}
