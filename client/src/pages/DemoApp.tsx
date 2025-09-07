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
  MousePointer,
  CreditCard,
  Smartphone,
  Wifi,
  Settings,
  Globe,
  ClipboardList
} from 'lucide-react';
import { calculateROI, calculateMonthlyPrice, formatCurrency, formatPercentage, pricingTiers, handleContactSales } from '@/utils/pricing';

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
      icon: Building2,
      title: "Universal POS Integration",
      stats: "12+ POS Systems - Fully Automated",
      description: "NEXOS automatically synchronizes with major POS platforms including Toast, Clover, Square, Vitabyte, Simphony Oracle, RPower, and Restaurant365. Eliminate manual data entry and reduce administrative labor by 6+ hours per week with seamless, real-time automation that requires zero staff intervention."
    },
    {
      icon: BarChart3,
      title: "Automated Analytics & Smart Reporting",
      stats: "Self-Generating Intelligence Reports",
      description: "Eliminate manual report creation with AI-powered analytics that automatically generate comprehensive business intelligence. Save 8+ hours weekly on report preparation while gaining deeper insights into sales performance, inventory optimization, and labor efficiency across all locations."
    },
    {
      icon: Zap,
      title: "Automated Payment & Transaction Processing",
      stats: "Zero-Touch Payment Reconciliation",
      description: "Automatically process and reconcile all payment types including credit cards, mobile payments, and contactless transactions. Eliminate 3+ hours daily of manual payment reconciliation work while ensuring PCI DSS compliance and reducing transaction errors by 97%."
    },
    {
      icon: Package,
      title: "Automated Staff Scheduling & Labor Optimization",
      stats: "47% Labor Cost Reduction",
      description: "Eliminate manual scheduling with AI-powered automation. NEXOS automatically creates optimal staff schedules based on sales forecasts, labor budgets, and employee availability - reducing manager scheduling time from 8 hours to 15 minutes per week while optimizing labor costs."
    },
    {
      icon: Users,
      title: "Automated Staff Management & Intelligent Scheduling",
      stats: "47% Labor Cost Reduction",
      description: "Eliminate manual scheduling with AI-powered automation that creates optimal staff schedules based on sales forecasts, labor budgets, and employee availability. Reduce manager scheduling time from 8 hours to 15 minutes per week while automatically optimizing labor costs and coverage."
    },
    {
      icon: Shield,
      title: "Automated Security & Self-Monitoring Systems",
      stats: "24/7 Autonomous Protection",
      description: "Military-grade security with automated threat detection, self-healing systems, and intelligent monitoring that eliminates the need for dedicated IT staff. Save $4,200+ monthly per location on security management while maintaining enterprise-level protection with zero manual intervention."
    }
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      {/* Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 text-white">
        <div className="absolute inset-0 bg-black/30"></div>
        <div className="relative container mx-auto px-4 py-20">
          <div className="text-center space-y-8">
            <div className="flex items-center justify-center space-x-4 mb-6">
              <div className="w-16 h-16 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-sm border border-white/20">
                <Building2 className="w-10 h-10" />
              </div>
              <h1 className="text-6xl font-bold tracking-tight">NEXOS</h1>
            </div>
            <p className="text-2xl font-light opacity-90 max-w-2xl mx-auto">
              All-in-One Restaurant Technology Platform
            </p>
            <p className="text-lg opacity-80 max-w-5xl mx-auto leading-relaxed">
              NEXOS provides enterprise-grade technology solutions to restaurants, chains, and franchises. 
              Since our founding, we've delivered unified POS integration, automated operations, and intelligent 
              business analytics — all under one platform designed for the demands of modern F&B operations.
            </p>
            
            {/* Trust Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto mt-12">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <div className="text-3xl font-bold mb-1">12+</div>
                <div className="text-sm opacity-80 uppercase tracking-wide">POS Systems</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <div className="text-3xl font-bold mb-1">96%</div>
                <div className="text-sm opacity-80 uppercase tracking-wide">Automation Accuracy</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <div className="text-3xl font-bold mb-1">47%</div>
                <div className="text-sm opacity-80 uppercase tracking-wide">Labor Cost Savings</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <div className="text-3xl font-bold mb-1">24/7</div>
                <div className="text-sm opacity-80 uppercase tracking-wide">Auto Operations</div>
              </div>
            </div>

            {/* Purpose Statement */}
            <div className="max-w-4xl mx-auto mt-16 p-8 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10">
              <h2 className="text-2xl font-semibold mb-4">Purpose-Built for the Demands of F&B</h2>
              <p className="text-lg opacity-90 leading-relaxed">
                At NEXOS, quality means reliability, speed, and control. Every product and service is tailored to the 
                operational realities of restaurants, bars, cafés, and chains — not generic templates. Our ability to 
                customize complex workflows, deploy advanced reporting, and integrate modern POS infrastructure makes 
                us a trusted partner to growing restaurant operations.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-4">
            <TabsTrigger value="overview">System Overview</TabsTrigger>
            <TabsTrigger value="roi">ROI Calculator</TabsTrigger>
            <TabsTrigger value="pricing">Pricing Plans</TabsTrigger>
            <TabsTrigger value="automation">Prep Automation</TabsTrigger>
          </TabsList>

          {/* System Overview Tab */}
          <TabsContent value="overview" className="space-y-8">
            <div className="text-center space-y-6 mb-12">
              <h2 className="text-4xl font-bold text-slate-800 dark:text-slate-100">
                What is our Goal
              </h2>
              <p className="text-xl text-slate-600 dark:text-slate-300 max-w-4xl mx-auto leading-relaxed">
                NEXOS's mission is to enable restaurant groups and hospitality brands to scale profitably with a 
                unified technology backbone. By eliminating the complexity of disconnected POS, payment, and 
                operations software, we help our clients deliver better service, streamline costs, and gain total 
                operational visibility — all while staying focused on what they do best: serving guests.
              </p>
            </div>
            <div className="text-center space-y-4 mb-8">
              <h3 className="text-2xl font-semibold text-slate-800 dark:text-slate-100">
                Smart Systems for Better Business
              </h3>
              <p className="text-lg text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
                Explore our comprehensive restaurant technology solutions designed for enterprise operations
              </p>
              <div className="flex items-center justify-center space-x-2 text-blue-600 dark:text-blue-400">
                <Eye className="w-4 h-4" />
                <span className="text-sm font-medium">Click any solution to learn more</span>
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

            {/* Products & Services Section - Like Vitabyte */}
            <div className="bg-slate-50 dark:bg-slate-900 py-16 mt-16">
              <div className="container mx-auto px-4">
                <div className="text-center mb-12">
                  <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-4">
                    Our Products
                  </h2>
                  <p className="text-lg text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
                    Comprehensive restaurant technology solutions for modern operations
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                  <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                    <CardHeader className="text-center pb-4">
                      <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mx-auto mb-4">
                        <Building2 className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                      </div>
                      <CardTitle className="text-xl">Universal POS Integration</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center">
                      <p className="text-slate-600 dark:text-slate-300 mb-4">
                        Connect with Toast, Vitabyte, Clover, Square, and 12+ other POS systems seamlessly.
                      </p>
                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        Enterprise Ready
                      </Badge>
                    </CardContent>
                  </Card>
                  
                  <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                    <CardHeader className="text-center pb-4">
                      <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mx-auto mb-4">
                        <CreditCard className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                      </div>
                      <CardTitle className="text-xl">Payment Processing</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center">
                      <p className="text-slate-600 dark:text-slate-300 mb-4">
                        Unified payment infrastructure with contactless, mobile, and traditional payment support.
                      </p>
                      <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                        PCI Compliant
                      </Badge>
                    </CardContent>
                  </Card>
                  
                  <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                    <CardHeader className="text-center pb-4">
                      <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center mx-auto mb-4">
                        <Smartphone className="w-8 h-8 text-green-600 dark:text-green-400" />
                      </div>
                      <CardTitle className="text-xl">Online Ordering</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center">
                      <p className="text-slate-600 dark:text-slate-300 mb-4">
                        Mobile-optimized ordering platform with real-time menu management and delivery integration.
                      </p>
                      <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                        Mobile First
                      </Badge>
                    </CardContent>
                  </Card>
                </div>
                
                {/* Live Demo Status */}
                <Card className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950/20 dark:to-blue-950/20 border-2 border-green-200 dark:border-green-800">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2 text-green-700 dark:text-green-300">
                      <PlayCircle className="w-6 h-6" />
                      <span>🎯 Live System Status</span>
                    </CardTitle>
                    <CardDescription className="text-green-600 dark:text-green-400">
                      Real-time demonstration of NEXOS operations across restaurant locations
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-white dark:bg-slate-900 rounded-lg border">
                        <div className="text-2xl font-bold text-green-600">99.96%</div>
                        <div className="text-sm text-muted-foreground">Sync Accuracy</div>
                        <div className="text-xs text-green-600 mt-1">✅ Enterprise Grade</div>
                      </div>
                      <div className="text-center p-4 bg-white dark:bg-slate-900 rounded-lg border">
                        <div className="text-2xl font-bold text-blue-600">254</div>
                        <div className="text-sm text-muted-foreground">Records Processed</div>
                        <div className="text-xs text-blue-600 mt-1">🔄 Just completed</div>
                      </div>
                      <div className="text-center p-4 bg-white dark:bg-slate-900 rounded-lg border">
                        <div className="text-2xl font-bold text-purple-600">Healthy</div>
                        <div className="text-sm text-muted-foreground">System Status</div>
                        <div className="text-xs text-purple-600 mt-1">🟢 All systems operational</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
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

          {/* Services Section - Like Vitabyte */}
          <TabsContent value="overview" className="space-y-8">
            <div className="bg-white dark:bg-slate-950 py-16">
              <div className="container mx-auto px-4">
                <div className="text-center mb-12">
                  <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-4">
                    Our Services
                  </h2>
                  <p className="text-lg text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
                    Comprehensive support and services to scale your restaurant operations profitably
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                  {/* Service Cards */}
                  <div className="text-center group">
                    <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                      <Zap className="w-10 h-10 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h3 className="text-xl font-semibold mb-4">Implementation & Setup</h3>
                    <p className="text-slate-600 dark:text-slate-300">
                      Expert implementation team handles complete system deployment, training, and integration across all your locations.
                    </p>
                  </div>
                  
                  <div className="text-center group">
                    <div className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                      <Shield className="w-10 h-10 text-green-600 dark:text-green-400" />
                    </div>
                    <h3 className="text-xl font-semibold mb-4">24/7 Technical Support</h3>
                    <p className="text-slate-600 dark:text-slate-300">
                      Round-the-clock technical support with dedicated account management for enterprise clients and guaranteed response times.
                    </p>
                  </div>
                  
                  <div className="text-center group">
                    <div className="w-20 h-20 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                      <BarChart3 className="w-10 h-10 text-purple-600 dark:text-purple-400" />
                    </div>
                    <h3 className="text-xl font-semibold mb-4">Custom Analytics</h3>
                    <p className="text-slate-600 dark:text-slate-300">
                      Tailored reporting and analytics dashboards designed for your specific business requirements and KPIs.
                    </p>
                  </div>
                </div>
                
                {/* Payment Options Section */}
                <div className="bg-gradient-to-r from-slate-100 to-blue-50 dark:from-slate-900 dark:to-blue-950 rounded-2xl p-8 mb-16">
                  <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-4">
                      Payment Options
                    </h2>
                    <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
                      Flexible payment processing solutions integrated with your POS system
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="text-center p-4 bg-white dark:bg-slate-800 rounded-lg shadow">
                      <CreditCard className="w-8 h-8 text-blue-600 mx-auto mb-3" />
                      <h4 className="font-semibold mb-2">Credit Cards</h4>
                      <p className="text-sm text-slate-600 dark:text-slate-300">Visa, Mastercard, Amex, Discover</p>
                    </div>
                    
                    <div className="text-center p-4 bg-white dark:bg-slate-800 rounded-lg shadow">
                      <Smartphone className="w-8 h-8 text-green-600 mx-auto mb-3" />
                      <h4 className="font-semibold mb-2">Mobile Payments</h4>
                      <p className="text-sm text-slate-600 dark:text-slate-300">Apple Pay, Google Pay, Samsung Pay</p>
                    </div>
                    
                    <div className="text-center p-4 bg-white dark:bg-slate-800 rounded-lg shadow">
                      <Wifi className="w-8 h-8 text-purple-600 mx-auto mb-3" />
                      <h4 className="font-semibold mb-2">Contactless</h4>
                      <p className="text-sm text-slate-600 dark:text-slate-300">NFC, Tap-to-Pay, RFID</p>
                    </div>
                    
                    <div className="text-center p-4 bg-white dark:bg-slate-800 rounded-lg shadow">
                      <Package className="w-8 h-8 text-orange-600 mx-auto mb-3" />
                      <h4 className="font-semibant mb-2">Gift Cards</h4>
                      <p className="text-sm text-slate-600 dark:text-slate-300">Digital & Physical Cards</p>
                    </div>
                  </div>
                </div>
                
                {/* Call to Action */}
                <div className="text-center">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                    <Card className="border-2 border-blue-200 dark:border-blue-800 hover:shadow-lg transition-shadow cursor-pointer">
                      <CardContent className="p-6 text-center">
                        <Users className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold mb-2">Careers</h3>
                        <p className="text-slate-600 dark:text-slate-300 text-sm mb-4">
                          Join our growing team of restaurant technology experts
                        </p>
                        <Button variant="outline" size="sm">
                          View Opportunities
                        </Button>
                      </CardContent>
                    </Card>
                    
                    <Card className="border-2 border-green-200 dark:border-green-800 hover:shadow-lg transition-shadow cursor-pointer">
                      <CardContent className="p-6 text-center">
                        <Settings className="w-12 h-12 text-green-600 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold mb-2">Our Services</h3>
                        <p className="text-slate-600 dark:text-slate-300 text-sm mb-4">
                          Complete implementation and ongoing support services
                        </p>
                        <Button variant="outline" size="sm">
                          Learn More
                        </Button>
                      </CardContent>
                    </Card>
                    
                    <Card className="border-2 border-purple-200 dark:border-purple-800 hover:shadow-lg transition-shadow cursor-pointer">
                      <CardContent className="p-6 text-center">
                        <Globe className="w-12 h-12 text-purple-600 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold mb-2">Contact Us</h3>
                        <p className="text-slate-600 dark:text-slate-300 text-sm mb-4">
                          Ready to transform your restaurant operations?
                        </p>
                        <Button variant="outline" size="sm">
                          Get Started
                        </Button>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
            </div>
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
                      onClick={() => handleContactSales(tier.name)}
                      data-testid={`contact-sales-${tier.name.toLowerCase().replace(/\s+/g, '-')}`}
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
                  <Button 
                    variant="outline" 
                    className="border-purple-300 text-purple-700 hover:bg-purple-50 dark:border-purple-700 dark:text-purple-300"
                    onClick={() => handleContactSales('NEXOS Enterprise')}
                    data-testid="contact-enterprise-sales"
                  >
                    Contact Enterprise Sales
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Prep Automation Tab */}
          <TabsContent value="automation" className="space-y-8">
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-bold text-foreground">
                <ClipboardList className="inline w-8 h-8 mr-2 text-primary" />
                Automated Prep List Generation
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Eliminate manual prep counting and reduce labor costs with intelligent automation
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
              <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-2 border-green-200 dark:border-green-800">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2 text-green-900 dark:text-green-100">
                    <Clock className="w-6 h-6 text-green-600" />
                    <span>Labor Savings</span>
                  </CardTitle>
                  <CardDescription className="text-green-700 dark:text-green-300">
                    Dramatic reduction in manual prep work
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-white/60 dark:bg-gray-800/60 rounded-lg">
                      <span className="font-medium">Manual prep counting</span>
                      <span className="text-red-600 font-bold">2.5 hours/day</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-white/60 dark:bg-gray-800/60 rounded-lg">
                      <span className="font-medium">With NEXOS automation</span>
                      <span className="text-green-600 font-bold">5 minutes/day</span>
                    </div>
                    <div className="text-center p-4 bg-green-100 dark:bg-green-900/30 rounded-lg">
                      <div className="text-2xl font-bold text-green-800 dark:text-green-200">96% Time Savings</div>
                      <div className="text-sm text-green-600 dark:text-green-400">$847/month saved per location</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border-2 border-blue-200 dark:border-blue-800">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2 text-blue-900 dark:text-blue-100">
                    <Sparkles className="w-6 h-6 text-blue-600" />
                    <span>Intelligent Automation</span>
                  </CardTitle>
                  <CardDescription className="text-blue-700 dark:text-blue-300">
                    AI-powered prep list generation
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-blue-500 mt-0.5" />
                      <span className="text-sm">Automatically analyzes sales data and forecasts demand</span>
                    </div>
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-blue-500 mt-0.5" />
                      <span className="text-sm">Accounts for seasonal trends and special events</span>
                    </div>
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-blue-500 mt-0.5" />
                      <span className="text-sm">Adjusts for current inventory levels automatically</span>
                    </div>
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-blue-500 mt-0.5" />
                      <span className="text-sm">Generates optimized prep quantities every morning at 5 AM</span>
                    </div>
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-blue-500 mt-0.5" />
                      <span className="text-sm">Reduces food waste by 32% through precise calculations</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-950/20 dark:to-violet-950/20 border-2 border-purple-200 dark:border-purple-800">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2 text-purple-900 dark:text-purple-100">
                    <Target className="w-6 h-6 text-purple-600" />
                    <span>Accuracy & Efficiency</span>
                  </CardTitle>
                  <CardDescription className="text-purple-700 dark:text-purple-300">
                    Precision that eliminates guesswork
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-purple-800 dark:text-purple-200 mb-2">96.3%</div>
                      <div className="text-sm text-purple-600 dark:text-purple-400">Prep Accuracy Rate</div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Over-prep reduction</span>
                        <span className="font-medium text-purple-700 dark:text-purple-300">78%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Under-prep incidents</span>
                        <span className="font-medium text-purple-700 dark:text-purple-300">-89%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Staff prep training time</span>
                        <span className="font-medium text-purple-700 dark:text-purple-300">-95%</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-orange-50 to-yellow-50 dark:from-orange-950/20 dark:to-yellow-950/20 border-2 border-orange-200 dark:border-orange-800">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2 text-orange-900 dark:text-orange-100">
                    <DollarSign className="w-6 h-6 text-orange-600" />
                    <span>Cost Impact</span>
                  </CardTitle>
                  <CardDescription className="text-orange-700 dark:text-orange-300">
                    Real savings across your operation
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="p-3 bg-white/60 dark:bg-gray-800/60 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Labor cost reduction</span>
                        <span className="text-lg font-bold text-orange-600">$847/month</span>
                      </div>
                      <div className="text-xs text-orange-500 mt-1">Per location</div>
                    </div>
                    <div className="p-3 bg-white/60 dark:bg-gray-800/60 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Food waste savings</span>
                        <span className="text-lg font-bold text-orange-600">$420/month</span>
                      </div>
                      <div className="text-xs text-orange-500 mt-1">Per location</div>
                    </div>
                    <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Total Monthly Savings</span>
                        <span className="text-xl font-bold text-orange-700 dark:text-orange-300">$1,267</span>
                      </div>
                      <div className="text-xs text-center text-orange-600 dark:text-orange-400 mt-2">ROI achieved in 2.1 months</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="max-w-4xl mx-auto">
              <Card className="bg-gradient-to-r from-gray-50 to-slate-50 dark:from-gray-950 dark:to-slate-950 border-2 border-gray-200 dark:border-gray-800">
                <CardContent className="p-8">
                  <h3 className="text-2xl font-bold text-center mb-6 text-gray-900 dark:text-gray-100">
                    🎯 How NEXOS Prep Automation Works
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center space-y-3">
                      <div className="w-16 h-16 mx-auto bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                        <BarChart3 className="w-8 h-8 text-blue-600" />
                      </div>
                      <h4 className="font-semibold text-gray-900 dark:text-gray-100">1. Data Analysis</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-300">AI analyzes historical sales, current inventory, and seasonal patterns to predict demand</p>
                    </div>
                    <div className="text-center space-y-3">
                      <div className="w-16 h-16 mx-auto bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                        <ClipboardList className="w-8 h-8 text-green-600" />
                      </div>
                      <h4 className="font-semibold text-gray-900 dark:text-gray-100">2. Auto-Generation</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-300">System generates optimized prep lists every morning at 5 AM, automatically sent to kitchen staff</p>
                    </div>
                    <div className="text-center space-y-3">
                      <div className="w-16 h-16 mx-auto bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center">
                        <TrendingUp className="w-8 h-8 text-purple-600" />
                      </div>
                      <h4 className="font-semibold text-gray-900 dark:text-gray-100">3. Continuous Learning</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-300">Machine learning continuously improves accuracy based on actual usage and feedback</p>
                    </div>
                  </div>
                  <div className="text-center mt-8">
                    <Button 
                      onClick={() => handleContactSales('Prep Automation Demo')}
                      className="bg-primary hover:bg-primary/90"
                      data-testid="prep-automation-demo"
                    >
                      See Prep Automation in Action
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}