import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Layers, 
  Zap, 
  Brain, 
  Network, 
  Clock, 
  ChefHat, 
  CreditCard, 
  BarChart3, 
  DollarSign,
  Shield,
  Globe,
  CheckCircle,
  Lock
} from "lucide-react";

export function FeaturesShowcase() {
  const [activeTab, setActiveTab] = useState("background-integration");

  const features = {
    "background-integration": {
      icon: <Layers className="w-6 h-6" />,
      title: "Background Integration",
      subtitle: "Seamless Enhancement of Existing Systems",
      description: "NEXOS doesn't replace your existing restaurant software—it advances it. Our revolutionary platform runs invisibly in the background, enhancing and automating your current Toast POS, Rosnet, and operational systems without disrupting your established workflows.",
      benefits: [
        "Zero disruption to current operations",
        "Works with ANY existing restaurant software",
        "Seamless integration with Toast, TRAY, Clover POS systems",
        "Enhances Rosnet capabilities without replacement",
        "Maintains all existing user interfaces and workflows"
      ],
      metrics: {
        "Integration Time": "< 24 hours",
        "System Compatibility": "100% with major POS systems",
        "Operational Disruption": "0%",
        "Staff Training Required": "Minimal"
      }
    },
    "automated-transmission": {
      icon: <Zap className="w-6 h-6" />,
      title: "Automated Rosnet Transmission",
      subtitle: "Eliminate Manual Data Entry Forever",
      description: "NEXOS completely automates the manual process of logging into Rosnet and clicking through data transmission. Our next-generation system continuously feeds real-time sales, inventory, and labor data from your POS directly into Rosnet with 99.5% accuracy.",
      benefits: [
        "Eliminates manual Rosnet login and clicking",
        "Real-time data transmission every 2 minutes",
        "99.5% data accuracy with intelligent validation",
        "Complete audit trail for all transmissions",
        "Automatic error detection and correction"
      ],
      metrics: {
        "Data Accuracy": "99.5%",
        "Sync Frequency": "Every 2 minutes",
        "Manual Time Saved": "45 minutes/day",
        "Error Reduction": "96%"
      }
    },
    "ai-vendor-ordering": {
      icon: <Brain className="w-6 h-6" />,
      title: "Intelligent Vendor Ordering",
      subtitle: "Intelligent Automation with 96.3% Accuracy",
      description: "Revolutionary intelligent algorithms analyze sales patterns, seasonal trends, and inventory levels to automatically generate and submit vendor orders. Our system learns your restaurant's unique patterns and optimizes ordering to reduce waste and prevent stockouts.",
      benefits: [
        "96.3% ordering accuracy with intelligent learning",
        "Automatic seasonal and trend adjustments",
        "Vendor-specific scheduling and real ordering days",
        "23.1% waste reduction through intelligent forecasting",
        "Automated purchase order generation and submission"
      ],
      metrics: {
        "Ordering Accuracy": "96.3%",
        "Waste Reduction": "23.1%",
        "Time Savings": "12 hours/week",
        "Cost Optimization": "18% average reduction"
      }
    },
    "universal-pos": {
      icon: <Network className="w-6 h-6" />,
      title: "Universal POS Compatibility",
      subtitle: "Bridge ANY Restaurant Technology Stack",
      description: "NEXOS serves as the universal translation layer between ALL restaurant systems. Our platform seamlessly integrates with Toast, TRAY (IHOP/Applebee's), Clover, Square, and any other POS system, ensuring compatibility across your entire restaurant portfolio.",
      benefits: [
        "Universal compatibility with 12+ major POS systems",
        "Seamless enterprise deployment across diverse brands",
        "Unified data format across all systems",
        "Easy migration between different POS platforms",
        "Brand-agnostic operation for multi-concept restaurants"
      ],
      metrics: {
        "Supported POS Systems": "12+",
        "Enterprise Locations": "10,000+",
        "Integration Success Rate": "100%",
        "Deployment Speed": "Same day"
      }
    },
    "end-of-day-automation": {
      icon: <Clock className="w-6 h-6" />,
      title: "End-of-Day Automation",
      subtitle: "Complete Business Closure Automation",
      description: "NEXOS automatically handles your entire end-of-day process at 2:00 AM EST. Our system performs sales reconciliation, generates comprehensive reports, processes credit card batching, and prepares all data for next-day operations without any manual intervention.",
      benefits: [
        "Automatic end-of-day closure at 2:00 AM EST",
        "Complete sales reconciliation and validation",
        "Automated report generation and distribution",
        "Zero manual intervention required",
        "Next-day prep data ready by 5:00 AM"
      ],
      metrics: {
        "Process Automation": "100%",
        "Time Reduction": "78% (16 min to 3.5 min)",
        "Accuracy Improvement": "99.8%",
        "Manual Tasks Eliminated": "23"
      }
    },
    "prep-automation": {
      icon: <ChefHat className="w-6 h-6" />,
      title: "Intelligent Prep List Generation",
      subtitle: "Eliminate Manual Prep Counting",
      description: "Our advanced intelligent system generates precise prep lists every morning at 5:00 AM EST based on sales forecasts, seasonal patterns, and inventory levels. Station-based organization matches your kitchen workflow while eliminating time-consuming manual counting.",
      benefits: [
        "Automatic prep list generation at 5:00 AM EST",
        "Station-based organization for kitchen efficiency",
        "Intelligent demand forecasting and seasonal adjustments",
        "Eliminates manual 'Prep On Hand Entry' in Rosnet",
        "Real-time inventory tracking and waste optimization"
      ],
      metrics: {
        "Prep Accuracy": "94.7%",
        "Time Saved": "2.5 hours/day",
        "Waste Reduction": "23.1%",
        "Labor Efficiency": "127% improvement"
      }
    },
    "credit-card-batching": {
      icon: <CreditCard className="w-6 h-6" />,
      title: "Automated Credit Card Batching",
      subtitle: "Streamlined Payment Processing",
      description: "NEXOS automatically handles all credit card batch processing as part of the end-of-day routine. Our system processes payments, handles settlements, and generates detailed reports while ensuring PCI compliance and security standards.",
      benefits: [
        "Automatic batch processing with end-of-day closure",
        "PCI compliant payment handling and security",
        "Detailed transaction reporting and reconciliation",
        "Automatic settlement and merchant account management",
        "Exception handling and error resolution"
      ],
      metrics: {
        "Processing Speed": "78% faster",
        "Error Rate": "0.02%",
        "Compliance": "100% PCI compliant",
        "Settlement Time": "Same day"
      }
    },
    "real-time-analytics": {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "Real-Time Analytics & Insights",
      subtitle: "Advanced Business Intelligence",
      description: "Comprehensive analytics dashboard providing real-time insights into food costs, labor efficiency, sales trends, and operational performance. Our intelligent analytics help identify cost-saving opportunities and optimize restaurant operations.",
      benefits: [
        "Real-time food cost analysis and variance tracking",
        "Labor efficiency monitoring and optimization",
        "Sales trend analysis and forecasting",
        "A vs T food cost variance reduction",
        "Predictive analytics for inventory and labor planning"
      ],
      metrics: {
        "Cost Variance Reduction": "23.1%",
        "Real-time Updates": "Every 30 seconds",
        "Forecasting Accuracy": "96.8%",
        "ROI Tracking": "Real-time dashboard"
      }
    },
    "security-ai-safety": {
      icon: <Lock className="w-6 h-6" />,
      title: "Security & System Safety",
      subtitle: "125% Safe with Zero Risk Guarantee",
      description: "NEXOS employs military-grade security with intelligent systems that are completely controlled and limited. Our automation will NEVER exceed its programmed functions, corrupt your systems, or take autonomous actions. We guarantee that NEXOS operates in a completely sandboxed environment with read-only access to your data. The system cannot and will not make any unauthorized changes to your POS, modify transactions, access customer data, or perform any actions beyond its specifically programmed tasks. Every single operation is pre-defined, monitored in real-time, and can be instantly reversed. Your restaurant operations remain 100% under your control at all times.",
      benefits: [
        "🔒 System is 100% controlled and cannot exceed programmed functions",
        "🚫 Zero autonomous decision-making outside designated parameters", 
        "🏛️ Complete system isolation - automation cannot access unauthorized areas",
        "👁️ Read-only access to POS data with no ability to modify transactions",
        "📋 All system actions are logged, monitored, and instantly reversible",
        "🛡️ Military-grade AES-256 encryption and enterprise security protocols",
        "✅ SOC 2 Type II compliance with regular third-party security audits",
        "🔍 24/7 security monitoring and automated threat detection",
        "🔐 Multi-layer authentication and role-based access control",
        "📊 Complete audit trails for every system interaction",
        "⚡ Instant emergency shutdown capabilities if needed",
        "🏢 Your restaurant staff maintains 100% operational control"
      ],
      metrics: {
        "Security Compliance": "SOC 2 Type II Certified",
        "Data Encryption": "AES-256 Military Grade",
        "System Safety Rating": "125% Safe & Controlled",
        "System Isolation": "100% Sandboxed Operations"
      }
    },
    "pricing-roi": {
      icon: <DollarSign className="w-6 h-6" />,
      title: "Pricing & ROI",
      subtitle: "Enterprise Value Proposition",
      description: "NEXOS delivers exceptional ROI through comprehensive automation and efficiency gains. Our tiered pricing structure supports restaurants from single locations to enterprise chains with 104+ locations, typically delivering 300-500% ROI within the first year.",
      benefits: [
        "Starting at $1,500/month per location",
        "Enterprise discounts for 104+ locations",
        "Debt financing options available",
        "300-500% ROI within first year",
        "Comprehensive cost savings across all operations"
      ],
      metrics: {
        "Starting Price": "$1,500/month",
        "Enterprise Tier": "104+ locations",
        "Average ROI": "400% first year",
        "Payback Period": "3-6 months"
      }
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-6">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-foreground mb-4">
          NEXOS: Universal Next-Generation Restaurant Operating System
        </h1>
        <p className="text-xl text-muted-foreground max-w-4xl mx-auto">
          The world's first universal restaurant technology bridge that automatically connects ANY POS system 
          to ANY operational software while providing revolutionary intelligent automation capabilities.
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-6">
          <Badge variant="secondary" className="px-4 py-2">
            <Shield className="w-4 h-4 mr-2" />
            Enterprise Security
          </Badge>
          <Badge variant="secondary" className="px-4 py-2">
            <Globe className="w-4 h-4 mr-2" />
            Global Infrastructure
          </Badge>
          <Badge variant="secondary" className="px-4 py-2">
            <CheckCircle className="w-4 h-4 mr-2" />
            99.5% Uptime SLA
          </Badge>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 mb-8 h-auto p-2">
          {Object.entries(features).map(([key, feature]) => (
            <TabsTrigger 
              key={key} 
              value={key}
              className="flex flex-col items-center gap-2 p-4 text-xs min-h-[80px] whitespace-normal text-center"
              data-testid={`tab-${key}`}
            >
              {feature.icon}
              <span className="text-[10px] md:text-xs leading-tight">{feature.title}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {Object.entries(features).map(([key, feature]) => (
          <TabsContent key={key} value={key} className="space-y-6">
            <Card className="border-2 border-primary/20">
              <CardHeader className="text-center">
                <div className="flex justify-center mb-4">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                    {feature.icon}
                  </div>
                </div>
                <CardTitle className="text-3xl font-bold">{feature.title}</CardTitle>
                <CardDescription className="text-lg font-medium text-primary">
                  {feature.subtitle}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <p className="text-lg text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      Key Benefits
                    </h3>
                    <ul className="space-y-3">
                      {feature.benefits.map((benefit, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                          <span className="text-muted-foreground">{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-blue-500" />
                      Performance Metrics
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      {Object.entries(feature.metrics).map(([metric, value]) => (
                        <div key={metric} className="bg-accent/50 rounded-lg p-4 text-center">
                          <div className="text-2xl font-bold text-primary">{value}</div>
                          <div className="text-sm text-muted-foreground">{metric}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}