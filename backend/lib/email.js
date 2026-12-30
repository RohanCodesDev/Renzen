const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.ethereal.email',
  port: Number(process.env.SMTP_PORT) || 587,
  auth: {
    user: process.env.SMTP_USER || 'ethereal_user',
    pass: process.env.SMTP_PASS || 'ethereal_pass',
  },
});

function hasConfiguredSmtp() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

async function sendOrderConfirmationEmail(customerEmail, orderId, total) {
  if (!hasConfiguredSmtp()) return;
  try {
    const info = await transporter.sendMail({
      from: '"The House of Paramanna" <orders@paramanna.in>',
      to: customerEmail,
      subject: `Order Confirmation #${orderId.substring(0, 8).toUpperCase()}`,
      html: `
        <h2>Thank you for your order!</h2>
        <p>Your order <strong>#${orderId.substring(0, 8).toUpperCase()}</strong> has been placed successfully.</p>
        <p>Total amount: <strong>₹${total}</strong></p>
        <p>We will notify you once it ships.</p>
      `,
    });
    console.log('Order email sent:', info.messageId);
  } catch (error) {
    console.error('Failed to send order email:', error);
  }
}

async function sendAdminNotificationEmail(subject, message) {
  if (!hasConfiguredSmtp()) return;
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@renzen.com';
    const info = await transporter.sendMail({
      from: '"House Notifications" <no-reply@paramanna.in>',
      to: adminEmail,
      subject: `[Admin Alert] ${subject}`,
      html: `<p>${message}</p>`,
    });
    console.log('Admin notification email sent:', info.messageId);
  } catch (error) {
    console.error('Failed to send admin notification email:', error);
  }
}

async function sendOrderShippedEmail(customerEmail, orderId, shipping = {}) {
  if (!hasConfiguredSmtp() || !customerEmail) return;
  try {
    const trackingBlock = shipping.trackingNumber
      ? `<p>Tracking ID: <strong>${shipping.trackingNumber}</strong>${shipping.courierName ? ` (${shipping.courierName})` : ''}</p>`
      : '';
    const linkBlock = shipping.trackingUrl
      ? `<p><a href="${shipping.trackingUrl}">Track your shipment</a></p>`
      : '';

    const info = await transporter.sendMail({
      from: '"The House of Paramanna" <orders@paramanna.in>',
      to: customerEmail,
      subject: `Your Order #${orderId.substring(0, 8).toUpperCase()} Has Shipped`,
      html: `
        <h2>Your parcel is on the way!</h2>
        <p>Order <strong>#${orderId.substring(0, 8).toUpperCase()}</strong> has been dispatched.</p>
        ${trackingBlock}
        ${linkBlock}
      `,
    });
    console.log('Shipment email sent:', info.messageId);
  } catch (error) {
    console.error('Failed to send shipment email:', error);
  }
}

module.exports = {
  sendOrderConfirmationEmail,
  sendAdminNotificationEmail,
  sendOrderShippedEmail,
};
