import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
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
      <div className={styles.heroSplit}>
        {/* Left: Editorial Statement & Single Primary Action */}
        <div className={styles.heroContentCol}>
          <h1 className={styles.heroTitle}>
            Rooted in <em className={styles.heroTitleItalic}>Nature</em>.
            <br />
            Made for <em className={styles.heroTitleItalic}>Life</em>.
          </h1>

          <p className={styles.heroSubtext}>
            Discover our collection of carefully selected organic and natural
            food products.
          </p>

          <div className={styles.heroCtasRow}>
            <a href="#provisions" className={styles.heroPrimaryBtn}>
              Explore Pantry <ArrowRight size={15} strokeWidth={1.6} />
            </a>
            <a href="#categories" className={styles.heroSecondaryBtn}>
              Browse Categories
            </a>
          </div>
        </div>

        {/* Right: Asymmetric Product Bento Grid */}
        <div className={styles.heroBento} aria-label="Featured Paramanna Pantry Products">
          {HERO_BENTO_ITEMS.map((item) => (
            <a
              key={item.alt}
              href="#provisions"
              className={`${styles.bentoTile} ${item.tileClass}`}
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
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
