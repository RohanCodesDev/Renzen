import { useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ListChecks, ShoppingCart, Trash2, X } from 'lucide-react';
import { EASE_EDITORIAL } from '@/lib/motion';
import { useChecklist } from '@/context/ChecklistContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import styles from './ChecklistDrawer.module.css';

export default function ChecklistDrawer() {
  const { items, totalCount, isOpen, closeChecklist, removeItem, clearChecklist } = useChecklist();
  const { addItem, openCart } = useCart();
  const { showToast } = useToast();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeChecklist();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeChecklist]);

  const handleMoveToCart = (itemId: number) => {
    const product = items.find((i) => i.id === itemId);
    if (!product) return;
    addItem(product);
    removeItem(itemId);
    showToast(`${product.name} moved to cart`, <ShoppingCart size={15} color="#9A5618" />);
  };

  const handleMoveAllToCart = () => {
    if (items.length === 0) return;
    items.forEach((item) => addItem(item));
    clearChecklist();
    closeChecklist();
    openCart();
    showToast('All checklist items added to cart', <ShoppingCart size={15} color="#9A5618" />);
  };

  return (
    <>
      <div
        className={`${styles.backdrop} ${isOpen ? styles.backdropVisible : ''}`}
        onClick={closeChecklist}
        aria-hidden="true"
      />

      <aside
        className={`${styles.drawer} ${isOpen ? styles.drawerOpen : ''}`}
        role="dialog"
        aria-modal={isOpen}
        aria-hidden={!isOpen}
        aria-label="Pantry Checklist"
      >
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <span className={styles.headerIcon}>
              <ListChecks size={19} strokeWidth={1.7} />
            </span>
            <div>
              <h2 className={styles.headerTitle}>Your Checklist</h2>
              <span className={styles.headerSub}>Saved Pantry List</span>
            </div>
            {totalCount > 0 && <span className={styles.headerCount}>{totalCount}</span>}
          </div>

          <button type="button" className={styles.closeBtn} onClick={closeChecklist} aria-label="Close checklist">
            <X size={19} strokeWidth={1.8} />
          </button>
        </div>

        <div className={styles.items}>
          {items.length === 0 ? (
            <div className={styles.empty}>
              <ListChecks size={40} strokeWidth={1.3} className={styles.emptyIcon} />
              <p className={styles.emptyTitle}>Your checklist is empty</p>
              <p className={styles.emptySubtitle}>
                Save pantry essentials while browsing to organize your kitchen restock.
              </p>
            </div>
          ) : (
            items.map((item, idx) => (
              <motion.div
                key={item.id}
                className={styles.item}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: isOpen ? 1 : 0, x: isOpen ? 0 : 14 }}
                transition={{
                  duration: 0.3,
                  delay: isOpen ? idx * 0.04 : 0,
                  ease: EASE_EDITORIAL,
                }}
              >
                <div className={styles.itemImg}>
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="68px"
                    className={styles.itemImgEl}
                  />
                </div>

                <div className={styles.itemInfo}>
                  <h3 className={styles.itemName}>
                    <strong>{item.name}</strong>{' '}
                    {item.weight ? <span className={styles.itemWeight}>({item.weight})</span> : null}
                  </h3>
                  <span className={styles.itemPrice}>₹{item.price.toLocaleString('en-IN')}</span>
                </div>

                <div className={styles.itemActions}>
                  <button
                    type="button"
                    className={styles.moveBtn}
                    onClick={() => handleMoveToCart(item.id)}
                  >
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.name} from checklist`}
                  >
                    <Trash2 size={14} strokeWidth={1.7} />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className={styles.footer}>
            <button type="button" className={styles.primaryFooterBtn} onClick={handleMoveAllToCart}>
              Add All to Cart ({totalCount})
            </button>
            <button type="button" className={styles.secondaryFooterBtn} onClick={clearChecklist}>
              Clear Checklist
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
