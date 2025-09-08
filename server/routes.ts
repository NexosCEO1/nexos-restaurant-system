import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { syncService } from "./services/syncService";
import { prepListService } from "./services/prepListService";
import { validationService } from "./services/validationService";
import { AISchedulingService } from "./services/schedulingService";
import { DailySalesReportService } from "./services/dailySalesReportService";
import { insertUserSchema, insertStoreSchema } from "@shared/schema";
import cron from "node-cron";
import vendorOrderingRoutes from "./routes/vendorOrderingRoutes";
import vendorManagementRoutes from "./routes/vendorManagementRoutes";
import { multiPOSRoutes } from "./routes/multiPOSRoutes";
import creditCardRoutes from "./routes/creditCardRoutes";
import endOfDayRoutes from "./routes/endOfDayRoutes";
import { registerDailyReportRoutes } from "./routes/dailyReportRoutes";
import { registerSecurityRoutes } from "./routes/securityRoutes";
import { securityMonitoring } from "./services/securityMonitoringService";
import billingRoutes from "./routes/billingRoutes";
import implementationRoutes from "./routes/implementationRoutes";
import agreementRoutes from "./routes/agreementRoutes";
import corporationRoutes from "./routes/corporationRoutes";
import { testRoutes } from "./routes/testRoutes";
import { debugEmailRoutes } from "./routes/debugEmailRoutes";
import dashboardRoutes from './routes/dashboardRoutes';
import { registerAuthRoutes } from "./routes/authRoutes";
import { registerMasterAdminRoutes } from "./routes/masterAdminRoutes";
import adminSubscriptionRoutes from "./routes/adminSubscriptionRoutes";
import { registerEnterpriseIntegrationRoutes } from "./routes/enterpriseIntegrationRoutes";
import { sendContactEmail, sendTestEmail } from "./sendgrid";
import ClaudeIntelligenceService from "./ai-automation/claude-intelligence-service";

const schedulingService = new AISchedulingService(storage);
const dailyReportService = new DailySalesReportService();
const claudeService = new ClaudeIntelligenceService();

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // Health check endpoint - responds quickly for deployment health checks
  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
  });

  // Root health check for deployment
  app.get('/', (req, res, next) => {
    // Quick health check response for deployment validation
    if (req.get('user-agent')?.toLowerCase().includes('health') || 
        req.query.health === 'check') {
      return res.status(200).json({ status: 'ok', service: 'NEXOS' });
    }
    // Otherwise continue to normal routing
    next();
  });

  // Domain-based routing middleware with enhanced debugging
  app.use((req, res, next) => {
    const host = req.get('host');
    const protocol = req.get('x-forwarded-proto') || 'http';
    const fullUrl = `${protocol}://${host}${req.path}`;
    
    console.log(`🌐 Request: ${fullUrl} | User-Agent: ${req.get('user-agent')?.substring(0, 50)}...`);
    
    // Handle domain-specific routing
    if (host && (host.includes('nexossolutions.net') || host.includes('nexossolutionsdemo.net'))) {
      console.log(`🔄 Domain routing for: ${host}`);
      
      // Serve the React app for domain requests
      if (req.path === '/' || req.path === '/index.html') {
        console.log(`📱 Serving React app for domain: ${host}`);
      }
    }
    
    // Private admin route - accessible only via direct URL  
    if (req.path.startsWith('/nexos-admin-private')) {
      const adminPath = req.path.replace('/nexos-admin-private', '/master-admin');
      console.log(`🔐 Admin redirect: ${req.path} → ${adminPath}`);
      return res.redirect(301, adminPath);
    }
    
    next();
  });

  // Initialize WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  // Store connected clients
  const clients = new Set<WebSocket>();

  wss.on('connection', (ws: WebSocket) => {
    console.log('WebSocket client connected');
    clients.add(ws);

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
      clients.delete(ws);
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      clients.delete(ws);
    });

    // Send initial status
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'connection', status: 'connected' }));
    }
  });

  // Broadcast function for real-time updates
  const broadcast = (data: any) => {
    const message = JSON.stringify(data);
    clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  };

  // Schedule automated end-of-day closure at 2:00 AM EST (7:00 AM UTC)
  cron.schedule('0 7 * * *', async () => {
    console.log('Running automated end-of-day closure...');
    try {
      const stores = await storage.getStores();
      for (const store of stores) {
        // Determine POS system for each store (defaulting to Toast for existing stores)
        const posSystem = store.id.includes('tray') || store.id.includes('ihop') || store.id.includes('applebees') ? 'tray' : 'toast';
        await syncService.performEndOfDayClose(store.id, posSystem);
        broadcast({
          type: 'eod_closure',
          storeId: store.id,
          status: 'completed',
          timestamp: new Date()
        });
      }
    } catch (error) {
      console.error('Automated end-of-day closure failed:', error);
      broadcast({
        type: 'eod_closure',
        status: 'failed',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date()
      });
    }
  });

  // Schedule daily prep list generation at 5:00 AM EST (10:00 AM UTC)
  cron.schedule('0 10 * * *', async () => {
    console.log('Generating daily prep lists...');
    try {
      const stores = await storage.getStores();
      for (const store of stores) {
        const prepListResult = await prepListService.generateAIPrepList(store.id);
        broadcast({
          type: 'prep_list_generated',
          storeId: store.id,
          result: prepListResult,
          timestamp: new Date()
        });
      }
    } catch (error) {
      console.error('Prep list generation failed:', error);
    }
  });

  // 🚀 Schedule automated daily sales report generation at 6:00 AM EST (11:00 AM UTC)
  cron.schedule('0 11 * * *', async () => {
    console.log('🤖 Generating automated daily sales reports...');
    try {
      const stores = await storage.getStores();

      for (const store of stores) {
        // Determine POS system for each store
        const posSystem = store.id.includes('tray') || store.id.includes('ihop') || store.id.includes('applebees') ? 'tray' : 'toast';

        // Generate and auto-post daily sales report
        const reportData = await dailyReportService.processAutomatedDailyReport(store.id);

        broadcast({
          type: 'daily_report_generated',
          storeId: store.id,
          posSystem,
          reportData,
          timestamp: new Date()
        });

        console.log(`✅ Daily sales report completed for ${store.id} (${posSystem.toUpperCase()}) - $${reportData.totalSales.toFixed(2)}`);
      }

      console.log('🎯 All automated daily sales reports completed successfully');

    } catch (error) {
      console.error('❌ Automated daily sales report generation failed:', error);
      broadcast({
        type: 'daily_report_failed',
        status: 'failed',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date()
      });
    }
  });

  // Start real-time sync service
  const initializeServices = async () => {
    try {
      const stores = await storage.getStores();
      if (stores.length > 0) {
        await syncService.startRealtimeSync(stores[0].id);
      }
    } catch (error) {
      console.error('Failed to initialize services:', error);
    }
  };

  setTimeout(initializeServices, 2000); // Start after 2 seconds

  // Dashboard API endpoints - optimized for fast preview
  app.get("/api/dashboard/status", async (req, res) => {
    try {
      // Fast response with demo data for preview
      const status = {
        toast: {
          status: 'online',
          accuracy: 99.83,
          improvement: '+2.3% vs manual'
        },
        rosnet: {
          status: 'syncing',
          pending: 247,
          eta: '2 mins'
        },
        sales: {
          total: 87423.45,
          growth: '+13.1%',
          yesterday: 76089.32
        },
        prep: {
          accuracy: 96.7,
          improvement: '+27% efficiency'
        },
        validation: {
          accuracy: 99.83,
          processed: 247,
          anomalies: 2,
          lastSync: new Date().toISOString()
        }
      };

      res.json(status);
    } catch (error) {
      console.error('Error fetching dashboard status:', error);
      res.status(500).json({ message: "Failed to fetch dashboard status" });
    }
  });

  app.get("/api/sync/operations", async (req, res) => {
    try {
      const operations = await storage.getSyncOperations(10);
      res.json(operations);
    } catch (error) {
      console.error('Error fetching sync operations:', error);
      res.status(500).json({ message: "Failed to fetch sync operations" });
    }
  });

  app.post("/api/sync/manual", async (req, res) => {
    try {
      const stores = await storage.getStores();
      if (stores.length === 0) {
        return res.status(404).json({ message: "No stores found" });
      }

      // Trigger manual sync
      syncService.performFullSync(stores[0].id).catch(console.error);

      broadcast({
        type: 'manual_sync_started',
        storeId: stores[0].id,
        timestamp: new Date()
      });

      res.json({ message: "Manual sync initiated", status: "started" });
    } catch (error) {
      console.error('Error initiating manual sync:', error);
      res.status(500).json({ message: "Failed to initiate manual sync" });
    }
  });

  app.get("/api/prep-list/:storeId", async (req, res) => {
    try {
      const { storeId } = req.params;
      const prepListItems = await storage.getPrepListItems(storeId);
      res.json(prepListItems);
    } catch (error) {
      console.error('Error fetching prep list:', error);
      res.status(500).json({ message: "Failed to fetch prep list" });
    }
  });

  app.post("/api/prep-list/:storeId/regenerate", async (req, res) => {
    try {
      const { storeId } = req.params;
      const result = await prepListService.regeneratePrepList(storeId);

      broadcast({
        type: 'prep_list_regenerated',
        storeId,
        result,
        timestamp: new Date()
      });

      res.json(result);
    } catch (error) {
      console.error('Error regenerating prep list:', error);
      res.status(500).json({ message: "Failed to regenerate prep list" });
    }
  });

  app.patch("/api/prep-list/item/:itemId", async (req, res) => {
    try {
      const { itemId } = req.params;
      const { completed } = req.body;

      await storage.updatePrepListItemStatus(itemId, completed);

      broadcast({
        type: 'prep_item_updated',
        itemId,
        completed,
        timestamp: new Date()
      });

      res.json({ message: "Prep item status updated", itemId, completed });
    } catch (error) {
      console.error('Error updating prep item:', error);
      res.status(500).json({ message: "Failed to update prep item" });
    }
  });

  app.get("/api/audit-logs", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const auditLogs = await storage.getAuditLogs(limit);
      res.json(auditLogs);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
      res.status(500).json({ message: "Failed to fetch audit logs" });
    }
  });

  app.post("/api/eod/manual", async (req, res) => {
    try {
      const stores = await storage.getStores();
      if (stores.length === 0) {
        return res.status(404).json({ message: "No stores found" });
      }

      // Trigger manual end-of-day close
      syncService.performEndOfDayClose(stores[0].id).catch(console.error);

      broadcast({
        type: 'manual_eod_started',
        storeId: stores[0].id,
        timestamp: new Date()
      });

      res.json({ message: "Manual end-of-day closure initiated", status: "started" });
    } catch (error) {
      console.error('Error initiating manual EOD:', error);
      res.status(500).json({ message: "Failed to initiate manual end-of-day closure" });
    }
  });

  app.get("/api/validation/metrics/:storeId", async (req, res) => {
    try {
      const { storeId } = req.params;
      const days = parseInt(req.query.days as string) || 7;

      const report = await validationService.generateAccuracyReport(storeId, days);
      res.json(report);
    } catch (error) {
      console.error('Error fetching validation metrics:', error);
      res.status(500).json({ message: "Failed to fetch validation metrics" });
    }
  });

  app.get("/api/system/health", async (req, res) => {
    try {
      const health = await syncService.getSystemHealth();
      res.json(health);
    } catch (error) {
      console.error('Error checking system health:', error);
      res.status(500).json({ message: "Failed to check system health" });
    }
  });

  // Store management endpoints
  app.get("/api/stores", async (req, res) => {
    try {
      const stores = await storage.getStores();
      res.json(stores);
    } catch (error) {
      console.error('Error fetching stores:', error);
      res.status(500).json({ message: "Failed to fetch stores" });
    }
  });

  app.post("/api/stores", async (req, res) => {
    try {
      const result = insertStoreSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid store data", errors: result.error.issues });
      }

      const store = await storage.createStore(result.data);
      res.status(201).json(store);
    } catch (error) {
      console.error('Error creating store:', error);
      res.status(500).json({ message: "Failed to create store" });
    }
  });

  // User management endpoints
  app.post("/api/users", async (req, res) => {
    try {
      const result = insertUserSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid user data", errors: result.error.issues });
      }

      const user = await storage.createUser(result.data);
      res.status(201).json(user);
    } catch (error) {
      console.error('Error creating user:', error);
      res.status(500).json({ message: "Failed to create user" });
    }
  });

  // AI Scheduling Routes
  app.get('/api/schedule/:storeId', async (req, res) => {
    try {
      const { storeId } = req.params;
      const { date } = req.query;
      const targetDate = date ? new Date(date as string) : new Date();

      const shifts = await storage.getShiftsByStore(storeId, targetDate);
      res.json(shifts);
    } catch (error) {
      console.error('Error fetching schedule:', error);
      res.status(500).json({ error: 'Failed to fetch schedule' });
    }
  });

  app.post('/api/schedule/generate/:storeId', async (req, res) => {
    try {
      const { storeId } = req.params;
      const { weekStarting } = req.body;

      const result = await schedulingService.generateAISchedule(
        storeId, 
        new Date(weekStarting)
      );

      res.json(result);
    } catch (error) {
      console.error('Error generating schedule:', error);
      res.status(500).json({ error: 'Failed to generate schedule' });
    }
  });

  app.get('/api/employees/:storeId', async (req, res) => {
    try {
      const { storeId } = req.params;
      const employees = await storage.getEmployeesByStore(storeId);
      res.json(employees);
    } catch (error) {
      console.error('Error fetching employees:', error);
      res.status(500).json({ error: 'Failed to fetch employees' });
    }
  });

  app.post('/api/time-off-requests/:requestId/process', async (req, res) => {
    try {
      const { requestId } = req.params;
      const result = await schedulingService.processTimeOffRequest(requestId);
      res.json(result);
    } catch (error) {
      console.error('Error processing time off request:', error);
      res.status(500).json({ error: 'Failed to process time off request' });
    }
  });

  app.post('/api/shift-swap-requests/:requestId/process', async (req, res) => {
    try {
      const { requestId } = req.params;
      const result = await schedulingService.processShiftSwapRequest(requestId);
      res.json(result);
    } catch (error) {
      console.error('Error processing shift swap request:', error);
      res.status(500).json({ error: 'Failed to process shift swap request' });
    }
  });

  // Advanced Labor Projection Routes
  app.post('/api/schedule/advanced/:storeId', async (req, res) => {
    try {
      const { storeId } = req.params;
      const { startDate, horizon } = req.body;

      const result = await schedulingService.generateAdvancedSchedule(
        storeId, 
        new Date(startDate),
        horizon
      );

      res.json(result);
    } catch (error) {
      console.error('Error generating advanced schedule:', error);
      res.status(500).json({ error: 'Failed to generate advanced schedule' });
    }
  });

  // Mount vendor ordering routes
  app.use("/api/vendor-ordering", vendorOrderingRoutes);

  // Mount vendor management routes (unlimited expansion)
  app.use("/api/vendor-management", vendorManagementRoutes);

  // Mount multi-POS integration routes  
  app.use("/api/multi-pos", multiPOSRoutes);

  // Mount credit card batch processing routes
  app.use("/api/credit-cards", creditCardRoutes);

  // Mount end-of-day reconciliation routes
  app.use("/api/end-of-day", endOfDayRoutes);

  // Mount automated daily sales report routes
  registerDailyReportRoutes(app);

  // Mount security and encryption routes
  registerSecurityRoutes(app);

  // Mount authentication routes
  registerAuthRoutes(app);

  // Mount master admin routes for founder-level control
  registerMasterAdminRoutes(app);

  // Mount NEXOS automated billing routes
  app.use("/api/billing", billingRoutes);
  app.use("/api/implementation", implementationRoutes);
  app.use("/api/agreements", agreementRoutes);
  app.use("/api/corporation", corporationRoutes);
  
  // Mount admin subscription management routes - Admin Only
  app.use("/api/admin", adminSubscriptionRoutes);
  
  app.use("/api", testRoutes);
  app.use("/api", debugEmailRoutes);

  // Dashboard routes
  app.use('/api/dashboard', dashboardRoutes);

  // Enterprise Integration Management Routes
  registerEnterpriseIntegrationRoutes(app);

  // 🧠 Claude AI Intelligence Routes for NEXOS Enterprise
  
  // Customer Feedback Analysis with Business Intelligence
  app.post('/api/ai/analyze-feedback', async (req, res) => {
    try {
      const { feedback, storeId } = req.body;
      
      if (!feedback || !storeId) {
        return res.status(400).json({ error: 'Missing feedback or storeId' });
      }
      
      const analysis = await claudeService.analyzeCustomerFeedback(feedback, storeId);
      
      // Log security event for AI usage tracking
      securityMonitoring.logSecurityEvent({
        eventType: 'ai_analysis',
        severity: 'low',
        details: {
          type: 'customer_feedback',
          storeId,
          confidence: analysis.confidence,
          profitImpact: analysis.profitImpact
        }
      });
      
      res.json(analysis);
    } catch (error) {
      console.error('Claude feedback analysis error:', error);
      res.status(500).json({ error: 'Failed to analyze customer feedback' });
    }
  });

  // Executive Business Intelligence Reports
  app.post('/api/ai/executive-report', async (req, res) => {
    try {
      const { storeId, includeProjections = false } = req.body;
      
      if (!storeId) {
        return res.status(400).json({ error: 'Missing storeId' });
      }
      
      // Get recent sales and inventory data for analysis
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const salesData = await storage.getSalesData(storeId, thirtyDaysAgo); // Last 30 days
      const inventoryData = await storage.getInventoryData(storeId); // Current inventory
      
      const report = await claudeService.generateExecutiveReport(salesData, inventoryData, storeId);
      
      // Log high-value AI usage for enterprise tracking
      securityMonitoring.logSecurityEvent({
        eventType: 'ai_executive_report',
        severity: 'medium',
        details: {
          storeId,
          reportType: 'comprehensive',
          dataPoints: salesData.length + inventoryData.length
        }
      });
      
      res.json(report);
    } catch (error) {
      console.error('Claude executive report error:', error);
      res.status(500).json({ error: 'Failed to generate executive report' });
    }
  });

  // Market Intelligence and Competitive Analysis
  app.post('/api/ai/market-analysis', async (req, res) => {
    try {
      const { marketData, competitorData, industry = 'restaurant' } = req.body;
      
      if (!marketData || !competitorData) {
        return res.status(400).json({ error: 'Missing market or competitor data' });
      }
      
      const analysis = await claudeService.analyzeMarketTrends(marketData, competitorData, industry);
      
      // Log strategic intelligence usage
      securityMonitoring.logSecurityEvent({
        eventType: 'ai_market_analysis',
        severity: 'medium',
        details: {
          industry,
          analysisType: 'competitive_intelligence'
        }
      });
      
      res.json(analysis);
    } catch (error) {
      console.error('Claude market analysis error:', error);
      res.status(500).json({ error: 'Failed to analyze market trends' });
    }
  });

  // Menu Optimization with Profit Intelligence
  app.post('/api/ai/optimize-menu', async (req, res) => {
    try {
      const { storeId, timeframe = 30 } = req.body;
      
      if (!storeId) {
        return res.status(400).json({ error: 'Missing storeId' });
      }
      
      // Get comprehensive menu performance data
      // Note: Using inventory data as menu proxy until getMenuItems is implemented
      const menuData = await storage.getInventoryData(storeId);
      const timeframeDaysAgo = new Date(Date.now() - timeframe * 24 * 60 * 60 * 1000);
      const salesData = await storage.getSalesData(storeId, timeframeDaysAgo);
      // Note: Using sales data as profit margins proxy until getProfitMargins is implemented
      const profitMargins = salesData;
      
      const optimization = await claudeService.optimizeMenuStrategy(menuData, salesData, profitMargins);
      
      // Log profit optimization analysis
      securityMonitoring.logSecurityEvent({
        eventType: 'ai_menu_optimization',
        severity: 'medium',
        details: {
          storeId,
          menuItems: menuData.length,
          timeframe,
          projectedROI: optimization.profitImpactProjections?.totalImpact || 0
        }
      });
      
      res.json(optimization);
    } catch (error) {
      console.error('Claude menu optimization error:', error);
      res.status(500).json({ error: 'Failed to optimize menu strategy' });
    }
  });

  // Natural Language Data Insights Generation
  app.post('/api/ai/data-insights', async (req, res) => {
    try {
      const { dataType, storeId, context, timeframe = 7 } = req.body;
      
      if (!dataType || !storeId) {
        return res.status(400).json({ error: 'Missing dataType or storeId' });
      }
      
      let rawData = [];
      
      // Fetch appropriate data based on type
      const timeframeDaysAgo = new Date(Date.now() - timeframe * 24 * 60 * 60 * 1000);
      switch (dataType) {
        case 'sales':
          rawData = await storage.getSalesData(storeId, timeframeDaysAgo);
          break;
        case 'inventory':
          rawData = await storage.getInventoryData(storeId);
          break;
        case 'labor':
          // Note: Using shifts data as labor proxy until getLaborData is implemented
          rawData = await storage.getShiftsByStore(storeId, timeframeDaysAgo);
          break;
        case 'validation':
          rawData = await storage.getValidationMetrics(storeId, timeframeDaysAgo);
          break;
        default:
          return res.status(400).json({ error: 'Invalid dataType' });
      }
      
      const insights = await claudeService.generateDataInsights(dataType, rawData, context);
      
      // Log data intelligence usage
      securityMonitoring.logSecurityEvent({
        eventType: 'ai_data_insights',
        severity: 'low',
        details: {
          dataType,
          storeId,
          recordsAnalyzed: rawData.length,
          confidenceScore: insights.confidenceScore
        }
      });
      
      res.json(insights);
    } catch (error) {
      console.error('Claude data insights error:', error);
      res.status(500).json({ error: 'Failed to generate data insights' });
    }
  });

  // Real-time Operational Guidance and Decision Support
  app.post('/api/ai/operational-guidance', async (req, res) => {
    try {
      const { situation, urgency = 'medium', storeId } = req.body;
      
      if (!situation) {
        return res.status(400).json({ error: 'Missing situation description' });
      }
      
      const guidance = await claudeService.getOperationalGuidance(situation, urgency);
      
      // Log operational AI assistance (higher priority for critical situations)
      const logLevel = urgency === 'critical' ? 'high' : urgency === 'high' ? 'medium' : 'low';
      securityMonitoring.logSecurityEvent({
        eventType: 'ai_operational_guidance',
        severity: logLevel,
        details: {
          urgency,
          storeId,
          situationType: situation.substring(0, 50), // First 50 chars for privacy
          immediateActionsCount: guidance.immediateActions?.length || 0
        }
      });
      
      res.json(guidance);
    } catch (error) {
      console.error('Claude operational guidance error:', error);
      res.status(500).json({ error: 'Failed to provide operational guidance' });
    }
  });

  // AI Intelligence System Health Check
  app.get('/api/ai/health', async (req, res) => {
    try {
      // Test basic Claude connectivity with a simple request
      const testAnalysis = await claudeService.generateDataInsights('health_check', [{ test: true }], 'System health verification');
      
      res.json({
        status: 'healthy',
        model: 'claude-sonnet-4-20250514',
        capabilities: [
          'customer_feedback_analysis',
          'executive_reporting',
          'market_intelligence',
          'menu_optimization',
          'data_insights',
          'operational_guidance'
        ],
        lastTest: new Date().toISOString(),
        testConfidence: testAnalysis.confidenceScore
      });
    } catch (error) {
      console.error('Claude health check failed:', error);
      res.status(500).json({ 
        status: 'unhealthy',
        error: 'Claude AI service unavailable',
        timestamp: new Date().toISOString()
      });
    }
  });

  // Domain health check endpoint
  app.get('/health', (req, res) => {
    const host = req.get('host');
    const timestamp = new Date().toISOString();
    console.log(`🏥 Health check from: ${host} at ${timestamp}`);
    
    res.json({
      status: 'healthy',
      timestamp,
      host,
      server: 'NEXOS',
      domains: {
        'nexossolutions.net': 'configured',
        'nexossolutionsdemo.net': 'configured'
      }
    });
  });

  // Contact form endpoint
  app.post('/api/contact', async (req, res) => {
    try {
      const { name, email, phone, company, locations, subject, message, source } = req.body;
      
      // Validate required fields
      if (!name || !email || !company || !subject || !message) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      
      const success = await sendContactEmail({
        name,
        email,
        phone,
        company,
        locations: parseInt(locations) || 1,
        subject,
        message,
        source
      });
      
      if (success) {
        res.json({ success: true, message: 'Your message has been sent successfully!' });
      } else {
        res.status(500).json({ error: 'Failed to send message. Please try again later.' });
      }
    } catch (error) {
      console.error('Contact form error:', error);
      res.status(500).json({ error: 'An error occurred while sending your message.' });
    }
  });

  // Test email endpoint for debugging
  app.post('/api/test-email', async (req, res) => {
    try {
      console.log('🧪 Test email endpoint called');
      const { recipient } = req.body;
      
      const success = await sendTestEmail(recipient);
      
      if (success) {
        res.json({ 
          success: true, 
          message: 'Test email sent successfully!',
          recipient: recipient || 'mike@titaninnovationsllc.com',
          timestamp: new Date().toISOString()
        });
      } else {
        res.status(500).json({ 
          success: false, 
          error: 'Failed to send test email. Check server logs for details.' 
        });
      }
    } catch (error) {
      console.error('Test email error:', error);
      res.status(500).json({ 
        success: false, 
        error: 'An error occurred while sending test email.' 
      });
    }
  });

  // Sync operations endpoint
  app.get('/api/sync/operations', (req, res) => {
    res.json({
      operations: [],
      systemHealth: {
        toast: true,
        rosnet: true,
        overall: 'healthy'
      },
      timestamp: new Date().toISOString()
    });
  });

  // Periodic broadcast of sync status
  setInterval(async () => {
    try {
      const operations = await storage.getSyncOperations(3);
      const stores = await storage.getStores();

      if (stores.length > 0) {
        const health = await syncService.getSystemHealth();

        broadcast({
          type: 'sync_status_update',
          operations,
          systemHealth: health,
          timestamp: new Date()
        });
      }
    } catch (error) {
      console.error('Error broadcasting sync status:', error);
    }
  }, 30000); // Every 30 seconds

  return httpServer;
}