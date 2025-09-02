// Performance Food Group - Authentic Product Catalog
// Based on real restaurant chain ordering patterns

export interface PFGProduct {
  vendorProductId: string;
  productName: string;
  category: string;
  subcategory: string;
  packSize: string;
  unit: string;
  currentPrice: number;
  caseWeight: string;
  brand: string;
  availability: 'in_stock' | 'limited' | 'out_of_stock' | 'seasonal';
  leadTime: number;
  minimumOrder: number;
  shelfLife: string;
  storageTemp: string;
  nutritionalInfo?: {
    calories?: number;
    protein?: number;
    allergens?: string[];
  };
}

export const pfgProductCatalog: PFGProduct[] = [
  // PROTEINS - Chicken
  {
    vendorProductId: 'PFG-CHK-001',
    productName: 'Chicken Breast Boneless/Skinless IQF',
    category: 'protein',
    subcategory: 'chicken',
    packSize: '10 lb case',
    unit: 'case',
    currentPrice: 89.95,
    caseWeight: '10 lbs',
    brand: 'PFG Premium',
    availability: 'in_stock',
    leadTime: 1,
    minimumOrder: 1,
    shelfLife: '365 days frozen',
    storageTemp: '-10°F to 0°F',
    nutritionalInfo: {
      calories: 165,
      protein: 31,
      allergens: []
    }
  },
  {
    vendorProductId: 'PFG-CHK-002',
    productName: 'Chicken Thighs Bone-In',
    category: 'protein',
    subcategory: 'chicken',
    packSize: '40 lb case',
    unit: 'case',
    currentPrice: 94.80,
    caseWeight: '40 lbs',
    brand: 'Fresh Harvest Farms',
    availability: 'in_stock',
    leadTime: 1,
    minimumOrder: 1,
    shelfLife: '7 days fresh',
    storageTemp: '32°F to 38°F'
  },
  {
    vendorProductId: 'PFG-CHK-003',
    productName: 'Chicken Wings Jumbo IQF',
    category: 'protein',
    subcategory: 'chicken',
    packSize: '30 lb case',
    unit: 'case',
    currentPrice: 142.50,
    caseWeight: '30 lbs',
    brand: 'Wing King',
    availability: 'in_stock',
    leadTime: 1,
    minimumOrder: 1,
    shelfLife: '365 days frozen',
    storageTemp: '-10°F to 0°F'
  },

  // PROTEINS - Beef
  {
    vendorProductId: 'PFG-BEEF-001',
    productName: 'Ground Beef 80/20 Fresh',
    category: 'protein',
    subcategory: 'beef',
    packSize: '10 lb chub',
    unit: 'each',
    currentPrice: 67.90,
    caseWeight: '10 lbs',
    brand: 'Cattleman\'s Choice',
    availability: 'in_stock',
    leadTime: 1,
    minimumOrder: 2,
    shelfLife: '5 days fresh',
    storageTemp: '32°F to 38°F'
  },
  {
    vendorProductId: 'PFG-BEEF-002',
    productName: 'Hamburger Patties 1/4 lb IQF',
    category: 'protein',
    subcategory: 'beef',
    packSize: '40 ct case (10 lbs)',
    unit: 'case',
    currentPrice: 89.40,
    caseWeight: '10 lbs',
    brand: 'Grill Master',
    availability: 'in_stock',
    leadTime: 1,
    minimumOrder: 1,
    shelfLife: '365 days frozen',
    storageTemp: '-10°F to 0°F'
  },
  {
    vendorProductId: 'PFG-BEEF-003',
    productName: 'Ribeye Steaks 12 oz Choice',
    category: 'protein',
    subcategory: 'beef',
    packSize: '12 ct case',
    unit: 'case',
    currentPrice: 245.60,
    caseWeight: '9 lbs',
    brand: 'Prime Cut',
    availability: 'limited',
    leadTime: 2,
    minimumOrder: 1,
    shelfLife: '14 days vacuum sealed',
    storageTemp: '32°F to 38°F'
  },

  // FROZEN FOODS
  {
    vendorProductId: 'PFG-FRZ-001',
    productName: 'French Fries Straight Cut 3/8"',
    category: 'frozen',
    subcategory: 'potato_products',
    packSize: '6/5 lb bags',
    unit: 'case',
    currentPrice: 32.45,
    caseWeight: '30 lbs',
    brand: 'Golden Crisp',
    availability: 'in_stock',
    leadTime: 1,
    minimumOrder: 1,
    shelfLife: '18 months frozen',
    storageTemp: '-10°F to 0°F'
  },
  {
    vendorProductId: 'PFG-FRZ-002',
    productName: 'Onion Rings Beer Battered',
    category: 'frozen',
    subcategory: 'appetizers',
    packSize: '2.5 lb bag',
    unit: 'each',
    currentPrice: 18.95,
    caseWeight: '2.5 lbs',
    brand: 'Crispy Rings Co.',
    availability: 'in_stock',
    leadTime: 1,
    minimumOrder: 4,
    shelfLife: '12 months frozen',
    storageTemp: '-10°F to 0°F'
  },

  // DAIRY
  {
    vendorProductId: 'PFG-DAIRY-001',
    productName: 'American Cheese White Sliced',
    category: 'dairy',
    subcategory: 'cheese',
    packSize: '5 lb loaf',
    unit: 'each',
    currentPrice: 28.75,
    caseWeight: '5 lbs',
    brand: 'Deli Fresh',
    availability: 'in_stock',
    leadTime: 1,
    minimumOrder: 2,
    shelfLife: '120 days',
    storageTemp: '32°F to 38°F'
  },
  {
    vendorProductId: 'PFG-DAIRY-002',
    productName: 'Whole Milk',
    category: 'dairy',
    subcategory: 'milk',
    packSize: '4/1 gallon case',
    unit: 'case',
    currentPrice: 14.80,
    caseWeight: '32 lbs',
    brand: 'Farm Fresh',
    availability: 'in_stock',
    leadTime: 1,
    minimumOrder: 1,
    shelfLife: '14 days',
    storageTemp: '32°F to 38°F'
  },
  {
    vendorProductId: 'PFG-DAIRY-003',
    productName: 'Eggs Large Grade A',
    category: 'dairy',
    subcategory: 'eggs',
    packSize: '15 dozen case',
    unit: 'case',
    currentPrice: 42.50,
    caseWeight: '45 lbs',
    brand: 'Country Fresh',
    availability: 'in_stock',
    leadTime: 1,
    minimumOrder: 1,
    shelfLife: '45 days',
    storageTemp: '32°F to 38°F'
  },

  // PRODUCE
  {
    vendorProductId: 'PFG-PROD-001',
    productName: 'Lettuce Iceberg',
    category: 'produce',
    subcategory: 'lettuce',
    packSize: '24 ct case',
    unit: 'case',
    currentPrice: 38.90,
    caseWeight: '40 lbs',
    brand: 'Fresh Fields',
    availability: 'in_stock',
    leadTime: 1,
    minimumOrder: 1,
    shelfLife: '14 days',
    storageTemp: '32°F to 36°F'
  },
  {
    vendorProductId: 'PFG-PROD-002',
    productName: 'Tomatoes Beefsteak',
    category: 'produce',
    subcategory: 'tomatoes',
    packSize: '25 lb case',
    unit: 'case',
    currentPrice: 45.75,
    caseWeight: '25 lbs',
    brand: 'Vine Ripe',
    availability: 'seasonal',
    leadTime: 1,
    minimumOrder: 1,
    shelfLife: '7 days',
    storageTemp: '55°F to 60°F'
  },
  {
    vendorProductId: 'PFG-PROD-003',
    productName: 'Onions Yellow',
    category: 'produce',
    subcategory: 'onions',
    packSize: '50 lb bag',
    unit: 'bag',
    currentPrice: 28.50,
    caseWeight: '50 lbs',
    brand: 'Farm Select',
    availability: 'in_stock',
    leadTime: 1,
    minimumOrder: 1,
    shelfLife: '60 days',
    storageTemp: '50°F to 55°F'
  },

  // BREAD & BAKERY
  {
    vendorProductId: 'PFG-BREAD-001',
    productName: 'Hamburger Buns Sesame',
    category: 'bakery',
    subcategory: 'buns',
    packSize: '8/12 ct case',
    unit: 'case',
    currentPrice: 24.95,
    caseWeight: '12 lbs',
    brand: 'Golden Bakery',
    availability: 'in_stock',
    leadTime: 1,
    minimumOrder: 1,
    shelfLife: '7 days',
    storageTemp: 'Room temperature'
  },
  {
    vendorProductId: 'PFG-BREAD-002',
    productName: 'Hot Dog Buns',
    category: 'bakery',
    subcategory: 'buns',
    packSize: '8/12 ct case',
    unit: 'case',
    currentPrice: 23.85,
    caseWeight: '11 lbs',
    brand: 'Golden Bakery',
    availability: 'in_stock',
    leadTime: 1,
    minimumOrder: 1,
    shelfLife: '7 days',
    storageTemp: 'Room temperature'
  },

  // CONDIMENTS & SAUCES
  {
    vendorProductId: 'PFG-COND-001',
    productName: 'Ketchup Packets',
    category: 'condiments',
    subcategory: 'ketchup',
    packSize: '1000 ct case',
    unit: 'case',
    currentPrice: 67.50,
    caseWeight: '15 lbs',
    brand: 'Red Gold',
    availability: 'in_stock',
    leadTime: 1,
    minimumOrder: 1,
    shelfLife: '36 months',
    storageTemp: 'Room temperature'
  },
  {
    vendorProductId: 'PFG-COND-002',
    productName: 'Mayonnaise Heavy Duty',
    category: 'condiments',
    subcategory: 'mayo',
    packSize: '1 gallon jug',
    unit: 'each',
    currentPrice: 12.45,
    caseWeight: '8 lbs',
    brand: 'Chef\'s Pride',
    availability: 'in_stock',
    leadTime: 1,
    minimumOrder: 4,
    shelfLife: '12 months',
    storageTemp: '32°F to 38°F'
  },

  // BEVERAGES
  {
    vendorProductId: 'PFG-BEV-001',
    productName: 'Coca-Cola Syrup BIB',
    category: 'beverages',
    subcategory: 'soda_syrup',
    packSize: '5 gallon bag-in-box',
    unit: 'each',
    currentPrice: 89.95,
    caseWeight: '50 lbs',
    brand: 'Coca-Cola',
    availability: 'in_stock',
    leadTime: 1,
    minimumOrder: 1,
    shelfLife: '9 months',
    storageTemp: '32°F to 75°F'
  },
  {
    vendorProductId: 'PFG-BEV-002',
    productName: 'Orange Juice Concentrate',
    category: 'beverages',
    subcategory: 'juice',
    packSize: '12/12 oz cans',
    unit: 'case',
    currentPrice: 36.75,
    caseWeight: '9 lbs',
    brand: 'Florida Pure',
    availability: 'in_stock',
    leadTime: 1,
    minimumOrder: 1,
    shelfLife: '18 months frozen',
    storageTemp: '-10°F to 0°F'
  },

  // DRY GOODS
  {
    vendorProductId: 'PFG-DRY-001',
    productName: 'All-Purpose Flour',
    category: 'dry_goods',
    subcategory: 'flour',
    packSize: '50 lb bag',
    unit: 'bag',
    currentPrice: 18.95,
    caseWeight: '50 lbs',
    brand: 'Mill Pride',
    availability: 'in_stock',
    leadTime: 1,
    minimumOrder: 1,
    shelfLife: '8 months',
    storageTemp: 'Cool dry place'
  },
  {
    vendorProductId: 'PFG-DRY-002',
    productName: 'Salt Table Grade',
    category: 'dry_goods',
    subcategory: 'seasoning',
    packSize: '50 lb bag',
    unit: 'bag',
    currentPrice: 12.50,
    caseWeight: '50 lbs',
    brand: 'Crystal Pure',
    availability: 'in_stock',
    leadTime: 1,
    minimumOrder: 1,
    shelfLife: 'Indefinite',
    storageTemp: 'Cool dry place'
  }
];

// PFG-specific ordering patterns for restaurant chains
export const pfgOrderingPatterns = {
  // High-volume items ordered frequently
  highVelocityItems: [
    'PFG-CHK-001', // Chicken breast
    'PFG-BEEF-002', // Burger patties  
    'PFG-FRZ-001', // French fries
    'PFG-DAIRY-001', // American cheese
    'PFG-BREAD-001', // Hamburger buns
    'PFG-COND-001', // Ketchup packets
  ],
  
  // Seasonal adjustment factors
  seasonalFactors: {
    'PFG-PROD-002': { // Tomatoes
      spring: 1.2,
      summer: 0.8,
      fall: 1.1,
      winter: 1.4
    },
    'PFG-CHK-003': { // Wings (higher demand during sports seasons)
      spring: 1.1,
      summer: 0.9,
      fall: 1.3,
      winter: 1.2
    }
  },
  
  // Typical order quantities for different restaurant sizes
  typicalOrderQuantities: {
    small_location: { // 100-200 covers/day
      'PFG-CHK-001': 2, // 2 cases chicken breast
      'PFG-BEEF-002': 3, // 3 cases burger patties
      'PFG-FRZ-001': 2, // 2 cases fries
    },
    medium_location: { // 200-400 covers/day  
      'PFG-CHK-001': 4,
      'PFG-BEEF-002': 6,
      'PFG-FRZ-001': 4,
    },
    large_location: { // 400+ covers/day
      'PFG-CHK-001': 8,
      'PFG-BEEF-002': 12,
      'PFG-FRZ-001': 8,
    }
  }
};

export default pfgProductCatalog;