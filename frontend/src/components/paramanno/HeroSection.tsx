import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { EASE_EDITORIAL } from '@/lib/motion';
import styles from '@/styles/ParamannaHome.module.css';

const HERO_BENTO_ITEMS = [
  {
    src: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=900&q=85',
    alt: 'Wild Forest Raw Honey',
    tileClass: styles.bentoTall,
    sizes: '(max-width: 767px) 50vw, 24vw',
    priority: true,
  },
  {
    src: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=800&q=85',
    alt: 'Wood-Churned Mustard Oil',
    tileClass: styles.bentoTopRight,
    sizes: '(max-width: 767px) 50vw, 24vw',
    priority: true,
  },
  {
    src: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800&q=85',
    alt: 'Kashmiri Mongra Saffron',
    tileClass: styles.bentoMidRight,
    sizes: '(max-width: 767px) 50vw, 24vw',
    priority: false,
  },
  {
    src: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?w=900&q=85',
    alt: 'Organic Superfood Seeds Trio',
    tileClass: styles.bentoBottomWide,
    sizes: '(max-width: 767px) 66vw, 32vw',
    priority: false,
  },
  {
    src: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=700&q=85',
    alt: 'Lakadong Heirloom Turmeric',
    tileClass: styles.bentoBottomCorner,
    sizes: '(max-width: 767px) 34vw, 16vw',
    priority: false,
  },
];

export default function HeroSection() {
  return (
    <section className={styles.heroSection}>
      <motion.div
        className={styles.heroRosesWrap}
        aria-hidden="true"
        initial={{ opacity: 0, x: -12, y: 10 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.85, delay: 0.1, ease: EASE_EDITORIAL }}
      >
        <Image
          src="/paramanna/rosesIllustration.svg"
          alt=""
          width={810}
          height={810}
          priority
          className={styles.heroRosesImg}
        />
      </motion.div>

      <div className={styles.heroSplit}>
        {/* Left: Editorial Statement & Single Primary Action */}
        <div className={styles.heroContentCol}>
          <h1 className={styles.heroTitle}>
            <span className={styles.headlineMask}>
              <motion.span
                className={styles.headlineLineInner}
                initial={{ y: '100%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.6, delay: 0, ease: EASE_EDITORIAL }}
              >
                Rooted in <em className={styles.heroTitleItalic}>Nature</em>.
              </motion.span>
            </span>
            <span className={styles.headlineMask}>
              <motion.span
                className={styles.headlineLineInner}
                initial={{ y: '100%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.6, delay: 0.08, ease: EASE_EDITORIAL }}
              >
                Made for <em className={styles.heroTitleItalic}>Life</em>.
              </motion.span>
            </span>
          </h1>

          <motion.p
            className={styles.heroSubtext}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16, ease: EASE_EDITORIAL }}
          >
            Discover our collection of carefully selected organic and natural
            food products.
          </motion.p>

          <motion.div
            className={styles.heroCtasRow}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.22, ease: EASE_EDITORIAL }}
          >
            <a href="#provisions" className={styles.heroPrimaryBtn}>
              <span>Explore Pantry</span>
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

        {/* Right: Asymmetric Product Bento Grid */}
        <div className={styles.heroBento} aria-label="Featured Paramanna Pantry Products">
          {HERO_BENTO_ITEMS.map((item, idx) => (
            <motion.a
              key={item.alt}
              href="#provisions"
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
  );
}
