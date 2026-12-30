import { useEffect, useState } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { Save } from 'lucide-react';
import styles from '@/styles/Admin.module.css';
import { useToast } from '@/context/ToastContext';

const STORAGE_KEY = 'renzen_admin_settings';

export default function AdminSettings() {
  const { showToast } = useToast();
  const [storeName, setStoreName] = useState('The House of Paramanna');
  const [supportEmail, setSupportEmail] = useState('support@paramanna.in');
  const [testMode, setTestMode] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.storeName) setStoreName(parsed.storeName);
          if (parsed.supportEmail) setSupportEmail(parsed.supportEmail);
          if (typeof parsed.testMode === 'boolean') setTestMode(parsed.testMode);
        }
      } catch {
        // Ignore invalid localStorage state
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ storeName, supportEmail, testMode }));
      showToast('Settings saved successfully!');
    } catch {
      showToast('Unable to save settings locally.');
    }
  };

  return (
    <AdminLayout title="Settings">
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Settings</h1>
          <p className={styles.pageSub}>Manage your store preferences and configurations.</p>
        </div>
        <div className={styles.headerActions}>
          <button className={`${styles.btnAdmin} ${styles.btnPrimary}`} onClick={handleSave}>
            <Save size={16} /> Save Changes
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gap: '2rem' }}>
        <div className={styles.sectionBlock}>
          <div className={styles.sectionBlockHeader}>
            <h2 className={styles.sectionBlockTitle}>Store Information</h2>
          </div>
          <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--brown-dark)' }}>Store Name</label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className={styles.searchBar}
                style={{ width: '100%', maxWidth: '400px' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--brown-dark)' }}>Support Email</label>
              <input
                type="email"
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
                className={styles.searchBar}
                style={{ width: '100%', maxWidth: '400px' }}
              />
            </div>
          </div>
        </div>

        <div className={styles.sectionBlock}>
          <div className={styles.sectionBlockHeader}>
            <h2 className={styles.sectionBlockTitle}>Order Mode</h2>
          </div>
          <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <input
                type="checkbox"
                id="testMode"
                checked={testMode}
                onChange={(e) => setTestMode(e.target.checked)}
              />
              <label htmlFor="testMode" style={{ fontSize: '0.85rem', color: 'var(--brown-dark)' }}>
                Enable Storefront Sandbox Orders (Direct Checkout Without Payment Redirect)
              </label>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
