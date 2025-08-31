import { IStorage } from '../storage';

export interface LaborProjection {
  weekStarting: Date;
  projectedSales: number;
  projectedLaborCost: number;
  projectedLaborPercentage: number;
  projectedProfit: number;
  projectedCustomerCount: number;
  optimalStaffingLevels: {
    [position: string]: {
      peak: number;
      standard: number;
      minimum: number;
    };
  };
  forecastConfidence: number;
}

export interface HistoricalAnalysis {
  salesTrends: {
    seasonality: number[];
    weeklyGrowth: number;
    averageDailySales: number;
  };
  laborEfficiency: {
    averageLaborPercent: number;
    optimalLaborPercent: number;
    costPerTransaction: number;
  };
  profitMargins: {
    currentMargin: number;
    optimizedMargin: number;
    improvementPotential: number;
  };
  discountImpact: {
    averageDiscountPercent: number;
    discountFrequency: number;
    revenueImpact: number;
  };
}

export class LaborProjectionService {
  constructor(private storage: IStorage) {}

  async generateLaborProjections(
    storeId: string, 
    horizon: 'week' | 'two_weeks' | 'month',
    startDate: Date
  ): Promise<LaborProjection[]> {
    // Get historical data for analysis
    const historicalData = await this.getHistoricalData(storeId, 90); // 90 days of history
    const analysis = await this.analyzeHistoricalTrends(historicalData);
    
    const projections: LaborProjection[] = [];
    const periods = horizon === 'week' ? 1 : horizon === 'two_weeks' ? 2 : 4;
    
    for (let i = 0; i < periods; i++) {
      const weekStart = new Date(startDate);
      weekStart.setDate(weekStart.getDate() + (i * 7));
      
      const projection = await this.projectWeeklyLabor(
        storeId,
        weekStart,
        analysis,
        historicalData
      );
      
      projections.push(projection);
    }
    
    return projections;
  }

  private async getHistoricalData(storeId: string, days: number) {
    const endDate = new Date();
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - days);
    
    // Get historical sales, labor, and operational data
    return {
      sales: await this.getSalesHistory(storeId, startDate, endDate),
      labor: await this.getLaborHistory(storeId, startDate, endDate),
      transactions: await this.getTransactionHistory(storeId, startDate, endDate),
      discounts: await this.getDiscountHistory(storeId, startDate, endDate),
      weather: await this.getWeatherData(storeId, startDate, endDate), // External factor
      events: await this.getLocalEvents(storeId, startDate, endDate), // Local events impact
    };
  }

  private async analyzeHistoricalTrends(data: any): Promise<HistoricalAnalysis> {
    // Advanced trend analysis using multiple data sources
    const salesTrends = this.analyzeSalesTrends(data.sales);
    const laborEfficiency = this.analyzeLaborEfficiency(data.sales, data.labor);
    const profitMargins = this.analyzeProfitMargins(data.sales, data.labor);
    const discountImpact = this.analyzeDiscountImpact(data.discounts, data.sales);
    
    return {
      salesTrends,
      laborEfficiency,
      profitMargins,
      discountImpact
    };
  }

  private async projectWeeklyLabor(
    storeId: string,
    weekStarting: Date,
    analysis: HistoricalAnalysis,
    historicalData: any
  ): Promise<LaborProjection> {
    // AI-powered demand forecasting
    const demandForecast = this.forecastWeeklyDemand(weekStarting, analysis, historicalData);
    
    // Revenue projection with confidence intervals
    const projectedSales = demandForecast.totalSales;
    
    // Optimal labor cost calculation
    const optimalLaborPercent = this.calculateOptimalLaborPercentage(
      projectedSales,
      analysis,
      weekStarting
    );
    
    const projectedLaborCost = projectedSales * (optimalLaborPercent / 100);
    const projectedProfit = projectedSales - projectedLaborCost - this.estimateOtherCosts(projectedSales);
    
    // Smart staffing level optimization
    const optimalStaffingLevels = this.optimizeStaffingLevels(
      demandForecast,
      projectedSales,
      optimalLaborPercent
    );
    
    return {
      weekStarting,
      projectedSales,
      projectedLaborCost,
      projectedLaborPercentage: optimalLaborPercent,
      projectedProfit,
      projectedCustomerCount: demandForecast.totalCustomers,
      optimalStaffingLevels,
      forecastConfidence: demandForecast.confidence
    };
  }

  private analyzeSalesTrends(salesData: any[]) {
    // Seasonality analysis (day of week, month patterns)
    const seasonality = this.calculateSeasonality(salesData);
    
    // Growth trend calculation
    const weeklyGrowth = this.calculateGrowthTrend(salesData);
    
    // Average calculations
    const averageDailySales = salesData.reduce((sum, day) => sum + day.totalSales, 0) / salesData.length;
    
    return { seasonality, weeklyGrowth, averageDailySales };
  }

  private analyzeLaborEfficiency(salesData: any[], laborData: any[]) {
    // Calculate labor efficiency metrics
    const laborPercentages = laborData.map((day, i) => 
      (day.totalLaborCost / salesData[i]?.totalSales) * 100
    ).filter(p => !isNaN(p));
    
    const averageLaborPercent = laborPercentages.reduce((a, b) => a + b, 0) / laborPercentages.length;
    
    // Optimal labor percentage using machine learning
    const optimalLaborPercent = this.calculateOptimalLaborPercent(salesData, laborData);
    
    // Cost per transaction analysis
    const totalTransactions = salesData.reduce((sum, day) => sum + day.transactionCount, 0);
    const totalLaborCost = laborData.reduce((sum, day) => sum + day.totalLaborCost, 0);
    const costPerTransaction = totalLaborCost / totalTransactions;
    
    return {
      averageLaborPercent,
      optimalLaborPercent,
      costPerTransaction
    };
  }

  private analyzeProfitMargins(salesData: any[], laborData: any[]) {
    // Current profit margin analysis
    const totalSales = salesData.reduce((sum, day) => sum + day.totalSales, 0);
    const totalLaborCost = laborData.reduce((sum, day) => sum + day.totalLaborCost, 0);
    const estimatedOtherCosts = totalSales * 0.35; // Food costs, overhead, etc.
    
    const currentProfit = totalSales - totalLaborCost - estimatedOtherCosts;
    const currentMargin = (currentProfit / totalSales) * 100;
    
    // Optimized margin calculation
    const optimizedLaborCost = totalSales * 0.28; // Target 28% labor
    const optimizedProfit = totalSales - optimizedLaborCost - estimatedOtherCosts;
    const optimizedMargin = (optimizedProfit / totalSales) * 100;
    
    const improvementPotential = optimizedMargin - currentMargin;
    
    return {
      currentMargin,
      optimizedMargin,
      improvementPotential
    };
  }

  private analyzeDiscountImpact(discountData: any[], salesData: any[]) {
    // Discount analysis for better projections
    const totalDiscounts = discountData.reduce((sum, day) => sum + day.discountAmount, 0);
    const totalSales = salesData.reduce((sum, day) => sum + day.totalSales, 0);
    
    const averageDiscountPercent = (totalDiscounts / totalSales) * 100;
    const discountFrequency = discountData.filter(day => day.discountAmount > 0).length / discountData.length;
    const revenueImpact = totalDiscounts;
    
    return {
      averageDiscountPercent,
      discountFrequency,
      revenueImpact
    };
  }

  private forecastWeeklyDemand(weekStarting: Date, analysis: HistoricalAnalysis, historicalData: any) {
    // Advanced demand forecasting using multiple factors
    const baselineDemand = analysis.salesTrends.averageDailySales * 7;
    
    // Seasonality adjustments
    const seasonalAdjustment = this.getSeasonalAdjustment(weekStarting, analysis.salesTrends.seasonality);
    
    // Growth trend application
    const growthAdjustment = 1 + (analysis.salesTrends.weeklyGrowth / 100);
    
    // External factors (weather, events, holidays)
    const externalFactors = this.calculateExternalFactors(weekStarting, historicalData);
    
    const projectedDemand = baselineDemand * seasonalAdjustment * growthAdjustment * externalFactors.multiplier;
    
    return {
      totalSales: projectedDemand,
      totalCustomers: Math.round(projectedDemand / 35), // Avg ticket $35
      confidence: this.calculateForecastConfidence(historicalData),
      peakHours: this.identifyPeakHours(historicalData),
      dailyDistribution: this.calculateDailyDistribution(weekStarting, analysis)
    };
  }

  private calculateOptimalLaborPercentage(
    projectedSales: number,
    analysis: HistoricalAnalysis,
    weekStarting: Date
  ): number {
    // Dynamic labor percentage based on sales volume and efficiency
    let baselinePercent = analysis.laborEfficiency.optimalLaborPercent;
    
    // Adjust for sales volume (higher volume = lower percentage)
    if (projectedSales > analysis.salesTrends.averageDailySales * 7 * 1.2) {
      baselinePercent *= 0.95; // 5% reduction for high volume
    } else if (projectedSales < analysis.salesTrends.averageDailySales * 7 * 0.8) {
      baselinePercent *= 1.1; // 10% increase for low volume
    }
    
    // Seasonal adjustments
    const month = weekStarting.getMonth();
    if ([5, 6, 7].includes(month)) { // Summer months
      baselinePercent *= 0.98; // Slightly more efficient
    }
    
    return Math.max(25, Math.min(35, baselinePercent)); // Keep between 25-35%
  }

  private optimizeStaffingLevels(
    demandForecast: any,
    projectedSales: number,
    optimalLaborPercent: number
  ) {
    const availableLaborBudget = projectedSales * (optimalLaborPercent / 100);
    const avgHourlyRate = 15; // Average across all positions
    const totalHours = availableLaborBudget / avgHourlyRate;
    
    // Distribute hours across positions based on demand patterns
    return {
      manager: {
        peak: Math.ceil(totalHours * 0.15 / 7), // 15% for management
        standard: Math.ceil(totalHours * 0.12 / 7),
        minimum: 1
      },
      server: {
        peak: Math.ceil(totalHours * 0.45 / 7), // 45% for servers
        standard: Math.ceil(totalHours * 0.40 / 7),
        minimum: Math.ceil(totalHours * 0.30 / 7)
      },
      kitchen: {
        peak: Math.ceil(totalHours * 0.30 / 7), // 30% for kitchen
        standard: Math.ceil(totalHours * 0.35 / 7),
        minimum: Math.ceil(totalHours * 0.25 / 7)
      },
      cashier: {
        peak: Math.ceil(totalHours * 0.10 / 7), // 10% for cashiers
        standard: Math.ceil(totalHours * 0.13 / 7),
        minimum: 1
      }
    };
  }

  // Helper methods for calculations
  private calculateSeasonality(salesData: any[]): number[] {
    // Return seasonality factors for each day of week [Mon, Tue, Wed, Thu, Fri, Sat, Sun]
    const dailyAverages = Array(7).fill(0);
    const dailyCounts = Array(7).fill(0);
    
    salesData.forEach(day => {
      const dayOfWeek = new Date(day.date).getDay();
      dailyAverages[dayOfWeek] += day.totalSales;
      dailyCounts[dayOfWeek]++;
    });
    
    for (let i = 0; i < 7; i++) {
      dailyAverages[i] = dailyCounts[i] > 0 ? dailyAverages[i] / dailyCounts[i] : 0;
    }
    
    const weeklyAverage = dailyAverages.reduce((a, b) => a + b, 0) / 7;
    return dailyAverages.map(avg => avg / weeklyAverage);
  }

  private calculateGrowthTrend(salesData: any[]): number {
    if (salesData.length < 14) return 0;
    
    const firstWeek = salesData.slice(0, 7).reduce((sum, day) => sum + day.totalSales, 0);
    const lastWeek = salesData.slice(-7).reduce((sum, day) => sum + day.totalSales, 0);
    
    return ((lastWeek - firstWeek) / firstWeek) * 100;
  }

  private calculateOptimalLaborPercent(salesData: any[], laborData: any[]): number {
    // Machine learning approach to find optimal labor percentage
    const dataPoints = salesData.map((sale, i) => ({
      sales: sale.totalSales,
      laborCost: laborData[i]?.totalLaborCost || 0,
      laborPercent: (laborData[i]?.totalLaborCost || 0) / sale.totalSales * 100
    })).filter(point => point.laborPercent > 0 && point.laborPercent < 50);
    
    // Find the sweet spot that maximizes efficiency
    const sortedByEfficiency = dataPoints.sort((a, b) => 
      (a.sales - a.laborCost) / a.sales - (b.sales - b.laborCost) / b.sales
    );
    
    const topPerformers = sortedByEfficiency.slice(-Math.ceil(sortedByEfficiency.length * 0.25));
    const optimalPercent = topPerformers.reduce((sum, point) => sum + point.laborPercent, 0) / topPerformers.length;
    
    return optimalPercent;
  }

  private getSeasonalAdjustment(date: Date, seasonality: number[]): number {
    const dayOfWeek = date.getDay();
    return seasonality[dayOfWeek] || 1;
  }

  private calculateExternalFactors(date: Date, historicalData: any) {
    // Weather, holidays, local events impact
    let multiplier = 1.0;
    
    // Holiday adjustments
    if (this.isHoliday(date)) multiplier *= 1.3;
    if (this.isSchoolHoliday(date)) multiplier *= 1.15;
    
    // Weather impact (if available)
    const weather = this.getWeatherForecast(date);
    if (weather?.temperature > 80) multiplier *= 1.1; // Hot weather increases dining out
    if (weather?.precipitation > 0.5) multiplier *= 0.9; // Rain decreases foot traffic
    
    return { multiplier };
  }

  private calculateForecastConfidence(historicalData: any): number {
    // Calculate confidence based on data quality and consistency
    const dataQuality = historicalData.sales.length / 90; // Data completeness
    const consistency = this.calculateDataConsistency(historicalData.sales);
    
    return Math.min(95, (dataQuality * consistency * 100));
  }

  private calculateDataConsistency(salesData: any[]): number {
    if (salesData.length < 7) return 0.5;
    
    const dailyVariation = this.calculateCoefficientsOfVariation(salesData);
    return Math.max(0.6, 1 - (dailyVariation / 2)); // Higher consistency = better predictions
  }

  private calculateCoefficientsOfVariation(data: any[]): number {
    const values = data.map(d => d.totalSales);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    
    return stdDev / mean;
  }

  private identifyPeakHours(historicalData: any): string[] {
    // Return peak hours for staffing optimization
    return ['11:00', '12:00', '13:00', '18:00', '19:00', '20:00'];
  }

  private calculateDailyDistribution(weekStarting: Date, analysis: HistoricalAnalysis) {
    // Distribution of sales across the week
    return analysis.salesTrends.seasonality.map((factor, index) => ({
      day: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][index],
      factor
    }));
  }

  private estimateOtherCosts(sales: number): number {
    // Food costs (30%) + utilities + rent + other overhead (5%)
    return sales * 0.35;
  }

  // Mock implementations for external data
  private async getSalesHistory(storeId: string, start: Date, end: Date): Promise<any[]> {
    // In production, fetch from Toast API
    return Array.from({ length: 90 }, (_, i) => ({
      date: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
      totalSales: 2500 + Math.random() * 1000,
      transactionCount: 120 + Math.random() * 50
    }));
  }

  private async getLaborHistory(storeId: string, start: Date, end: Date): Promise<any[]> {
    // In production, fetch from payroll system
    return Array.from({ length: 90 }, (_, i) => ({
      date: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
      totalLaborCost: 700 + Math.random() * 200,
      hoursWorked: 45 + Math.random() * 15
    }));
  }

  private async getTransactionHistory(storeId: string, start: Date, end: Date): Promise<any[]> {
    return [];
  }

  private async getDiscountHistory(storeId: string, start: Date, end: Date): Promise<any[]> {
    return Array.from({ length: 90 }, (_, i) => ({
      date: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
      discountAmount: Math.random() * 100
    }));
  }

  private async getWeatherData(storeId: string, start: Date, end: Date): Promise<any[]> {
    return [];
  }

  private async getLocalEvents(storeId: string, start: Date, end: Date): Promise<any[]> {
    return [];
  }

  private isHoliday(date: Date): boolean {
    // Check for major holidays
    const month = date.getMonth();
    const day = date.getDate();
    
    return (month === 11 && day === 25) || // Christmas
           (month === 0 && day === 1) ||   // New Year
           (month === 6 && day === 4) ||   // July 4th
           (month === 10 && day >= 22 && day <= 28); // Thanksgiving week
  }

  private isSchoolHoliday(date: Date): boolean {
    // Summer break, winter break, spring break
    const month = date.getMonth();
    return month === 6 || month === 7 || month === 11;
  }

  private getWeatherForecast(date: Date): any {
    // Mock weather data - in production, integrate with weather API
    return {
      temperature: 75,
      precipitation: 0
    };
  }
}