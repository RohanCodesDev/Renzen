import ParamannaCard, { type ParamannaProvision } from './ParamannaCard';
import styles from '@/styles/ParamannaHome.module.css';

const BEST_SELLERS: ParamannaProvision[] = [
  {
    id: 201,
    brand: 'paramanno',
    name: 'Vedic A2 Gir Cow Ghee',
    subtitle: 'Cultured whole milk curd churned in wooden bilonas over woodfire',
    price: 1450,
    weight: '500 ml',
    image: 'https://images.unsplash.com/photo-1631438420064-8f1b2b52b2e6?w=800&q=85',
    category: 'Ghee',
  },
  {
    id: 202,
    brand: 'paramanno',
    name: 'Wild Forest Raw Honey',
    subtitle: 'Unheated wild blossom nectar ethically harvested by Toda stewards',
    price: 520,
    weight: '400 g',
    image: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=800&q=85',
    category: 'Honey',
  },
  {
    id: 203,
    brand: 'paramanno',
    name: 'Organic Superfood Seeds Trio',
    subtitle: 'Unroasted chia, golden flax, and heirloom pumpkin seeds',
    price: 440,
    weight: '350 g',
    image: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?w=800&q=85',
    category: 'Seeds',
  },
  {
    id: 204,
    brand: 'paramanno',
    name: 'Kashmiri Mongra Saffron',
    subtitle: 'All-red saffron stigmas handpicked at daybreak in Pampore',
    price: 850,
    weight: '1 g',
    image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800&q=85',
    category: 'Spices',
  },
  {
    id: 205,
    brand: 'paramanno',
    name: 'Wood-Churned Mustard Oil',
    subtitle: 'Slow-pressed in traditional wooden kohlus at ambient temperature',
    price: 360,
    weight: '500 ml',
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=800&q=85',
    category: 'Oils',
  },
  {
    id: 206,
    brand: 'paramanno',
    name: 'Lakadong Heirloom Turmeric',
    subtitle: 'Sun-cured golden rhizomes stone-milled in small batches',
    price: 390,
    weight: '200 g',
    image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=800&q=85',
    category: 'Spices',
  },
];

export default function OurBestSellers() {
  return (
    <section id="bestsellers" className={styles.bestSellersSection}>
      <div className={styles.container}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionHeading}>
            Our Best <span className={styles.headingAccent}>Sellers</span>
          </h2>
          <p className={styles.sectionSubtitle}>
            Small-batch kitchen favorites, crafted slow from single-origin Indian harvests.
          </p>
          <a href="#provisions" className={styles.sectionActionLink}>
            Explore Full Pantry
          </a>
        </div>

        <div className={styles.productGrid}>
          {BEST_SELLERS.map((prod) => (
            <ParamannaCard key={prod.id} product={prod} />
          ))}
        </div>
      </div>
    </section>
  );
}
