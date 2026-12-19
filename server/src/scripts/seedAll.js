import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { ensureSeedAdmin } from './seedAdmin.js';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { Hostel } from '../models/Hostel.js';
import { StoreSettings } from '../models/StoreSettings.js';
import { Offer } from '../models/Offer.js';
import { InventoryTransaction } from '../models/InventoryTransaction.js';

const INITIAL_CATEGORIES = [
  {
    name: 'Chips & Namkeen',
    slug: 'chips-namkeen',
    description: 'Crunchy late-night chips, spicy crisps, and munchies.',
    icon: 'Flame',
    accentColor: '#FF762E',
    sortOrder: 1,
  },
  {
    name: 'Chocolates',
    slug: 'chocolates',
    description: 'Rich cocoa bars, roasted almond slabs, and midnight sugar boosts.',
    icon: 'Sparkles',
    accentColor: '#A855F7',
    sortOrder: 2,
  },
  {
    name: 'Biscuits & Cookies',
    slug: 'biscuits-cookies',
    description: 'Cream-filled cookies, choco-pies, cakes, and croissants.',
    icon: 'Cookie',
    accentColor: '#00D9FF',
    sortOrder: 3,
  },
  {
    name: 'Instant Noodles',
    slug: 'instant-noodles',
    description: '2-minute midnight fuel bowls, ramen cups, and spicy noodles.',
    icon: 'Zap',
    accentColor: '#FF36C9',
    sortOrder: 4,
  },
  {
    name: 'Cold Drinks',
    slug: 'cold-drinks',
    description: 'Chilled sodas, energy cans, iced teas, and cold brews.',
    icon: 'Snowflake',
    accentColor: '#00D9FF',
    sortOrder: 5,
  },
  {
    name: 'Other Snacks',
    slug: 'other-snacks',
    description: 'Soan papdi, sweets, trail mixes, and late-night combos.',
    icon: 'Package',
    accentColor: '#A855F7',
    sortOrder: 6,
  },
];

const INITIAL_HOSTELS = [
  {
    name: 'Aryabhatta Hostel',
    block: 'Block A',
    code: 'ARYA-A',
    deliveryNote: 'Drop at ground floor lobby or room door',
  },
  {
    name: 'Bhaskara Hostel',
    block: 'Block B',
    code: 'BHAS-B',
    deliveryNote: 'North staircase wing',
  },
  {
    name: 'Cyber Tower Residence',
    block: 'Tower C',
    code: 'CYBR-C',
    deliveryNote: 'East elevator lobby / room drop',
  },
  {
    name: 'Aurora Girls Hostel',
    block: 'Block G1',
    code: 'AUR-G1',
    deliveryNote: 'Main security reception handoff',
  },
];

const INITIAL_OFFERS = [
  {
    title: 'MIDNIGHT BOSS DROP',
    subtitle: 'Free hostel room drop on all Cash on Delivery snack raids between 10 PM and 3 AM.',
    badgeText: '10 PM – 3 AM LIVE',
    discountNote: 'ZERO DELIVERY FEE',
    accentColor: '#A855F7',
    sortOrder: 1,
    isActive: true,
  },
  {
    title: 'DUO QUEUE CHIPS + CHOCO',
    subtitle: 'Pair spicy chips with chocolate bars for late-night coding & gaming marathons.',
    badgeText: 'PLAYER COMBO',
    discountNote: 'FRESH RESTOCK NIGHTLY',
    accentColor: '#00D9FF',
    sortOrder: 2,
    isActive: true,
  },
];

function buildCatalogProducts(categoryMap) {
  const chips = categoryMap.get('chips-namkeen');
  const choco = categoryMap.get('chocolates');
  const biscuits = categoryMap.get('biscuits-cookies');
  const noodles = categoryMap.get('instant-noodles');
  const other = categoryMap.get('other-snacks');

  return [
    // --- CHIPS & NAMKEEN (12) ---
    {
      name: "Lay's India's Magic Masala",
      slug: 'lays-indias-magic-masala',
      description: 'Iconic blue pack magic masala potato chips — ultimate late-night hostel staple.',
      price: 20,
      category: chips,
      imageUrl: '/products/lays-indias-magic-masala.jpg',
      modelPreset: 'chips',
      accentColor: '#00D9FF',
      stock: 35,
      isFeatured: true,
      tags: ['lays', 'masala', 'chips'],
    },
    {
      name: "Lay's American Style Cream & Onion",
      slug: 'lays-american-style-cream-onion',
      description: 'Smooth sour cream & onion ridged potato chips for midnight chill sessions.',
      price: 20,
      category: chips,
      imageUrl: '/products/lays-american-cream-onion.jpg',
      modelPreset: 'chips',
      accentColor: '#00D9FF',
      stock: 30,
      isFeatured: false,
      tags: ['lays', 'cream and onion', 'chips'],
    },
    {
      name: "Lay's Spanish Tomato Tango",
      slug: 'lays-spanish-tomato-tango',
      description: 'Tangy, zesty tomato-flavoured crispy potato chips.',
      price: 20,
      category: chips,
      imageUrl: '/products/lays-spanish-tomato-tango.jpg',
      modelPreset: 'chips',
      accentColor: '#FF762E',
      stock: 25,
      isFeatured: false,
      tags: ['lays', 'tomato', 'chips'],
    },
    {
      name: "Lay's West Indies' Hot 'n' Sweet Chilli",
      slug: 'lays-west-indies-hot-n-sweet-chilli',
      description: 'Sweet & spicy chilli ridged potato chips for flavour cravers.',
      price: 20,
      category: chips,
      imageUrl: '/products/lays-hot-n-sweet-chilli.jpg',
      modelPreset: 'chips',
      accentColor: '#FF762E',
      stock: 24,
      isFeatured: true,
      tags: ['lays', 'chilli', 'chips'],
    },
    {
      name: "Lay's Classic Salted",
      slug: 'lays-classic-salted',
      description: 'Golden, crispy, lightly salted classic potato chips.',
      price: 20,
      category: chips,
      imageUrl: '/products/lays-classic-salted.jpg',
      modelPreset: 'chips',
      accentColor: '#FF762E',
      stock: 28,
      isFeatured: false,
      tags: ['lays', 'salted', 'chips'],
    },
    {
      name: 'Kurkure Masala Munch',
      slug: 'kurkure-masala-munch',
      description: 'Crunchy spiced corn puffs packed with signature Indian masala punch.',
      price: 20,
      category: chips,
      imageUrl: '/products/kurkure-masala-munch.jpg',
      modelPreset: 'chips',
      accentColor: '#FF762E',
      stock: 40,
      isFeatured: true,
      tags: ['kurkure', 'namkeen', 'masala'],
    },
    {
      name: 'Doritos Sweet Chilli',
      slug: 'doritos-sweet-chilli',
      description: 'Bold triangular corn tortilla nacho chips with fiery sweet chilli dust.',
      price: 30,
      category: chips,
      imageUrl: '/products/doritos-sweet-chilli.jpg',
      modelPreset: 'chips',
      accentColor: '#A855F7',
      stock: 22,
      isFeatured: true,
      tags: ['doritos', 'nachos', 'chilli'],
    },
    {
      name: 'Uncle Chipps Plain Salted',
      slug: 'uncle-chipps-plain-salted',
      description: 'Classic crispy crinkle-cut plain salted potato chips.',
      price: 20,
      category: chips,
      imageUrl: '/products/uncle-chipps-plain-salted.jpg',
      modelPreset: 'chips',
      accentColor: '#00D9FF',
      stock: 25,
      isFeatured: false,
      tags: ['uncle chipps', 'salted', 'chips'],
    },
    {
      name: 'Bingo! Mad Angles Achaari Masti',
      slug: 'bingo-mad-angles-achaari-masti',
      description: 'Crunchy triangle chips bursting with tangy achaari spice.',
      price: 20,
      category: chips,
      imageUrl: '/products/bingo-mad-angles-achaari-masti.jpg',
      modelPreset: 'chips',
      accentColor: '#FF762E',
      stock: 26,
      isFeatured: false,
      tags: ['bingo', 'mad angles', 'achaari'],
    },
    {
      name: 'Too Yumm! Smoking Hot Bhoot Chips',
      slug: 'too-yumm-bhoot-chips',
      description: 'Extreme Bhut Jolokia chilli potato chips — no palm oil, maximum heat.',
      price: 20,
      category: chips,
      imageUrl: '/products/too-yumm-bhoot-chips.jpg',
      modelPreset: 'chips',
      accentColor: '#FF36C9',
      stock: 20,
      isFeatured: true,
      tags: ['too yumm', 'bhoot', 'spicy'],
    },
    {
      name: 'Too Yumm! Cream & Onion Chips',
      slug: 'too-yumm-cream-and-onion',
      description: 'Crunchy American style cream & onion potato chips with 40% less saturated fat.',
      price: 20,
      category: chips,
      imageUrl: '/products/too-yumm-cream-onion.jpg',
      modelPreset: 'chips',
      accentColor: '#00D9FF',
      stock: 20,
      isFeatured: false,
      tags: ['too yumm', 'cream and onion'],
    },
    {
      name: 'Too Yumm! Indian Masala Chips',
      slug: 'too-yumm-indian-masala',
      description: 'Bold Indian spice blend potato chips made with zero palm oil.',
      price: 20,
      category: chips,
      imageUrl: '/products/too-yumm-indian-masala.jpg',
      modelPreset: 'chips',
      accentColor: '#00D9FF',
      stock: 20,
      isFeatured: false,
      tags: ['too yumm', 'masala'],
    },

    // --- CHOCOLATES (10) ---
    {
      name: 'Cadbury Dairy Milk Chocolate',
      slug: 'cadbury-dairy-milk',
      description: 'Classic creamy milk chocolate bar for instant midnight serotonin.',
      price: 45,
      category: choco,
      imageUrl: '/products/cadbury-dairy-milk.jpg',
      modelPreset: 'chocolate',
      accentColor: '#A855F7',
      stock: 32,
      isFeatured: true,
      tags: ['cadbury', 'dairy milk', 'chocolate'],
    },
    {
      name: 'Cadbury Dairy Milk Roast Almond',
      slug: 'cadbury-dairy-milk-roast-almond',
      description: 'Silky Dairy Milk chocolate studded with crunchy roasted almonds.',
      price: 55,
      category: choco,
      imageUrl: '/products/cadbury-dairy-milk-roast-almond.jpg',
      modelPreset: 'chocolate',
      accentColor: '#A855F7',
      stock: 24,
      isFeatured: false,
      tags: ['cadbury', 'almond', 'chocolate'],
    },
    {
      name: 'Cadbury Dairy Milk Fruit & Nut',
      slug: 'cadbury-dairy-milk-fruit-and-nut',
      description: 'Rich milk chocolate loaded with raisins and roasted cashew & almond bits.',
      price: 55,
      category: choco,
      imageUrl: '/products/cadbury-dairy-milk-fruit-and-nut.jpg',
      modelPreset: 'chocolate',
      accentColor: '#A855F7',
      stock: 24,
      isFeatured: false,
      tags: ['cadbury', 'fruit and nut', 'chocolate'],
    },
    {
      name: 'Cadbury Dairy Milk Crispello',
      slug: 'cadbury-dairy-milk-crispello',
      description: 'Crisp wafer fingers coated in smooth Cadbury milk chocolate.',
      price: 35,
      category: choco,
      imageUrl: '/products/cadbury-dairy-milk-crispello.jpg',
      modelPreset: 'chocolate',
      accentColor: '#A855F7',
      stock: 28,
      isFeatured: false,
      tags: ['cadbury', 'crispello', 'wafer'],
    },
    {
      name: 'Cadbury Fuse',
      slug: 'cadbury-fuse',
      description: 'Crunchy peanuts, caramel, and crispy centre drenched in Cadbury chocolate.',
      price: 30,
      category: choco,
      imageUrl: '/products/cadbury-fuse.jpg',
      modelPreset: 'chocolate',
      accentColor: '#FF36C9',
      stock: 26,
      isFeatured: false,
      tags: ['cadbury', 'fuse', 'peanuts'],
    },
    {
      name: 'Cadbury Perk Plus',
      slug: 'cadbury-perk-plus',
      description: 'Light, crispy chocolate-coated wafer bar for quick study breaks.',
      price: 15,
      category: choco,
      imageUrl: '/products/cadbury-perk-plus.jpg',
      modelPreset: 'chocolate',
      accentColor: '#00D9FF',
      stock: 40,
      isFeatured: false,
      tags: ['cadbury', 'perk', 'wafer'],
    },
    {
      name: 'Nestlé Munch',
      slug: 'nestle-munch',
      description: 'Ultra-crunchy coated wafer bar that snaps loud after midnight.',
      price: 20,
      category: choco,
      imageUrl: '/products/nestle-munch.png',
      modelPreset: 'chocolate',
      accentColor: '#A855F7',
      stock: 36,
      isFeatured: false,
      tags: ['nestle', 'munch', 'wafer'],
    },
    {
      name: 'Snickers',
      slug: 'snickers',
      description: 'Roasted peanuts, nougat, and caramel bar — packed to conquer hunger pangs.',
      price: 50,
      category: choco,
      imageUrl: '/products/snickers.jpg',
      modelPreset: 'chocolate',
      accentColor: '#00D9FF',
      stock: 30,
      isFeatured: true,
      tags: ['snickers', 'peanuts', 'chocolate'],
    },
    {
      name: 'Amul Dark Chocolate',
      slug: 'amul-dark-chocolate',
      description: 'Rich 55% dark chocolate bar for intense late-night cocoa lovers.',
      price: 110,
      category: choco,
      imageUrl: '/products/amul-dark-chocolate.avif',
      modelPreset: 'chocolate',
      accentColor: '#A855F7',
      stock: 18,
      isFeatured: false,
      tags: ['amul', 'dark chocolate'],
    },
    {
      name: "Amul Fruit 'n' Nut Dark Chocolate",
      slug: 'amul-fruit-n-nut-dark-chocolate',
      description: '55% dark chocolate packed with crunchy almonds and sweet raisins.',
      price: 120,
      category: choco,
      imageUrl: '/products/amul-fruit-n-nut-dark-chocolate.jpg',
      modelPreset: 'chocolate',
      accentColor: '#FF36C9',
      stock: 16,
      isFeatured: false,
      tags: ['amul', 'dark chocolate', 'fruit and nut'],
    },

    // --- BISCUITS & COOKIES (7) ---
    {
      name: 'Oreo Original',
      slug: 'oreo-original',
      description: 'Twist, lick, dunk — classic dark chocolatey sandwich cookies with vanilla creme.',
      price: 30,
      category: biscuits,
      imageUrl: '/products/oreo-original.jpg',
      modelPreset: 'biscuits',
      accentColor: '#00D9FF',
      stock: 35,
      isFeatured: true,
      tags: ['oreo', 'cookies', 'biscuits'],
    },
    {
      name: 'Britannia Bourbon',
      slug: 'britannia-bourbon',
      description: 'Sugar-dusted chocolate biscuits layered with rich chocolate creme.',
      price: 30,
      category: biscuits,
      imageUrl: '/products/britannia-bourbon.jpg',
      modelPreset: 'biscuits',
      accentColor: '#A855F7',
      stock: 30,
      isFeatured: false,
      tags: ['britannia', 'bourbon', 'chocolate biscuits'],
    },
    {
      name: 'Britannia JimJam',
      slug: 'britannia-jimjam',
      description: 'Crunchy vanilla cream sandwich biscuits topped with signature fruity jam.',
      price: 35,
      category: biscuits,
      imageUrl: '/products/britannia-jimjam.jpg',
      modelPreset: 'biscuits',
      accentColor: '#FF36C9',
      stock: 28,
      isFeatured: false,
      tags: ['britannia', 'jimjam', 'biscuits'],
    },
    {
      name: 'Britannia 50-50 Cheeze Dipped',
      slug: 'britannia-5050-cheeze-dipped',
      description: 'Crunchy layered crackers filled with creamy savoury cheese.',
      price: 30,
      category: biscuits,
      imageUrl: '/products/britannia-5050-cheeze-dipped.jpg',
      modelPreset: 'biscuits',
      accentColor: '#FF762E',
      stock: 24,
      isFeatured: false,
      tags: ['britannia', '50-50', 'cheese'],
    },
    {
      name: 'Lotte Choco Pie',
      slug: 'lotte-choco-pie',
      description: 'Soft sponge cake filled with fluffy marshmallow and coated in rich chocolate.',
      price: 30,
      category: biscuits,
      imageUrl: '/products/lotte-choco-pie.jpg',
      modelPreset: 'biscuits',
      accentColor: '#FF36C9',
      stock: 28,
      isFeatured: false,
      tags: ['lotte', 'choco pie', 'cake'],
    },
    {
      name: 'Britannia Cake Gobbles Choco Chill',
      slug: 'britannia-gobbles-choco-chill',
      description: 'Soft, moist chocolate bar cake for quick midnight dessert cravings.',
      price: 20,
      category: biscuits,
      imageUrl: '/products/britannia-gobbles-choco-chill.jpg',
      modelPreset: 'biscuits',
      accentColor: '#A855F7',
      stock: 30,
      isFeatured: false,
      tags: ['britannia', 'cake', 'gobbles'],
    },
    {
      name: 'Britannia Treat Croissant Cocoa Crème',
      slug: 'britannia-treat-croissant-cocoa',
      description: 'Flaky, golden baked croissant filled with smooth cocoa crème.',
      price: 25,
      category: biscuits,
      imageUrl: '/products/britannia-treat-croissant.jpg',
      modelPreset: 'biscuits',
      accentColor: '#A855F7',
      stock: 24,
      isFeatured: false,
      tags: ['britannia', 'croissant', 'cocoa'],
    },

    // --- INSTANT NOODLES & HOT BOWLS (4) ---
    {
      name: 'Hot Masala Maggie',
      slug: 'hot-masala-maggie',
      description: 'Steaming hot masala Maggie noodles — toggleable live from Admin Dashboard.',
      price: 30,
      category: noodles,
      imageUrl: '/products/maggie.avif',
      modelPreset: 'noodles',
      accentColor: '#FF762E',
      stock: 20,
      isAvailable: false,
      extraCheeseAvailable: true,
      extraCheesePrice: 10,
      isFeatured: false,
      tags: ['maggie', 'maggi', 'noodles', 'hot'],
    },
    {
      name: 'Hot Masala Pasta',
      slug: 'hot-masala-pasta',
      description: 'Freshly tossed creamy masala pasta — toggleable live from Admin Dashboard.',
      price: 40,
      category: noodles,
      imageUrl: '/products/pasta.webp',
      modelPreset: 'noodles',
      accentColor: '#FF36C9',
      stock: 20,
      isAvailable: false,
      extraCheeseAvailable: true,
      extraCheesePrice: 10,
      isFeatured: false,
      tags: ['pasta', 'hot', 'noodles'],
    },
    {
      name: 'Cheese Maggie',
      slug: 'cheese-maggie',
      description: 'Loaded melted cheese masala Maggie topped with chilli flakes & herbs.',
      price: 40,
      category: noodles,
      imageUrl: '/products/cheese-maggie.webp',
      modelPreset: 'noodles',
      accentColor: '#FF762E',
      stock: 20,
      isAvailable: false,
      extraCheeseAvailable: true,
      extraCheesePrice: 10,
      isFeatured: false,
      tags: ['cheese', 'maggie', 'maggi', 'noodles'],
    },
    {
      name: 'Cheese Pasta',
      slug: 'cheese-pasta',
      description: 'Rich creamy cheese macaroni pasta with herbs & black pepper.',
      price: 50,
      category: noodles,
      imageUrl: '/products/cheese-pasta.jpg',
      modelPreset: 'noodles',
      accentColor: '#00D9FF',
      stock: 20,
      isAvailable: false,
      extraCheeseAvailable: true,
      extraCheesePrice: 10,
      isFeatured: false,
      tags: ['cheese', 'pasta', 'noodles'],
    },

    // --- OTHER SNACKS (1) ---
    {
      name: "Prabhuji Dry Fruit's Soan Papdi",
      slug: 'prabhuji-dry-fruits-soan-papdi',
      description: 'Flaky melt-in-mouth Indian sweet garnished with almonds and pistachios.',
      price: 90,
      category: other,
      imageUrl: '/products/prabhuji-soan-papdi.jpg',
      modelPreset: 'snack',
      accentColor: '#FF762E',
      stock: 15,
      isFeatured: false,
      tags: ['prabhuji', 'soan papdi', 'sweet'],
    },
  ];
}

export async function seedCatalogAndDefaults(adminId = null) {
  // Store Settings
  const settings = await StoreSettings.findOneAndUpdate(
    { key: 'default' },
    {
      $setOnInsert: {
        key: 'default',
        openTime: '22:00',
        closeTime: '03:00',
        timezone: 'Asia/Kolkata',
        manualOverride: 'AUTO',
      },
    },
    { upsert: true, new: true }
  );
  if (settings.contactEmail === 'support@nightbite.campus') {
    settings.contactEmail = 'support@nightbitezz.campus';
  }
  if (settings.supportHandle === '@nightbite.hq') {
    settings.supportHandle = '@nightbitezz.hq';
  }
  if (settings.closedMessage?.includes('NIGHTBITE ')) {
    settings.closedMessage = settings.closedMessage.replace(/NIGHTBITE /g, 'NIGHTBITEZZ ');
  }
  await settings.save();

  // Hostels
  for (const h of INITIAL_HOSTELS) {
    await Hostel.findOneAndUpdate({ code: h.code }, { $setOnInsert: h }, { upsert: true });
  }

  // Categories
  const categoryMap = new Map();
  for (const cat of INITIAL_CATEGORIES) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $setOnInsert: cat },
      { upsert: true, new: true }
    );
    categoryMap.set(cat.slug, doc._id);
  }

  // Deactivate old SVG-only placeholder sample products if present
  await Product.updateMany(
    { isSampleData: true, imageUrl: { $regex: '^/snacks/' } },
    { $set: { isActive: false, isFeatured: false } }
  );

  const catalogProducts = buildCatalogProducts(categoryMap);
  for (const prod of catalogProducts) {
    const existing = await Product.findOne({ slug: prod.slug });
    if (!existing) {
      const created = await Product.create({
        ...prod,
        lowStockThreshold: 5,
        isActive: true,
        isAvailable: prod.isAvailable !== undefined ? prod.isAvailable : true,
        isSampleData: false,
      });
      await InventoryTransaction.create({
        product: created._id,
        type: 'RESTOCK',
        quantityDelta: created.stock,
        previousStock: 0,
        newStock: created.stock,
        reason: 'Initial menu catalog seed',
        performedByAdmin: adminId,
      });
    } else {
      existing.imageUrl = prod.imageUrl;
      existing.category = prod.category;
      existing.isActive = true;
      if (prod.extraCheeseAvailable !== undefined) {
        existing.extraCheeseAvailable = prod.extraCheeseAvailable;
        existing.extraCheesePrice = prod.extraCheesePrice ?? 10;
      }
      await existing.save();
    }
  }

  // Remove any offers (offers disabled)
  await Offer.deleteMany({});
  return catalogProducts.length;
}

async function seedAll() {
  await connectDB(env.mongodbUri);
  const admin = await ensureSeedAdmin();
  const count = await seedCatalogAndDefaults(admin._id);
  console.log(`[SEED] NIGHTBITEZZ seeded ${count} products with real images.`);
  process.exit(0);
}

if (process.argv[1]?.endsWith('seedAll.js')) {
  seedAll().catch((err) => {
    console.error('[SEED ERROR]', err);
    process.exit(1);
  });
}
