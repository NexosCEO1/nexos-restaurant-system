import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, Star, Crown, Building2, Users, TrendingUp } from "lucide-react";

interface PricingTier {
  name: string;
  locationRange: string;
  pricePerLocation: number;
  yearlyIncrease: number;
  badge?: string;
  badgeColor?: string;
  icon: React.ElementType;
  features: string[];
  limitations?: string[];
  setupFee?: number;
  minimumCommitment: string;
  idealFor: string[];
  color: {
    bg: string;
    border: string;
    text: string;
    accent: string;
  };
}

const pricingTiers: PricingTier[] = [
  {
    name: "NEXOS Essential",
    locationRange: "1-10 locations",
    pricePerLocation: 2750,
    yearlyIncrease: 5,
    badge: "Small Chain",
    badgeColor: "bg-blue-100 text-blue-800",
    icon: Users,
    setupFee: 500,
    minimumCommitment: "12 months",
    idealFor: ["Small restaurant groups", "Regional chains", "Family-owned businesses"],
    features: [
      "Complete Toast/Rosnet integration",
      "Intelligent prep list automation",
      "Basic vendor ordering (3 vendors)",
      "Food cost variance tracking",
      "24/7 phone support",
      "Monthly performance reports",
      "Standard implementation (30 days)"
    ],
    limitations: [
      "Limited to 3 vendor integrations",
      "Basic analytics dashboard",
      "Standard support response time"
    ],
    color: {
      bg: "bg-blue-50",
      border: "border-blue-200",
      text: "text-blue-900",
      accent: "text-blue-600"
    }
  },
  {
    name: "NEXOS Professional",
    locationRange: "11-25 locations", 
    pricePerLocation: 2400,
    yearlyIncrease: 5,
    badge: "Most Popular",
    badgeColor: "bg-green-100 text-green-800",
    icon: TrendingUp,
    setupFee: 750,
    minimumCommitment: "12 months",
    idealFor: ["Growing restaurant chains", "Multi-brand operators", "Franchise groups"],
    features: [
      "Everything in Essential",
      "Advanced vendor ordering (7 vendors)",
      "Predictive demand forecasting",
      "Real-time inventory tracking",
      "Advanced A vs T analytics",
      "Priority support (4-hour response)",
      "Dedicated account manager",
      "Custom integration support"
    ],
    limitations: [
      "Limited custom reporting",
      "Standard API rate limits"
    ],
    color: {
      bg: "bg-green-50",
      border: "border-green-200", 
      text: "text-green-900",
      accent: "text-green-600"
    }
  },
  {
    name: "NEXOS Advanced",
    locationRange: "26-50 locations",
    pricePerLocation: 2100,
    yearlyIncrease: 5,
    badge: "Growing Enterprise",
    badgeColor: "bg-purple-100 text-purple-800",
    icon: Building2,
    setupFee: 1000,
    minimumCommitment: "24 months",
    idealFor: ["Large restaurant chains", "Multi-state operators", "Franchise networks"],
    features: [
      "Everything in Professional",
      "Unlimited vendor integrations",
      "Intelligent labor scheduling optimization",
      "Multi-location dashboards",
      "Advanced waste reduction analytics",
      "Custom API integrations",
      "Premium support (2-hour response)",
      "Quarterly business reviews",
      "White-label options available"
    ],
    color: {
      bg: "bg-purple-50",
      border: "border-purple-200",
      text: "text-purple-900", 
      accent: "text-purple-600"
    }
  },
  {
    name: "NEXOS Elite", 
    locationRange: "51-199 locations",
    pricePerLocation: 1950,
    yearlyIncrease: 5,
    badge: "Pre-Enterprise",
    badgeColor: "bg-orange-100 text-orange-800",
    icon: Crown,
    setupFee: 1500,
    minimumCommitment: "36 months",
    idealFor: ["Major restaurant chains", "National franchise systems", "Large hospitality groups"],
    features: [
      "Everything in Advanced",
      "Dedicated infrastructure",
      "Custom ML model training",
      "Advanced forecasting algorithms",
      "Enterprise-grade security",
      "24/7 dedicated support team",
      "Custom feature development",
      "Executive reporting suite",
      "Migration assistance included",
      "Volume purchasing optimization"
    ],
    color: {
      bg: "bg-orange-50",
      border: "border-orange-200",
      text: "text-orange-900",
      accent: "text-orange-600"
    }
  },
  {
    name: "NEXOS Enterprise",
    locationRange: "200+ locations",
    pricePerLocation: 1800,
    yearlyIncrease: 5,
    badge: "Enterprise Scale",
    badgeColor: "bg-gray-100 text-gray-800",
    icon: Star,
    setupFee: 0,
    minimumCommitment: "60 months",
    idealFor: ["Fortune 500 restaurant companies", "International chains", "Enterprise franchisors"],
    features: [
      "Everything in Elite",
      "No setup fees",
      "Custom enterprise deployment",
      "Dedicated cloud infrastructure",
      "Advanced intelligent model customization",
      "Real-time predictive analytics",
      "C-suite executive dashboards",
      "Global 24/7 support",
      "Custom SLA agreements",
      "Dedicated success team",
      "Priority feature development",
      "Enterprise security compliance"
    ],
    color: {
      bg: "bg-gray-50",
      border: "border-gray-200",
      text: "text-gray-900",
      accent: "text-gray-600"
    }
  }
];

export function PricingTiers() {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const calculateAnnualCost = (monthlyRate: number, locations: number) => {
    return monthlyRate * locations * 12;
  };

  const calculateROI = (monthlyRate: number) => {
    // Average customer saves ~$15,247 per location per month
    const avgSavings = 15247;
    const roi = ((avgSavings - monthlyRate) / monthlyRate) * 100;
    return Math.round(roi);
  };

  return (
    <div className="space-y-8" data-testid="pricing-tiers">
      {/* Header */}
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
          NEXOS Pricing Tiers
        </h2>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
          Scalable pricing designed to grow with your business. Every tier includes our 127% efficiency guarantee 
          and proven 23.1% waste reduction technology.
        </p>
        <div className="flex items-center justify-center space-x-6 text-sm text-gray-500">
          <div className="flex items-center space-x-2">
            <Check className="h-4 w-4 text-green-500" />
            <span>All tiers include 5% yearly increase</span>
          </div>
          <div className="flex items-center space-x-2">
            <Check className="h-4 w-4 text-green-500" />
            <span>ROI guarantee or money back</span>
          </div>
          <div className="flex items-center space-x-2">
            <Check className="h-4 w-4 text-green-500" />
            <span>No hidden fees</span>
          </div>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {pricingTiers.map((tier, index) => (
          <Card 
            key={tier.name} 
            className={`relative ${tier.color.bg} ${tier.color.border} hover:shadow-lg transition-all duration-300 ${
              tier.badge === "Most Popular" ? "ring-2 ring-green-500 scale-105" : ""
            }`}
            data-testid={`tier-${tier.name.toLowerCase().replace(/\s+/g, '-')}`}
          >
            {tier.badge && (
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <Badge className={tier.badgeColor}>
                  {tier.badge}
                </Badge>
              </div>
            )}
            
            <CardHeader className="text-center pb-4">
              <div className={`w-12 h-12 mx-auto mb-4 ${tier.color.bg} rounded-full flex items-center justify-center`}>
                <tier.icon className={`h-6 w-6 ${tier.color.accent}`} />
              </div>
              
              <CardTitle className={`text-xl font-bold ${tier.color.text}`}>
                {tier.name}
              </CardTitle>
              
              <div className="space-y-2">
                <p className={`text-sm ${tier.color.accent} font-medium`}>
                  {tier.locationRange}
                </p>
                
                <div className="space-y-1">
                  <div className={`text-3xl font-bold ${tier.color.text}`}>
                    {formatCurrency(tier.pricePerLocation)}
                  </div>
                  <p className={`text-sm ${tier.color.accent}`}>
                    per location/month
                  </p>
                </div>

                {tier.setupFee && tier.setupFee > 0 && (
                  <p className="text-xs text-gray-500">
                    + {formatCurrency(tier.setupFee)} setup fee
                  </p>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* ROI Highlight */}
              <div className={`${tier.color.bg} p-3 rounded-lg border ${tier.color.border}`}>
                <div className="text-center">
                  <div className={`text-2xl font-bold ${tier.color.accent}`}>
                    {calculateROI(tier.pricePerLocation)}%
                  </div>
                  <p className="text-xs text-gray-600">Average ROI</p>
                </div>
              </div>

              {/* Ideal For */}
              <div>
                <h4 className={`font-semibold text-sm ${tier.color.text} mb-2`}>
                  Ideal For:
                </h4>
                <ul className="space-y-1">
                  {tier.idealFor.map((item, idx) => (
                    <li key={idx} className="text-xs text-gray-600 flex items-start">
                      <span className="w-1 h-1 bg-gray-400 rounded-full mt-1.5 mr-2 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Key Features */}
              <div>
                <h4 className={`font-semibold text-sm ${tier.color.text} mb-2`}>
                  Key Features:
                </h4>
                <ul className="space-y-1">
                  {tier.features.slice(0, 4).map((feature, idx) => (
                    <li key={idx} className="text-xs text-gray-600 flex items-start">
                      <Check className="h-3 w-3 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                  {tier.features.length > 4 && (
                    <li className="text-xs text-gray-500">
                      + {tier.features.length - 4} more features
                    </li>
                  )}
                </ul>
              </div>

              {/* Contract Terms */}
              <div className="text-xs text-gray-500 border-t pt-3">
                <p><strong>Minimum:</strong> {tier.minimumCommitment}</p>
                <p><strong>Yearly increase:</strong> {tier.yearlyIncrease}%</p>
              </div>

              {/* CTA Button */}
              <Button 
                className={`w-full ${
                  tier.badge === "Most Popular" 
                    ? "bg-green-600 hover:bg-green-700" 
                    : tier.badge === "Enterprise Scale"
                    ? "bg-gray-800 hover:bg-gray-900"
                    : `${tier.color.accent.replace('text-', 'bg-').replace('-600', '-600')} hover:${tier.color.accent.replace('text-', 'bg-').replace('-600', '-700')}`
                }`}
                onClick={() => {
                  if (tier.name === "NEXOS Enterprise") {
                    // Open email to sales team for enterprise tier
                    window.location.href = "mailto:mike@titaninnovationsllc.com?subject=NEXOS Enterprise Inquiry&body=Hello,%0D%0A%0D%0AI'm interested in NEXOS Enterprise for my restaurant organization.%0D%0A%0D%0ACompany:%0D%0ANumber of Locations:%0D%0AContact Number:%0D%0A%0D%0APlease contact me to discuss enterprise pricing and features.";
                  } else {
                    // Navigate to billing/subscription page for other tiers
                    window.location.href = "mailto:mike@titaninnovationsllc.com?subject=NEXOS%20" + tier.name.replace(/\s+/g, '%20') + "%20Subscription&body=Hello,%0D%0A%0D%0AI'm interested in the NEXOS " + tier.name + " plan for my restaurant.%0D%0A%0D%0ARestaurant Name:%0D%0ANumber of Locations:%0D%0AContact Number:%0D%0A%0D%0APlease contact me to discuss pricing and setup.";
                  }
                }}
                data-testid={`button-select-${tier.name.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {tier.name === "NEXOS Enterprise" ? "Contact Sales" : "Get Started"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Volume Discounts Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">
          📈 Volume Pricing & Enterprise Benefits
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div>
            <div className="font-medium text-blue-800">25+ Locations</div>
            <div className="text-blue-600">5% volume discount</div>
          </div>
          <div>
            <div className="font-medium text-blue-800">50+ Locations</div>
            <div className="text-blue-600">10% volume discount</div>
          </div>
          <div>
            <div className="font-medium text-blue-800">200+ Locations</div>
            <div className="text-blue-600">15% volume discount</div>
          </div>
          <div>
            <div className="font-medium text-blue-800">Enterprise Scale</div>
            <div className="text-blue-600">Custom pricing available</div>
          </div>
        </div>
        <p className="text-blue-700 mt-3 text-sm">
          <strong>Note:</strong> All pricing includes our patented intelligent technology, complete integration support, 
          and proven ROI guarantee. Enterprise customers receive dedicated infrastructure and custom SLA agreements.
        </p>
      </div>
    </div>
  );
}