import { useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Check, Heart, ShoppingCart } from 'lucide-react';
import { EASE_EDITORIAL } from '@/lib/motion';
import { useCart } from '@/context/CartContext';
import { useChecklist } from '@/context/ChecklistContext';
import { useToast } from '@/context/ToastContext';
import type { RenzenCatalogItem } from '@/data/renzenProducts';
import styles from '@/styles/RenzenLanding.module.css';

interface RenzenProductCardProps {
  product: RenzenCatalogItem;
}

/** Editorial product card matching Paramanna's 4-element layout in Renzen colors. */
export default function RenzenProductCard({ product }: RenzenProductCardProps) {
  const { addItem } = useCart();
  const { isInChecklist, toggleItem } = useChecklist();
  const { showToast } = useToast();
  const [justAddedToCart, setJustAddedToCart] = useState(false);

  const checklisted = isInChecklist(product.id);

  const handleAddToCart = () => {
    addItem(product);
    setJustAddedToCart(true);
    showToast(`${product.name} added to cart`, <ShoppingCart size={15} color="#385E38" />);
    setTimeout(() => {
      setJustAddedToCart(false);
    }, 1200);
  };

  const handleToggleChecklist = () => {
    const added = toggleItem(product);
    showToast(
      added ? `${product.name} saved to checklist` : `${product.name} removed from checklist`,
      <Heart size={15} color="#385E38" fill={added ? '#385E38' : 'none'} />
    );
  };

  return (
    <article className={styles.productCard}>
      <div className={styles.productImgBox}>
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 560px) 50vw, (max-width: 900px) 50vw, 30vw"
          loading="lazy"
          className={styles.productImg}
        />

        <button
          type="button"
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
          <Heart
            size={15}
            strokeWidth={1.8}
            fill={checklisted ? 'currentColor' : 'none'}
          />
        </button>
      </div>

      <h3 className={styles.productNameLine}>
        <strong className={styles.productNameBold}>{product.name}</strong>
        <span className={styles.productQtyBracket}>{` (${product.weight.trim()})`}</span>
      </h3>

      <p className={styles.productPriceLine}>
        {`₹${product.price.toLocaleString('en-IN')}`}
      </p>

      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
        className={`${styles.cardActionBtn} ${styles.addToCartBtn} ${
          justAddedToCart ? styles.addToCartBtnAdded : ''
        }`}
        onClick={handleAddToCart}
      >
        {justAddedToCart ? (
          <>
            Added <Check size={13} strokeWidth={2.2} />
          </>
        ) : (
          'Add to Cart'
        )}
      </motion.button>
    </article>
  );
}
