import { memo, useCallback, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Heart, ShoppingCart } from 'lucide-react';
import { EASE_EDITORIAL } from '@/lib/motion';
import EditorialDepthCard from '@/components/ui/EditorialDepthCard';
import { useCart } from '@/context/CartContext';
import { useChecklist } from '@/context/ChecklistContext';
import { useToast } from '@/context/ToastContext';
import type { RenzenCatalogItem } from '@/data/renzenProducts';
import styles from '@/styles/RenzenLanding.module.css';

interface RenzenProductCardProps {
  product: RenzenCatalogItem;
}

/** Editorial product card matching Paramanna's 4-element layout in Renzen colors. */
function RenzenProductCard({ product }: RenzenProductCardProps) {
  const { addItem } = useCart();
  const { isInChecklist, toggleItem } = useChecklist();
  const { showToast } = useToast();
  const [justAddedToCart, setJustAddedToCart] = useState(false);

  const checklisted = isInChecklist(product.id);
  const isOutOfStock =
    product.inStock === false ||
    product.status === 'Out of Stock' ||
    (typeof product.stock === 'number' && product.stock <= 0);

  const handleAddToCart = useCallback(() => {
    if (isOutOfStock) return;
    addItem(product);
    setJustAddedToCart(true);
    showToast(`${product.name} added to cart`, <ShoppingCart size={15} color="#385E38" />);
    setTimeout(() => {
      setJustAddedToCart(false);
    }, 1250);
  }, [addItem, isOutOfStock, product, showToast]);

  const handleToggleChecklist = useCallback(() => {
    const added = toggleItem(product);
    showToast(
      added ? `${product.name} saved to checklist` : `${product.name} removed from checklist`,
      <Heart size={15} color="#385E38" fill={added ? '#385E38' : 'none'} />
    );
  }, [product, showToast, toggleItem]);

  return (
    <article className={styles.productCard}>
      <EditorialDepthCard
        className={styles.productImgBox}
        glowColor="rgba(218, 240, 210, 0.24)"
        maxTilt={3}
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 560px) 50vw, (max-width: 900px) 50vw, 30vw"
          loading="lazy"
          unoptimized
          className={styles.productImg}
        />

        <motion.button
          type="button"
          whileTap={{ scale: 0.88 }}
          transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
          className={`${styles.cardHeartBtn} ${checklisted ? styles.cardHeartBtnActive : ''}`}
          onClick={handleToggleChecklist}
          aria-label={
            checklisted
              ? `Remove ${product.name} from checklist`
              : `Save ${product.name} to checklist`
          }
          title={checklisted ? 'Saved in Checklist' : 'Save to Checklist'}
          aria-pressed={checklisted}
        >
          <AnimatePresence>
            {checklisted && (
              <motion.span
                key="pulse"
                aria-hidden="true"
                initial={{ scale: 0.7, opacity: 0.65 }}
                animate={{ scale: 1.75, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: '9999px',
                  border: '1.5px solid #385E38',
                  pointerEvents: 'none',
                }}
              />
            )}
          </AnimatePresence>
          <Heart
            size={15}
            strokeWidth={1.8}
            fill={checklisted ? 'currentColor' : 'none'}
          />
        </motion.button>
      </EditorialDepthCard>

      <h3 className={styles.productNameLine}>
        <strong className={styles.productNameBold}>{product.name}</strong>
        <span className={styles.productQtyBracket}>{` (${product.weight.trim()})`}</span>
      </h3>

      <p className={styles.productPriceLine}>
        {`₹${product.price.toLocaleString('en-IN')}`}
      </p>

      <motion.button
        type="button"
        whileTap={{ scale: 0.975 }}
        transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
        className={`${styles.cardActionBtn} ${styles.addToCartBtn} ${
          justAddedToCart ? styles.addToCartBtnAdded : ''
        }`}
        disabled={isOutOfStock}
        style={isOutOfStock ? { opacity: 0.55, cursor: 'not-allowed' } : undefined}
        onClick={handleAddToCart}
      >
        <AnimatePresence mode="wait" initial={false}>
          {isOutOfStock ? (
            <motion.span
              key="oos"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              Out of Stock
            </motion.span>
          ) : justAddedToCart ? (
            <motion.span
              key="added"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: EASE_EDITORIAL }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
            >
              Added <Check size={13} strokeWidth={2.2} />
            </motion.span>
          ) : (
            <motion.span
              key="idle"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: EASE_EDITORIAL }}
            >
              Add to Cart
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </article>
  );
}

export default memo(RenzenProductCard);
