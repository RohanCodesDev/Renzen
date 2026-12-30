import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import AdminLayout from '@/components/layout/AdminLayout';
import { Eye, CheckCircle, Truck, Filter, X, Printer, Save } from 'lucide-react';
import styles from '@/styles/Admin.module.css';
import { useToast } from '@/context/ToastContext';
import { invalidateCatalogProductsCache } from '@/lib/productCache';

interface OrderItem {
  productName: string;
  qty: number;
  price: number;
}

interface OrderRecord {
  id: string;
  createdAt: string;
  total: number;
  couponCode?: string | null;
  discountAmount?: number;
  shippingFee?: number;
  paymentStatus?: string;
  status: string;
  courierName?: string | null;
  trackingNumber?: string | null;
  trackingUrl?: string | null;
  adminNotes?: string | null;
  stockDeducted?: boolean;
  customer?: {
    name?: string;
    email?: string;
    phone?: string | null;
    address?: string;
  };
  items: OrderItem[];
}

const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'] as const;
const PAYMENT_STATUSES = ['Pending', 'Paid', 'Failed', 'Refunded'] as const;

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default function AdminOrders() {
  const router = useRouter();
  const { showToast } = useToast();
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [editStatus, setEditStatus] = useState<string>('Processing');
  const [editPaymentStatus, setEditPaymentStatus] = useState<string>('Pending');
  const [editCourier, setEditCourier] = useState<string>('');
  const [editTrackingNumber, setEditTrackingNumber] = useState<string>('');
  const [editTrackingUrl, setEditTrackingUrl] = useState<string>('');
  const [editAdminNotes, setEditAdminNotes] = useState<string>('');
  const [isSavingDetails, setIsSavingDetails] = useState(false);

  const searchQuery = typeof router.query.q === 'string' ? router.query.q.trim().toLowerCase() : '';

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch('/api/orders');
        if (res.ok) {
          const data = await res.json();
          setOrders(data);
        }
      } catch (err) {
        console.error('Failed to fetch orders', err);
      }
    };
    fetchOrders();
  }, []);

  const openOrderModal = (order: OrderRecord) => {
    setSelectedOrder(order);
    setEditStatus(order.status || 'Processing');
    setEditPaymentStatus(order.paymentStatus || 'Pending');
    setEditCourier(order.courierName || '');
    setEditTrackingNumber(order.trackingNumber || '');
    setEditTrackingUrl(order.trackingUrl || '');
    setEditAdminNotes(order.adminNotes || '');
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (searchQuery) {
        const hay = `${o.id} ${o.customer?.name || ''} ${o.customer?.email || ''} ${o.trackingNumber || ''}`.toLowerCase();
        if (!hay.includes(searchQuery)) return false;
      }
      return true;
    });
  }, [orders, statusFilter, searchQuery]);

  const cycleFilter = () => {
    const statuses = ['All', ...ORDER_STATUSES];
    const next = statuses[(statuses.indexOf(statusFilter) + 1) % statuses.length];
    setStatusFilter(next);
  };

  const updateOrder = async (
    id: string,
    payload: {
      status?: string;
      paymentStatus?: string;
      courierName?: string;
      trackingNumber?: string;
      trackingUrl?: string;
      adminNotes?: string;
    },
    successMessage?: string
  ) => {
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data) {
        setOrders((prev) => prev.map((o) => (o.id === id ? data : o)));
        if (selectedOrder?.id === id) {
          setSelectedOrder(data);
        }
        if (payload.status === 'Cancelled' || selectedOrder?.status === 'Cancelled') {
          invalidateCatalogProductsCache();
        }
        showToast(successMessage || `Order ${id.substring(0, 8)} updated!`);
        return true;
      }
      showToast(data?.error || 'Failed to update order');
      return false;
    } catch {
      showToast('Failed to update order');
      return false;
    }
  };

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setIsSavingDetails(true);
    const wasCancelled = selectedOrder.status !== 'Cancelled' && editStatus === 'Cancelled';
    await updateOrder(
      selectedOrder.id,
      {
        status: editStatus,
        paymentStatus: editPaymentStatus,
        courierName: editCourier,
        trackingNumber: editTrackingNumber,
        trackingUrl: editTrackingUrl,
        adminNotes: editAdminNotes,
      },
      wasCancelled
        ? `Order ${selectedOrder.id.substring(0, 8)} cancelled & inventory restored.`
        : `Order ${selectedOrder.id.substring(0, 8)} fulfillment details saved.`
    );
    setIsSavingDetails(false);
  };

  const handlePrintPackingSlip = (order: OrderRecord) => {
    const popup = window.open('', '_blank', 'width=840,height=920');
    if (!popup) {
      showToast('Please allow pop-ups to print the packing slip.');
      return;
    }

    const subtotal = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const discount = order.discountAmount ?? 0;
    const shipping = order.shippingFee ?? 0;
    const rowsHtml = order.items
      .map(
        (item) => `
        <tr>
          <td>${escapeHtml(item.productName)}</td>
          <td style="text-align:center;">${item.qty}</td>
          <td style="text-align:right;">₹${item.price.toFixed(2)}</td>
          <td style="text-align:right;">₹${(item.price * item.qty).toFixed(2)}</td>
        </tr>`
      )
      .join('');

    const trackingLine =
      order.courierName || order.trackingNumber
        ? `<p><strong>Dispatch:</strong> ${escapeHtml(order.courierName || 'Courier')}${
            order.trackingNumber ? ` · AWB ${escapeHtml(order.trackingNumber)}` : ''
          }</p>`
        : '';

    popup.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Packing Slip — #${escapeHtml(order.id.substring(0, 8).toUpperCase())}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #231B15; padding: 36px; max-width: 720px; margin: 0 auto; }
    .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #231B15; padding-bottom: 16px; margin-bottom: 24px; }
    h1 { margin: 0 0 4px; font-size: 22px; letter-spacing: -0.02em; }
    .muted { color: #5C4B3F; font-size: 13px; margin: 2px 0; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; }
    .box { border: 1px solid #d9d0bd; border-radius: 6px; padding: 14px; }
    .box h3 { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #6E5F52; margin: 0 0 8px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    th, td { border-bottom: 1px solid #e7dfd0; padding: 10px 8px; text-align: left; font-size: 14px; }
    th { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #6E5F52; }
    .totals { width: 280px; margin-left: auto; font-size: 14px; }
    .totals div { display: flex; justify-content: space-between; padding: 4px 0; }
    .grand { border-top: 2px solid #231B15; margin-top: 6px; padding-top: 8px; font-weight: 700; font-size: 16px; }
    .foot { margin-top: 36px; border-top: 1px dashed #c8bca8; padding-top: 14px; font-size: 12px; color: #6E5F52; text-align: center; }
    @media print { body { padding: 16px; } }
  </style>
</head>
<body>
  <div class="top">
    <div>
      <h1>THE HOUSE OF PARAMANNA</h1>
      <p class="muted">Paramanna Organics · Renzen Beverages</p>
    </div>
    <div style="text-align:right;">
      <strong>PACKING SLIP &amp; INVOICE</strong>
      <p class="muted">Order #${escapeHtml(order.id.substring(0, 8).toUpperCase())}</p>
      <p class="muted">${escapeHtml(new Date(order.createdAt).toLocaleString())}</p>
    </div>
  </div>
  <div class="grid">
    <div class="box">
      <h3>Ship To</h3>
      <p style="margin:0; font-weight:700;">${escapeHtml(order.customer?.name || 'Customer')}</p>
      <p class="muted">${escapeHtml(order.customer?.email || '')}</p>
      ${order.customer?.phone ? `<p class="muted">${escapeHtml(order.customer.phone)}</p>` : ''}
      <p style="margin:8px 0 0; font-size:13px;">${escapeHtml(order.customer?.address || 'N/A')}</p>
    </div>
    <div class="box">
      <h3>Fulfillment Summary</h3>
      <p class="muted"><strong>Status:</strong> ${escapeHtml(order.status)}</p>
      <p class="muted"><strong>Payment:</strong> ${escapeHtml(order.paymentStatus || 'Pending')}</p>
      ${order.couponCode ? `<p class="muted"><strong>Coupon:</strong> ${escapeHtml(order.couponCode)}</p>` : ''}
      ${trackingLine}
    </div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Item</th>
        <th style="text-align:center;">Qty</th>
        <th style="text-align:right;">Unit Price</th>
        <th style="text-align:right;">Line Total</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <div class="totals">
    <div><span>Subtotal</span><span>₹${subtotal.toFixed(2)}</span></div>
    ${discount > 0 ? `<div><span>Coupon Discount</span><span>-₹${discount.toFixed(2)}</span></div>` : ''}
    <div><span>Shipping</span><span>${shipping === 0 ? 'FREE' : `₹${shipping.toFixed(2)}`}</span></div>
    <div class="grand"><span>Total Due</span><span>₹${order.total.toFixed(2)}</span></div>
  </div>
  <div class="foot">Thank you for choosing small-batch purity from The House of Paramanna.</div>
</body>
</html>`);
    popup.document.close();
    popup.focus();
    setTimeout(() => popup.print(), 250);
  };

  return (
    <AdminLayout title="Orders & Fulfillment">
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Orders &amp; Fulfillment</h1>
          <p className={styles.pageSub}>
            Manage status, payment, courier tracking, packing slips, and stock restoration on cancellation.
            {searchQuery ? ` Filtered by "${router.query.q}".` : ''}
          </p>
        </div>
      </div>

      <div className={styles.sectionBlock}>
        <div className={styles.sectionBlockHeader}>
          <h2 className={styles.sectionBlockTitle}>Recent Orders ({filteredOrders.length})</h2>
          <div className={styles.headerActions}>
            <button className={styles.btnAdmin} onClick={cycleFilter}>
              <Filter size={16} /> Status: {statusFilter}
            </button>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Fulfillment &amp; Tracking</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--brown-mid)', padding: '2rem' }}>
                    No orders match your filter.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td style={{ fontWeight: 500 }}>{order.id.substring(0, 8)}</td>
                    <td>{order.customer?.name}</td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td style={{ fontWeight: 600 }}>₹{order.total}</td>
                    <td>
                      <span
                        className={`${styles.statusBadge} ${
                          (order.paymentStatus || 'Pending') === 'Paid'
                            ? styles.statusCompleted
                            : styles.statusPending
                        }`}
                      >
                        {order.paymentStatus || 'Pending'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', alignItems: 'flex-start' }}>
                        <span
                          className={`${styles.statusBadge} ${
                            order.status === 'Delivered'
                              ? styles.statusCompleted
                              : order.status === 'Cancelled'
                              ? styles.statusPending
                              : order.status === 'Processing' || order.status === 'Pending'
                              ? styles.statusPending
                              : styles.statusProcessing
                          }`}
                        >
                          {order.status}
                        </span>
                        {order.trackingNumber && (
                          <span style={{ fontSize: '0.72rem', color: 'var(--brown-mid)' }}>
                            {order.courierName ? `${order.courierName}: ` : ''}
                            {order.trackingNumber}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className={styles.headerActions} style={{ gap: '0.25rem' }}>
                        <button
                          className={styles.iconBtn}
                          title="Inspect & Edit Dispatch"
                          onClick={() => openOrderModal(order)}
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          className={styles.iconBtn}
                          title="Print Packing Slip"
                          onClick={() => handlePrintPackingSlip(order)}
                        >
                          <Printer size={16} />
                        </button>
                        <button
                          className={styles.iconBtn}
                          title="Mark as Shipped"
                          onClick={() => void updateOrder(order.id, { status: 'Shipped' })}
                        >
                          <Truck size={16} />
                        </button>
                        <button
                          className={styles.iconBtn}
                          title="Mark as Delivered"
                          onClick={() => void updateOrder(order.id, { status: 'Delivered', paymentStatus: 'Paid' })}
                        >
                          <CheckCircle size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(28, 22, 18, 0.5)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              background: 'white',
              border: '1px solid var(--brown-dark)',
              borderRadius: '6px',
              padding: '2.25rem',
              width: '92%',
              maxWidth: '620px',
              maxHeight: '90vh',
              overflowY: 'auto',
              position: 'relative',
            }}
          >
            <button
              onClick={() => setSelectedOrder(null)}
              style={{
                position: 'absolute',
                top: '1.25rem',
                right: '1.25rem',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--brown-dark)',
              }}
            >
              <X size={24} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: '2.25rem', marginBottom: '0.5rem' }}>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.5rem',
                  color: 'var(--brown-dark)',
                  margin: 0,
                }}
              >
                Order #{selectedOrder.id.substring(0, 8).toUpperCase()}
              </h2>
              <button
                type="button"
                className={styles.btnAdmin}
                onClick={() => handlePrintPackingSlip(selectedOrder)}
              >
                <Printer size={15} /> Print Slip
              </button>
            </div>
            <p style={{ color: 'var(--brown-mid)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
              Placed on {new Date(selectedOrder.createdAt).toLocaleString()}
              {selectedOrder.couponCode ? ` · Coupon ${selectedOrder.couponCode}` : ''}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <h3
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: 'var(--brown-mid)',
                    textTransform: 'uppercase',
                    marginBottom: '0.4rem',
                  }}
                >
                  Customer &amp; Delivery Address
                </h3>
                <p style={{ color: 'var(--brown-dark)', fontWeight: 600, margin: 0 }}>
                  {selectedOrder.customer?.name}
                </p>
                <p style={{ color: 'var(--brown-dark)', fontSize: '0.88rem', margin: '0.15rem 0' }}>
                  {selectedOrder.customer?.email}
                </p>
                <p style={{ color: 'var(--brown-dark)', fontSize: '0.88rem', margin: 0 }}>
                  {selectedOrder.customer?.address}
                </p>
              </div>

              <div>
                <h3
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: 'var(--brown-mid)',
                    textTransform: 'uppercase',
                    marginBottom: '0.5rem',
                  }}
                >
                  Items
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  {selectedOrder.items.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        color: 'var(--brown-dark)',
                        fontSize: '0.9rem',
                      }}
                    >
                      <span>
                        {item.qty}× {item.productName}
                      </span>
                      <span>₹{item.price * item.qty}</span>
                    </div>
                  ))}
                </div>
                {(selectedOrder.discountAmount || selectedOrder.shippingFee) && (
                  <div style={{ fontSize: '0.84rem', color: 'var(--brown-mid)', marginTop: '0.5rem' }}>
                    {selectedOrder.discountAmount ? (
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Discount ({selectedOrder.couponCode || 'Promo'})</span>
                        <span>-₹{selectedOrder.discountAmount}</span>
                      </div>
                    ) : null}
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Shipping</span>
                      <span>{selectedOrder.shippingFee ? `₹${selectedOrder.shippingFee}` : 'FREE'}</span>
                    </div>
                  </div>
                )}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    color: 'var(--brown-dark)',
                    fontSize: '1.05rem',
                    fontWeight: 700,
                    marginTop: '0.75rem',
                    paddingTop: '0.75rem',
                    borderTop: '1px solid var(--border)',
                  }}
                >
                  <span>Total</span>
                  <span>₹{selectedOrder.total}</span>
                </div>
              </div>

              {/* Dispatch, Status & Stock Restore Form */}
              <form
                onSubmit={handleSaveDetails}
                style={{
                  borderTop: '1px solid var(--border)',
                  paddingTop: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.9rem',
                }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.9rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--brown-dark)' }}>
                      Fulfillment Status
                    </label>
                    <select
                      className={styles.searchBar}
                      style={{ width: '100%' }}
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--brown-dark)' }}>
                      Payment Status
                    </label>
                    <select
                      className={styles.searchBar}
                      style={{ width: '100%' }}
                      value={editPaymentStatus}
                      onChange={(e) => setEditPaymentStatus(e.target.value)}
                    >
                      {PAYMENT_STATUSES.map((ps) => (
                        <option key={ps} value={ps}>
                          {ps}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {editStatus === 'Cancelled' && selectedOrder.status !== 'Cancelled' && (
                  <p
                    style={{
                      margin: 0,
                      fontSize: '0.78rem',
                      color: '#92400e',
                      background: '#fef3c7',
                      padding: '0.5rem 0.75rem',
                      borderRadius: '4px',
                    }}
                  >
                    Saving &quot;Cancelled&quot; will automatically restore ordered item quantities back to catalog stock.
                  </p>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.9rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--brown-dark)' }}>
                      Courier Partner
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Delhivery, BlueDart"
                      className={styles.searchBar}
                      style={{ width: '100%' }}
                      value={editCourier}
                      onChange={(e) => setEditCourier(e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--brown-dark)' }}>
                      Tracking / AWB Number
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. DLH98341200"
                      className={styles.searchBar}
                      style={{ width: '100%' }}
                      value={editTrackingNumber}
                      onChange={(e) => setEditTrackingNumber(e.target.value)}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--brown-dark)' }}>
                    Tracking URL (Optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://www.delhivery.com/track/package/..."
                    className={styles.searchBar}
                    style={{ width: '100%' }}
                    value={editTrackingUrl}
                    onChange={(e) => setEditTrackingUrl(e.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--brown-dark)' }}>
                    Internal Admin Notes
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Packing notes, fragile glass reminder, customer callback..."
                    className={styles.searchBar}
                    style={{ width: '100%', resize: 'vertical' }}
                    value={editAdminNotes}
                    onChange={(e) => setEditAdminNotes(e.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                  <button
                    type="button"
                    className={styles.btnAdmin}
                    onClick={() => setSelectedOrder(null)}
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingDetails}
                    className={`${styles.btnAdmin} ${styles.btnPrimary}`}
                  >
                    <Save size={15} /> {isSavingDetails ? 'Saving...' : 'Save Fulfillment & Tracking'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
