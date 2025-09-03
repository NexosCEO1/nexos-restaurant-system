interface PricingTier {
  name: string;
  minLocations: number;
  maxLocations: number | null;
  pricePerLocation: number;
  yearlyIncrease: number;
  setupFee: number;
  volumeDiscount?: number;
}

export const pricingTiers: PricingTier[] = [
  {
    name: "NEXOS Essential",
    minLocations: 1,
    maxLocations: 10,
    pricePerLocation: 2750,
    yearlyIncrease: 5,
    setupFee: 500,
  },
  {
    name: "NEXOS Professional", 
    minLocations: 11,
    maxLocations: 25,
    pricePerLocation: 2400,
    yearlyIncrease: 5,
    setupFee: 750,
  },
  {
    name: "NEXOS Advanced",
    minLocations: 26,
    maxLocations: 50,
    pricePerLocation: 2100,
    yearlyIncrease: 5,
    setupFee: 1000,
  },
  {
    name: "NEXOS Elite",
    minLocations: 51,
    maxLocations: 199,
    pricePerLocation: 1950,
    yearlyIncrease: 5,
    setupFee: 1500,
  },
  {
    name: "NEXOS Enterprise",
    minLocations: 200,
    maxLocations: null,
    pricePerLocation: 1800,
    yearlyIncrease: 5,
    setupFee: 0,
  }
];

export function getPricingTier(locationCount: number): PricingTier {
  const tier = pricingTiers.find(tier => {
    if (tier.maxLocations === null) {
      return locationCount >= tier.minLocations;
    }
    return locationCount >= tier.minLocations && locationCount <= tier.maxLocations;
  });
  
  return tier || pricingTiers[pricingTiers.length - 1]; // Default to Enterprise if not found
}

export function calculateMonthlyPrice(locationCount: number, customTier?: PricingTier): {
  basePrice: number;
  volumeDiscount: number;
  finalPrice: number;
  tier: PricingTier;
  monthlyCost: number;
  annualCost: number;
} {
  const tier = customTier || getPricingTier(locationCount);
  const finalPrice = tier.pricePerLocation;
  const monthlyCost = finalPrice * locationCount;
  const annualCost = monthlyCost * 12;

  return {
    basePrice: finalPrice, // No separate base price - just the tier price
    volumeDiscount: 0, // No volume discount - pricing is straightforward
    finalPrice,
    tier,
    monthlyCost,
    annualCost
  };
}

export function calculateROI(locationCount: number, avgSavingsPerLocation: number = 15247, customTier?: PricingTier): {
  monthlySavings: number;
  monthlyCost: number;
  netProfit: number;
  roiPercentage: number;
  roiRatio: number;
  paybackPeriodMonths: number;
} {
  const pricing = calculateMonthlyPrice(locationCount, customTier);
  const monthlySavings = avgSavingsPerLocation * locationCount;
  const monthlyCost = pricing.monthlyCost;
  const netProfit = monthlySavings - monthlyCost;
  const roiPercentage = ((netProfit / monthlyCost) * 100);
  const roiRatio = monthlySavings / monthlyCost;
  const paybackPeriodMonths = monthlyCost / netProfit;

  return {
    monthlySavings,
    monthlyCost,
    netProfit,
    roiPercentage,
    roiRatio,
    paybackPeriodMonths
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0
  }).format(amount);
}

export function formatPercentage(value: number, showSign: boolean = true): string {
  const sign = showSign && value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
}