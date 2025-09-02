import type { Express } from "express";
import { DailySalesReportService } from "../services/dailySalesReportService";

const dailyReportService = new DailySalesReportService();

export function registerDailyReportRoutes(app: Express): void {
  console.log('🔧 Registering daily report routes...');
  
  /**
   * Generate daily sales report for a specific store
   */
  app.get("/api/daily-reports/:storeId", async (req, res) => {
    console.log('📊 Daily report GET route called for:', req.params.storeId);
    try {
      const { storeId } = req.params;
      const { businessDate, posSystem } = req.query;
      
      const reportData = await dailyReportService.generateDailyReport(
        storeId, 
        businessDate as string,
        posSystem as string
      );
      
      res.json({
        success: true,
        data: reportData,
        message: "Daily sales report generated successfully"
      });
      
    } catch (error: any) {
      console.error('Daily report generation failed:', error);
      res.status(500).json({
        success: false,
        error: error.message,
        message: "Failed to generate daily sales report"
      });
    }
  });

  /**
   * Generate and auto-post daily sales report for a specific store
   */
  app.post("/api/daily-reports/:storeId/auto-post", async (req, res) => {
    try {
      const { storeId } = req.params;
      const { businessDate, destinations } = req.body;
      
      // Generate the report
      const reportData = await dailyReportService.generateDailyReport(storeId, businessDate);
      
      // Auto-post to specified destinations
      const posted = await dailyReportService.postDailyReport(storeId, reportData, destinations);
      
      res.json({
        success: true,
        data: { ...reportData, posted },
        message: posted ? "Daily report generated and posted successfully" : "Daily report generated but posting failed"
      });
      
    } catch (error: any) {
      console.error('Daily report auto-post failed:', error);
      res.status(500).json({
        success: false,
        error: error.message,
        message: "Failed to generate and post daily sales report"
      });
    }
  });

  /**
   * Run complete automated daily report workflow
   */
  app.post("/api/daily-reports/:storeId/automated", async (req, res) => {
    console.log('🤖 Automated daily report route called for:', req.params.storeId);
    try {
      const { storeId } = req.params;
      const { businessDate } = req.body;
      
      const reportData = await dailyReportService.processAutomatedDailyReport(storeId, businessDate);
      
      res.json({
        success: true,
        data: reportData,
        message: "Automated daily report workflow completed successfully"
      });
      
    } catch (error: any) {
      console.error('Automated daily report workflow failed:', error);
      res.status(500).json({
        success: false,
        error: error.message,
        message: "Automated daily report workflow failed"
      });
    }
  });

  /**
   * Generate daily reports for multiple stores (enterprise endpoint)
   */
  app.post("/api/daily-reports/enterprise/multi-store", async (req, res) => {
    try {
      const { locations } = req.body; // Array of { storeId, posSystem }
      
      if (!locations || !Array.isArray(locations)) {
        return res.status(400).json({
          success: false,
          error: "locations array is required",
          message: "Please provide an array of locations with storeId and posSystem"
        });
      }
      
      const result = await dailyReportService.processMultiStoreDailyReports(locations);
      
      res.json({
        success: true,
        data: result,
        message: `Enterprise daily reports completed: ${result.enterpriseSummary.successfulReports}/${result.enterpriseSummary.totalLocations} successful`
      });
      
    } catch (error: any) {
      console.error('Enterprise daily reports failed:', error);
      res.status(500).json({
        success: false,
        error: error.message,
        message: "Enterprise daily reports failed"
      });
    }
  });

  /**
   * Get daily report status for a store
   */
  app.get("/api/daily-reports/:storeId/status", async (req, res) => {
    try {
      const { storeId } = req.params;
      const { businessDate } = req.query;
      
      // Check if report was already generated today
      const reportStatus = {
        storeId,
        businessDate: businessDate || new Date().toISOString().split('T')[0],
        reportGenerated: true, // Would check database in real implementation
        lastGenerated: new Date(),
        automaticPosting: {
          enabled: true,
          lastPosted: new Date(),
          destinations: ['rosnet', 'email']
        }
      };
      
      res.json({
        success: true,
        data: reportStatus,
        message: "Daily report status retrieved successfully"
      });
      
    } catch (error: any) {
      console.error('Failed to get daily report status:', error);
      res.status(500).json({
        success: false,
        error: error.message,
        message: "Failed to retrieve daily report status"
      });
    }
  });
}