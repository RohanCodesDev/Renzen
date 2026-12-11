import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { EASE_EDITORIAL } from '@/lib/motion';
import { COFFEE_COLLECTION_ITEMS } from '@/data/renzenProducts';
import Dock, { type DockItem } from '@/components/ui/dock';
import FadeInSection from '@/components/ui/FadeInSection';
import RenzenProductCard from './RenzenProductCard';
import styles from '@/styles/RenzenLanding.module.css';

interface OurCoffeeCollectionProps {
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
}

const COFFEE_DOCK_CATEGORIES = ['All', 'Single Origin', 'Cold Brew', 'Dark Roast', 'Espresso'];

/** Renzen Coffee section mirroring Paramanna's centered filter + editorial grid layout. */
export default function OurCoffeeCollection({
  activeCategory,
  onSelectCategory,
  searchQuery = '',
  onSearchChange,
}: OurCoffeeCollectionProps) {
  const dockItems: DockItem[] = COFFEE_DOCK_CATEGORIES.map((cat) => ({
    label: cat,
    value: cat,
    onClick: () => onSelectCategory(cat),
  }));

  const filteredProducts = COFFEE_COLLECTION_ITEMS.filter((prod) => {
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
              {filteredProducts.map((prod) => (
                <motion.div
                  key={prod.id}
                  layout
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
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
