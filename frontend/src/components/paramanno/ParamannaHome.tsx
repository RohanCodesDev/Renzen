import { memo, useState } from 'react';
import dynamic from 'next/dynamic';
import TopSearch from './TopSearch';
import HeroSection from './HeroSection';
import TrustStrip from './TrustStrip';
import styles from '@/styles/ParamannaHome.module.css';

const ShopByCategories = dynamic(() => import('./ShopByCategories'));
const BestSelling = dynamic(() => import('./BestSelling'));
const RenzenBanner = dynamic(() => import('./RenzenBanner'));
const ParamannaFooter = dynamic(() => import('./ParamannaFooter'));

function ParamannaHome() {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  return (
    <div className={styles.wrapper}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <TopSearch
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSelectCategory={setActiveCategory}
      />

      <main id="main-content">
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

export default memo(ParamannaHome);
