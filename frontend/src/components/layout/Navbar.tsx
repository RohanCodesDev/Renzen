import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { Bookmark, Leaf, Menu, User, X } from 'lucide-react';
import styles from './Navbar.module.css';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useChecklist } from '@/context/ChecklistContext';

const NAV_LINKS = [
  { label: 'Teas', href: '/renzen#tea-palette' },
  { label: 'Coffees', href: '/renzen#coffee-collection' },
  { label: 'Organics', href: '/paramanna' },
  { label: 'Renzen', href: '/renzen' },
  { label: 'House', href: '/' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user, openAuthModal } = useAuth();
  const { totalCount, openCart } = useCart();
  const { totalCount: checklistCount, openChecklist } = useChecklist();
  const prevCountRef = useRef(totalCount);
  const [bump, setBump] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (totalCount > prevCountRef.current) {
      const startTimer = setTimeout(() => setBump(true), 0);
      const endTimer = setTimeout(() => setBump(false), 400);
      prevCountRef.current = totalCount;
      return () => {
        clearTimeout(startTimer);
        clearTimeout(endTimer);
      };
    }
    prevCountRef.current = totalCount;
  }, [totalCount]);

  return (
    <nav className={`${styles.navbar} ${scrolled ? styles.scrolled : ''}`}>
      <div className={styles.inner}>
        {/* Logo */}
        <Link href="/renzen" className={styles.logo}>
          <span className={styles.logoLeaf}><Leaf size={24} color="var(--matcha)" /></span>
          <span className={styles.logoText}>Renzen</span>
        </Link>

        {/* Desktop Nav Links */}
        <ul className={`${styles.links} hide-mobile`}>
          {NAV_LINKS.map((item) => (
            <li key={item.label}>
              <Link href={item.href} className={styles.link}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Actions */}
        <div className={styles.actions}>
          {isAuthenticated && user ? (
            <Link
              href="/account?brand=renzen"
              className={styles.actionBtn}
              aria-label="Your Account"
              title={`Signed in as ${user.name || user.email}`}
            >
              <User size={18} />
            </Link>
          ) : (
            <button
              type="button"
              className={styles.actionBtn}
              onClick={() => openAuthModal('signin')}
              aria-label="Sign in or create account"
              title="Sign In / Create Account"
            >
              <User size={18} />
            </button>
          )}

          <button
            type="button"
            className={styles.actionBtn}
            onClick={openChecklist}
            aria-label={`Open checklist, ${checklistCount} saved items`}
            title="Saved Checklist"
          >
            <Bookmark size={18} />
            {checklistCount > 0 && (
              <span className={styles.cartBadge}>{checklistCount}</span>
            )}
          </button>

          <button
            type="button"
            className={styles.actionBtn}
            onClick={openCart}
            aria-label={`Open cart, ${totalCount} items`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            {totalCount > 0 && (
              <span className={`${styles.cartBadge} ${bump ? styles.cartBump : ''}`}>
                {totalCount}
              </span>
            )}
          </button>

          <Link href="/renzen#tea-palette" className={`btn btn-primary hide-mobile ${styles.shopBtn}`}>
            Shop Now
          </Link>

          <button
            type="button"
            className={`${styles.actionBtn} hide-desktop`}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className={`${styles.mobileDrawer} hide-desktop`}>
          {NAV_LINKS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={styles.mobileLink}
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
