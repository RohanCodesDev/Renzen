import { useState } from 'react';
import Image from 'next/image';
import { Check, Heart, ShoppingCart } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useChecklist } from '@/context/ChecklistContext';
import { useToast } from '@/context/ToastContext';
import type { Product } from '@/types';
import styles from '@/styles/ParamannaHome.module.css';

export interface ParamannaProvision extends Product {
  weight: string;
}

interface ParamannaCardProps {
  product: ParamannaProvision;
}

export default function ParamannaCard({ product }: ParamannaCardProps) {
  const { addItem } = useCart();
  const { isInChecklist, toggleItem } = useChecklist();
  const { showToast } = useToast();
  const [justAddedToCart, setJustAddedToCart] = useState(false);

  const checklisted = isInChecklist(product.id);

  const handleAddToCart = () => {
    addItem(product);
    setJustAddedToCart(true);
    showToast(`${product.name} added to cart`, <ShoppingCart size={15} color="#9A5618" />);
    setTimeout(() => {
      setJustAddedToCart(false);
    }, 1500);
  };

  const handleToggleChecklist = () => {
    const added = toggleItem(product);
    showToast(
      added ? `${product.name} saved to checklist` : `${product.name} removed from checklist`,
      <Heart
        size={15}
        color="#9A5618"
        fill={added ? '#9A5618' : 'none'}
      />
    );
  };

  return (
    <article className={styles.productCard}>
      <div className={styles.productImgBox}>
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 560px) 100vw, (max-width: 900px) 50vw, 30vw"
          className={styles.productImg}
        />

        <button
          type="button"
          className={`${styles.cardHeartBtn} ${checklisted ? styles.cardHeartBtnActive : ''}`}
          onClick={handleToggleChecklist}
          aria-label={checklisted ? `Remove ${product.name} from checklist` : `Save ${product.name} to checklist`}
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

      <button
        type="button"
        className={`${styles.cardActionBtn} ${styles.addToCartBtn} ${
          justAddedToCart ? styles.addToCartBtnAdded : ''
        }`}
        onClick={handleAddToCart}
      >
        {justAddedToCart ? (
          <>
            <Check size={13} strokeWidth={2.2} /> Added to Cart
          </>
        ) : (
          'Add to Cart'
        )}
      </button>
    </article>
  );
}
