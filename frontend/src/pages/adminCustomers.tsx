import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import AdminLayout from '@/components/layout/AdminLayout';
import { Mail, MoreHorizontal, Filter, X } from 'lucide-react';
import styles from '@/styles/Admin.module.css';

interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  ordersCount?: number;
  totalSpent?: number;
  joinedAt?: string;
  orders?: number;
  spent?: number;
  joined?: string;
}

export default function AdminCustomers() {
  const router = useRouter();
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [onlyBuyers, setOnlyBuyers] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<AdminCustomer | null>(null);
  const searchQuery = typeof router.query.q === 'string' ? router.query.q.trim().toLowerCase() : '';

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const res = await fetch('/api/customers');
        if (res.ok) {
          const data = await res.json();
          setCustomers(data);
        }
      } catch (err) {
        console.error('Failed to fetch customers', err);
      }
    };
    fetchCustomers();
  }, []);

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      const count = c.ordersCount ?? c.orders ?? 0;
      if (onlyBuyers && count === 0) return false;
      if (searchQuery) {
        const hay = `${c.name} ${c.email} ${c.phone || ''}`.toLowerCase();
        if (!hay.includes(searchQuery)) return false;
      }
      return true;
    });
  }, [customers, onlyBuyers, searchQuery]);

  return (
    <AdminLayout title="Customers">
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Customers</h1>
          <p className={styles.pageSub}>
            View registered customers and their purchase history.
            {searchQuery ? ` Filtered by "${router.query.q}".` : ''}
          </p>
        </div>
      </div>

      <div className={styles.sectionBlock}>
        <div className={styles.sectionBlockHeader}>
          <h2 className={styles.sectionBlockTitle}>Customer List ({filteredCustomers.length})</h2>
          <div className={styles.headerActions}>
            <button className={styles.btnAdmin} onClick={() => setOnlyBuyers((prev) => !prev)}>
              <Filter size={16} /> {onlyBuyers ? 'Showing: Buyers Only' : 'Showing: All'}
            </button>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Customer ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Total Orders</th>
                <th>Total Spent</th>
                <th>Joined Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--brown-mid)', padding: '2rem' }}>
                    No customers match your filter.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td style={{ fontWeight: 500 }}>{customer.id.substring(0, 8)}</td>
                    <td style={{ fontWeight: 600 }}>{customer.name}</td>
                    <td>{customer.email}</td>
                    <td>{customer.ordersCount ?? customer.orders ?? 0}</td>
                    <td style={{ fontWeight: 500 }}>₹{customer.totalSpent ?? customer.spent ?? 0}</td>
                    <td>
                      {customer.joinedAt || customer.joined
                        ? new Date(customer.joinedAt || customer.joined || '').toLocaleDateString()
                        : '—'}
                    </td>
                    <td>
                      <div className={styles.headerActions} style={{ gap: '0.25rem' }}>
                        <button
                          className={styles.iconBtn}
                          title="Email Customer"
                          onClick={() => (window.location.href = `mailto:${customer.email}`)}
                        >
                          <Mail size={16} />
                        </button>
                        <button
                          className={styles.iconBtn}
                          title="View Customer Profile"
                          onClick={() => setSelectedCustomer(customer)}
                        >
                          <MoreHorizontal size={16} />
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

      {selectedCustomer && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(255,255,255,0.9)',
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
              padding: '2.5rem',
              width: '90%',
              maxWidth: '460px',
              position: 'relative',
            }}
          >
            <button
              onClick={() => setSelectedCustomer(null)}
              style={{
                position: 'absolute',
                top: '1.5rem',
                right: '1.5rem',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--brown-dark)',
              }}
            >
              <X size={22} />
            </button>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'var(--brown-dark)' }}>
              {selectedCustomer.name}
            </h2>
            <p style={{ color: 'var(--brown-mid)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              {selectedCustomer.email}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.92rem' }}>
              <div>
                <strong>Phone:</strong> {selectedCustomer.phone || 'Not provided'}
              </div>
              <div>
                <strong>Delivery Address:</strong> {selectedCustomer.address || 'Not provided'}
              </div>
              <div>
                <strong>Orders Placed:</strong> {selectedCustomer.ordersCount ?? selectedCustomer.orders ?? 0}
              </div>
              <div>
                <strong>Lifetime Spend:</strong> ₹{selectedCustomer.totalSpent ?? selectedCustomer.spent ?? 0}
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
