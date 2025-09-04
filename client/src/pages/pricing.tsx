import { useState } from "react";
import { PricingTiers } from "@/components/pricing/PricingTiers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calculator, TrendingUp, DollarSign, Building2, CheckCircle } from "lucide-react";
import { calculateROI, calculateMonthlyPrice, formatCurrency, formatPercentage, pricingTiers } from "@/utils/pricing";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Footer from "@/components/Footer";
import ContactForm from "@/components/ContactForm";

export default function Pricing() {
  const [locationCount, setLocationCount] = useState<number>(50);
  const [selectedTierName, setSelectedTierName] = useState<string>("NEXOS Professional");
  const [showCalculator, setShowCalculator] = useState(false);
  const [showContactForm, setShowContactForm] = useState(false);

  const selectedTier = pricingTiers.find(tier => tier.name === selectedTierName) || pricingTiers[1];
  const pricingCalc = calculateMonthlyPrice(locationCount, selectedTier);
  const roiCalc = calculateROI(locationCount, 15247, selectedTier);

  return (
    <div className="min-h-screen nexos-tech-pattern" data-testid="page-pricing">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center space-y-6 mb-12">
          <h1 className="text-4xl font-bold text-foreground" data-testid="text-page-title">
            💎 NEXOS Pricing & ROI Calculator
          </h1>
          <p className="text-xl text-muted-foreground max-w-4xl mx-auto" data-testid="text-page-description">
            Revolutionary next-generation restaurant operating system that eliminates manual processes and delivers 
            guaranteed ROI. Pricing scales with your business growth.
          </p>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <div className="professional-glass p-4 rounded-lg border-2 border-green-500/20">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">127%</div>
              <div className="text-sm text-green-700 dark:text-green-300 font-medium">Better than manual</div>
            </div>
            <div className="professional-glass p-4 rounded-lg">
              <div className="text-2xl font-bold text-chart-2">23.1%</div>
              <div className="text-sm text-muted-foreground">Waste reduction</div>
            </div>
            <div className="professional-glass p-4 rounded-lg">
              <div className="text-2xl font-bold text-chart-5">$15,247</div>
              <div className="text-sm text-muted-foreground">Avg monthly savings</div>
            </div>
            <div className="professional-glass p-4 rounded-lg">
              <div className="text-2xl font-bold text-primary">ROI</div>
              <div className="text-sm text-muted-foreground">Guaranteed</div>
            </div>
          </div>
        </div>

        {/* ROI Calculator */}
        <div className="mb-12">
          <Card className="max-w-4xl mx-auto border-2 border-primary/20">
            <CardHeader className="bg-primary/5">
              <CardTitle className="flex items-center space-x-2 text-primary">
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

                  <div>
                    <Label htmlFor="tier" className="text-base font-medium">
                      Choose Your Tier
                    </Label>
                    <Select value={selectedTierName} onValueChange={setSelectedTierName}>
                      <SelectTrigger className="text-lg" data-testid="select-tier">
                        <SelectValue placeholder="Select a tier" />
                      </SelectTrigger>
                      <SelectContent>
                        {pricingTiers.map((tier) => (
                          <SelectItem key={tier.name} value={tier.name}>
                            {tier.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground mt-2">
                      Choose any tier regardless of location count - pricing adjusts automatically
                    </p>
                  </div>
                  
                  <div className="bg-muted p-4 rounded-lg">
                    <h4 className="font-semibold text-card-foreground mb-2">
                      Your Tier: {pricingCalc.tier.name}
                    </h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>Locations:</span>
                        <span className="font-medium">{locationCount} locations</span>
                      </div>
                      <div className="flex justify-between font-semibold text-lg border-t pt-2">
                        <span>Price per location:</span>
                        <span>{formatCurrency(pricingCalc.finalPrice)}/month</span>
                      </div>
                      <div className="flex justify-between font-bold text-xl text-primary border-t pt-2">
                        <span>Total Monthly Cost:</span>
                        <span>{formatCurrency(pricingCalc.monthlyCost)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Results */}
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-chart-2/10 p-4 rounded-lg text-center">
                      <TrendingUp className="h-8 w-8 text-chart-2 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-chart-2" data-testid="text-monthly-savings">
                        {formatCurrency(roiCalc.monthlySavings)}
                      </div>
                      <div className="text-sm text-chart-2">Monthly Savings</div>
                    </div>
                    
                    <div className="bg-accent/10 p-4 rounded-lg text-center">
                      <DollarSign className="h-8 w-8 text-accent mx-auto mb-2" />
                      <div className="text-2xl font-bold text-accent" data-testid="text-monthly-cost">
                        {formatCurrency(roiCalc.monthlyCost)}
                      </div>
                      <div className="text-sm text-accent">NEXOS Cost</div>
                    </div>
                  </div>

                  <div className="bg-chart-5/10 p-6 rounded-lg text-center">
                    <Building2 className="h-10 w-10 text-chart-5 mx-auto mb-3" />
                    <div className="text-3xl font-bold text-chart-5 mb-1" data-testid="text-net-profit">
                      {formatCurrency(roiCalc.netProfit)}
                    </div>
                    <div className="text-sm text-chart-5 mb-3">Monthly Net Profit</div>
                    <div className="text-lg font-semibold text-chart-5">
                      {roiCalc.roiRatio.toFixed(1)}x ROI • {formatPercentage(roiCalc.roiPercentage, false)} Return
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="bg-muted p-3 rounded text-center">
                      <div className="font-bold text-card-foreground">
                        {formatCurrency(roiCalc.monthlySavings * 12)}
                      </div>
                      <div className="text-muted-foreground">Annual Savings</div>
                    </div>
                    <div className="bg-muted p-3 rounded text-center">
                      <div className="font-bold text-card-foreground">
                        {roiCalc.paybackPeriodMonths.toFixed(1)} months
                      </div>
                      <div className="text-muted-foreground">Payback Period</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t">
                <div className="flex items-center justify-center space-x-6 text-sm text-muted-foreground">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-chart-2" />
                    <span>ROI Guarantee</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-chart-2" />
                    <span>No Hidden Fees</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-chart-2" />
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
          <Card className="max-w-2xl mx-auto bg-gradient-to-r from-card to-muted/50 border-2 border-border">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold text-card-foreground mb-4">
                🏢 Enterprise & Custom Solutions
              </h3>
              <p className="text-muted-foreground mb-6">
                For enterprise organizations with 100+ locations, custom integrations, 
                or special requirements, we offer tailored solutions with dedicated support.
              </p>
              <div className="space-y-2 text-sm text-muted-foreground mb-6">
                <div>✓ Custom SLA agreements</div>
                <div>✓ Dedicated infrastructure</div>
                <div>✓ Priority feature development</div>
                <div>✓ 24/7 dedicated support team</div>
              </div>
              <Button 
                size="lg" 
                className="bg-primary hover:bg-primary/90"
                onClick={() => {
                  setShowContactForm(true);
                }}
              >
                Contact Enterprise Sales
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <Footer />
      <ContactForm 
        open={showContactForm} 
        onClose={() => setShowContactForm(false)}
        source="Pricing Page - Enterprise Inquiry"
        defaultSubject="NEXOS Enterprise Inquiry"
      />
    </div>
  );
}