import { useEffect, useState } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { Save, Plus, Trash2, Tag, Power } from 'lucide-react';
import styles from '@/styles/Admin.module.css';
import { useToast } from '@/context/ToastContext';

interface CouponRecord {
  id: string;
  code: string;
  description?: string | null;
  discountType: 'percent' | 'flat';
  discountValue: number;
  minOrderAmount: number;
  maxUses?: number | null;
  usedCount: number;
  isActive: boolean;
  expiresAt?: string | null;
}

export default function AdminSettings() {
  const { showToast } = useToast();

  const [storeName, setStoreName] = useState('The House of Paramanna');
  const [supportEmail, setSupportEmail] = useState('support@paramanna.in');
  const [orderNotificationEmail, setOrderNotificationEmail] = useState('');
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(499);
  const [flatShippingFee, setFlatShippingFee] = useState(60);
  const [sandboxOrdersEnabled, setSandboxOrdersEnabled] = useState(true);
  const [announcementText, setAnnouncementText] = useState('');
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const [coupons, setCoupons] = useState<CouponRecord[]>([]);
  const [newCode, setNewCode] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDiscountType, setNewDiscountType] = useState<'percent' | 'flat'>('percent');
  const [newDiscountValue, setNewDiscountValue] = useState(15);
  const [newMinOrder, setNewMinOrder] = useState(0);
  const [newMaxUses, setNewMaxUses] = useState('');
  const [isCreatingCoupon, setIsCreatingCoupon] = useState(false);

  useEffect(() => {
    Promise.all([fetch('/api/settings'), fetch('/api/coupons')])
      .then(async ([settingsRes, couponsRes]) => {
        if (settingsRes.ok) {
          const s = await settingsRes.json();
          if (s.storeName) setStoreName(s.storeName);
          if (s.supportEmail) setSupportEmail(s.supportEmail);
          setOrderNotificationEmail(s.orderNotificationEmail || '');
          if (typeof s.freeShippingThreshold === 'number') setFreeShippingThreshold(s.freeShippingThreshold);
          if (typeof s.flatShippingFee === 'number') setFlatShippingFee(s.flatShippingFee);
          if (typeof s.sandboxOrdersEnabled === 'boolean') setSandboxOrdersEnabled(s.sandboxOrdersEnabled);
          setAnnouncementText(s.announcementText || '');
        }
        if (couponsRes.ok) {
          const list = await couponsRes.json();
          if (Array.isArray(list)) setCoupons(list);
        }
      })
      .catch(() => {
        showToast('Failed to load store settings from database.');
      });
  }, [showToast]);

  const handleSaveSettings = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSavingSettings(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeName,
          supportEmail,
          orderNotificationEmail: orderNotificationEmail.trim() || null,
          freeShippingThreshold: Number(freeShippingThreshold),
          flatShippingFee: Number(flatShippingFee),
          sandboxOrdersEnabled,
          announcementText: announcementText.trim() || null,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        showToast('Store settings persisted to Neon DB!');
      } else {
        showToast(data?.error || 'Could not save settings.');
      }
    } catch {
      showToast('Unable to save store settings right now.');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;
    setIsCreatingCoupon(true);
    try {
      const res = await fetch('/api/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: newCode.trim().toUpperCase(),
          description: newDesc.trim() || null,
          discountType: newDiscountType,
          discountValue: Number(newDiscountValue),
          minOrderAmount: Number(newMinOrder) || 0,
          maxUses: newMaxUses.trim() ? Number(newMaxUses) : null,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data) {
        setCoupons((prev) => [data, ...prev]);
        setNewCode('');
        setNewDesc('');
        setNewMaxUses('');
        showToast(`Coupon ${data.code} created!`, <Tag size={15} />);
      } else {
        showToast(data?.error || 'Could not create coupon.');
      }
    } catch {
      showToast('Failed to create coupon.');
    } finally {
      setIsCreatingCoupon(false);
    }
  };

  const handleToggleCoupon = async (coupon: CouponRecord) => {
    try {
      const res = await fetch(`/api/coupons/${coupon.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !coupon.isActive }),
      });
      if (res.ok) {
        const updated = await res.json();
        setCoupons((prev) => prev.map((c) => (c.id === coupon.id ? updated : c)));
        showToast(`${coupon.code} ${updated.isActive ? 'activated' : 'paused'}.`);
      } else {
        showToast('Failed to toggle coupon.');
      }
    } catch {
      showToast('Failed to toggle coupon.');
    }
  };

  const handleDeleteCoupon = async (coupon: CouponRecord) => {
    if (!window.confirm(`Delete coupon "${coupon.code}" permanently?`)) return;
    try {
      const res = await fetch(`/api/coupons/${coupon.id}`, { method: 'DELETE' });
      if (res.ok) {
        setCoupons((prev) => prev.filter((c) => c.id !== coupon.id));
        showToast(`Coupon ${coupon.code} deleted.`);
      } else {
        showToast('Failed to delete coupon.');
      }
    } catch {
      showToast('Failed to delete coupon.');
    }
  };

  return (
    <AdminLayout title="Settings & Promotions">
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Store Settings &amp; Coupons</h1>
          <p className={styles.pageSub}>
            Persisted in PostgreSQL — controls live delivery thresholds, checkout status, and promo codes.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button
            className={`${styles.btnAdmin} ${styles.btnPrimary}`}
            disabled={isSavingSettings}
            onClick={() => void handleSaveSettings()}
          >
            <Save size={16} /> {isSavingSettings ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gap: '2rem' }}>
        <form onSubmit={handleSaveSettings} style={{ display: 'grid', gap: '1.75rem' }}>
          <div className={styles.sectionBlock}>
            <div className={styles.sectionBlockHeader}>
              <h2 className={styles.sectionBlockTitle}>Storefront Identity &amp; Alerts</h2>
            </div>
            <div
              style={{
                padding: '1.5rem',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '1rem',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--brown-dark)' }}>
                  Store Name
                </label>
                <input
                  required
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className={styles.searchBar}
                  style={{ width: '100%' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--brown-dark)' }}>
                  Customer Support Email
                </label>
                <input
                  required
                  type="email"
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                  className={styles.searchBar}
                  style={{ width: '100%' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--brown-dark)' }}>
                  Order Alert Recipient Email (Optional)
                </label>
                <input
                  type="email"
                  placeholder="admin@paramanna.in"
                  value={orderNotificationEmail}
                  onChange={(e) => setOrderNotificationEmail(e.target.value)}
                  className={styles.searchBar}
                  style={{ width: '100%' }}
                />
              </div>
            </div>
          </div>

          <div className={styles.sectionBlock}>
            <div className={styles.sectionBlockHeader}>
              <h2 className={styles.sectionBlockTitle}>Delivery Pricing &amp; Checkout Control</h2>
            </div>
            <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '1rem',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--brown-dark)' }}>
                    Free Shipping Threshold (₹)
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={freeShippingThreshold}
                    onChange={(e) => setFreeShippingThreshold(Number(e.target.value))}
                    className={styles.searchBar}
                    style={{ width: '100%' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--brown-dark)' }}>
                    Flat Delivery Fee Below Threshold (₹)
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={flatShippingFee}
                    onChange={(e) => setFlatShippingFee(Number(e.target.value))}
                    className={styles.searchBar}
                    style={{ width: '100%' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--brown-dark)' }}>
                    Storefront Banner Note (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Fresh Spring Harvest now shipping"
                    value={announcementText}
                    onChange={(e) => setAnnouncementText(e.target.value)}
                    className={styles.searchBar}
                    style={{ width: '100%' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                <input
                  type="checkbox"
                  id="sandboxOrders"
                  checked={sandboxOrdersEnabled}
                  onChange={(e) => setSandboxOrdersEnabled(e.target.checked)}
                />
                <label htmlFor="sandboxOrders" style={{ fontSize: '0.86rem', color: 'var(--brown-dark)' }}>
                  Accept Direct Storefront Orders (uncheck to temporarily pause checkout)
                </label>
              </div>
            </div>
          </div>
        </form>

        {/* Dynamic Coupons Engine */}
        <div className={styles.sectionBlock}>
          <div className={styles.sectionBlockHeader}>
            <h2 className={styles.sectionBlockTitle}>Dynamic Promo Coupons ({coupons.length})</h2>
          </div>

          <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <form
              onSubmit={handleCreateCoupon}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '0.85rem',
                alignItems: 'end',
                background: '#faf8f3',
                padding: '1rem',
                borderRadius: '6px',
                border: '1px solid var(--border)',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 600 }}>Code</label>
                <input
                  required
                  type="text"
                  placeholder="HARVEST15"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                  className={styles.searchBar}
                  style={{ width: '100%' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 600 }}>Discount Type</label>
                <select
                  value={newDiscountType}
                  onChange={(e) => setNewDiscountType(e.target.value === 'flat' ? 'flat' : 'percent')}
                  className={styles.searchBar}
                  style={{ width: '100%' }}
                >
                  <option value="percent">Percentage (%)</option>
                  <option value="flat">Flat Amount (₹)</option>
                </select>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                  Value ({newDiscountType === 'flat' ? '₹' : '%'})
                </label>
                <input
                  required
                  type="number"
                  min={1}
                  value={newDiscountValue}
                  onChange={(e) => setNewDiscountValue(Number(e.target.value))}
                  className={styles.searchBar}
                  style={{ width: '100%' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 600 }}>Min Order (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={newMinOrder}
                  onChange={(e) => setNewMinOrder(Number(e.target.value))}
                  className={styles.searchBar}
                  style={{ width: '100%' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 600 }}>Max Uses (Opt.)</label>
                <input
                  type="number"
                  min={1}
                  placeholder="Unlimited"
                  value={newMaxUses}
                  onChange={(e) => setNewMaxUses(e.target.value)}
                  className={styles.searchBar}
                  style={{ width: '100%' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 600 }}>Note (Optional)</label>
                <input
                  type="text"
                  placeholder="Festival offer"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className={styles.searchBar}
                  style={{ width: '100%' }}
                />
              </div>
              <button
                type="submit"
                disabled={isCreatingCoupon}
                className={`${styles.btnAdmin} ${styles.btnPrimary}`}
                style={{ justifyContent: 'center', height: '40px' }}
              >
                <Plus size={15} /> Add Coupon
              </button>
            </form>

            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Discount</th>
                    <th>Min Order</th>
                    <th>Redemptions</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {coupons.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', color: 'var(--brown-mid)', padding: '1.5rem' }}>
                        No promo coupons configured yet.
                      </td>
                    </tr>
                  ) : (
                    coupons.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <strong style={{ letterSpacing: '0.04em' }}>{c.code}</strong>
                          {c.description ? (
                            <p style={{ margin: '0.15rem 0 0', fontSize: '0.76rem', color: 'var(--brown-mid)' }}>
                              {c.description}
                            </p>
                          ) : null}
                        </td>
                        <td style={{ fontWeight: 600 }}>
                          {c.discountType === 'flat' ? `₹${c.discountValue} flat` : `${c.discountValue}% off`}
                        </td>
                        <td>{c.minOrderAmount > 0 ? `₹${c.minOrderAmount}` : 'None'}</td>
                        <td>
                          {c.usedCount}
                          {c.maxUses !== null && c.maxUses !== undefined ? ` / ${c.maxUses}` : ' / ∞'}
                        </td>
                        <td>
                          <span
                            className={`${styles.statusBadge} ${
                              c.isActive ? styles.statusCompleted : styles.statusPending
                            }`}
                          >
                            {c.isActive ? 'Active' : 'Paused'}
                          </span>
                        </td>
                        <td>
                          <div className={styles.headerActions} style={{ gap: '0.35rem' }}>
                            <button
                              type="button"
                              className={styles.iconBtn}
                              title={c.isActive ? 'Pause coupon' : 'Activate coupon'}
                              onClick={() => void handleToggleCoupon(c)}
                            >
                              <Power size={15} />
                            </button>
                            <button
                              type="button"
                              className={styles.iconBtn}
                              title="Delete coupon"
                              onClick={() => void handleDeleteCoupon(c)}
                            >
                              <Trash2 size={15} />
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
        </div>
      </div>
    </AdminLayout>
  );
}
