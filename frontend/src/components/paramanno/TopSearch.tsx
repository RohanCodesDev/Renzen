import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Search, ShoppingCart, Menu, X, Store, LayoutGrid, Leaf, Bookmark, User } from 'lucide-react';
import { EASE_EDITORIAL } from '@/lib/motion';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useChecklist } from '@/context/ChecklistContext';
import { SlideNav } from '@/components/ui/slide-nav';
import styles from '@/styles/TopSearch.module.css';

interface TopSearchProps {
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  onSelectCategory?: (category: string) => void;
}

const SEARCH_SUGGESTIONS = [
  { name: 'Vedic A2 Gir Cow Ghee', tag: 'Ghee', category: 'Ghee', href: '#provisions' },
  { name: 'Wild Forest Raw Honey', tag: 'Honey', category: 'Honey', href: '#provisions' },
  { name: 'Organic Superfood Seeds Trio', tag: 'Seeds', category: 'Seeds', href: '#provisions' },
  { name: 'Kashmiri Mongra Saffron', tag: 'Spices', category: 'Spices', href: '#provisions' },
  { name: 'Wood-Churned Mustard Oil', tag: 'Oils', category: 'Oils', href: '#provisions' },
  { name: 'Lakadong Heirloom Turmeric', tag: 'Spices', category: 'Spices', href: '#provisions' },
  { name: 'Darjeeling First Flush Tea', tag: 'Renzen', category: '', href: '/renzen#tea-palette' },
  { name: 'Ethiopian Single-Origin Coffee', tag: 'Renzen', category: '', href: '/renzen#coffee-collection' },
];

export default function TopSearch({
  searchQuery = '',
  onSearchChange,
  onSelectCategory,
}: TopSearchProps) {
  const { user, isAuthenticated, openAuthModal } = useAuth();
  const { totalCount, openCart } = useCart();
  const { totalCount: checklistCount, openChecklist } = useChecklist();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [internalQuery, setInternalQuery] = useState('');
  const [cartPulseKey, setCartPulseKey] = useState(0);
  const prevCountRef = useRef(totalCount);
  const headerRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const activeQuery = onSearchChange ? searchQuery : internalQuery;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (totalCount > prevCountRef.current) {
      setCartPulseKey((k) => k + 1);
    }
    prevCountRef.current = totalCount;
  }, [totalCount]);

  useEffect(() => {
    if (searchOpen) {
      inputRef.current?.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const updateQuery = (value: string) => {
    if (onSearchChange) {
      onSearchChange(value);
    } else {
      setInternalQuery(value);
    }
  };

  const filteredSuggestions = activeQuery.trim()
    ? SEARCH_SUGGESTIONS.filter(
        (item) =>
          item.name.toLowerCase().includes(activeQuery.toLowerCase()) ||
          item.tag.toLowerCase().includes(activeQuery.toLowerCase())
      )
    : SEARCH_SUGGESTIONS.slice(0, 6);

  return (
    <header ref={headerRef} className={styles.headerWrapper}>
      <div className={`${styles.floatingBar} ${scrolled ? styles.floatingBarScrolled : ''}`}>
        <div className={styles.headerRow}>
          {/* Mobile Menu Trigger */}
          <button
            type="button"
            className={styles.mobileMenuBtn}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <X size={15} strokeWidth={1.7} /> : <Menu size={15} strokeWidth={1.7} />}
            <span className={styles.mobileMenuLabel}>{mobileMenuOpen ? 'Close' : 'Menu'}</span>
          </button>

          {/* Left: Sliding Navigation with Icons */}
          <nav className={styles.navWrap} aria-label="Primary Navigation">
            <SlideNav />
          </nav>

          {/* Center: Editorial Wordmark */}
          <div className={styles.wordmarkWrap}>
            <Link href="/" className={styles.wordmark}>
              Paramanna
            </Link>
          </div>

          {/* Right: Typographic + Icon Utilities */}
          <div className={styles.actionsRow}>
            <button
              type="button"
              className={`${styles.utilityBtn} ${searchOpen ? styles.utilityBtnActive : ''}`}
              aria-label={searchOpen ? 'Close search' : 'Search products'}
              aria-expanded={searchOpen}
              onClick={() => {
                setMobileMenuOpen(false);
                setSearchOpen((prev) => !prev);
              }}
            >
              {searchOpen ? <X size={14} strokeWidth={1.7} /> : <Search size={14} strokeWidth={1.7} />}
              <span className={styles.utilityBtnLabel}>{searchOpen ? 'Close' : 'Search'}</span>
            </button>
            <button
              type="button"
              className={styles.checklistIconBtn}
              aria-label={`Open checklist (${checklistCount} saved)`}
              title={`Checklist (${checklistCount})`}
              onClick={() => {
                setSearchOpen(false);
                setMobileMenuOpen(false);
                openChecklist();
              }}
            >
              <Bookmark size={14} strokeWidth={1.7} />
              {checklistCount > 0 && (
                <span className={styles.checklistBadge}>{checklistCount}</span>
              )}
            </button>
            {isAuthenticated && user ? (
              <Link
                href="/account"
                className={`${styles.checklistIconBtn} ${styles.accountActiveBtn}`}
                aria-label={`Account (${user.name || user.email || 'Profile'})`}
                title={`Signed in as ${user.name || user.email}`}
              >
                <span className={styles.accountInitial}>
                  {(user.name || user.email || 'U').trim().charAt(0).toUpperCase()}
                </span>
              </Link>
            ) : (
              <button
                type="button"
                className={styles.checklistIconBtn}
                aria-label="Sign in or create account"
                title="Sign In / Create Account"
                onClick={() => {
                  setSearchOpen(false);
                  setMobileMenuOpen(false);
                  openAuthModal('signin');
                }}
              >
                <User size={14} strokeWidth={1.7} />
              </button>
            )}
            <motion.button
              key={cartPulseKey}
              type="button"
              className={styles.bagBtn}
              onClick={openCart}
              initial={cartPulseKey > 0 ? { scale: 1.09 } : false}
              animate={{ scale: 1 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
            >
              <ShoppingCart size={13} strokeWidth={1.6} />
              <span>Cart ({totalCount})</span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Floating Dropdown Panel for Search & Mobile Navigation */}
      {(searchOpen || mobileMenuOpen) && (
        <div className={styles.floatingDropdown}>
          {searchOpen && (
            <div className={styles.searchDrawer}>
              <form
                className={styles.searchForm}
                onSubmit={(e) => {
                  e.preventDefault();
                  setSearchOpen(false);
                  document.getElementById('provisions')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <Search size={15} strokeWidth={1.6} className={styles.searchIcon} />
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Search A2 ghee, wild honey, Kashmiri saffron..."
                  value={activeQuery}
                  onChange={(e) => updateQuery(e.target.value)}
                  className={styles.searchInput}
                />
                {activeQuery && (
                  <button
                    type="button"
                    onClick={() => updateQuery('')}
                    className={styles.clearBtn}
                  >
                    Clear
                  </button>
                )}
              </form>

              {filteredSuggestions.length > 0 ? (
                <div className={styles.searchDropdown}>
                  {filteredSuggestions.map((item) =>
                    item.href.startsWith('#') ? (
                      <button
                        key={item.name}
                        type="button"
                        className={styles.searchItem}
                        onClick={() => {
                          if (item.category) onSelectCategory?.(item.category);
                          updateQuery('');
                          setSearchOpen(false);
                          document.getElementById('provisions')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                      >
                        <span>{item.name}</span>
                        <span className={styles.searchItemTag}>{item.tag}</span>
                      </button>
                    ) : (
                      <Link
                        key={item.name}
                        href={item.href}
                        className={styles.searchItem}
                        onClick={() => setSearchOpen(false)}
                      >
                        <span>{item.name}</span>
                        <span className={styles.searchItemTag}>{item.tag}</span>
                      </Link>
                    )
                  )}
                </div>
              ) : (
                <p className={styles.searchEmpty}>
                  No provisions matched &ldquo;{activeQuery}&rdquo;.
                </p>
              )}
            </div>
          )}

          {mobileMenuOpen && (
            <nav className={styles.mobileNavPanel} aria-label="Mobile Navigation">
              <a
                href="#provisions"
                className={styles.mobileNavLink}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Store size={14} strokeWidth={1.6} />
                <span>Pantry</span>
              </a>
              <a
                href="#categories"
                className={styles.mobileNavLink}
                onClick={() => setMobileMenuOpen(false)}
              >
                <LayoutGrid size={14} strokeWidth={1.6} />
                <span>Categories</span>
              </a>
              <Link
                href="/renzen"
                className={styles.mobileNavLink}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Leaf size={14} strokeWidth={1.6} />
                <span>Renzen ↗</span>
              </Link>
              <button
                type="button"
                className={styles.mobileNavLink}
                onClick={() => {
                  setMobileMenuOpen(false);
                  openChecklist();
                }}
              >
                <Bookmark size={14} strokeWidth={1.6} />
                <span>Checklist ({checklistCount})</span>
              </button>
              <button
                type="button"
                className={styles.mobileNavLink}
                onClick={() => {
                  setMobileMenuOpen(false);
                  setSearchOpen(true);
                }}
              >
                <Search size={14} strokeWidth={1.6} />
                <span>Search</span>
              </button>
              {isAuthenticated && user ? (
                <Link
                  href="/account"
                  className={styles.mobileNavLink}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <User size={14} strokeWidth={1.6} />
                  <span>{user.name ? `Account (${user.name.split(' ')[0]})` : 'Your Account'}</span>
                </Link>
              ) : (
                <button
                  type="button"
                  className={styles.mobileNavLink}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('signin');
                  }}
                >
                  <User size={14} strokeWidth={1.6} />
                  <span>Sign In / Account</span>
                </button>
              )}
            </nav>
          )}
        </div>
      )}
    </header>
  );
}
