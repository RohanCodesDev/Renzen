import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/lib/prisma';
import { hashPassword, isValidEmail, normalizeEmail } from '@/lib/auth';

interface RegisterBody {
  name?: string;
  email?: string;
  password?: string;
  phone?: string;
  address?: string;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, email, password, phone, address } = (req.body || {}) as RegisterBody;

  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = typeof email === 'string' ? normalizeEmail(email) : '';
  const cleanPassword = typeof password === 'string' ? password : '';
  const cleanPhone = typeof phone === 'string' && phone.trim() ? phone.trim() : null;
  const cleanAddress = typeof address === 'string' && address.trim() ? address.trim() : null;

  if (cleanName.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
  }

  if (!cleanEmail || !isValidEmail(cleanEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  if (cleanPassword.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
  }

  const adminEmail = normalizeEmail(process.env.ADMIN_EMAIL || 'admin@renzen.com');
  if (cleanEmail === adminEmail) {
    return res.status(409).json({ error: 'This email address is reserved.' });
  }

  try {
    const existing = await prisma.customer.findUnique({
      where: { email: cleanEmail },
      select: {
        id: true,
        passwordHash: true,
        address: true,
        phone: true,
      },
    });

    if (existing?.passwordHash) {
      return res.status(409).json({
        error: 'An account with this email already exists. Please sign in instead.',
      });
    }

    const passwordHash = hashPassword(cleanPassword);

    const customer = existing
      ? await prisma.customer.update({
          where: { id: existing.id },
          data: {
            name: cleanName,
            passwordHash,
            role: 'customer',
            phone: cleanPhone ?? existing.phone,
            address: cleanAddress ?? existing.address,
          },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        })
      : await prisma.customer.create({
          data: {
            name: cleanName,
            email: cleanEmail,
            passwordHash,
            role: 'customer',
            phone: cleanPhone,
            address: cleanAddress,
          },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        });

    return res.status(201).json({ user: customer });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(503).json({
      error: 'Unable to create account right now. Please ensure the database is connected.',
    });
  }
}
