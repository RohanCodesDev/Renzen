import { useRef } from 'react';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { EASE_EDITORIAL } from '@/lib/motion';
import EditorialDepthCard from '@/components/ui/EditorialDepthCard';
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
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const rosesY = useTransform(scrollYProgress, [0, 1], [0, 40]);
  const rosesScale = useTransform(scrollYProgress, [0, 1], [1, 1.035]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -16]);
  const tileYEven = useTransform(scrollYProgress, [0, 1], [0, -14]);
  const tileYOdd = useTransform(scrollYProgress, [0, 1], [0, 12]);

  return (
    <section ref={heroRef} className={styles.heroSection}>
      <motion.div
        className={styles.heroRosesWrap}
        aria-hidden="true"
        initial={{ opacity: 0, x: -12, y: 12 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.9, delay: 0.08, ease: EASE_EDITORIAL }}
        style={{ y: rosesY, scale: rosesScale }}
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
        <motion.div className={styles.heroContentCol} style={{ y: copyY }}>
          <h1 className={styles.heroTitle}>
            <span className={styles.headlineMask}>
              <motion.span
                className={styles.headlineLineInner}
                initial={{ y: '105%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.72, delay: 0, ease: EASE_EDITORIAL }}
              >
                Rooted in <em className={styles.heroTitleItalic}>Nature</em>.
              </motion.span>
            </span>
            <span className={styles.headlineMask}>
              <motion.span
                className={styles.headlineLineInner}
                initial={{ y: '105%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.72, delay: 0.1, ease: EASE_EDITORIAL }}
              >
                Made for <em className={styles.heroTitleItalic}>Life</em>.
              </motion.span>
            </span>
          </h1>

          <motion.p
            className={styles.heroSubtext}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.18, ease: EASE_EDITORIAL }}
          >
            Discover our collection of carefully selected organic and natural
            food products.
          </motion.p>

          <motion.div
            className={styles.heroCtasRow}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.25, ease: EASE_EDITORIAL }}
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
        </motion.div>

        {/* Right: Asymmetric Product Bento Grid with Curtain Reveal & Optical Depth */}
        <div className={styles.heroBento} aria-label="Featured Paramanna Pantry Products">
          {HERO_BENTO_ITEMS.map((item, idx) => (
            <motion.div
              key={item.alt}
              className={item.tileClass}
              style={{ y: idx % 2 === 0 ? tileYEven : tileYOdd }}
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
                glowColor="rgba(255, 224, 165, 0.28)"
                maxTilt={3.5}
              >
                <a href="#provisions" className={styles.bentoTile} title={item.alt}>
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
  );
}
