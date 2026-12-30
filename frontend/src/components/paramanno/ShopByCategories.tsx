import { memo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { EASE_EDITORIAL } from '@/lib/motion';
import EditorialDepthCard from '@/components/ui/EditorialDepthCard';
import FadeInSection from '@/components/ui/FadeInSection';
import styles from '@/styles/ParamannaHome.module.css';

interface ShopByCategoriesProps {
  onSelectCategory?: (category: string) => void;
}

const CATEGORY_CARDS = [
  {
    title: 'A2 Ghee',
    category: 'Ghee',
    image: 'https://images.unsplash.com/photo-1631438420064-8f1b2b52b2e6?w=600&q=80',
  },
  {
    title: 'Raw Honey',
    category: 'Honey',
    image: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=600&q=80',
  },
  {
    title: 'Super Seeds',
    category: 'Seeds',
    image: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?w=600&q=80',
  },
  {
    title: 'Pressed Oils',
    category: 'Oils',
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&q=80',
  },
  {
    title: 'Spices & Saffron',
    category: 'Spices',
    image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600&q=80',
  },
  {
    title: 'Teas & Coffee',
    href: '/renzen',
    image: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=600&q=80',
  },
];

function ShopByCategories({ onSelectCategory }: ShopByCategoriesProps) {
  const handleSelect = (category: string) => {
    onSelectCategory?.(category);
    document.getElementById('provisions')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="categories" className={styles.shopCategoriesSection}>
      <div className={styles.container}>
        <FadeInSection className={styles.sectionHeader}>
          <h2 className={styles.sectionHeading}>
            Shop by <span className={styles.headingAccent}>Category</span>
          </h2>
          <p className={styles.sectionSubtitle}>
            Explore pure pantry essentials organized by daily culinary craft.
          </p>
        </FadeInSection>

        <div className={styles.categorySingleRow}>
          {CATEGORY_CARDS.map((cat, idx) => (
            <motion.div
              key={cat.title}
              initial={{
                opacity: 0,
                x: -36,
                clipPath: 'inset(0 36% 0 0 round 6px)',
              }}
              whileInView={{
                opacity: 1,
                x: 0,
                clipPath: 'inset(0 0% 0 0 round 6px)',
              }}
              viewport={{ once: true, amount: 0.18 }}
              transition={{
                duration: 0.92,
                delay: idx * 0.09,
                ease: EASE_EDITORIAL,
              }}
              className={styles.catRowMotionWrap}
            >
              {cat.href ? (
                <Link href={cat.href} className={styles.catRowCard}>
                  <EditorialDepthCard
                    className={styles.catRowImgWrap}
                    glowColor="rgba(255, 224, 165, 0.24)"
                    maxTilt={3}
                  >
                    <Image
                      src={cat.image}
                      alt={cat.title}
                      fill
                      sizes="(max-width: 639px) 50vw, (max-width: 1080px) 33vw, 16vw"
                      loading="lazy"
                      className={styles.catRowImg}
                    />
                  </EditorialDepthCard>
                  <span className={styles.catRowLabel}>{cat.title}</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSelect(cat.category!)}
                  className={styles.catRowCard}
                >
                  <EditorialDepthCard
                    className={styles.catRowImgWrap}
                    glowColor="rgba(255, 224, 165, 0.24)"
                    maxTilt={3}
                  >
                    <Image
                      src={cat.image}
                      alt={cat.title}
                      fill
                      sizes="(max-width: 639px) 50vw, (max-width: 1080px) 33vw, 16vw"
                      loading="lazy"
                      className={styles.catRowImg}
                    />
                  </EditorialDepthCard>
                  <span className={styles.catRowLabel}>{cat.title}</span>
                </button>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default memo(ShopByCategories);
