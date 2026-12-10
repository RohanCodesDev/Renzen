import { useState } from 'react';
import TopSearch from './TopSearch';
import HeroSection from './HeroSection';
import TrustStrip from './TrustStrip';
import ShopByCategories from './ShopByCategories';
import BestSelling from './BestSelling';
import RenzenBanner from './RenzenBanner';
import ParamannaFooter from './ParamannaFooter';
import styles from '@/styles/ParamannaHome.module.css';

export default function ParamannaHome() {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  return (
    <div className={styles.wrapper}>
      <TopSearch
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSelectCategory={setActiveCategory}
      />

      <main>
        <div className={styles.heroFold}>
          <HeroSection />
          <TrustStrip />
        </div>
        <ShopByCategories onSelectCategory={setActiveCategory} />
        <BestSelling
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        <RenzenBanner />
      </main>

      <ParamannaFooter onSelectCategory={setActiveCategory} />
    </div>
  );
}
