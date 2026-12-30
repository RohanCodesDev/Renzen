import { useState, useRef, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Bookmark,
  Coffee,
  Leaf,
  Menu,
  Search,
  ShoppingCart,
  Sprout,
  User,
  X,
} from 'lucide-react';
import { EASE_EDITORIAL } from '@/lib/motion';
import { fetchCatalogProducts } from '@/lib/productCache';
import {
  COFFEE_COLLECTION_ITEMS,
  splitRenzenCatalogFromDb,
  TEA_PALETTE_ITEMS,
  type RenzenCatalogItem,
} from '@/data/renzenProducts';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useChecklist } from '@/context/ChecklistContext';
import { SlideNav } from '@/components/ui/slide-nav';
import EditorialDepthCard from '@/components/ui/EditorialDepthCard';
import FadeInSection from '@/components/ui/FadeInSection';
import styles from '@/styles/RenzenLanding.module.css';

const OurTeaPalette = dynamic(() => import('./OurTeaPalette'));
const OurCoffeeCollection = dynamic(() => import('./OurCoffeeCollection'));
const Footer19 = dynamic(() => import('@/components/ui/uiable-block-footer-19'));

const HERO_BENTO_ITEMS = [
  {
    src: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=900&q=85',
    alt: 'Ceremonial Matcha Whisking',
    href: '#tea-palette',
    tileClass: styles.bentoTall,
    sizes: '(max-width: 767px) 50vw, 24vw',
    priority: true,
  },
  {
    src: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=800&q=85',
    alt: 'Darjeeling First Flush Tea',
    href: '#tea-palette',
    tileClass: styles.bentoTopRight,
    sizes: '(max-width: 767px) 50vw, 24vw',
    priority: true,
  },
  {
    src: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=85',
    alt: 'Single-Origin Pour Over Coffee',
    href: '#coffee-collection',
    tileClass: styles.bentoMidRight,
    sizes: '(max-width: 767px) 50vw, 24vw',
    priority: false,
  },
  {
    src: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=900&q=85',
    alt: 'Small-Batch Roasted Arabica Beans',
    href: '#coffee-collection',
    tileClass: styles.bentoBottomWide,
    sizes: '(max-width: 767px) 66vw, 32vw',
    priority: false,
  },
  {
    src: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=700&q=85',
    alt: 'Uji Ceremonial Matcha Powder',
    href: '#tea-palette',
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

const NAV_ITEMS = [
  {
    label: 'Teas',
    href: '#tea-palette',
    icon: <Leaf size={13} strokeWidth={1.6} />,
  },
  {
    label: 'Coffees',
    href: '#coffee-collection',
    icon: <Coffee size={13} strokeWidth={1.6} />,
  },
  {
    label: 'Paramanna ↗',
    href: '/paramanna',
    icon: <Sprout size={13} strokeWidth={1.6} />,
    accent: true,
  },
];

export default function RenzenLanding() {
  const [activeTeaFilter, setActiveTeaFilter] = useState('All');
  const [activeCoffeeFilter, setActiveCoffeeFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartPulseKey, setCartPulseKey] = useState(0);

  const headerRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const heroSectionRef = useRef<HTMLElement>(null);
  const sisterSectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });
  const heroCopyY = useTransform(heroScrollProgress, [0, 1], [0, -16]);
  const heroTileEvenY = useTransform(heroScrollProgress, [0, 1], [0, -14]);
  const heroTileOddY = useTransform(heroScrollProgress, [0, 1], [0, 12]);

  const { scrollYProgress } = useScroll({
    target: sisterSectionRef,
    offset: ['start end', 'end start'],
  });
  const paramannaParallaxY = useTransform(scrollYProgress, [0, 1], [-12, 12]);

  const { user, isAuthenticated, openAuthModal } = useAuth();
  const { totalCount, openCart } = useCart();
  const prevCountRef = useRef(totalCount);
  const { totalCount: checklistCount, openChecklist } = useChecklist();
  const [dbTeaItems, setDbTeaItems] = useState<RenzenCatalogItem[] | null>(null);
  const [dbCoffeeItems, setDbCoffeeItems] = useState<RenzenCatalogItem[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchCatalogProducts().then((data) => {
      if (cancelled || !data) return;
      const { teaItems, coffeeItems } = splitRenzenCatalogFromDb(data);
      if (teaItems.length > 0) setDbTeaItems(teaItems);
      if (coffeeItems.length > 0) setDbCoffeeItems(coffeeItems);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const teaCatalog = useMemo(
    () => (dbTeaItems && dbTeaItems.length > 0 ? dbTeaItems : TEA_PALETTE_ITEMS),
    [dbTeaItems]
  );
  const coffeeCatalog = useMemo(
    () => (dbCoffeeItems && dbCoffeeItems.length > 0 ? dbCoffeeItems : COFFEE_COLLECTION_ITEMS),
    [dbCoffeeItems]
  );
  const combinedCatalog = useMemo(() => [...teaCatalog, ...coffeeCatalog], [teaCatalog, coffeeCatalog]);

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

  const searchSuggestions = searchQuery.trim()
    ? combinedCatalog.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.filterCategory.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : combinedCatalog.slice(0, 6);

  return (
    <div className={styles.wrapper}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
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

              {isAuthenticated && user ? (
                <Link
                  href="/account?brand=renzen"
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
                    const hasCoffeeMatch = coffeeCatalog.some((c) =>
                      c.name.toLowerCase().includes(searchQuery.toLowerCase())
                    );
                    const hasTeaMatch = teaCatalog.some((t) =>
                      t.name.toLowerCase().includes(searchQuery.toLowerCase())
                    );
                    const targetId = hasCoffeeMatch && !hasTeaMatch ? 'coffee-collection' : 'tea-palette';
                    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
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
                          const isCoffee = item.category === 'Coffee';
                          if (isCoffee) {
                            setActiveCoffeeFilter(item.filterCategory);
                          } else {
                            setActiveTeaFilter(item.filterCategory);
                          }
                          setSearchQuery('');
                          setSearchOpen(false);
                          document
                            .getElementById(isCoffee ? 'coffee-collection' : 'tea-palette')
                            ?.scrollIntoView({ behavior: 'smooth' });
                        }}
                      >
                        <span>{item.name}</span>
                        <span className={styles.searchItemTag}>{item.filterCategory}</span>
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
                  href="#tea-palette"
                  className={styles.mobileNavLink}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Leaf size={14} strokeWidth={1.6} />
                  <span>Teas</span>
                </a>
                <a
                  href="#coffee-collection"
                  className={styles.mobileNavLink}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Coffee size={14} strokeWidth={1.6} />
                  <span>Coffees</span>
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
                {isAuthenticated && user ? (
                  <Link
                    href="/account?brand=renzen"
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

      <main id="main-content">
        {/* ── 1. FULL-VIEWPORT HERO + DARK FOREST MARQUEE FOLD ─── */}
        <div className={styles.heroFold}>
          <section ref={heroSectionRef} className={styles.heroSection}>
            <div className={styles.heroSplit}>
              <motion.div className={styles.heroContentCol} style={{ y: heroCopyY }}>
                <h1 className={styles.heroTitle}>
                  <span className={styles.headlineMask}>
                    <motion.span
                      className={styles.headlineLineInner}
                      initial={{ y: '105%' }}
                      animate={{ y: '0%' }}
                      transition={{ duration: 0.72, delay: 0, ease: EASE_EDITORIAL }}
                    >
                      Artisanal <em className={styles.heroTitleItalic}>Teas</em> &amp;
                    </motion.span>
                  </span>
                  <span className={styles.headlineMask}>
                    <motion.span
                      className={styles.headlineLineInner}
                      initial={{ y: '105%' }}
                      animate={{ y: '0%' }}
                      transition={{ duration: 0.72, delay: 0.1, ease: EASE_EDITORIAL }}
                    >
                      Single-Origin <em className={styles.heroTitleItalic}>Coffees</em>.
                    </motion.span>
                  </span>
                </h1>

                <motion.p
                  className={styles.heroSubtext}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.18, ease: EASE_EDITORIAL }}
                >
                  Mindfully plucked first flushes from Darjeeling, shade-grown
                  ceremonial Uji matcha, and small-batch estate roasts crafted
                  for pure clarity of taste.
                </motion.p>

                <motion.div
                  className={styles.heroCtasRow}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.25, ease: EASE_EDITORIAL }}
                >
                  <a href="#tea-palette" className={styles.heroPrimaryBtn}>
                    <span>Explore Teas</span>
                    <ArrowRight
                      size={15}
                      strokeWidth={1.6}
                      className={styles.heroPrimaryArrow}
                    />
                  </a>
                  <a href="#coffee-collection" className={styles.heroSecondaryBtn}>
                    Explore Coffees
                  </a>
                </motion.div>
              </motion.div>

              <div className={styles.heroBento} aria-label="Featured Renzen Brews">
                {HERO_BENTO_ITEMS.map((item, idx) => (
                  <motion.div
                    key={item.alt}
                    className={item.tileClass}
                    style={{ y: idx % 2 === 0 ? heroTileEvenY : heroTileOddY }}
                    initial={{
                      opacity: 0,
                      scale: 1.08,
                      clipPath: 'inset(14% 0% 0% 0% round 6px)',
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      clipPath: 'inset(0% 0% 0% 0% round 6px)',
                    }}
                    transition={{
                      duration: 0.72,
                      delay: 0.14 + idx * 0.065,
                      ease: EASE_EDITORIAL,
                    }}
                  >
                    <EditorialDepthCard
                      className={styles.bentoTileDepth}
                      glowColor="rgba(218, 240, 210, 0.26)"
                      maxTilt={3.5}
                    >
                      <a
                        href={item.href}
                        className={styles.bentoTile}
                        title={item.alt}
                      >
                        <Image
                          src={item.src}
                          alt={item.alt}
                          fill
                          sizes={item.sizes}
                          className={styles.bentoImg}
                          priority={item.priority}
                        />
                        <span className={styles.bentoCaption}>{item.alt}</span>
                      </a>
                    </EditorialDepthCard>
                  </motion.div>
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

        {/* ── 2. OUR TEA PALETTE ──────────────────────────────── */}
        <OurTeaPalette
          activeCategory={activeTeaFilter}
          onSelectCategory={setActiveTeaFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          items={teaCatalog}
        />

        {/* ── 3. OUR COFFEE COLLECTION ────────────────────────── */}
        <OurCoffeeCollection
          activeCategory={activeCoffeeFilter}
          onSelectCategory={setActiveCoffeeFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          items={coffeeCatalog}
        />

        {/* ── 4. SISTER ATELIER PARAMANNA MIRRORED BENTO SPLIT ──── */}
        <section ref={sisterSectionRef} className={styles.paramannaBannerSection}>
          <div className={styles.paramannaSplit}>
            <motion.div
              style={{ y: paramannaParallaxY }}
              className={styles.heroBento}
              aria-label="Featured Paramanna Organic Pantry"
            >
              {PARAMANNA_BENTO_ITEMS.map((item) => (
                <div key={item.alt} className={item.tileClass}>
                  <EditorialDepthCard
                    className={styles.bentoTileDepth}
                    glowColor="rgba(218, 240, 210, 0.26)"
                    maxTilt={3.5}
                  >
                    <Link
                      href="/paramanna"
                      className={styles.bentoTile}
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
                      <span className={styles.bentoCaption}>{item.alt}</span>
                    </Link>
                  </EditorialDepthCard>
                </div>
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
            title: 'Tea Palette',
            links: [
              { name: 'All Teas', href: '#tea-palette', onClick: () => setActiveTeaFilter('All') },
              { name: 'First Flush', href: '#tea-palette', onClick: () => setActiveTeaFilter('First Flush') },
              { name: 'Ceremonial Matcha', href: '#tea-palette', onClick: () => setActiveTeaFilter('Matcha') },
              { name: 'Green & Botanical', href: '#tea-palette', onClick: () => setActiveTeaFilter('Spiced & Floral') },
            ],
          },
          {
            title: 'Coffee Collection',
            links: [
              { name: 'All Coffees', href: '#coffee-collection', onClick: () => setActiveCoffeeFilter('All') },
              { name: 'Single Origin', href: '#coffee-collection', onClick: () => setActiveCoffeeFilter('Single Origin') },
              { name: 'Cold Brew', href: '#coffee-collection', onClick: () => setActiveCoffeeFilter('Cold Brew') },
              { name: 'Dark Roast & Espresso', href: '#coffee-collection', onClick: () => setActiveCoffeeFilter('Dark Roast') },
            ],
          },
          {
            title: 'Atelier',
            links: [
              { name: 'Tea Palette', href: '/renzen#tea-palette' },
              { name: 'Coffee Collection', href: '/renzen#coffee-collection' },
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
        ]}
        copyright={`© ${new Date().getFullYear()} Renzen Beverages. All rights reserved.`}
        tagline="An atelier of The House of Paramanna"
      />
    </div>
  );
}
