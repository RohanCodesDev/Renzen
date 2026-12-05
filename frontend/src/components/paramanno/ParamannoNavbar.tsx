import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { Sun, Search, ShoppingBag, ShieldCheck } from 'lucide-react';
import BrandSwitcher from '@/components/portal/BrandSwitcher';
import { useCart } from '@/context/CartContext';
import styles from './ParamannoNavbar.module.css';

export default function ParamannoNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const { totalCount, openCart } = useCart();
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
    <>
      <BrandSwitcher currentBrand="paramanno" />
      <header className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}>
        <div className={styles.inner}>
          {/* Logo */}
          <Link href="/paramanna" className={styles.logo}>
            <span className={styles.sunIcon}>
              <Sun size={24} color="#C2843A" />
            </span>
            <div className={styles.logoTextGroup}>
              <span className={styles.logoText}>PARAMANNA</span>
              <span className={styles.logoSubtext}>ORGANIC FOODS</span>
            </div>
          </Link>

          {/* Navigation */}
          <nav className={`${styles.nav} hide-mobile`}>
            {[
              { label: 'All Harvest', href: '/paramanna' },
              { label: 'A2 Gir Ghee', href: '/paramanna#provisions' },
              { label: 'Raw Honey', href: '/paramanna#provisions' },
              { label: 'Superfood Seeds', href: '/paramanna#provisions' },
              { label: 'Purity Pledge', href: '/paramanna#heritage' },
            ].map(link => (
              <Link key={link.label} href={link.href} className={styles.navLink}>
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className={styles.actions}>
            <div className={`${styles.purityBadge} hide-mobile`}>
              <ShieldCheck size={14} color="#C2843A" />
              <span>100% Vedic Lab Tested</span>
            </div>

            <button className={styles.actionBtn} aria-label="Search">
              <Search size={18} />
            </button>

            <button
              className={styles.cartBtn}
              onClick={openCart}
              aria-label={`Open cart (${totalCount} items)`}
            >
              <ShoppingBag size={19} />
              {totalCount > 0 && (
                <span className={`${styles.cartBadge} ${bump ? styles.bump : ''}`}>
                  {totalCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
