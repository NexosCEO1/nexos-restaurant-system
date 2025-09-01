import { useState } from "react";
import { PricingTiers } from "@/components/pricing/PricingTiers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calculator, TrendingUp, DollarSign, Building2, CheckCircle } from "lucide-react";
import { calculateROI, calculateMonthlyPrice, formatCurrency, formatPercentage } from "@/utils/pricing";

export default function Pricing() {
  const [locationCount, setLocationCount] = useState<number>(50);
  const [showCalculator, setShowCalculator] = useState(false);

  const pricingCalc = calculateMonthlyPrice(locationCount);
  const roiCalc = calculateROI(locationCount);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900" data-testid="page-pricing">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center space-y-6 mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white" data-testid="text-page-title">
            💎 NEXOS Pricing & ROI Calculator
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-4xl mx-auto" data-testid="text-page-description">
            Revolutionary AI-powered restaurant operating system that eliminates manual processes and delivers 
            guaranteed ROI. Pricing scales with your business growth.
          </p>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm">
              <div className="text-2xl font-bold text-blue-600">127%</div>
              <div className="text-sm text-gray-600">Better than manual</div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm">
              <div className="text-2xl font-bold text-green-600">23.1%</div>
              <div className="text-sm text-gray-600">Waste reduction</div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm">
              <div className="text-2xl font-bold text-purple-600">$15,247</div>
              <div className="text-sm text-gray-600">Avg monthly savings</div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm">
              <div className="text-2xl font-bold text-orange-600">ROI</div>
              <div className="text-sm text-gray-600">Guaranteed</div>
            </div>
          </div>
        </div>

        {/* ROI Calculator */}
        <div className="mb-12">
          <Card className="max-w-4xl mx-auto border-2 border-blue-200 dark:border-blue-800">
            <CardHeader className="bg-blue-50 dark:bg-blue-950">
              <CardTitle className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
                <Calculator className="h-5 w-5" />
                <span>💰 ROI Calculator - See Your Savings</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Input */}
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="locations" className="text-base font-medium">
                      Number of Locations
                    </Label>
                    <Input
                      id="locations"
                      type="number"
                      min="1"
                      max="1000"
                      value={locationCount}
                      onChange={(e) => setLocationCount(parseInt(e.target.value) || 1)}
                      className="text-lg"
                      data-testid="input-location-count"
                    />
                  </div>
                  
                  <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                      Your Tier: {pricingCalc.tier.name}
                    </h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>Base price per location:</span>
                        <span className="font-medium">{formatCurrency(pricingCalc.basePrice)}/month</span>
                      </div>
                      {pricingCalc.volumeDiscount > 0 && (
                        <div className="flex justify-between text-green-600">
                          <span>Volume discount ({pricingCalc.volumeDiscount}%):</span>
                          <span className="font-medium">
                            -{formatCurrency(pricingCalc.basePrice - pricingCalc.finalPrice)}/month
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between font-semibold text-lg border-t pt-2">
                        <span>Final price per location:</span>
                        <span>{formatCurrency(pricingCalc.finalPrice)}/month</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Results */}
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg text-center">
                      <TrendingUp className="h-8 w-8 text-green-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-green-600" data-testid="text-monthly-savings">
                        {formatCurrency(roiCalc.monthlySavings)}
                      </div>
                      <div className="text-sm text-green-700">Monthly Savings</div>
                    </div>
                    
                    <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg text-center">
                      <DollarSign className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-blue-600" data-testid="text-monthly-cost">
                        {formatCurrency(roiCalc.monthlyCost)}
                      </div>
                      <div className="text-sm text-blue-700">NEXOS Cost</div>
                    </div>
                  </div>

                  <div className="bg-purple-50 dark:bg-purple-950 p-6 rounded-lg text-center">
                    <Building2 className="h-10 w-10 text-purple-600 mx-auto mb-3" />
                    <div className="text-3xl font-bold text-purple-600 mb-1" data-testid="text-net-profit">
                      {formatCurrency(roiCalc.netProfit)}
                    </div>
                    <div className="text-sm text-purple-700 mb-3">Monthly Net Profit</div>
                    <div className="text-lg font-semibold text-purple-800">
                      {roiCalc.roiRatio.toFixed(1)}x ROI • {formatPercentage(roiCalc.roiPercentage, false)} Return
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded text-center">
                      <div className="font-bold text-gray-900 dark:text-white">
                        {formatCurrency(roiCalc.monthlySavings * 12)}
                      </div>
                      <div className="text-gray-600">Annual Savings</div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded text-center">
                      <div className="font-bold text-gray-900 dark:text-white">
                        {roiCalc.paybackPeriodMonths.toFixed(1)} months
                      </div>
                      <div className="text-gray-600">Payback Period</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t">
                <div className="flex items-center justify-center space-x-6 text-sm text-gray-600">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>ROI Guarantee</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>No Hidden Fees</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>5% Annual Increase</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Pricing Tiers */}
        <PricingTiers />

        {/* Enterprise Contact */}
        <div className="mt-12 text-center">
          <Card className="max-w-2xl mx-auto bg-gradient-to-r from-gray-50 to-gray-100 border-2 border-gray-200">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                🏢 Enterprise & Custom Solutions
              </h3>
              <p className="text-gray-600 mb-6">
                For enterprise organizations with 100+ locations, custom integrations, 
                or special requirements, we offer tailored solutions with dedicated support.
              </p>
              <div className="space-y-2 text-sm text-gray-700 mb-6">
                <div>✓ Custom SLA agreements</div>
                <div>✓ Dedicated infrastructure</div>
                <div>✓ Priority feature development</div>
                <div>✓ 24/7 dedicated support team</div>
              </div>
              <Button size="lg" className="bg-gray-800 hover:bg-gray-900">
                Contact Enterprise Sales
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}