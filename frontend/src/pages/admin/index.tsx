import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import AdminLayout from '@/components/layout/AdminLayout';
import { ArrowUpRight, MoreHorizontal, Calendar, Download, Filter } from 'lucide-react';
import styles from '@/styles/Admin.module.css';
import { useToast } from '@/context/ToastContext';

interface AdminOrderItem {
  productName: string;
  qty: number;
  price: number;
}

interface AdminOrder {
  id: string;
  createdAt: string;
  total: number;
  status: string;
  customer?: {
    name?: string;
    email?: string;
  };
  items?: AdminOrderItem[];
}

export default function AdminDashboard() {
  const router = useRouter();
  const { showToast } = useToast();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [customerCount, setCustomerCount] = useState(0);
  const [productCount, setProductCount] = useState(0);
  const [daysWindow, setDaysWindow] = useState<30 | 7 | 0>(30);
  const [referenceNow] = useState(() => Date.now());
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Shipped' | 'Delivered'>('All');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [ordersRes, customersRes, productsRes] = await Promise.all([
          fetch('/api/orders'),
          fetch('/api/customers'),
          fetch('/api/products'),
        ]);
        if (ordersRes.ok) {
          const ordersData = await ordersRes.json();
          if (Array.isArray(ordersData)) setOrders(ordersData);
        }
        if (customersRes.ok) {
          const customersData = await customersRes.json();
          if (Array.isArray(customersData)) setCustomerCount(customersData.length);
        }
        if (productsRes.ok) {
          const productsData = await productsRes.json();
          if (Array.isArray(productsData)) setProductCount(productsData.length);
        }
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      }
    };
    fetchDashboard();
  }, []);

  const windowedOrders = useMemo(() => {
    if (daysWindow === 0) return orders;
    const cutoff = referenceNow - daysWindow * 24 * 60 * 60 * 1000;
    return orders.filter((o) => new Date(o.createdAt).getTime() >= cutoff);
  }, [orders, daysWindow, referenceNow]);

  const filteredOrders = useMemo(() => {
    const list =
      statusFilter === 'All'
        ? windowedOrders
        : windowedOrders.filter((o) => o.status === statusFilter);
    return list.slice(0, 8);
  }, [windowedOrders, statusFilter]);

  const totalRevenue = windowedOrders.reduce((acc, o) => acc + (Number(o.total) || 0), 0);
  const activeOrders = windowedOrders.filter((o) => o.status !== 'Delivered').length;
  const unitsSold = windowedOrders.reduce(
    (acc, o) => acc + (o.items ? o.items.reduce((s, it) => s + (it.qty || 0), 0) : 0),
    0
  );

  const STATS = [
    {
      title: 'Total Revenue',
      value: `₹${totalRevenue.toLocaleString('en-IN')}`,
      sub: daysWindow === 0 ? 'All time' : `Last ${daysWindow} days`,
    },
    {
      title: 'Active Orders',
      value: String(activeOrders),
      sub: `${windowedOrders.length} total orders`,
    },
    {
      title: 'Units Ordered',
      value: String(unitsSold),
      sub: `${productCount} catalog SKUs`,
    },
    {
      title: 'Customers',
      value: String(customerCount),
      sub: 'Registered in Neon DB',
    },
  ];

  const cycleDaysWindow = () => {
    const next = daysWindow === 30 ? 7 : daysWindow === 7 ? 0 : 30;
    setDaysWindow(next);
    showToast(next === 0 ? 'Showing all-time store metrics' : `Filtered to last ${next} days`);
  };

  const cycleStatusFilter = () => {
    const cycle: Array<'All' | 'Pending' | 'Shipped' | 'Delivered'> = ['All', 'Pending', 'Shipped', 'Delivered'];
    const next = cycle[(cycle.indexOf(statusFilter) + 1) % cycle.length];
    setStatusFilter(next);
  };

  const handleExportCsv = () => {
    if (windowedOrders.length === 0) {
      showToast('No orders available to export.');
      return;
    }
    const rows = [
      ['Order ID', 'Customer', 'Email', 'Date', 'Total', 'Status'],
      ...windowedOrders.map((o) => [
        o.id,
        o.customer?.name || 'Guest',
        o.customer?.email || '',
        new Date(o.createdAt).toISOString(),
        String(o.total),
        o.status,
      ]),
    ];
    const csv = rows.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `paramanna-orders-${daysWindow || 'all'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${windowedOrders.length} orders to CSV.`);
  };

  return (
    <AdminLayout title="Overview">
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Dashboard</h1>
          <p className={styles.pageSub}>Live store overview powered by Neon PostgreSQL.</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.btnAdmin} onClick={cycleDaysWindow}>
            <Calendar size={16} /> {daysWindow === 0 ? 'All Time' : `Last ${daysWindow} Days`}
          </button>
          <button className={`${styles.btnAdmin} ${styles.btnPrimary}`} onClick={handleExportCsv}>
            <Download size={16} /> Export CSV
          </button>
        </div>
      </div>

      <div className={styles.statsGrid}>
        {STATS.map((stat) => (
          <div key={stat.title} className={styles.statCard}>
            <div className={styles.statHeader}>
              <span>{stat.title}</span>
              <MoreHorizontal size={16} className={styles.statIcon} />
            </div>
            <div>
              <div className={styles.statValue}>{stat.value}</div>
              <div className={styles.statChange}>
                <span className={styles.changePosBg}>
                  <ArrowUpRight size={12} className="inline mr-1" />
                  Live
                </span>
                <span className={styles.statSubtext}>{stat.sub}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.sectionBlock}>
        <div className={styles.sectionBlockHeader}>
          <h2 className={styles.sectionBlockTitle}>Recent Orders</h2>
          <div className={styles.headerActions}>
            <button className={styles.btnAdmin} onClick={cycleStatusFilter}>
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
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--brown-mid)', padding: '2rem' }}>
                    No orders match the current filter.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td style={{ fontWeight: 500, color: 'var(--brown-dark)' }}>{order.id.substring(0, 8)}</td>
                    <td>
                      {order.customer?.name}
                      <span className={styles.subText}>{order.customer?.email}</span>
                    </td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td>
                      {order.items && order.items.length > 0 ? order.items[0].productName : 'No items'}
                      {order.items && order.items.length > 1 && (
                        <span className={styles.subText}>+ {order.items.length - 1} more items</span>
                      )}
                    </td>
                    <td style={{ fontWeight: 500 }}>₹{order.total}</td>
                    <td>
                      <span
                        className={`${styles.statusBadge} ${
                          order.status === 'Completed' || order.status === 'Delivered'
                            ? styles.statusCompleted
                            : order.status === 'Pending' || order.status === 'Processing'
                            ? styles.statusPending
                            : styles.statusProcessing
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        className={styles.iconBtn}
                        title="Manage Orders"
                        onClick={() => router.push('/adminOrders')}
                      >
                        <MoreHorizontal size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
