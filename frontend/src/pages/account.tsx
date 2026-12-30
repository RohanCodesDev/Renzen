import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { ArrowLeft, Bookmark, CheckCircle2, LogOut, ShoppingBag } from 'lucide-react';
import { useAuth, type AuthModalMode } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useChecklist } from '@/context/ChecklistContext';
import { useToast } from '@/context/ToastContext';
import AuthFormCard from '@/components/ui/AuthFormCard';
import styles from '@/components/ui/AuthUI.module.css';

interface OrderItemRecord {
  id: string;
  productName: string;
  qty: number;
  price: number;
}

interface OrderRecord {
  id: string;
  total: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
  items: OrderItemRecord[];
}

interface AccountProfile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  role: string;
  totalSpent: number;
  ordersCount: number;
  joinedAt: string | null;
}

export default function AccountPage() {
  const router = useRouter();
  const { user, status, isAuthenticated, refreshSession, logout } = useAuth();
  const { openCart } = useCart();
  const { openChecklist, totalCount: checklistCount } = useChecklist();
  const { showToast } = useToast();

  const [guestMode, setGuestMode] = useState<AuthModalMode>('signin');
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadedEmail, setLoadedEmail] = useState<string | null>(null);

  const [nameInput, setNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [addressInput, setAddressInput] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const isRenzen = router.query.brand === 'renzen';
  const currentEmail = user?.email ?? null;
  const loadingAccount = Boolean(isAuthenticated && currentEmail && loadedEmail !== currentEmail);

  useEffect(() => {
    if (!isAuthenticated || !currentEmail) return;

    let cancelled = false;
    fetch('/api/account/me')
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            user: AccountProfile;
            orders: OrderRecord[];
          } | null
        ) => {
          if (cancelled) return;
          if (data?.user) {
            setProfile(data.user);
            setOrders(data.orders || []);
            setNameInput(data.user.name || '');
            setPhoneInput(data.user.phone || '');
            setAddressInput(data.user.address || '');
          }
          setLoadedEmail(currentEmail);
        }
      )
      .catch((err) => {
        console.error('Failed to load account profile:', err);
        if (!cancelled) setLoadedEmail(currentEmail);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, currentEmail]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch('/api/account/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: nameInput.trim(),
          phone: phoneInput.trim(),
          address: addressInput.trim(),
        }),
      });
      const data = (await res.json()) as { user?: AccountProfile; error?: string };
      if (!res.ok) {
        showToast(data.error || 'Could not update profile');
        return;
      }
      if (data.user) {
        setProfile(data.user);
        await refreshSession({ name: data.user.name });
      }
      showToast('Profile saved', <CheckCircle2 size={15} color="#9A5618" />);
    } catch {
      showToast('Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <>
      <Head>
        <title>Your Account — The House of Paramanna</title>
      </Head>

      <div className={`${styles.pageShell} ${isRenzen ? styles.pageShellRenzen : ''}`}>
        <header className={styles.pageTopBar}>
          <Link href={isRenzen ? '/renzen' : '/paramanna'} className={styles.backLink}>
            <ArrowLeft size={14} strokeWidth={1.7} />
            <span>{isRenzen ? 'Back to Renzen' : 'Back to Paramanna'}</span>
          </Link>

          <Link href="/" className={styles.brandWordmarkLink}>
            House Portal
          </Link>
        </header>

        {status === 'loading' ? (
          <main className={styles.authCenterMain}>
            <p className={styles.cardSubtitle}>Loading your account...</p>
          </main>
        ) : !isAuthenticated || !user ? (
          <main className={styles.authCenterMain}>
            <div style={{ width: '100%', maxWidth: '460px' }}>
              <AuthFormCard
                mode={guestMode}
                onModeChange={setGuestMode}
                variant={isRenzen ? 'renzen' : 'paramanna'}
              />
            </div>
          </main>
        ) : (
          <main className={styles.accountMain}>
            <div className={styles.accountHeroRow}>
              <div>
                <span className={styles.houseTag}>
                  {user.role === 'admin' ? 'Administrator' : 'Member Account'}
                </span>
                <h1 className={styles.accountHeading}>
                  Hello, {profile?.name || user.name || 'Patron'}
                </h1>
                <p className={styles.accountEmailSub}>{profile?.email || user.email}</p>
              </div>

              <div className={styles.accountActionsRow}>
                {user.role === 'admin' && (
                  <Link href="/admin" className={styles.outlineBtn}>
                    Admin Dashboard
                  </Link>
                )}
                <button type="button" onClick={openChecklist} className={styles.outlineBtn}>
                  <Bookmark size={14} />
                  <span>Checklist ({checklistCount})</span>
                </button>
                <button type="button" onClick={openCart} className={styles.outlineBtn}>
                  <ShoppingBag size={14} />
                  <span>Open Cart</span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className={styles.outlineBtn}
                >
                  <LogOut size={14} />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>

            <div className={styles.accountGrid}>
              <section className={styles.panelCard} aria-label="Profile Details">
                <h2 className={styles.panelTitle}>Profile &amp; Delivery Details</h2>

                {user.role !== 'admin' && (
                  <>
                    <div className={styles.statsMiniRow}>
                      <div className={styles.statMiniBox}>
                        <span className={styles.statMiniLabel}>Orders</span>
                        <span className={styles.statMiniVal}>
                          {profile?.ordersCount ?? orders.length}
                        </span>
                      </div>
                      <div className={styles.statMiniBox}>
                        <span className={styles.statMiniLabel}>Total Spent</span>
                        <span className={styles.statMiniVal}>
                          {`₹${Math.round(profile?.totalSpent ?? 0).toLocaleString('en-IN')}`}
                        </span>
                      </div>
                    </div>

                    <form onSubmit={handleSaveProfile} className={styles.form}>
                      <div className={styles.fieldGroup}>
                        <label htmlFor="acc-name" className={styles.fieldLabel}>
                          Full Name
                        </label>
                        <input
                          id="acc-name"
                          type="text"
                          required
                          minLength={2}
                          value={nameInput}
                          onChange={(e) => setNameInput(e.target.value)}
                          className={styles.textInput}
                        />
                      </div>

                      <div className={styles.fieldGroup}>
                        <label htmlFor="acc-phone" className={styles.fieldLabel}>
                          Phone Number
                        </label>
                        <input
                          id="acc-phone"
                          type="tel"
                          placeholder="+91 98765 43210"
                          value={phoneInput}
                          onChange={(e) => setPhoneInput(e.target.value)}
                          className={styles.textInput}
                        />
                      </div>

                      <div className={styles.fieldGroup}>
                        <label htmlFor="acc-address" className={styles.fieldLabel}>
                          Saved Delivery Address
                        </label>
                        <input
                          id="acc-address"
                          type="text"
                          placeholder="Flat, Street, City & Pincode"
                          value={addressInput}
                          onChange={(e) => setAddressInput(e.target.value)}
                          className={styles.textInput}
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={savingProfile}
                        className={styles.submitBtn}
                      >
                        {savingProfile ? 'Saving Changes...' : 'Save Delivery Details'}
                      </button>
                    </form>
                  </>
                )}
              </section>

              <section className={styles.panelCard} aria-label="Order History">
                <h2 className={styles.panelTitle}>Order History</h2>

                {loadingAccount ? (
                  <p className={styles.emptyOrdersText}>Loading your orders...</p>
                ) : orders.length === 0 ? (
                  <p className={styles.emptyOrdersText}>
                    You haven&apos;t placed an order yet. Explore{' '}
                    <Link href="/paramanna" className={styles.switchLinkBtn}>
                      Paramanna Pantry
                    </Link>{' '}
                    or{' '}
                    <Link href="/renzen" className={styles.switchLinkBtn}>
                      Renzen Teas &amp; Coffees
                    </Link>{' '}
                    to begin.
                  </p>
                ) : (
                  <div className={styles.ordersStack}>
                    {orders.map((order) => (
                      <article key={order.id} className={styles.orderCard}>
                        <div className={styles.orderTopRow}>
                          <span className={styles.orderIdText}>
                            Order #{order.id.slice(-8).toUpperCase()}
                          </span>
                          <span className={styles.orderStatusBadge}>{order.status}</span>
                        </div>

                        <ul className={styles.orderItemsList}>
                          {order.items.map((item) => (
                            <li key={item.id}>
                              {item.qty} × {item.productName} — ₹
                              {(item.price * item.qty).toLocaleString('en-IN')}
                            </li>
                          ))}
                        </ul>

                        <div className={styles.orderBottomRow}>
                          <span>
                            {new Date(order.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                          <strong>{`Total: ₹${Math.round(order.total).toLocaleString('en-IN')}`}</strong>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </main>
        )}
      </div>
    </>
  );
}
