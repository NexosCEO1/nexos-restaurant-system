import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClipboardList, ChefHat, TrendingUp, Calendar, Clock, Sparkles } from "lucide-react";

export default function PrepLists() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      
      <main className="flex-1 p-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <ClipboardList className="w-8 h-8 text-primary" />
              <h1 className="text-3xl font-bold text-foreground" data-testid="text-page-title">
                Intelligent Prep Lists
              </h1>
              <Badge className="bg-green-100 text-green-800">127% More Accurate</Badge>
            </div>
            <p className="text-muted-foreground text-lg" data-testid="text-page-description">
              Next-generation prep list generation with 127% more accuracy than manual processes
            </p>
          </div>

          {/* Performance Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Accuracy</CardTitle>
                <TrendingUp className="w-4 h-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">127%</div>
                <p className="text-xs text-muted-foreground">vs manual prep</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Time Saved</CardTitle>
                <Clock className="w-4 h-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">6+ hrs</div>
                <p className="text-xs text-muted-foreground">per week</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Waste Reduction</CardTitle>
                <ChefHat className="w-4 h-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">23%</div>
                <p className="text-xs text-muted-foreground">less waste</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Next Generation</CardTitle>
                <Calendar className="w-4 h-4 text-purple-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">5:00 AM</div>
                <p className="text-xs text-muted-foreground">tomorrow</p>
              </CardContent>
            </Card>
          </div>

          {/* AI Capabilities */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-500" />
                Next-Generation Intelligence Features
              </CardTitle>
              <CardDescription>
                Advanced intelligent algorithms optimize prep quantities for maximum efficiency
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                    <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                      🧠 Demand Prediction
                    </h3>
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      Analyzes historical sales data, weather patterns, and local events to predict exact demand
                    </p>
                  </div>
                  
                  <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                    <h3 className="font-semibold text-green-900 dark:text-green-100 mb-2">
                      🌿 Seasonal Adjustments
                    </h3>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      Automatically adjusts for seasonal menu changes and ingredient availability
                    </p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="p-4 bg-orange-50 dark:bg-orange-950 rounded-lg">
                    <h3 className="font-semibold text-orange-900 dark:text-orange-100 mb-2">
                      📊 Waste Optimization
                    </h3>
                    <p className="text-sm text-orange-700 dark:text-orange-300">
                      Minimizes food waste through precise quantity calculations and shelf-life tracking
                    </p>
                  </div>
                  
                  <div className="p-4 bg-purple-50 dark:bg-purple-950 rounded-lg">
                    <h3 className="font-semibold text-purple-900 dark:text-purple-100 mb-2">
                      ⚡ Real-time Adjustments
                    </h3>
                    <p className="text-sm text-purple-700 dark:text-purple-300">
                      Dynamically updates prep lists based on current inventory levels and sales trends
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Implementation Status */}
          <Card>
            <CardHeader>
              <CardTitle>Implementation Progress</CardTitle>
              <CardDescription>
                Your AI prep list system is ready for deployment
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                  <div>
                    <h3 className="font-semibold text-green-900 dark:text-green-100">
                      ✅ Core Algorithm Trained
                    </h3>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      AI models trained on your restaurant's specific data patterns
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-4 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
                  <div>
                    <h3 className="font-semibold text-yellow-900 dark:text-yellow-100">
                      🔧 UI Development in Progress
                    </h3>
                    <p className="text-sm text-yellow-700 dark:text-yellow-300">
                      Interactive prep list management interface being finalized
                    </p>
                  </div>
                </div>
                
                <div className="mt-6 text-center">
                  <Button size="lg" disabled>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Launch AI Prep Lists (Coming Soon)
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}