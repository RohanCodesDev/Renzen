import { memo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { EASE_EDITORIAL } from '@/lib/motion';
import { COFFEE_COLLECTION_ITEMS, type RenzenCatalogItem } from '@/data/renzenProducts';
import Dock, { type DockItem } from '@/components/ui/dock';
import FadeInSection from '@/components/ui/FadeInSection';
import RenzenProductCard from './RenzenProductCard';
import styles from '@/styles/RenzenLanding.module.css';

interface OurCoffeeCollectionProps {
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  items?: RenzenCatalogItem[];
}

const CORE_COFFEE_DOCK_CATEGORIES = ['All', 'Single Origin', 'Cold Brew', 'Dark Roast', 'Espresso'];

/** Renzen Coffee section mirroring Paramanna's centered filter + editorial grid layout. */
function OurCoffeeCollection({
  activeCategory,
  onSelectCategory,
  searchQuery = '',
  onSearchChange,
  items = COFFEE_COLLECTION_ITEMS,
}: OurCoffeeCollectionProps) {
  const extraCategories = Array.from(
    new Set(
      items
        .map((item) => item.filterCategory)
        .filter((cat) => cat && !CORE_COFFEE_DOCK_CATEGORIES.includes(cat))
    )
  );
  const categories = [...CORE_COFFEE_DOCK_CATEGORIES, ...extraCategories];

  const dockItems: DockItem[] = categories.map((cat) => ({
    label: cat,
    value: cat,
    onClick: () => onSelectCategory(cat),
  }));

  const filteredProducts = items.filter((prod) => {
    if (activeCategory !== 'All' && prod.filterCategory !== activeCategory) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        prod.name.toLowerCase().includes(q) ||
        prod.filterCategory.toLowerCase().includes(q) ||
        prod.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleViewAll = () => {
    onSelectCategory('All');
    onSearchChange?.('');
    document.getElementById('coffee-collection')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="coffee-collection" className={styles.coffeeCollectionSection}>
      <div className={styles.container}>
        <FadeInSection className={styles.collectionHeaderRow}>
          <h2 className={styles.sectionHeading}>
            Our Coffee <span className={styles.headingAccent}>Collection</span>
          </h2>
          <p className={styles.sectionSubtitle}>
            Filter through small-batch single origins, slow-steeped cold brews, and monsoon estate roasts.
          </p>

          <div className={styles.collectionControls}>
            <Dock
              items={dockItems}
              activeValue={activeCategory}
              variant="renzen"
              layoutIdPrefix="coffee-collection-filter"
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
                  initial={{
                    opacity: 0,
                    x: -34,
                    clipPath: 'inset(0 28% 0 0 round 6px)',
                  }}
                  whileInView={{
                    opacity: 1,
                    x: 0,
                    clipPath: 'inset(0 0% 0 0 round 6px)',
                  }}
                  viewport={{ once: true, amount: 0.14 }}
                  exit={{ opacity: 0, x: 18 }}
                  transition={{
                    duration: 0.88,
                    delay: (idx % 3) * 0.11,
                    ease: EASE_EDITORIAL,
                  }}
                  className={styles.productCardMotionWrap}
                >
                  <RenzenProductCard product={prod} />
                </motion.div>
              ))}
            </AnimatePresence>
          </FadeInSection>
        ) : (
          <div className={styles.emptyFilterState}>
            <p>No coffees matched your current filter.</p>
          </div>
        )}

        <div className={styles.collectionFooterAction}>
          <button
            type="button"
            onClick={handleViewAll}
            className={styles.subtleViewAllBtn}
          >
            <span>View all coffees</span>
            <ArrowRight size={13} strokeWidth={1.6} />
          </button>
        </div>
      </div>
    </section>
  );
}

export default memo(OurCoffeeCollection);
