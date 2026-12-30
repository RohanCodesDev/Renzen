import type { NextApiRequest, NextApiResponse } from 'next';
import { getBackendUrl, getInternalHeaders } from '@/lib/backend';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const upstream = await fetch(`${getBackendUrl()}/api/auth/register`, {
      method: 'POST',
      headers: getInternalHeaders(),
      body: JSON.stringify(req.body || {}),
      signal: AbortSignal.timeout(12_000),
    });

    const data = await upstream.json().catch(() => ({ error: 'Invalid backend response' }));
    return res.status(upstream.status).json(data);
  } catch (err) {
    console.error('Frontend proxy /api/auth/register error:', err);
    return res.status(503).json({
      error: 'Backend server is unreachable. Please ensure the backend service is running on port 3001.',
    });
  }
}
