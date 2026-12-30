import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/lib/prisma';
import { sendOrderConfirmationEmail, sendAdminNotificationEmail } from '@/lib/email';

interface OrderItemInput {
  productName: string;
  qty: number;
  price: number;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    try {
      const orders = await prisma.order.findMany({
        include: {
          customer: true,
          items: true
        },
        orderBy: { createdAt: 'desc' }
      });
      return res.status(200).json(orders);
    } catch {
      return res.status(500).json({ error: 'Failed to fetch orders' });
    }
  }

  if (req.method === 'POST') {
    try {
      const { customerName, customerEmail, customerAddress, total, items } = req.body as {
        customerName?: string;
        customerEmail?: string;
        customerAddress?: string;
        total: number;
        items: OrderItemInput[];
      };

      const resolvedEmail = customerEmail
        ? customerEmail.trim().toLowerCase()
        : `guest_${Date.now()}@example.com`;
      let customer = await prisma.customer.findUnique({ where: { email: resolvedEmail } });
      if (!customer) {
        customer = await prisma.customer.create({
          data: {
            name: customerName || 'Guest User',
            email: resolvedEmail,
            address: customerAddress || 'N/A'
          }
        });
      } else if (customerAddress && (!customer.address || customer.address === 'N/A')) {
        customer = await prisma.customer.update({
          where: { id: customer.id },
          data: {
            address: customerAddress,
            ...(customerName && customer.name === 'Guest User' ? { name: customerName } : {}),
          },
        });
      }

      const order = await prisma.order.create({
        data: {
          customerId: customer.id,
          total: Number(total),
          items: {
            create: items.map((item) => ({
              productName: item.productName,
              qty: item.qty,
              price: Number(item.price)
            }))
          }
        },
        include: {
          customer: true,
          items: true
        }
      });

      await prisma.customer.update({
        where: { id: customer.id },
        data: {
          ordersCount: { increment: 1 },
          totalSpent: { increment: Number(total) }
        }
      });

      // Send emails (fire and forget)
      sendOrderConfirmationEmail(customer.email, order.id, Number(total));
      sendAdminNotificationEmail('New Order Placed', `A new order (${order.id}) was placed by ${customer.name} for ₹${total}.`);

      return res.status(201).json(order);
    } catch {
      return res.status(500).json({ error: 'Failed to create order' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
