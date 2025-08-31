import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, TrendingUp, Target, Zap, BarChart3, Users, Clock, DollarSign } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface WeeklySchedule {
  weekStarting: string;
  shifts: any[];
  totalHours: number;
  totalCost: number;
  projectedSales: number;
  laborPercentage: number;
}

interface ProfitAnalysis {
  currentProfitMargin: number;
  optimizedProfitMargin: number;
  potentialSavings: number;
  efficiencyGains: number;
  recommendedActions: string[];
}

interface AdvancedScheduleResult {
  schedules: WeeklySchedule[];
  projections: any[];
  profitOptimization: ProfitAnalysis;
  totalLaborCost: number;
  projectedRevenue: number;
  profitMargin: number;
}

export function AdvancedSchedulingPanel() {
  const [horizon, setHorizon] = useState<'week' | 'two_weeks' | 'month'>('two_weeks');
  const [startDate, setStartDate] = useState(() => {
    const today = new Date();
    const monday = new Date(today);
    monday.setDate(today.getDate() - today.getDay() + 1);
    return monday.toISOString().split('T')[0];
  });

  const queryClient = useQueryClient();

  // Advanced Schedule Generation
  const generateAdvancedMutation = useMutation({
    mutationFn: async (): Promise<AdvancedScheduleResult> => {
      return apiRequest(`/api/schedule/advanced/default_store`, 'POST', {
        startDate,
        horizon
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/schedule'] });
    }
  });

  const horizonOptions = [
    { value: 'week', label: '1 Week', description: 'Quick weekly planning' },
    { value: 'two_weeks', label: '2 Weeks', description: 'Bi-weekly optimization' },
    { value: 'month', label: '1 Month', description: 'Long-term strategic planning' }
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const result = generateAdvancedMutation.data;

  return (
    <Card className="gradient-border" data-testid="card-advanced-scheduling">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-primary" />
              <span className="text-lg font-semibold text-foreground">Advanced Labor Projections</span>
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              AI-powered scheduling with profit optimization using historical data analysis
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Zap className="h-4 w-4 text-yellow-500" />
            <span className="text-sm font-medium text-foreground">120% more profitable</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Planning Horizon</label>
            <select
              value={horizon}
              onChange={(e) => setHorizon(e.target.value as any)}
              className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
              data-testid="select-horizon"
            >
              {horizonOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label} - {option.description}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
              data-testid="input-start-date"
            />
          </div>
          
          <div className="flex items-end">
            <Button
              onClick={() => generateAdvancedMutation.mutate()}
              disabled={generateAdvancedMutation.isPending}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid="button-generate-advanced"
            >
              {generateAdvancedMutation.isPending ? 'Generating...' : 'Generate Projections'}
            </Button>
          </div>
        </div>

        {/* Key Features */}
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
          <h4 className="font-semibold text-foreground mb-3 flex items-center space-x-2">
            <BarChart3 className="h-4 w-4 text-blue-600" />
            <span>Advanced Analytics Features</span>
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-foreground">Historical sales analysis</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-foreground">Seasonal demand patterns</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-foreground">Discount impact modeling</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-foreground">Profit margin optimization</span>
            </div>
          </div>
        </div>

        {/* Results */}
        {result && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-muted/30 rounded-lg p-4 text-center">
                <div className="flex items-center justify-center space-x-1 text-muted-foreground mb-2">
                  <DollarSign className="h-4 w-4" />
                  <span className="text-sm">Projected Revenue</span>
                </div>
                <p className="text-xl font-bold text-foreground">
                  {formatCurrency(result.projectedRevenue)}
                </p>
              </div>
              
              <div className="bg-muted/30 rounded-lg p-4 text-center">
                <div className="flex items-center justify-center space-x-1 text-muted-foreground mb-2">
                  <Users className="h-4 w-4" />
                  <span className="text-sm">Labor Cost</span>
                </div>
                <p className="text-xl font-bold text-foreground">
                  {formatCurrency(result.totalLaborCost)}
                </p>
              </div>
              
              <div className="bg-muted/30 rounded-lg p-4 text-center">
                <div className="flex items-center justify-center space-x-1 text-muted-foreground mb-2">
                  <TrendingUp className="h-4 w-4" />
                  <span className="text-sm">Profit Margin</span>
                </div>
                <p className="text-xl font-bold text-green-600">
                  {result.profitMargin.toFixed(1)}%
                </p>
              </div>
              
              <div className="bg-muted/30 rounded-lg p-4 text-center">
                <div className="flex items-center justify-center space-x-1 text-muted-foreground mb-2">
                  <Target className="h-4 w-4" />
                  <span className="text-sm">Potential Savings</span>
                </div>
                <p className="text-xl font-bold text-green-600">
                  {formatCurrency(result.profitOptimization.potentialSavings)}
                </p>
              </div>
            </div>

            {/* Profit Optimization */}
            <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
              <h4 className="font-semibold text-foreground mb-3 flex items-center space-x-2">
                <TrendingUp className="h-4 w-4 text-green-600" />
                <span>Profit Optimization Analysis</span>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-muted-foreground">Current Profit Margin</span>
                    <span className="font-medium text-foreground">
                      {result.profitOptimization.currentProfitMargin.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-muted-foreground">Optimized Profit Margin</span>
                    <span className="font-medium text-green-600">
                      {result.profitOptimization.optimizedProfitMargin.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Efficiency Gains</span>
                    <span className="font-medium text-green-600">
                      +{result.profitOptimization.efficiencyGains.toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div>
                  <h5 className="font-medium text-foreground mb-2">Recommended Actions</h5>
                  <ul className="space-y-1">
                    {result.profitOptimization.recommendedActions.map((action, index) => (
                      <li key={index} className="text-sm text-muted-foreground flex items-start space-x-2">
                        <span className="text-green-600 mt-0.5">•</span>
                        <span>{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Weekly Breakdown */}
            <div>
              <h4 className="font-semibold text-foreground mb-3 flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-primary" />
                <span>Weekly Schedule Breakdown</span>
              </h4>
              <div className="space-y-3">
                {result.schedules.map((week, index) => (
                  <div
                    key={index}
                    className="border border-border rounded-lg p-4 bg-muted/20"
                    data-testid={`week-${index}`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h5 className="font-medium text-foreground">
                        Week of {new Date(week.weekStarting).toLocaleDateString()}
                      </h5>
                      <Badge 
                        className={week.laborPercentage <= 30 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}
                        data-testid={`badge-labor-${index}`}
                      >
                        {week.laborPercentage.toFixed(1)}% Labor
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Projected Sales</span>
                        <p className="font-medium text-foreground">
                          {formatCurrency(week.projectedSales)}
                        </p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Labor Cost</span>
                        <p className="font-medium text-foreground">
                          {formatCurrency(week.totalCost)}
                        </p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Total Hours</span>
                        <p className="font-medium text-foreground">{week.totalHours}h</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Shifts</span>
                        <p className="font-medium text-foreground">{week.shifts.length}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* No Results State */}
        {!result && !generateAdvancedMutation.isPending && (
          <div className="text-center py-8">
            <Target className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-foreground mb-2">Generate Advanced Projections</h3>
            <p className="text-muted-foreground mb-4">
              Create AI-powered labor projections that analyze historical sales, labor percentages, 
              discounts, and seasonal patterns to maximize profit while maintaining service quality
            </p>
            <Button
              onClick={() => generateAdvancedMutation.mutate()}
              disabled={generateAdvancedMutation.isPending}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid="button-generate-first-advanced"
            >
              Generate Projections
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}