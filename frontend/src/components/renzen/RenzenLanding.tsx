import { useState, useRef, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Bookmark,
  Check,
  Coffee,
  Heart,
  LayoutGrid,
  Menu,
  Search,
  ShoppingCart,
  Sprout,
  X,
} from 'lucide-react';
import { EASE_EDITORIAL } from '@/lib/motion';
import { RENZEN_PRODUCTS } from '@/data';
import { useCart } from '@/context/CartContext';
import { useChecklist } from '@/context/ChecklistContext';
import { useToast } from '@/context/ToastContext';
import { SlideNav } from '@/components/ui/slide-nav';
import Dock, { type DockItem } from '@/components/ui/dock';
import FadeInSection from '@/components/ui/FadeInSection';
import styles from '@/styles/RenzenLanding.module.css';

const Footer19 = dynamic(() => import('@/components/ui/uiable-block-footer-19'));

const HERO_BENTO_ITEMS = [
  {
    src: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=900&q=85',
    alt: 'Ceremonial Matcha Whisking',
    tileClass: styles.bentoTall,
    sizes: '(max-width: 767px) 50vw, 24vw',
    priority: true,
  },
  {
    src: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=800&q=85',
    alt: 'Darjeeling First Flush Tea',
    tileClass: styles.bentoTopRight,
    sizes: '(max-width: 767px) 50vw, 24vw',
    priority: true,
  },
  {
    src: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=85',
    alt: 'Single-Origin Pour Over Coffee',
    tileClass: styles.bentoMidRight,
    sizes: '(max-width: 767px) 50vw, 24vw',
    priority: false,
  },
  {
    src: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=900&q=85',
    alt: 'Small-Batch Roasted Arabica Beans',
    tileClass: styles.bentoBottomWide,
    sizes: '(max-width: 767px) 66vw, 32vw',
    priority: false,
  },
  {
    src: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=700&q=85',
    alt: 'Uji Ceremonial Matcha Powder',
    tileClass: styles.bentoBottomCorner,
    sizes: '(max-width: 767px) 34vw, 16vw',
    priority: false,
  },
];

const PARAMANNA_BENTO_ITEMS = [
  {
    src: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=900&q=85',
    alt: 'Wild Forest Raw Honey',
    tileClass: styles.bentoTall,
    sizes: '(max-width: 767px) 50vw, 24vw',
  },
  {
    src: 'https://images.unsplash.com/photo-1631438420064-8f1b2b52b2e6?w=800&q=85',
    alt: 'Vedic A2 Gir Cow Ghee',
    tileClass: styles.bentoTopRight,
    sizes: '(max-width: 767px) 50vw, 24vw',
  },
  {
    src: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=800&q=85',
    alt: 'Cold-Pressed Heritage Oils',
    tileClass: styles.bentoMidRight,
    sizes: '(max-width: 767px) 50vw, 24vw',
  },
  {
    src: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?w=900&q=85',
    alt: 'Organic Superfood Seeds Trio',
    tileClass: styles.bentoBottomWide,
    sizes: '(max-width: 767px) 66vw, 32vw',
  },
  {
    src: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=700&q=85',
    alt: 'Kashmiri Mongra Saffron & Spices',
    tileClass: styles.bentoBottomCorner,
    sizes: '(max-width: 767px) 34vw, 16vw',
  },
];

const TRUST_ITEMS = [
  'Single-Estate Harvest',
  'Shade-Grown Uji Matcha',
  '100% Whole Leaf',
  'Micro-Lot Roasted',
  'Direct From Growers',
  'Zero Preservatives',
];

const CATEGORY_CARDS = [
  {
    title: 'All Brews',
    filter: 'All',
    image: 'https://images.unsplash.com/photo-1576092762791-dd9e2220d9f4?w=600&q=80',
  },
  {
    title: 'First Flush Tea',
    filter: 'Tea',
    image: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=600&q=80',
  },
  {
    title: 'Single-Origin Coffee',
    filter: 'Coffee',
    image: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=600&q=80',
  },
  {
    title: 'Ceremonial Matcha',
    filter: 'Matcha',
    image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=600&q=80',
  },
  {
    title: 'Cold Brew',
    filter: 'Coffee',
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&q=80',
  },
  {
    title: 'Organic Pantry',
    href: '/paramanna',
    image: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=600&q=80',
  },
];

const DOCK_CATEGORIES = ['All', 'Tea', 'Coffee', 'Matcha'];

const PRODUCT_WEIGHTS: Record<number, string> = {
  101: '100 g',
  102: '50 g',
  103: '250 g',
  104: '500 ml',
  105: '100 g',
  106: '250 g',
};

const NAV_ITEMS = [
  {
    label: 'Collection',
    href: '#collection',
    icon: <Coffee size={13} strokeWidth={1.6} />,
  },
  {
    label: 'Categories',
    href: '#categories',
    icon: <LayoutGrid size={13} strokeWidth={1.6} />,
  },
  {
    label: 'Paramanna ↗',
    href: '/paramanna',
    icon: <Sprout size={13} strokeWidth={1.6} />,
    accent: true,
  },
];

export default function RenzenLanding() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [addedId, setAddedId] = useState<number | null>(null);
  const [cartPulseKey, setCartPulseKey] = useState(0);

  const headerRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const sisterSectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sisterSectionRef,
    offset: ['start end', 'end start'],
  });
  const paramannaParallaxY = useTransform(scrollYProgress, [0, 1], [-12, 12]);

  const { totalCount, openCart, addItem } = useCart();
  const prevCountRef = useRef(totalCount);
  const { totalCount: checklistCount, openChecklist, isInChecklist, toggleItem } = useChecklist();
  const { showToast } = useToast();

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
    if (searchOpen) inputRef.current?.focus();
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

  const repeatedTrustGroup = [...TRUST_ITEMS, ...TRUST_ITEMS];

  const dockItems: DockItem[] = DOCK_CATEGORIES.map((cat) => ({
    label: cat,
    value: cat,
    onClick: () => setActiveFilter(cat),
  }));

  const filteredProducts = RENZEN_PRODUCTS.filter((prod) => {
    if (activeFilter !== 'All' && prod.category !== activeFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        prod.name.toLowerCase().includes(q) ||
        prod.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const searchSuggestions = searchQuery.trim()
    ? RENZEN_PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : RENZEN_PRODUCTS.slice(0, 6);

  const handleAddToCart = (prod: (typeof RENZEN_PRODUCTS)[number]) => {
    addItem(prod);
    setAddedId(prod.id);
    showToast(`${prod.name} added to cart`, <ShoppingCart size={15} color="#385E38" />);
    setTimeout(() => {
      setAddedId((curr) => (curr === prod.id ? null : curr));
    }, 1200);
  };

  const handleToggleChecklist = (prod: (typeof RENZEN_PRODUCTS)[number]) => {
    const weight = PRODUCT_WEIGHTS[prod.id] ?? '100 g';
    const added = toggleItem({ ...prod, weight });
    showToast(
      added ? `${prod.name} saved to checklist` : `${prod.name} removed from checklist`,
      <Heart size={15} color="#385E38" fill={added ? '#385E38' : 'none'} />
    );
  };

  return (
    <div className={styles.wrapper}>
      {/* ── FLOATING PILL NAVBAR (MATCHING PARAMANNA) ──────────── */}
      <header ref={headerRef} className={styles.headerWrapper}>
        <div className={`${styles.floatingBar} ${scrolled ? styles.floatingBarScrolled : ''}`}>
          <div className={styles.headerRow}>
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

            <nav className={styles.navWrap} aria-label="Primary Navigation">
              <SlideNav items={NAV_ITEMS} variant="renzen" />
            </nav>

            <div className={styles.wordmarkWrap}>
              <Link href="/renzen" className={styles.wordmark}>
                Renzen
              </Link>
            </div>

            <div className={styles.actionsRow}>
              <button
                type="button"
                className={`${styles.utilityBtn} ${searchOpen ? styles.utilityBtnActive : ''}`}
                aria-label={searchOpen ? 'Close search' : 'Search brews'}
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

              <motion.button
                key={cartPulseKey}
                type="button"
                className={styles.cartBtn}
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

        {(searchOpen || mobileMenuOpen) && (
          <div className={styles.floatingDropdown}>
            {searchOpen && (
              <div className={styles.searchDrawer}>
                <form
                  className={styles.searchForm}
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSearchOpen(false);
                    document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <Search size={15} strokeWidth={1.6} className={styles.searchIcon} />
                  <input
                    ref={inputRef}
                    type="text"
                    placeholder="Search Darjeeling tea, Uji matcha, single-origin coffee..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={styles.searchInput}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className={styles.clearBtn}
                    >
                      Clear
                    </button>
                  )}
                </form>

                {searchSuggestions.length > 0 ? (
                  <div className={styles.searchDropdown}>
                    {searchSuggestions.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className={styles.searchItem}
                        onClick={() => {
                          setActiveFilter(item.category);
                          setSearchQuery('');
                          setSearchOpen(false);
                          document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                      >
                        <span>{item.name}</span>
                        <span className={styles.searchItemTag}>{item.category}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className={styles.searchEmpty}>
                    No brews matched &ldquo;{searchQuery}&rdquo;.
                  </p>
                )}
              </div>
            )}

            {mobileMenuOpen && (
              <nav className={styles.mobileNavPanel} aria-label="Mobile Navigation">
                <a
                  href="#collection"
                  className={styles.mobileNavLink}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Coffee size={14} strokeWidth={1.6} />
                  <span>Collection</span>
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
                  href="/paramanna"
                  className={styles.mobileNavLink}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Sprout size={14} strokeWidth={1.6} />
                  <span>Paramanna ↗</span>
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
              </nav>
            )}
          </div>
        )}
      </header>

      <main>
        {/* ── 1. FULL-VIEWPORT HERO + DARK FOREST MARQUEE FOLD ─── */}
        <div className={styles.heroFold}>
          <section className={styles.heroSection}>
            <div className={styles.heroSplit}>
              <div className={styles.heroContentCol}>
                <h1 className={styles.heroTitle}>
                  <span className={styles.headlineMask}>
                    <motion.span
                      className={styles.headlineLineInner}
                      initial={{ y: '100%' }}
                      animate={{ y: '0%' }}
                      transition={{ duration: 0.6, delay: 0, ease: EASE_EDITORIAL }}
                    >
                      Artisanal <em className={styles.heroTitleItalic}>Teas</em> &amp;
                    </motion.span>
                  </span>
                  <span className={styles.headlineMask}>
                    <motion.span
                      className={styles.headlineLineInner}
                      initial={{ y: '100%' }}
                      animate={{ y: '0%' }}
                      transition={{ duration: 0.6, delay: 0.08, ease: EASE_EDITORIAL }}
                    >
                      Single-Origin <em className={styles.heroTitleItalic}>Coffees</em>.
                    </motion.span>
                  </span>
                </h1>

                <motion.p
                  className={styles.heroSubtext}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.16, ease: EASE_EDITORIAL }}
                >
                  Mindfully plucked first flushes from Darjeeling, shade-grown
                  ceremonial Uji matcha, and small-batch estate roasts crafted
                  for pure clarity of taste.
                </motion.p>

                <motion.div
                  className={styles.heroCtasRow}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.22, ease: EASE_EDITORIAL }}
                >
                  <a href="#collection" className={styles.heroPrimaryBtn}>
                    <span>Explore Collection</span>
                    <ArrowRight
                      size={15}
                      strokeWidth={1.6}
                      className={styles.heroPrimaryArrow}
                    />
                  </a>
                  <a href="#categories" className={styles.heroSecondaryBtn}>
                    Browse Categories
                  </a>
                </motion.div>
              </div>

              <div className={styles.heroBento} aria-label="Featured Renzen Brews">
                {HERO_BENTO_ITEMS.map((item, idx) => (
                  <motion.a
                    key={item.alt}
                    href="#collection"
                    className={`${styles.bentoTile} ${item.tileClass}`}
                    title={item.alt}
                    initial={{ opacity: 0, scale: 1.06 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      duration: 0.55,
                      delay: 0.12 + idx * 0.06,
                      ease: EASE_EDITORIAL,
                    }}
                  >
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      sizes={item.sizes}
                      className={styles.bentoImg}
                      priority={item.priority}
                    />
                  </motion.a>
                ))}
              </div>
            </div>
          </section>

          <section className={styles.trustStrip} aria-label="Craft Standards">
            <div className={styles.trustMarqueeViewport}>
              <div className={styles.trustMarqueeTrack}>
                {[0, 1].map((dupIdx) => (
                  <div
                    key={dupIdx}
                    className={styles.trustMarqueeGroup}
                    aria-hidden={dupIdx === 1}
                  >
                    {repeatedTrustGroup.map((item, itemIdx) => (
                      <span
                        key={`${dupIdx}-${itemIdx}-${item}`}
                        className={styles.trustMarqueeItem}
                      >
                        <span>{item}</span>
                        <span className={styles.trustDot} aria-hidden="true">
                          ·
                        </span>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* ── 2. SHOP BY CATEGORY (6 EQUAL-WIDTH CARDS, SINGLE ROW) */}
        <section id="categories" className={styles.shopCategoriesSection}>
          <div className={styles.container}>
            <FadeInSection className={styles.sectionHeader}>
              <h2 className={styles.sectionHeading}>Shop by Category</h2>
              <p className={styles.sectionSubtitle}>
                Explore single-estate teas, specialty coffees, and ceremonial matcha by brew craft.
              </p>
            </FadeInSection>

            <div className={styles.categorySingleRow}>
              {CATEGORY_CARDS.map((cat, idx) => (
                <motion.div
                  key={cat.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.48,
                    delay: idx * 0.05,
                    ease: EASE_EDITORIAL,
                  }}
                  className={styles.catRowMotionWrap}
                >
                  {cat.href ? (
                    <Link href={cat.href} className={styles.catRowCard}>
                      <div className={styles.catRowImgWrap}>
                        <Image
                          src={cat.image}
                          alt={cat.title}
                          fill
                          sizes="(max-width: 639px) 50vw, (max-width: 1080px) 33vw, 16vw"
                          loading="lazy"
                          className={styles.catRowImg}
                        />
                      </div>
                      <span className={styles.catRowLabel}>{cat.title}</span>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveFilter(cat.filter ?? 'All');
                        document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className={styles.catRowCard}
                    >
                      <div className={styles.catRowImgWrap}>
                        <Image
                          src={cat.image}
                          alt={cat.title}
                          fill
                          sizes="(max-width: 639px) 50vw, (max-width: 1080px) 33vw, 16vw"
                          loading="lazy"
                          className={styles.catRowImg}
                        />
                      </div>
                      <span className={styles.catRowLabel}>{cat.title}</span>
                    </button>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 3. THE COLLECTION (CENTERED DOCK + EDITORIAL CARDS) ── */}
        <section id="collection" className={styles.collectionSection}>
          <div className={styles.container}>
            <FadeInSection className={styles.collectionHeaderRow}>
              <h2 className={styles.sectionHeading}>The Collection</h2>
              <p className={styles.sectionSubtitle}>
                Filter through first-flush loose leaves, ceremonial matcha, and micro-lot roasts.
              </p>

              <div className={styles.collectionControls}>
                <Dock items={dockItems} activeValue={activeFilter} variant="renzen" />
              </div>

              {searchQuery.trim() ? (
                <div className={styles.activeQueryChip}>
                  <span>Searching: &ldquo;{searchQuery}&rdquo;</span>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className={styles.activeQueryClear}
                    aria-label="Clear active search"
                  >
                    <X size={13} strokeWidth={1.8} />
                  </button>
                </div>
              ) : null}
            </FadeInSection>

            {filteredProducts.length > 0 ? (
              <FadeInSection delay={0.06} className={styles.productGrid}>
                <AnimatePresence mode="popLayout">
                  {filteredProducts.map((prod) => {
                    const weight = PRODUCT_WEIGHTS[prod.id] ?? '100 g';
                    const checklisted = isInChecklist(prod.id);
                    const isAdded = addedId === prod.id;

                    return (
                      <motion.div
                        key={prod.id}
                        layout
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
                        className={styles.productCardMotionWrap}
                      >
                        <article className={styles.productCard}>
                          <div className={styles.productImgBox}>
                            <Image
                              src={prod.image}
                              alt={prod.name}
                              fill
                              sizes="(max-width: 560px) 50vw, (max-width: 900px) 50vw, 30vw"
                              loading="lazy"
                              className={styles.productImg}
                            />

                            <button
                              type="button"
                              className={`${styles.cardHeartBtn} ${
                                checklisted ? styles.cardHeartBtnActive : ''
                              }`}
                              onClick={() => handleToggleChecklist(prod)}
                              aria-label={
                                checklisted
                                  ? `Remove ${prod.name} from checklist`
                                  : `Save ${prod.name} to checklist`
                              }
                              title={checklisted ? 'Saved in Checklist' : 'Save to Checklist'}
                              aria-pressed={checklisted}
                            >
                              <Heart
                                size={15}
                                strokeWidth={1.8}
                                fill={checklisted ? 'currentColor' : 'none'}
                              />
                            </button>
                          </div>

                          <h3 className={styles.productNameLine}>
                            <strong className={styles.productNameBold}>{prod.name}</strong>
                            <span className={styles.productQtyBracket}>{` (${weight})`}</span>
                          </h3>

                          <p className={styles.productPriceLine}>
                            {`₹${prod.price.toLocaleString('en-IN')}`}
                          </p>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.97 }}
                            transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
                            className={`${styles.cardActionBtn} ${styles.addToCartBtn} ${
                              isAdded ? styles.addToCartBtnAdded : ''
                            }`}
                            onClick={() => handleAddToCart(prod)}
                          >
                            {isAdded ? (
                              <>
                                Added <Check size={13} strokeWidth={2.2} />
                              </>
                            ) : (
                              'Add to Cart'
                            )}
                          </motion.button>
                        </article>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </FadeInSection>
            ) : (
              <div className={styles.emptyFilterState}>
                <p>No brews matched your current filter.</p>
              </div>
            )}

            <div className={styles.collectionFooterAction}>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('All');
                  setSearchQuery('');
                  document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={styles.subtleViewAllBtn}
              >
                <span>View all brews</span>
                <ArrowRight size={13} strokeWidth={1.6} />
              </button>
            </div>
          </div>
        </section>

        {/* ── 4. SISTER ATELIER PARAMANNA MIRRORED BENTO SPLIT ──── */}
        <section ref={sisterSectionRef} className={styles.paramannaBannerSection}>
          <div className={styles.paramannaSplit}>
            <motion.div
              style={{ y: paramannaParallaxY }}
              className={styles.heroBento}
              aria-label="Featured Paramanna Organic Pantry"
            >
              {PARAMANNA_BENTO_ITEMS.map((item) => (
                <Link
                  key={item.alt}
                  href="/paramanna"
                  className={`${styles.bentoTile} ${item.tileClass}`}
                  title={item.alt}
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes={item.sizes}
                    loading="lazy"
                    className={styles.bentoImg}
                  />
                </Link>
              ))}
            </motion.div>

            <FadeInSection className={styles.paramannaContentCol} delay={0.08}>
              <h2 className={styles.paramannaLeadTitle}>
                Looking For Organic Pantry?
                <br />
                <span className={styles.paramannaLeadAccent}>We have you covered</span>
              </h2>

              <p className={styles.paramannaBannerDesc}>
                Discover our sister house for wood-churned A2 Gir cow ghee, raw
                forest honey, cold-pressed oils, and heirloom Indian spices.
              </p>

              <div className={styles.heroCtasRow}>
                <Link href="/paramanna" className={styles.heroPrimaryBtn}>
                  Explore Paramanna <ArrowRight size={15} strokeWidth={1.6} />
                </Link>
              </div>
            </FadeInSection>
          </div>
        </section>
      </main>

      {/* ── 5. DEEP FOREST EDITORIAL FOOTER ────────────────────── */}
      <Footer19
        variant="renzen"
        brandMonogram="R"
        brandTitle="Renzen"
        brandHref="/renzen"
        description="Single-estate Darjeeling teas, shade-grown ceremonial Uji matcha, and high-altitude specialty coffees crafted for pure clarity of taste."
        emailHref="mailto:hello@renzen.in"
        columns={[
          {
            title: 'Collection',
            links: [
              { name: 'All Brews', href: '#collection', onClick: () => setActiveFilter('All') },
              { name: 'Single-Estate Teas', href: '#collection', onClick: () => setActiveFilter('Tea') },
              { name: 'Specialty Coffees', href: '#collection', onClick: () => setActiveFilter('Coffee') },
              { name: 'Ceremonial Matcha', href: '#collection', onClick: () => setActiveFilter('Matcha') },
            ],
          },
          {
            title: 'Atelier',
            links: [
              { name: 'Shop by Category', href: '#categories' },
              { name: 'Tea Storefront', href: '/tea' },
              { name: 'Coffee Storefront', href: '/coffees' },
              { name: 'Saved Checklist', onClick: openChecklist },
              { name: 'Your Cart', onClick: openCart },
            ],
          },
          {
            title: 'Sister House',
            links: [
              { name: 'Paramanna Organics', href: '/paramanna' },
              { name: 'House Portal', href: '/' },
              { name: 'Pantry Provisions', href: '/paramanna#provisions' },
            ],
          },
          {
            title: 'Standards',
            links: [
              { name: '100% Whole Leaf', href: '#collection' },
              { name: 'Micro-Lot Roasted', href: '#collection' },
              { name: 'Direct From Growers', href: '#collection' },
              { name: 'Zero Preservatives', href: '#collection' },
            ],
          },
        ]}
        copyright={`© ${new Date().getFullYear()} Renzen Beverages. All rights reserved.`}
        tagline="An atelier of The House of Paramanna"
      />
    </div>
  );
}
