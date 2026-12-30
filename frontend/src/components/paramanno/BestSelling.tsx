import { memo, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { EASE_EDITORIAL } from '@/lib/motion';
import { fetchCatalogProducts } from '@/lib/productCache';
import FadeInSection from '@/components/ui/FadeInSection';
import ParamannaCard, { type ParamannaProvision } from './ParamannaCard';
import PantryCategoryDock from './PantryCategoryDock';
import type { DbProductRecord } from '@/data/renzenProducts';
import styles from '@/styles/ParamannaHome.module.css';

interface BestSellingProps {
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
}

const PROVISIONS: ParamannaProvision[] = [
  {
    id: 301,
    brand: 'paramanno',
    name: 'Cultured Buffalo Bilona Ghee',
    subtitle: 'Creamy, aromatic bilona-churned ghee from free-grazing Saurashtra herds',
    price: 1180,
    weight: '500 ml',
    image: 'https://images.unsplash.com/photo-1631438420064-8f1b2b52b2e6?w=800&q=85',
    category: 'Ghee',
  },
  {
    id: 302,
    brand: 'paramanno',
    name: 'Jamun Blossom Raw Honey',
    subtitle: 'Dark amber forest nectar with subtle astringent wild berry notes',
    price: 580,
    weight: '400 g',
    image: 'https://images.unsplash.com/photo-1568657704598-602700bd9694?w=800&q=85',
    category: 'Honey',
  },
  {
    id: 303,
    brand: 'paramanno',
    name: 'Roasted Flax & Pumpkin Mix',
    subtitle: 'Lightly sun-cured omega-rich heirloom seeds for daily nourishment',
    price: 380,
    weight: '300 g',
    image: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?w=800&q=85',
    category: 'Seeds',
  },
  {
    id: 304,
    brand: 'paramanno',
    name: 'Cold-Pressed Groundnut Oil',
    subtitle: 'Traditional wooden-pressed unrefined peanut oil from Saurashtra farms',
    price: 540,
    weight: '1 L',
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=800&q=85',
    category: 'Oils',
  },
  {
    id: 305,
    brand: 'paramanno',
    name: 'White Sesame Kohlu Oil',
    subtitle: 'Slow-pressed sweet til oil bottled unbleached in dark glass',
    price: 460,
    weight: '500 ml',
    image: 'https://images.unsplash.com/photo-1620706857370-e1b9770e8bb1?w=800&q=85',
    category: 'Oils',
  },
  {
    id: 306,
    brand: 'paramanno',
    name: 'Malabar Whole Black Pepper',
    subtitle: 'Single-estate sun-dried tellicherry peppercorns rich in piperine',
    price: 410,
    weight: '150 g',
    image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800&q=85',
    category: 'Spices',
  },
  {
    id: 307,
    brand: 'paramanno',
    name: 'Heirloom Foxtail Millet',
    subtitle: 'Unpolished ancient grain dryland-farmed without synthetic inputs',
    price: 290,
    weight: '500 g',
    image: 'https://images.unsplash.com/photo-1543362906-acfc16c67564?w=800&q=80',
    category: 'Millets',
  },
];

const CORE_CATEGORIES = ['Seeds', 'Ghee', 'Honey', 'Millets', 'Spices'];
const PANTRY_SUBCATS = ['Ghee', 'Honey', 'Seeds', 'Millets', 'Spices', 'Oils', 'Others'];

function mapDbProductToProvision(db: DbProductRecord): ParamannaProvision {
  const subtitleText = (db.subtitle || '').trim();
  const weightMatch = subtitleText.match(/\(([^)]+)\)\s*$/);
  const resolvedCategory =
    db.category === 'Organic' || db.category === 'Pantry'
      ? (db.subCategory || 'Others').trim()
      : db.category.trim();

  return {
    id: db.id,
    brand: 'paramanno',
    name: db.name,
    subtitle: subtitleText,
    price: Number(db.price) || 0,
    originalPrice: db.originalPrice ?? undefined,
    image: db.image,
    weight: weightMatch ? weightMatch[1].trim() : '250 g',
    category: resolvedCategory,
    subCategory: db.subCategory ?? undefined,
    stock: db.stock,
    status: db.status ?? undefined,
    inStock: db.status !== 'Out of Stock' && (db.stock === undefined || db.stock > 0),
  };
}

function BestSelling({
  activeCategory,
  onSelectCategory,
  searchQuery = '',
  onSearchChange,
}: BestSellingProps) {
  const [dbProvisions, setDbProvisions] = useState<ParamannaProvision[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchCatalogProducts().then((data) => {
      if (cancelled || !data) return;
      const pantryItems = data
        .filter((item) => {
          const st = (item.status || '').trim();
          if (st === 'Hidden' || st === 'Archived') return false;
          const cat = (item.category || '').trim();
          return cat === 'Organic' || cat === 'Pantry' || PANTRY_SUBCATS.includes(cat);
        })
        .map(mapDbProductToProvision);
      if (pantryItems.length > 0) {
        setDbProvisions(pantryItems);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const catalog = useMemo(
    () => (dbProvisions && dbProvisions.length > 0 ? dbProvisions : PROVISIONS),
    [dbProvisions]
  );

  const filteredProducts = useMemo(
    () =>
      catalog.filter((prod) => {
        if (activeCategory === 'Others') {
          if (CORE_CATEGORIES.includes(prod.category)) return false;
        } else if (activeCategory !== 'All' && prod.category !== activeCategory) {
          return false;
        }

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          return (
            prod.name.toLowerCase().includes(q) ||
            prod.category.toLowerCase().includes(q)
          );
        }
        return true;
      }),
    [catalog, activeCategory, searchQuery]
  );

  const handleViewAll = () => {
    onSelectCategory('All');
    onSearchChange?.('');
    document.getElementById('provisions')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="provisions" className={styles.bestSellingSection}>
      <div className={styles.container}>
        <FadeInSection className={styles.pantryHeaderRow}>
          <h2 className={styles.sectionHeading}>
            Our <span className={styles.headingAccent}>Pantry</span>
          </h2>
          <p className={styles.sectionSubtitle}>
            Filter through our curated collection of unrefined oils, raw honeys, seeds, and spices.
          </p>

          <div className={styles.pantryControlsRight}>
            <PantryCategoryDock
              activeCategory={activeCategory}
              onSelectCategory={onSelectCategory}
            />
          </div>

          {searchQuery.trim() ? (
            <div className={styles.activeQueryChip}>
              <span>Searching: &ldquo;{searchQuery}&rdquo;</span>
              <button
                type="button"
                onClick={() => onSearchChange?.('')}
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
              {filteredProducts.map((prod, idx) => (
                <motion.div
                  key={prod.id}
                  layout
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true, amount: 0.12 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 0.62,
                    delay: (idx % 3) * 0.045,
                    ease: EASE_EDITORIAL,
                  }}
                  className={styles.productCardMotionWrap}
                >
                  <ParamannaCard product={prod} />
                </motion.div>
              ))}
            </AnimatePresence>
          </FadeInSection>
        ) : (
          <div className={styles.emptyFilterState}>
            <p>No provisions matched your current filter.</p>
          </div>
        )}

        <div className={styles.pantryFooterAction}>
          <button
            type="button"
            onClick={handleViewAll}
            className={styles.subtleViewAllBtn}
          >
            <span>View all products</span>
            <ArrowRight size={13} strokeWidth={1.6} />
          </button>
        </div>
      </div>
    </section>
  );
}

export default memo(BestSelling);
