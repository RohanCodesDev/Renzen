import Image from 'next/image';
import Link from 'next/link';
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

export default function ShopByCategories({ onSelectCategory }: ShopByCategoriesProps) {
  const handleSelect = (category: string) => {
    onSelectCategory?.(category);
    document.getElementById('provisions')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="categories" className={styles.shopCategoriesSection}>
      <div className={styles.container}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionHeading}>
            Shop by <span className={styles.headingAccent}>Category</span>
          </h2>
          <p className={styles.sectionSubtitle}>
            Explore pure pantry essentials organized by daily culinary craft.
          </p>
        </div>

        <div className={styles.categorySingleRow}>
          {CATEGORY_CARDS.map((cat) =>
            cat.href ? (
              <Link key={cat.title} href={cat.href} className={styles.catRowCard}>
                <div className={styles.catRowImgWrap}>
                  <Image
                    src={cat.image}
                    alt={cat.title}
                    fill
                    sizes="(max-width: 960px) 180px, 16vw"
                    className={styles.catRowImg}
                  />
                </div>
                <span className={styles.catRowLabel}>{cat.title}</span>
              </Link>
            ) : (
              <button
                key={cat.title}
                type="button"
                onClick={() => handleSelect(cat.category!)}
                className={styles.catRowCard}
              >
                <div className={styles.catRowImgWrap}>
                  <Image
                    src={cat.image}
                    alt={cat.title}
                    fill
                    sizes="(max-width: 960px) 180px, 16vw"
                    className={styles.catRowImg}
                  />
                </div>
                <span className={styles.catRowLabel}>{cat.title}</span>
              </button>
            )
          )}
        </div>
      </div>
    </section>
  );
}
