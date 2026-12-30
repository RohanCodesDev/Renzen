require('dotenv/config');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const SEED_PRODUCTS = [
  {
    name: 'Darjeeling First Flush',
    subtitle: 'Crisp floral aroma with champagne muscatel finish (100 g)',
    price: 499,
    originalPrice: 650,
    image: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=800&q=85',
    category: 'Tea',
    subCategory: 'First Flush',
    badge: 'Bestseller',
    badgeType: 'matcha',
    status: 'In Stock',
    stock: 48,
  },
  {
    name: 'Ceremonial Grade Uji Matcha',
    subtitle: 'Stone-ground, shade-grown first harvest leaves (50 g)',
    price: 899,
    originalPrice: 1199,
    image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=800&q=85',
    category: 'Matcha',
    subCategory: 'Matcha',
    badge: 'Fresh Drop',
    badgeType: 'matcha',
    status: 'In Stock',
    stock: 22,
  },
  {
    name: 'Kashmiri Kahwa Green Reserve',
    subtitle: 'Spiced green tea infused with whole saffron & almonds (100 g)',
    price: 549,
    originalPrice: 699,
    image: 'https://images.unsplash.com/photo-1594631252845-29fc4cc8c2a1?w=800&q=85',
    category: 'Tea',
    subCategory: 'Spiced & Floral',
    badge: 'Signature Blend',
    badgeType: 'matcha',
    status: 'In Stock',
    stock: 35,
  },
  {
    name: 'Second Flush Muscatel Reserve',
    subtitle: 'Rich summer harvest with deep amber notes and mellow body (100 g)',
    price: 579,
    originalPrice: 749,
    image: 'https://images.unsplash.com/photo-1576092762791-dd9e2220d9f4?w=800&q=85',
    category: 'Tea',
    subCategory: 'First Flush',
    badge: 'Estate Reserve',
    badgeType: 'orange',
    status: 'In Stock',
    stock: 32,
  },
  {
    name: 'Himalayan Emerald Green Tea',
    subtitle: 'Fresh unoxidized high-altitude leaves with clean vegetal clarity (100 g)',
    price: 399,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800&q=85',
    category: 'Tea',
    subCategory: 'Green Tea',
    badge: 'Antioxidant Rich',
    badgeType: 'matcha',
    status: 'In Stock',
    stock: 40,
  },
  {
    name: 'Rose & Hibiscus Infusion',
    subtitle: 'Caffeine-free botanical blend with fragrant petals and tart berries (80 g)',
    price: 479,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1558160074-4d7d8bdf4256?w=800&q=85',
    category: 'Tea',
    subCategory: 'Spiced & Floral',
    badge: 'Botanical',
    badgeType: 'matcha',
    status: 'In Stock',
    stock: 28,
  },
  {
    name: 'Ethiopian Yirgacheffe',
    subtitle: 'Bright citrus clarity with sweet blueberry undertones (250 g)',
    price: 649,
    originalPrice: 799,
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=85',
    category: 'Coffee',
    subCategory: 'Single Origin',
    badge: 'Light Roast',
    badgeType: 'orange',
    status: 'In Stock',
    stock: 36,
  },
  {
    name: 'Artisan Cold Brew Concentrate',
    subtitle: 'Slow 16-hour steeped extract with dark cacao notes (500 ml)',
    price: 499,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=800&q=85',
    category: 'Coffee',
    subCategory: 'Cold Brew',
    badge: 'Fan Fav',
    badgeType: 'orange',
    status: 'In Stock',
    stock: 42,
  },
  {
    name: 'Malabar Monsoon Dark Roast',
    subtitle: 'Low acidity, heavy crema with spicy smoky oak warmth (250 g)',
    price: 599,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=800&q=85',
    category: 'Coffee',
    subCategory: 'Dark Roast',
    badge: 'Monsooned',
    badgeType: 'orange',
    status: 'In Stock',
    stock: 30,
  },
  {
    name: 'Chikmagalur Pour Over Roast',
    subtitle: 'Medium-light single-estate Arabica with honeyed citrus notes (250 g)',
    price: 579,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=800&q=85',
    category: 'Coffee',
    subCategory: 'Single Origin',
    badge: 'Single Estate',
    badgeType: 'orange',
    status: 'In Stock',
    stock: 44,
  },
  {
    name: 'Coorg Velvet Espresso',
    subtitle: 'Balanced dark caramel and roasted hazelnut crema blend (250 g)',
    price: 619,
    originalPrice: 749,
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=85',
    category: 'Coffee',
    subCategory: 'Espresso',
    badge: 'Bestseller',
    badgeType: 'orange',
    status: 'In Stock',
    stock: 38,
  },
  {
    name: 'Nilgiri Slow Cold Steep',
    subtitle: 'Velvety ready-to-pour highland cold brew with nutty toffee depth (500 ml)',
    price: 479,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1517701550927-30cfcb64ac45?w=800&q=85',
    category: 'Coffee',
    subCategory: 'Cold Brew',
    badge: 'Small Batch',
    badgeType: 'orange',
    status: 'In Stock',
    stock: 25,
  },
  {
    name: 'Cultured Buffalo Bilona Ghee',
    subtitle: 'Creamy, aromatic bilona-churned ghee from free-grazing Saurashtra herds (500 ml)',
    price: 1180,
    originalPrice: 1450,
    image: 'https://images.unsplash.com/photo-1631438420064-8f1b2b52b2e6?w=800&q=85',
    category: 'Organic',
    subCategory: 'Ghee',
    badge: 'Vedic Bilona',
    badgeType: 'matcha',
    status: 'In Stock',
    stock: 30,
  },
  {
    name: 'Jamun Blossom Raw Honey',
    subtitle: 'Dark amber forest nectar with subtle astringent wild berry notes (400 g)',
    price: 580,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1568657704598-602700bd9694?w=800&q=85',
    category: 'Organic',
    subCategory: 'Honey',
    badge: '100% Raw',
    badgeType: 'matcha',
    status: 'In Stock',
    stock: 40,
  },
  {
    name: 'Roasted Flax & Pumpkin Mix',
    subtitle: 'Lightly sun-cured omega-rich heirloom seeds for daily nourishment (300 g)',
    price: 380,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?w=800&q=85',
    category: 'Organic',
    subCategory: 'Seeds',
    badge: 'Superfood',
    badgeType: 'matcha',
    status: 'In Stock',
    stock: 50,
  },
  {
    name: 'Cold-Pressed Groundnut Oil',
    subtitle: 'Traditional wooden-pressed unrefined peanut oil from Saurashtra farms (1 L)',
    price: 540,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=800&q=85',
    category: 'Organic',
    subCategory: 'Oils',
    badge: 'Wood Pressed',
    badgeType: 'orange',
    status: 'In Stock',
    stock: 34,
  },
  {
    name: 'White Sesame Kohlu Oil',
    subtitle: 'Slow-pressed sweet til oil bottled unbleached in dark glass (500 ml)',
    price: 460,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1620706857370-e1b9770e8bb1?w=800&q=85',
    category: 'Organic',
    subCategory: 'Oils',
    badge: 'Cold Pressed',
    badgeType: 'orange',
    status: 'In Stock',
    stock: 28,
  },
  {
    name: 'Malabar Whole Black Pepper',
    subtitle: 'Single-estate sun-dried tellicherry peppercorns rich in piperine (150 g)',
    price: 410,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800&q=85',
    category: 'Organic',
    subCategory: 'Spices',
    badge: 'Single Estate',
    badgeType: 'orange',
    status: 'In Stock',
    stock: 46,
  },
  {
    name: 'Heirloom Foxtail Millet',
    subtitle: 'Unpolished ancient grain dryland-farmed without synthetic inputs (500 g)',
    price: 290,
    originalPrice: null,
    image: 'https://images.unsplash.com/photo-1543362906-acfc16c67564?w=800&q=80',
    category: 'Organic',
    subCategory: 'Millets',
    badge: 'Unpolished',
    badgeType: 'matcha',
    status: 'In Stock',
    stock: 52,
  },
];

const DEFAULT_COUPONS = [
  {
    code: 'RENZEN20',
    description: '20% off signature teas, matcha & coffee',
    discountType: 'percent',
    discountValue: 20,
    minOrderAmount: 0,
    isActive: true,
  },
  {
    code: 'PARAMANNA10',
    description: '10% off Paramanna pantry provisions',
    discountType: 'percent',
    discountValue: 10,
    minOrderAmount: 0,
    isActive: true,
  },
  {
    code: 'PARAMANNO10',
    description: '10% off Paramanna pantry provisions (legacy alias)',
    discountType: 'percent',
    discountValue: 10,
    minOrderAmount: 0,
    isActive: true,
  },
  {
    code: 'FIRSTORDER',
    description: '15% welcome savings on first order',
    discountType: 'percent',
    discountValue: 15,
    minOrderAmount: 0,
    isActive: true,
  },
];

async function main() {
  await prisma.storeSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      storeName: 'The House of Paramanna',
      supportEmail: 'support@paramanna.in',
      freeShippingThreshold: 499,
      flatShippingFee: 60,
      sandboxOrdersEnabled: true,
    },
  });

  for (const coupon of DEFAULT_COUPONS) {
    await prisma.coupon.upsert({
      where: { code: coupon.code },
      update: {},
      create: coupon,
    });
  }

  const existingCount = await prisma.product.count();
  if (existingCount > 0 && !process.argv.includes('--reset')) {
    console.log(
      `Products already seeded (${existingCount}); ensured default StoreSettings and ${DEFAULT_COUPONS.length} coupons exist.`
    );
    return;
  }

  if (process.argv.includes('--reset')) {
    await prisma.product.deleteMany({});
  }

  for (const product of SEED_PRODUCTS) {
    await prisma.product.create({ data: product });
  }
  console.log(`Seeded ${SEED_PRODUCTS.length} products, StoreSettings, and ${DEFAULT_COUPONS.length} coupons into Neon DB.`);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
