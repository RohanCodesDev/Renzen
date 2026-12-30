import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

export function getBackendUrl(): string {
  const configured = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL;
  if (!configured && process.env.NODE_ENV === 'production') {
    console.warn('Warning: BACKEND_URL is not configured in production environment.');
  }
  return (configured || 'http://localhost:3001').replace(/\/+$/, '');
}

export function getInternalHeaders(extraHeaders?: Record<string, string>): Record<string, string> {
  const secret = (process.env.INTERNAL_API_SECRET || '').trim();
  return {
    'Content-Type': 'application/json',
    ...(secret ? { 'x-internal-secret': secret } : {}),
    ...(extraHeaders || {}),
  };
}

/**
 * Verifies that the incoming API request has an authenticated admin session.
 * Writes a 401 or 403 response and returns false when unauthorized.
 */
export async function requireAdminSession(
  req: NextApiRequest,
  res: NextApiResponse
): Promise<boolean> {
  const session = await getServerSession(req, res, authOptions);
  if (!session?.user?.email) {
    res.status(401).json({ error: 'Authentication required' });
    return false;
  }
  if (session.user.role !== 'admin') {
    res.status(403).json({ error: 'Admin access required' });
    return false;
  }
  return true;
}

/**
 * Forwards an API request to the Express backend with timeout protection and relays JSON responses.
 */
export async function proxyToBackend(
  req: NextApiRequest,
  res: NextApiResponse,
  backendPath: string,
  extraHeaders?: Record<string, string>
): Promise<void> {
  try {
    const method = req.method || 'GET';
    const hasBody = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && req.body !== undefined && req.body !== '';
    const upstream = await fetch(`${getBackendUrl()}${backendPath}`, {
      method,
      headers: getInternalHeaders(extraHeaders),
      ...(hasBody ? { body: JSON.stringify(req.body) } : {}),
      signal: AbortSignal.timeout(12_000),
    });

    const data = await upstream.json().catch(() => ({ error: 'Invalid backend response' }));
    res.status(upstream.status).json(data);
  } catch (err) {
    const isTimeout = err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError');
    console.error(`Frontend proxy ${backendPath} error:`, err);
    res.status(isTimeout ? 504 : 503).json({
      error: isTimeout
        ? 'Backend request timed out. Please try again.'
        : 'Service temporarily unavailable. Please try again shortly.',
    });
  }
}
