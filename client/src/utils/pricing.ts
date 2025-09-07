interface PricingTier {
  name: string;
  minLocations: number;
  maxLocations: number | null;
  pricePerLocation: number;
  yearlyIncrease: number;
  setupFee: number;
  features: string[];
}

export const pricingTiers: PricingTier[] = [
  {
    name: "NEXOS Essential",
    minLocations: 1,
    maxLocations: 10,
    pricePerLocation: 2750,
    yearlyIncrease: 5,
    setupFee: 500,
    features: ["Basic POS Integration", "Daily Reports", "Standard Support", "Automated Inventory Tracking"]
  },
  {
    name: "NEXOS Professional", 
    minLocations: 11,
    maxLocations: 25,
    pricePerLocation: 2400,
    yearlyIncrease: 5,
    setupFee: 750,
    features: ["Everything in Essential", "Multi-POS Support", "Advanced Analytics", "Automated Prep Lists", "Automated Scheduling", "Priority Support"]
  },
  {
    name: "NEXOS Advanced",
    minLocations: 26,
    maxLocations: 50,
    pricePerLocation: 2100,
    yearlyIncrease: 5,
    setupFee: 1000,
    features: ["Everything in Professional", "Automated Vendor Management", "Intelligent Auto-Ordering", "Custom Reports", "API Access", "Labor Cost Optimization"]
  },
  {
    name: "NEXOS Elite",
    minLocations: 51,
    maxLocations: 199,
    pricePerLocation: 1950,
    yearlyIncrease: 5,
    setupFee: 1500,
    features: ["Everything in Advanced", "Predictive Analytics", "Smart Forecasting", "Multi-Brand Support", "Dedicated Account Manager", "Advanced Labor Analytics"]
  },
  {
    name: "NEXOS Enterprise",
    minLocations: 200,
    maxLocations: null,
    pricePerLocation: 1800,
    yearlyIncrease: 5,
    setupFee: 0,
    features: ["Everything in Elite", "Custom Integrations", "White-Label Solutions", "24/7 Premium Support", "SLA Guarantee", "Enterprise Security", "Custom Automation Rules"]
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
  monthlyTotal: number;
  annualCost: number;
} {
  const tier = customTier || getPricingTier(locationCount);
  
  // Calculate final price based on tier and location count
  let finalPrice = tier.pricePerLocation;
  
  // If client chooses a higher tier than their volume qualifies for, charge premium
  if (customTier) {
    const naturalTier = getPricingTier(locationCount);
    const tierIndex = pricingTiers.findIndex(t => t.name === tier.name);
    const naturalTierIndex = pricingTiers.findIndex(t => t.name === naturalTier.name);
    
    // If they're choosing a higher tier, apply premium pricing
    if (tierIndex > naturalTierIndex) {
      // Premium is 25% above their natural tier price for accessing higher features
      finalPrice = naturalTier.pricePerLocation * 1.15;
    }
  }
  
  const monthlyCost = finalPrice * locationCount;
  const annualCost = monthlyCost * 12;

  return {
    basePrice: finalPrice,
    volumeDiscount: 0,
    finalPrice,
    tier,
    monthlyCost,
    monthlyTotal: monthlyCost,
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
  netMonthlySavings: number;
  roi: number;
  paybackMonths: number;
} {
  const pricing = calculateMonthlyPrice(locationCount, customTier);
  const monthlySavings = avgSavingsPerLocation * locationCount;
  const monthlyCost = pricing.monthlyCost;
  const netProfit = monthlySavings - monthlyCost;
  const netMonthlySavings = monthlySavings - monthlyCost;
  const roiPercentage = monthlyCost > 0 ? ((netProfit / monthlyCost) * 100) : 0;
  const roi = roiPercentage;
  const roiRatio = monthlyCost > 0 ? monthlySavings / monthlyCost : 0;
  const paybackPeriodMonths = netProfit > 0 ? monthlyCost / netProfit : 0;

  return {
    monthlySavings,
    monthlyCost,
    netProfit,
    roiPercentage,
    roiRatio,
    paybackPeriodMonths,
    netMonthlySavings,
    roi,
    paybackMonths: Math.max(1, Math.round(paybackPeriodMonths))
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
  // Handle undefined, null, or NaN values
  if (value === undefined || value === null || isNaN(value)) {
    return '0.0%';
  }
  
  const sign = showSign && value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
}

// Contact sales functionality
export function handleContactSales(tierName: string) {
  const subject = `Interested in ${tierName} - NEXOS Restaurant Management`;
  const body = `Hi NEXOS team,\n\nI'm interested in learning more about the ${tierName} plan for my restaurant operation.\n\nPlease contact me to discuss:\n- Pricing and implementation\n- Feature demonstrations\n- Integration with our existing systems\n\nThank you!`;
  
  const mailtoLink = `mailto:sales@nexossolutions.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.open(mailtoLink, '_blank');
}