import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingDown, Calculator, Target, Building2, DollarSign, BarChart3 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { calculateROI, formatCurrency, formatPercentage } from "@/utils/pricing";

export function FoodCostAnalyticsPanel() {
  // Configuration: Total locations for this enterprise
  const totalLocations = 213;
  
  // Calculate dynamic pricing based on tier system  
  const roiData = calculateROI(totalLocations, 15247); // $15,247 avg savings per location
  
  // Simulated executive-level food cost data based on real A vs T reports
  const foodCostMetrics = {
    actualVsTheoretical: {
      lastPeriod: {
        actual: 31.2,
        theoretical: 28.8,
        variance: -2.4, // Negative is better (actual lower than theoretical)
        improvement: 1.1 // Improvement from previous period
      },
      yearToDate: {
        actual: 30.7,
        theoretical: 28.5,
        variance: -2.2,
        improvement: 0.8
      }
    },
    wasteReduction: {
      preNEXOS: 8.7, // % waste before NEXOS
      postNEXOS: 6.7, // % waste with NEXOS
      reduction: 23.1, // % reduction
      monthlySavings: 8924 // $ saved per month per location
    },
    roiAnalysis: {
      nexosCost: Math.round(roiData.monthlyCost / totalLocations), // Dynamic cost per location
      totalNexosCost: roiData.monthlyCost, // Total monthly cost for all locations
      foodWasteSavings: 8924,
      laborSavings: 4200, // Saved from eliminating manual counting
      efficiencySavings: 2123,
      totalSavings: 15247,
      totalMonthlySavings: roiData.monthlySavings, // Total savings across all locations
      netProfit: roiData.netProfit, // Net profit after NEXOS cost
      roi: roiData.roiRatio // ROI ratio
    },
    multiLocationImpact: {
      totalLocations: totalLocations,
      averageSavingsPerLocation: 15247,
      totalMonthlySavings: roiData.monthlySavings,
      projectedAnnualSavings: roiData.monthlySavings * 12,
      nexosAnnualCost: roiData.monthlyCost * 12,
      netAnnualProfit: roiData.netProfit * 12
    }
  };

  return (
    <div className="space-y-6">
      {/* Executive Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200" data-testid="card-waste-reduction">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <TrendingDown className="h-8 w-8 text-green-600" />
              <span className="text-2xl font-bold text-green-600">
                {formatPercentage(foodCostMetrics.wasteReduction.reduction, false)}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-green-800 mb-2">Waste Reduction</h3>
            <p className="text-sm text-green-700">
              From {formatPercentage(foodCostMetrics.wasteReduction.preNEXOS, false)} to {formatPercentage(foodCostMetrics.wasteReduction.postNEXOS, false)} food waste
            </p>
            <p className="text-xs text-green-600 mt-2 font-medium">
              {formatCurrency(foodCostMetrics.wasteReduction.monthlySavings)}/month savings
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200" data-testid="card-roi-summary">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <Calculator className="h-8 w-8 text-blue-600" />
              <span className="text-2xl font-bold text-blue-600">
                {foodCostMetrics.roiAnalysis.roi.toFixed(1)}x
              </span>
            </div>
            <h3 className="text-lg font-semibold text-blue-800 mb-2">Monthly ROI</h3>
            <p className="text-sm text-blue-700">
              {formatCurrency(foodCostMetrics.roiAnalysis.totalSavings)} savings vs {formatCurrency(foodCostMetrics.roiAnalysis.nexosCost)} cost
            </p>
            <p className="text-xs text-blue-600 mt-2 font-medium">
              {formatCurrency(foodCostMetrics.roiAnalysis.totalSavings - foodCostMetrics.roiAnalysis.nexosCost)} net profit
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200" data-testid="card-enterprise-impact">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <Building2 className="h-8 w-8 text-purple-600" />
              <span className="text-2xl font-bold text-purple-600">
                {foodCostMetrics.multiLocationImpact.totalLocations}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-purple-800 mb-2">Enterprise Scale</h3>
            <p className="text-sm text-purple-700">
              Total locations with NEXOS capability
            </p>
            <p className="text-xs text-purple-600 mt-2 font-medium">
              {formatCurrency(foodCostMetrics.multiLocationImpact.projectedAnnualSavings)} annual potential
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Actual vs Theoretical Analysis */}
        <Card className="bg-card border-border" data-testid="card-avt-analysis">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              Actual vs Theoretical Food Costs
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              NEXOS impact on your A vs T variance reports
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-muted/30 rounded-lg">
                <div>
                  <p className="font-medium">Last Period</p>
                  <p className="text-sm text-muted-foreground">July 29 - Aug 26, 2025</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-green-600">
                    {formatPercentage(foodCostMetrics.actualVsTheoretical.lastPeriod.variance)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatPercentage(foodCostMetrics.actualVsTheoretical.lastPeriod.improvement)} vs previous
                  </p>
                </div>
              </div>

              <div className="flex justify-between items-center p-4 bg-muted/30 rounded-lg">
                <div>
                  <p className="font-medium">Year to Date</p>
                  <p className="text-sm text-muted-foreground">Dec 31, 2024 - Aug 26, 2025</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-green-600">
                    {formatPercentage(foodCostMetrics.actualVsTheoretical.yearToDate.variance)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Consistent improvement
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <h4 className="font-semibold mb-2">How NEXOS Improves Your Numbers:</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  Eliminates overprep through intelligent predictions
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  Uses real Toast inventory + historical patterns
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  Automatically feeds data to Rosnet A vs T reports
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* ROI Breakdown */}
        <Card className="bg-card border-border" data-testid="card-roi-breakdown">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Monthly ROI Breakdown
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Detailed savings analysis per location
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Food Waste Reduction</span>
                <span className="font-bold text-green-600">
                  {formatCurrency(foodCostMetrics.roiAnalysis.foodWasteSavings)}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Labor Savings</span>
                <span className="font-bold text-blue-600">
                  {formatCurrency(foodCostMetrics.roiAnalysis.laborSavings)}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Efficiency Gains</span>
                <span className="font-bold text-purple-600">
                  {formatCurrency(foodCostMetrics.roiAnalysis.efficiencySavings)}
                </span>
              </div>
              
              <div className="border-t pt-3 flex justify-between items-center">
                <span className="font-semibold">Total Monthly Savings</span>
                <span className="text-xl font-bold text-primary">
                  {formatCurrency(foodCostMetrics.roiAnalysis.totalSavings)}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">NEXOS Cost</span>
                <span className="text-sm text-muted-foreground">
                  {formatCurrency(foodCostMetrics.roiAnalysis.nexosCost)}
                </span>
              </div>
              
              <div className="bg-green-50 p-3 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-green-800">Net Monthly Profit</span>
                  <span className="text-xl font-bold text-green-600">
                    {formatCurrency(foodCostMetrics.roiAnalysis.totalSavings - foodCostMetrics.roiAnalysis.nexosCost)}
                  </span>
                </div>
                <p className="text-xs text-green-700 mt-1">
                  {foodCostMetrics.roiAnalysis.roi.toFixed(1)}x return on investment
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enterprise Expansion Opportunity */}
      <Card className="bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200" data-testid="card-expansion-opportunity">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-amber-600" />
            Enterprise Expansion Opportunity
          </CardTitle>
          <p className="text-sm text-amber-700">
            Scale NEXOS across your entire restaurant chain
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-amber-600">
                {foodCostMetrics.multiLocationImpact.totalLocations}
              </p>
              <p className="text-sm text-amber-700">Total Locations</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-amber-600">
                {formatCurrency(foodCostMetrics.multiLocationImpact.averageSavingsPerLocation)}
              </p>
              <p className="text-sm text-amber-700">Avg Monthly Savings</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-amber-600">
                {formatCurrency(foodCostMetrics.multiLocationImpact.totalMonthlySavings)}
              </p>
              <p className="text-sm text-amber-700">Total Monthly Impact</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-amber-600">
                {formatCurrency(foodCostMetrics.multiLocationImpact.projectedAnnualSavings)}
              </p>
              <p className="text-sm text-amber-700">Projected Annual</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}