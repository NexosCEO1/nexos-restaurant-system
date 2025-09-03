import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BarChart, TrendingUp, DollarSign, Target, Brain, PieChart } from "lucide-react";

export default function Analytics() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      
      <main className="flex-1 p-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <BarChart className="w-8 h-8 text-primary" />
              <h1 className="text-3xl font-bold text-foreground" data-testid="text-page-title">
                Advanced Analytics
              </h1>
              <Badge className="bg-blue-100 text-blue-800">Predictive Insights</Badge>
            </div>
            <p className="text-muted-foreground text-lg" data-testid="text-page-description">
              Next-generation business intelligence with predictive insights and trend analysis
            </p>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Revenue Growth</CardTitle>
                <TrendingUp className="w-4 h-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">+18.2%</div>
                <p className="text-xs text-muted-foreground">vs last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cost Savings</CardTitle>
                <DollarSign className="w-4 h-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$15,247</div>
                <p className="text-xs text-muted-foreground">this month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Efficiency Score</CardTitle>
                <Target className="w-4 h-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">94.8%</div>
                <p className="text-xs text-muted-foreground">operational efficiency</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Predictions</CardTitle>
                <Brain className="w-4 h-4 text-purple-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">96.3%</div>
                <p className="text-xs text-muted-foreground">accuracy rate</p>
              </CardContent>
            </Card>
          </div>

          {/* Analytics Categories */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-green-500" />
                  Sales Analytics
                </CardTitle>
                <CardDescription>Revenue trends and forecasting</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Revenue Forecasting</span>
                    <Badge variant="outline">Real-time</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Menu Performance</span>
                    <Badge variant="outline">AI-Enhanced</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Customer Behavior</span>
                    <Badge variant="outline">Predictive</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Seasonal Trends</span>
                    <Badge variant="outline">Historical</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-blue-500" />
                  Operational Analytics
                </CardTitle>
                <CardDescription>Efficiency and cost optimization</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Labor Optimization</span>
                    <Badge variant="outline">Automated</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Inventory Turnover</span>
                    <Badge variant="outline">Real-time</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Waste Analysis</span>
                    <Badge variant="outline">AI-Powered</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Cost Breakdown</span>
                    <Badge variant="outline">Detailed</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Advanced Features */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-purple-500" />
                AI-Powered Insights
              </CardTitle>
              <CardDescription>
                Machine learning algorithms analyze patterns across all your restaurant data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-4 bg-purple-50 dark:bg-purple-950 rounded-lg">
                  <h3 className="font-semibold text-purple-900 dark:text-purple-100 mb-2">
                    🔮 Predictive Modeling
                  </h3>
                  <p className="text-sm text-purple-700 dark:text-purple-300">
                    Forecast sales, demand, and operational needs up to 30 days in advance
                  </p>
                </div>
                
                <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                  <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                    📊 Anomaly Detection
                  </h3>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    Automatically identify unusual patterns and potential issues before they impact operations
                  </p>
                </div>
                
                <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                  <h3 className="font-semibold text-green-900 dark:text-green-100 mb-2">
                    💡 Optimization Recommendations
                  </h3>
                  <p className="text-sm text-green-700 dark:text-green-300">
                    AI suggests specific actions to improve efficiency and reduce costs
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Coming Soon */}
          <Card>
            <CardHeader>
              <CardTitle>Advanced Dashboard Development</CardTitle>
              <CardDescription>
                Interactive analytics dashboard with real-time charts and customizable reports
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center p-8">
                <BarChart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  Interactive Charts & Reports Coming Soon
                </h3>
                <p className="text-muted-foreground mb-6">
                  Full analytics dashboard with real-time visualizations, custom reports, and exportable data
                </p>
                <Button disabled>
                  <Brain className="w-4 h-4 mr-2" />
                  Launch Full Analytics Suite
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}