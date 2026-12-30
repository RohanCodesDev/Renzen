import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import EditorialDepthCard from '@/components/ui/EditorialDepthCard';
import FadeInSection from '@/components/ui/FadeInSection';
import styles from '@/styles/ParamannaHome.module.css';

const RENZEN_BENTO_ITEMS = [
  {
    src: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=900&q=85',
    alt: 'Single-Origin Loose-Leaf Tea',
    tileClass: styles.bentoTall,
    sizes: '(max-width: 767px) 50vw, 24vw',
  },
  {
    src: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=85',
    alt: 'Specialty Hand-Poured Coffee',
    tileClass: styles.bentoTopRight,
    sizes: '(max-width: 767px) 50vw, 24vw',
  },
  {
    src: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=800&q=85',
    alt: 'Ceremonial Uji Matcha',
    tileClass: styles.bentoMidRight,
    sizes: '(max-width: 767px) 50vw, 24vw',
  },
  {
    src: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=900&q=85',
    alt: 'Small-Batch Roasted Coffee Beans',
    tileClass: styles.bentoBottomWide,
    sizes: '(max-width: 767px) 66vw, 32vw',
  },
  {
    src: 'https://images.unsplash.com/photo-1594631252845-29fc4cc8c2a1?w=700&q=85',
    alt: 'Artisanal Botanical Tisanes',
    tileClass: styles.bentoBottomCorner,
    sizes: '(max-width: 767px) 34vw, 16vw',
  },
];

export default function RenzenBanner() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const bentoParallaxY = useTransform(scrollYProgress, [0, 1], [-12, 12]);

  return (
    <section ref={sectionRef} className={styles.renzenBannerSection}>
      <div className={styles.renzenSplit}>
        {/* Left: Asymmetric Coffee & Tea Bento Grid with Soft Scroll Parallax */}
        <motion.div
          style={{ y: bentoParallaxY }}
          className={styles.heroBento}
          aria-label="Featured Renzen Teas and Coffees"
        >
          {RENZEN_BENTO_ITEMS.map((item) => (
            <div key={item.alt} className={item.tileClass}>
              <EditorialDepthCard
                className={styles.bentoTileDepth}
                glowColor="rgba(255, 224, 165, 0.28)"
                maxTilt={3.5}
              >
                <Link
                  href="/renzen"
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

        {/* Right: Editorial Statement, Generic Description & Single Action */}
        <FadeInSection className={styles.renzenContentCol} delay={0.08}>
          <h2 className={styles.renzenLeadTitle}>
            Looking For Teas or Coffees?
            <br />
            <span className={styles.renzenLeadAccent}>We have you covered</span>
          </h2>

          <p className={styles.renzenBannerDesc}>
            Discover our curated collection of single-origin teas, ceremonial
            matcha, and small-batch specialty coffees crafted for everyday
            rituals.
          </p>

          <div className={styles.heroCtasRow}>
            <Link href="/renzen" className={styles.renzenBannerBtn}>
              Explore Renzen <ArrowRight size={15} strokeWidth={1.6} />
            </Link>
          </div>
        </FadeInSection>
      </div>
    </section>
  );
}
