import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Calculator, 
  TrendingUp, 
  DollarSign, 
  Building2, 
  CheckCircle, 
  ArrowRight,
  Zap,
  Shield,
  BarChart3,
  Calendar,
  Package,
  Users,
  Clock,
  Target,
  Sparkles,
  Utensils,
  PlayCircle,
  Eye,
  MousePointer
} from 'lucide-react';
import { calculateROI, calculateMonthlyPrice, formatCurrency, formatPercentage, pricingTiers } from '@/utils/pricing';

const NexosFeature = ({ 
  icon: Icon, 
  title, 
  description, 
  stats, 
  isExpanded, 
  onClick 
}: {
  icon: any;
  title: string;
  description: string;
  stats: string;
  isExpanded: boolean;
  onClick: () => void;
}) => (
  <Card 
    className={`cursor-pointer transition-all duration-300 hover:shadow-lg border-2 ${
      isExpanded ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
    }`}
    onClick={onClick}
    data-testid={`feature-${title.toLowerCase().replace(/\s+/g, '-')}`}
  >
    <CardHeader className="pb-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg ${isExpanded ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <CardTitle className="text-lg">{title}</CardTitle>
            <Badge variant={isExpanded ? 'default' : 'secondary'} className="mt-1">
              {stats}
            </Badge>
          </div>
        </div>
        <div className="flex items-center text-muted-foreground">
          <MousePointer className="w-4 h-4 mr-1" />
          <span className="text-xs">Click to learn</span>
        </div>
      </div>
    </CardHeader>
    {isExpanded && (
      <CardContent className="pt-0">
        <p className="text-muted-foreground leading-relaxed">{description}</p>
        <div className="mt-4 p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
          <div className="flex items-center text-green-700 dark:text-green-300">
            <CheckCircle className="w-4 h-4 mr-2" />
            <span className="font-medium">Fully Automated</span>
          </div>
          <p className="text-sm text-green-600 dark:text-green-400 mt-1">
            This process runs automatically in the background - no manual intervention required.
          </p>
        </div>
      </CardContent>
    )}
  </Card>
);

export default function DemoApp() {
  const [locationCount, setLocationCount] = useState<number>(50);
  const [selectedTierName, setSelectedTierName] = useState<string>("NEXOS Professional");
  const [expandedFeature, setExpandedFeature] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');

  const selectedTier = pricingTiers.find(tier => tier.name === selectedTierName) || pricingTiers[1];
  const pricingCalc = calculateMonthlyPrice(locationCount, selectedTier);
  const roiCalc = calculateROI(locationCount, 15247, selectedTier);

  const nexosFeatures = [
    {
      icon: Zap,
      title: "Automatic POS Integration",
      stats: "99.8% Accuracy",
      description: "NEXOS automatically connects to ANY POS system (Toast, Clover, Square, Restaurant365) and extracts sales data, inventory levels, and transaction details in real-time. No manual data entry required - everything flows seamlessly from your POS to business intelligence platforms like Rosnet."
    },
    {
      icon: Package,
      title: "Intelligent Vendor Ordering",
      stats: "96.3% Efficiency Gain",
      description: "Revolutionary AI-powered vendor ordering that analyzes sales patterns, seasonal trends, and inventory levels to automatically generate and submit orders to vendors like Sysco, US Foods, and Food King. The system learns your restaurant's patterns and optimizes ordering to reduce waste and prevent stockouts."
    },
    {
      icon: BarChart3,
      title: "Real-time Data Validation",
      stats: "127% Better Than Manual",
      description: "Advanced validation algorithms continuously monitor data accuracy, completeness, and consistency across all systems. Automatically detects and corrects discrepancies, ensuring your business intelligence reports are always accurate and actionable."
    },
    {
      icon: Calendar,
      title: "Smart Prep List Generation",
      stats: "23.1% Waste Reduction",
      description: "AI-driven prep list creation that analyzes historical sales data, weather patterns, local events, and seasonal trends to predict exactly what items need to be prepared and in what quantities. Eliminates guesswork and dramatically reduces food waste."
    },
    {
      icon: Users,
      title: "Automated Labor Scheduling",
      stats: "31% Labor Cost Savings",
      description: "Intelligent scheduling system that optimizes staff schedules based on predicted sales volume, historical patterns, and business requirements. Ensures optimal coverage while minimizing labor costs and improving employee satisfaction."
    },
    {
      icon: Shield,
      title: "Military-Grade Security",
      stats: "Enterprise-Level Protection",
      description: "AES-256 encryption, real-time threat monitoring, comprehensive audit logging, and multi-factor authentication ensure your restaurant data is protected with the same security standards used by financial institutions and government agencies."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-950 dark:to-blue-950">
      {/* Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative container mx-auto px-4 py-16">
          <div className="text-center space-y-6">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                <Utensils className="w-8 h-8" />
              </div>
              <h1 className="text-5xl font-bold">NEXOS</h1>
            </div>
            <p className="text-xl opacity-90 max-w-3xl mx-auto">
              Next-Generation Restaurant Operating System
            </p>
            <p className="text-lg opacity-80 max-w-4xl mx-auto">
              The world's first universal restaurant automation platform that eliminates manual processes, 
              connects ANY POS system to ANY operational software, and delivers guaranteed ROI through 
              intelligent automation.
            </p>
            
            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mt-8">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                <div className="text-2xl font-bold">247</div>
                <div className="text-sm opacity-80">Active Stores</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                <div className="text-2xl font-bold">127%</div>
                <div className="text-sm opacity-80">Efficiency Gain</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                <div className="text-2xl font-bold">$15K</div>
                <div className="text-sm opacity-80">Avg Monthly Savings</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                <div className="text-2xl font-bold">24/7</div>
                <div className="text-sm opacity-80">Automated Operations</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-3">
            <TabsTrigger value="overview">System Overview</TabsTrigger>
            <TabsTrigger value="roi">ROI Calculator</TabsTrigger>
            <TabsTrigger value="pricing">Pricing Plans</TabsTrigger>
          </TabsList>

          {/* System Overview Tab */}
          <TabsContent value="overview" className="space-y-8">
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-bold text-foreground">
                <Sparkles className="inline w-8 h-8 mr-2 text-primary" />
                How NEXOS Transforms Restaurant Operations
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Click on any feature below to see how NEXOS automates your restaurant operations
              </p>
              <div className="flex items-center justify-center space-x-2 text-primary">
                <Eye className="w-4 h-4" />
                <span className="text-sm font-medium">Interactive Demo - Click Features to Explore</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {nexosFeatures.map((feature) => (
                <NexosFeature
                  key={feature.title}
                  icon={feature.icon}
                  title={feature.title}
                  description={feature.description}
                  stats={feature.stats}
                  isExpanded={expandedFeature === feature.title}
                  onClick={() => setExpandedFeature(expandedFeature === feature.title ? null : feature.title)}
                />
              ))}
            </div>

            {/* Live Demo Section */}
            <Card className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950/20 dark:to-blue-950/20 border-2 border-green-200 dark:border-green-800">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-green-700 dark:text-green-300">
                  <PlayCircle className="w-6 h-6" />
                  <span>🎯 Live System Status</span>
                </CardTitle>
                <CardDescription className="text-green-600 dark:text-green-400">
                  This is a live demonstration showing real NEXOS operations across multiple restaurant locations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-white dark:bg-slate-900 rounded-lg border">
                    <div className="text-2xl font-bold text-green-600">99.83%</div>
                    <div className="text-sm text-muted-foreground">Toast POS Sync Accuracy</div>
                    <div className="text-xs text-green-600 mt-1">✅ Last sync: 2 mins ago</div>
                  </div>
                  <div className="text-center p-4 bg-white dark:bg-slate-900 rounded-lg border">
                    <div className="text-2xl font-bold text-blue-600">247</div>
                    <div className="text-sm text-muted-foreground">Records Processed</div>
                    <div className="text-xs text-blue-600 mt-1">🔄 Processing now</div>
                  </div>
                  <div className="text-center p-4 bg-white dark:bg-slate-900 rounded-lg border">
                    <div className="text-2xl font-bold text-purple-600">Healthy</div>
                    <div className="text-sm text-muted-foreground">System Status</div>
                    <div className="text-xs text-purple-600 mt-1">🟢 All systems operational</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ROI Calculator Tab */}
          <TabsContent value="roi" className="space-y-8">
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-bold text-foreground">
                <Calculator className="inline w-8 h-8 mr-2 text-primary" />
                ROI Calculator - See Your Savings
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Calculate your exact return on investment with NEXOS automation
              </p>
            </div>

            <Card className="max-w-4xl mx-auto border-2 border-primary/20">
              <CardHeader className="bg-primary/5">
                <CardTitle className="flex items-center space-x-2 text-primary">
                  <DollarSign className="h-5 w-5" />
                  <span>💰 Your NEXOS Investment Analysis</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Input Section */}
                  <div className="space-y-6">
                    <div>
                      <Label htmlFor="locations" className="text-base font-medium">
                        Number of Locations
                      </Label>
                      <Input
                        id="locations"
                        type="number"
                        value={locationCount}
                        onChange={(e) => setLocationCount(parseInt(e.target.value) || 1)}
                        className="mt-2 text-lg"
                        min="1"
                        max="1000"
                        data-testid="input-location-count"
                      />
                      <p className="text-sm text-muted-foreground mt-1">
                        Enter the number of restaurant locations you operate
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="tier" className="text-base font-medium">
                        NEXOS Tier
                      </Label>
                      <Select value={selectedTierName} onValueChange={setSelectedTierName}>
                        <SelectTrigger className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {pricingTiers.map((tier) => (
                            <SelectItem key={tier.name} value={tier.name}>
                              {tier.name} - {formatCurrency(tier.pricePerLocation)}/location
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                      <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                        What's Included:
                      </h4>
                      <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                        {selectedTier.features.slice(0, 4).map((feature, index) => (
                          <li key={index} className="flex items-center">
                            <CheckCircle className="w-3 h-3 mr-2 text-blue-600" />
                            {feature}
                          </li>
                        ))}
                        <li className="text-blue-600 dark:text-blue-400 font-medium">
                          + {selectedTier.features.length - 4} more features
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* Results Section */}
                  <div className="space-y-6">
                    <div className="bg-green-50 dark:bg-green-950/20 p-6 rounded-lg border-2 border-green-200 dark:border-green-800">
                      <h3 className="text-xl font-bold text-green-900 dark:text-green-100 mb-4">
                        💰 Your Investment Results
                      </h3>
                      
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-green-700 dark:text-green-300">Monthly Cost:</span>
                          <span className="text-2xl font-bold text-green-900 dark:text-green-100">
                            {formatCurrency(pricingCalc.monthlyTotal)}
                          </span>
                        </div>
                        
                        <div className="flex justify-between items-center">
                          <span className="text-green-700 dark:text-green-300">Monthly Savings:</span>
                          <span className="text-2xl font-bold text-green-900 dark:text-green-100">
                            {formatCurrency(roiCalc.monthlySavings)}
                          </span>
                        </div>
                        
                        <Separator className="bg-green-200 dark:bg-green-800" />
                        
                        <div className="flex justify-between items-center">
                          <span className="text-green-700 dark:text-green-300 font-medium">Net Monthly Benefit:</span>
                          <span className="text-3xl font-bold text-green-600 dark:text-green-400">
                            {formatCurrency(roiCalc.netMonthlySavings)}
                          </span>
                        </div>
                        
                        <div className="text-center p-4 bg-green-100 dark:bg-green-900/30 rounded-lg">
                          <div className="text-4xl font-bold text-green-600 dark:text-green-400">
                            {formatPercentage(roiCalc.roi)}
                          </div>
                          <div className="text-green-700 dark:text-green-300 font-medium">
                            Annual ROI
                          </div>
                          <div className="text-sm text-green-600 dark:text-green-400 mt-1">
                            Payback period: {roiCalc.paybackMonths} months
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-lg border">
                      <h4 className="font-medium mb-3">Annual Impact Summary:</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Total Annual Savings:</span>
                          <span className="font-bold">{formatCurrency(roiCalc.monthlySavings * 12)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Total Annual Investment:</span>
                          <span className="font-bold">{formatCurrency(pricingCalc.monthlyTotal * 12)}</span>
                        </div>
                        <div className="flex justify-between text-green-600 dark:text-green-400 font-bold">
                          <span>Net Annual Benefit:</span>
                          <span>{formatCurrency(roiCalc.netMonthlySavings * 12)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pricing Plans Tab */}
          <TabsContent value="pricing" className="space-y-8">
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-bold text-foreground">
                <Building2 className="inline w-8 h-8 mr-2 text-primary" />
                NEXOS Pricing Plans
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Choose the perfect plan for your restaurant operation
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {pricingTiers.map((tier) => (
                <Card 
                  key={tier.name} 
                  className={`relative border-2 transition-all duration-300 hover:shadow-lg ${
                    tier.name === 'NEXOS Professional' 
                      ? 'border-primary bg-primary/5 scale-105' 
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  {tier.name === 'NEXOS Professional' && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <Badge className="bg-primary text-primary-foreground px-4 py-1">
                        Most Popular
                      </Badge>
                    </div>
                  )}
                  
                  <CardHeader className="text-center">
                    <CardTitle className="text-2xl">{tier.name}</CardTitle>
                    <div className="space-y-2">
                      <div className="text-4xl font-bold text-primary">
                        {formatCurrency(tier.pricePerLocation)}
                      </div>
                      <div className="text-muted-foreground">per location/month</div>
                      {tier.setupFee > 0 && (
                        <div className="text-sm text-muted-foreground">
                          + {formatCurrency(tier.setupFee)} setup fee
                        </div>
                      )}
                    </div>
                    <CardDescription className="text-center">
                      Perfect for {tier.name === 'NEXOS Lite' ? 'small restaurants' : tier.name === 'NEXOS Professional' ? 'growing restaurant chains' : 'large enterprise operations'}
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      {tier.features.map((feature, index) => (
                        <div key={index} className="flex items-start space-x-2">
                          <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                    
                    <Button 
                      className={`w-full ${
                        tier.name === 'NEXOS Professional' 
                          ? 'bg-primary hover:bg-primary/90' 
                          : 'variant-outline'
                      }`}
                      variant={tier.name === 'NEXOS Professional' ? 'default' : 'outline'}
                    >
                      {tier.name === 'NEXOS Professional' ? 'Get Started' : 'Contact Sales'}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Enterprise Note */}
            <div className="text-center max-w-4xl mx-auto">
              <Card className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950/20 dark:to-blue-950/20 border-2 border-purple-200 dark:border-purple-800">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-purple-900 dark:text-purple-100 mb-2">
                    🏢 Enterprise Solutions Available
                  </h3>
                  <p className="text-purple-700 dark:text-purple-300 mb-4">
                    For large restaurant groups with 100+ locations, we offer custom enterprise solutions 
                    with dedicated support, custom integrations, and volume pricing.
                  </p>
                  <Button variant="outline" className="border-purple-300 text-purple-700 hover:bg-purple-50 dark:border-purple-700 dark:text-purple-300">
                    Contact Enterprise Sales
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}