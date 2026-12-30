import { Product } from '@/types';

export type { Product };

export const RENZEN_PRODUCTS: Product[] = [
  {
    id: 101,
    brand: 'renzen',
    name: 'Darjeeling First Flush (Spring Pluck)',
    subtitle: 'Crisp floral aroma with champagne muscatel finish',
    price: 499,
    originalPrice: 650,
    image: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=700&q=80',
    hoverImage: 'https://images.unsplash.com/photo-1576092762791-dd9e2220d9f4?w=700&q=80',
    badge: 'Bestseller',
    badgeType: 'matcha',
    category: 'Tea',
    subCategory: 'First Flush',
    rating: 4.9,
    reviewsCount: 142,
    tags: ['Organic', 'Single Estate', 'Spring 2025'],
    flavorNotes: ['Muscatel Grape', 'White Peach', 'Mountain Spring'],
    origin: 'Darjeeling, West Bengal',
    description: 'Harvested during the first spring plucking at 6,500ft altitude. Unoxidized green edges give a light golden liqueur with brisk, champagne-like floral sweetness.'
  },
  {
    id: 102,
    brand: 'renzen',
    name: 'Ceremonial Grade Uji Matcha',
    subtitle: 'Stone-ground, shade-grown first harvest leaves',
    price: 899,
    originalPrice: 1199,
    image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=700&q=80',
    hoverImage: 'https://images.unsplash.com/photo-1582787019808-01e4a2c5a2c9?w=700&q=80',
    badge: 'Fresh Drop',
    badgeType: 'matcha',
    category: 'Matcha',
    subCategory: 'Ceremonial',
    rating: 5.0,
    reviewsCount: 98,
    tags: ['Stone Ground', 'Zero Bitterness', 'Superfood'],
    flavorNotes: ['Rich Umami', 'Creamy Sweet Grass', 'Velvety Finish'],
    origin: 'Uji, Kyoto, Japan',
    description: 'Vibrant neon green ceremonial matcha. Shade-grown for 30 days before harvest to maximize L-Theanine and chlorophyll. Delivers steady, sustained calm energy.'
  },
  {
    id: 103,
    brand: 'renzen',
    name: 'Ethiopian Yirgacheffe Single Origin',
    subtitle: 'Bright citrus clarity with sweet blueberry undertones',
    price: 649,
    originalPrice: 799,
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=700&q=80',
    hoverImage: 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=700&q=80',
    badge: 'Light Roast',
    badgeType: 'orange',
    category: 'Coffee',
    subCategory: 'Single Origin',
    rating: 4.8,
    reviewsCount: 76,
    tags: ['100% Arabica', 'Washed Process', 'Altitude 2000m'],
    flavorNotes: ['Bergamot', 'Blueberry', 'Wild Honey'],
    origin: 'Yirgacheffe, Ethiopia',
    description: 'Grown on smallholder heirloom garden plots. Lightly roasted to accentuate jasmine floral aromatics and sparkling Meyer lemon acidity.'
  },
  {
    id: 104,
    brand: 'renzen',
    name: 'Artisan Cold Brew Concentrate (16-Hour)',
    subtitle: 'Ultra-smooth, zero-bitterness concentrated brew',
    price: 499,
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700&q=80',
    hoverImage: 'https://images.unsplash.com/photo-1517701550927-30cfcb64ac45?w=700&q=80',
    badge: 'Fan Fav',
    badgeType: 'orange',
    category: 'Coffee',
    subCategory: 'Cold Brew',
    rating: 4.9,
    reviewsCount: 210,
    tags: ['Ready to Mix', 'Low Acid', 'Natural Sweetness'],
    flavorNotes: ['Dark Chocolate', 'Molasses', 'Nutty Toffee'],
    origin: 'Chikmagalur, Karnataka',
    description: 'Slow cold-water steeped for 16 hours from single-origin Arabica. Yields 6 cups of refreshing, chocolatey goodness.'
  },
  {
    id: 105,
    brand: 'renzen',
    name: 'Kashmiri Kahwa Green Reserve',
    subtitle: 'Spiced green tea infused with whole saffron & almonds',
    price: 549,
    originalPrice: 699,
    image: 'https://images.unsplash.com/photo-1594631252845-29fc4cc8c2a1?w=700&q=80',
    hoverImage: 'https://images.unsplash.com/photo-1576092762791-dd9e2220d9f4?w=700&q=80',
    badge: 'Royal Blend',
    badgeType: 'cream',
    category: 'Tea',
    subCategory: 'Spiced Blend',
    rating: 4.9,
    reviewsCount: 115,
    tags: ['Kashmiri Saffron', 'Green Cardamom', 'Almond Flakes'],
    flavorNotes: ['Sweet Saffron', 'Green Cardamom', 'Roasted Almond'],
    origin: 'Pampore, Kashmir',
    description: 'Traditional Kashmiri warming tea crafted with whole green tea leaves, real saffron stigmas, cinnamon bark, and slivered almonds.'
  },
  {
    id: 106,
    brand: 'renzen',
    name: 'Malabar Monsoon Arabica Dark Roast',
    subtitle: 'Low acidity, heavy crema with spicy smoky notes',
    price: 599,
    image: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=700&q=80',
    hoverImage: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=700&q=80',
    badge: 'Monsooned',
    badgeType: 'orange',
    category: 'Coffee',
    subCategory: 'Dark Roast',
    rating: 4.8,
    reviewsCount: 88,
    tags: ['Specialty Coffee', 'South Indian', 'Espresso Ready'],
    flavorNotes: ['Tobacco Leaf', 'Earthy Dark Cacao', 'Spiced Oak'],
    origin: 'Malabar Coast, Kerala',
    description: 'Exposed to monsoon winds in open warehouses for months, giving the beans a distinctive golden hue and unique, velvety body.'
  }
];

export interface RenzenCatalogItem extends Product {
  weight: string;
  filterCategory: string;
}

export interface DbProductRecord {
  id: number;
  name: string;
  subtitle?: string | null;
  price: number;
  originalPrice?: number | null;
  image: string;
  badge?: string | null;
  badgeType?: 'matcha' | 'orange' | 'cream' | null;
  category: string;
  subCategory?: string | null;
  stock?: number;
  status?: string | null;
}

const CORE_TEA_FILTERS = ['First Flush', 'Matcha', 'Green Tea', 'Spiced & Floral'];
const CORE_COFFEE_FILTERS = ['Single Origin', 'Cold Brew', 'Dark Roast', 'Espresso'];

function resolveTeaFilterCategory(category: string, subCategory?: string | null): string {
  const raw = (subCategory || '').trim();
  if (CORE_TEA_FILTERS.includes(raw)) return raw;
  const lower = `${category} ${raw}`.toLowerCase();
  if (lower.includes('matcha') || lower.includes('ceremonial')) return 'Matcha';
  if (lower.includes('green')) return 'Green Tea';
  if (
    lower.includes('spiced') ||
    lower.includes('floral') ||
    lower.includes('fruity') ||
    lower.includes('kahwa') ||
    lower.includes('botanical')
  ) {
    return 'Spiced & Floral';
  }
  if (lower.includes('first') || lower.includes('second') || lower.includes('autumn') || lower.includes('flush')) {
    return 'First Flush';
  }
  return raw || 'First Flush';
}

function resolveCoffeeFilterCategory(subCategory?: string | null): string {
  const raw = (subCategory || '').trim();
  if (CORE_COFFEE_FILTERS.includes(raw)) return raw;
  const lower = raw.toLowerCase();
  if (lower.includes('cold')) return 'Cold Brew';
  if (lower.includes('dark') || lower.includes('monsoon')) return 'Dark Roast';
  if (lower.includes('espresso')) return 'Espresso';
  if (lower.includes('single') || lower.includes('origin')) return 'Single Origin';
  return raw || 'Single Origin';
}

function extractWeightAndSubtitle(subtitle?: string | null, fallbackWeight = '100 g'): string {
  const text = (subtitle || '').trim();
  const match = text.match(/\(([^)]+)\)\s*$/);
  return match ? match[1].trim() : fallbackWeight;
}

export function mapDbProductToRenzenItem(db: DbProductRecord): RenzenCatalogItem {
  const isCoffee = db.category.trim().toLowerCase() === 'coffee';
  const defaultWeight = isCoffee ? '250 g' : db.category.trim().toLowerCase() === 'matcha' ? '50 g' : '100 g';
  return {
    id: db.id,
    brand: 'renzen',
    name: db.name,
    subtitle: db.subtitle || '',
    price: Number(db.price) || 0,
    originalPrice: db.originalPrice ?? undefined,
    image: db.image,
    badge: db.badge ?? undefined,
    badgeType: db.badgeType ?? undefined,
    category: db.category,
    subCategory: db.subCategory ?? undefined,
    stock: db.stock,
    status: db.status ?? undefined,
    inStock: db.status !== 'Out of Stock' && (db.stock === undefined || db.stock > 0),
    weight: extractWeightAndSubtitle(db.subtitle, defaultWeight),
    filterCategory: isCoffee
      ? resolveCoffeeFilterCategory(db.subCategory)
      : resolveTeaFilterCategory(db.category, db.subCategory),
  };
}

export function splitRenzenCatalogFromDb(dbProducts: DbProductRecord[]): {
  teaItems: RenzenCatalogItem[];
  coffeeItems: RenzenCatalogItem[];
} {
  const teaItems: RenzenCatalogItem[] = [];
  const coffeeItems: RenzenCatalogItem[] = [];

  for (const prod of dbProducts) {
    const st = (prod.status || '').trim();
    if (st === 'Hidden' || st === 'Archived') continue;
    const cat = (prod.category || '').trim().toLowerCase();
    if (cat === 'tea' || cat === 'matcha') {
      teaItems.push(mapDbProductToRenzenItem(prod));
    } else if (cat === 'coffee') {
      coffeeItems.push(mapDbProductToRenzenItem(prod));
    }
  }

  return { teaItems, coffeeItems };
}

export const TEA_PALETTE_ITEMS: RenzenCatalogItem[] = [
  {
    id: 101,
    brand: 'renzen',
    name: 'Darjeeling First Flush',
    subtitle: 'Crisp floral aroma with champagne muscatel finish',
    price: 499,
    weight: '100 g',
    image: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=800&q=85',
    category: 'Tea',
    subCategory: 'First Flush',
    filterCategory: 'First Flush',
  },
  {
    id: 102,
    brand: 'renzen',
    name: 'Ceremonial Grade Uji Matcha',
    subtitle: 'Stone-ground, shade-grown first harvest leaves',
    price: 899,
    weight: '50 g',
    image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=800&q=85',
    category: 'Matcha',
    subCategory: 'Ceremonial',
    filterCategory: 'Matcha',
  },
  {
    id: 105,
    brand: 'renzen',
    name: 'Kashmiri Kahwa Green Reserve',
    subtitle: 'Spiced green tea infused with whole saffron & almonds',
    price: 549,
    weight: '100 g',
    image: 'https://images.unsplash.com/photo-1594631252845-29fc4cc8c2a1?w=800&q=85',
    category: 'Tea',
    subCategory: 'Spiced Blend',
    filterCategory: 'Spiced & Floral',
  },
  {
    id: 107,
    brand: 'renzen',
    name: 'Second Flush Muscatel Reserve',
    subtitle: 'Rich summer harvest with deep amber notes and mellow body',
    price: 579,
    weight: '100 g',
    image: 'https://images.unsplash.com/photo-1576092762791-dd9e2220d9f4?w=800&q=85',
    category: 'Tea',
    subCategory: 'Second Flush',
    filterCategory: 'First Flush',
  },
  {
    id: 108,
    brand: 'renzen',
    name: 'Himalayan Emerald Green Tea',
    subtitle: 'Fresh unoxidized high-altitude leaves with clean vegetal clarity',
    price: 399,
    weight: '100 g',
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800&q=85',
    category: 'Tea',
    subCategory: 'Green Tea',
    filterCategory: 'Green Tea',
  },
  {
    id: 109,
    brand: 'renzen',
    name: 'Rose & Hibiscus Infusion',
    subtitle: 'Caffeine-free botanical blend with fragrant petals and tart berries',
    price: 479,
    weight: '80 g',
    image: 'https://images.unsplash.com/photo-1558160074-4d7d8bdf4256?w=800&q=85',
    category: 'Tea',
    subCategory: 'Botanical',
    filterCategory: 'Spiced & Floral',
  },
];

export const COFFEE_COLLECTION_ITEMS: RenzenCatalogItem[] = [
  {
    id: 103,
    brand: 'renzen',
    name: 'Ethiopian Yirgacheffe',
    subtitle: 'Bright citrus clarity with sweet blueberry undertones',
    price: 649,
    weight: '250 g',
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=85',
    category: 'Coffee',
    subCategory: 'Single Origin',
    filterCategory: 'Single Origin',
  },
  {
    id: 104,
    brand: 'renzen',
    name: 'Artisan Cold Brew Concentrate',
    subtitle: 'Slow 16-hour steeped extract with dark cacao notes',
    price: 499,
    weight: '500 ml',
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=800&q=85',
    category: 'Coffee',
    subCategory: 'Cold Brew',
    filterCategory: 'Cold Brew',
  },
  {
    id: 106,
    brand: 'renzen',
    name: 'Malabar Monsoon Dark Roast',
    subtitle: 'Low acidity, heavy crema with spicy smoky oak warmth',
    price: 599,
    weight: '250 g',
    image: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=800&q=85',
    category: 'Coffee',
    subCategory: 'Dark Roast',
    filterCategory: 'Dark Roast',
  },
  {
    id: 110,
    brand: 'renzen',
    name: 'Chikmagalur Pour Over Roast',
    subtitle: 'Medium-light single-estate Arabica with honeyed citrus notes',
    price: 579,
    weight: '250 g',
    image: 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=800&q=85',
    category: 'Coffee',
    subCategory: 'Single Origin',
    filterCategory: 'Single Origin',
  },
  {
    id: 111,
    brand: 'renzen',
    name: 'Coorg Velvet Espresso',
    subtitle: 'Balanced dark caramel and roasted hazelnut crema blend',
    price: 619,
    weight: '250 g',
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=85',
    category: 'Coffee',
    subCategory: 'Espresso',
    filterCategory: 'Espresso',
  },
  {
    id: 112,
    brand: 'renzen',
    name: 'Nilgiri Slow Cold Steep',
    subtitle: 'Velvety ready-to-pour highland cold brew with nutty toffee depth',
    price: 479,
    weight: '500 ml',
    image: 'https://images.unsplash.com/photo-1517701550927-30cfcb64ac45?w=800&q=85',
    category: 'Coffee',
    subCategory: 'Cold Brew',
    filterCategory: 'Cold Brew',
  },
];
