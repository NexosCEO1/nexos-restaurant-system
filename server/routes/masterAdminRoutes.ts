import type { Express } from "express";
import { storage } from "../storage";

export function registerMasterAdminRoutes(app: Express) {
  // Network Statistics Overview
  app.get("/api/admin/network-stats", async (req, res) => {
    try {
      // Mock data for now - in production this would aggregate real data
      const stats = {
        totalCorporations: 12,
        totalStores: 247,
        totalIntegrations: 8,
        systemHealth: 'healthy' as const,
        totalRevenue: 2150000,
        monthlyGrowth: 23.5
      };

      res.json(stats);
    } catch (error) {
      console.error('Error fetching network stats:', error);
      res.status(500).json({ error: 'Failed to fetch network statistics' });
    }
  });

  // All Corporations Overview
  app.get("/api/admin/corporations", async (req, res) => {
    try {
      // Mock corporations data - in production this would query all corporations
      const corpOverview = [
        {
          id: '1',
          name: 'Doherty Group',
          storeCount: 132,
          revenue: 1250000,
          status: 'active',
          lastSync: new Date().toISOString(),
          integrations: ['Toast POS', 'Rosnet', 'Sysco', 'US Foods']
        },
        {
          id: '2', 
          name: 'Restaurant Holdings Inc',
          storeCount: 89,
          revenue: 680000,
          status: 'active',
          lastSync: new Date().toISOString(),
          integrations: ['Clover POS', 'Rosnet', 'Food King']
        },
        {
          id: '3',
          name: 'Urban Dining Group',
          storeCount: 26,
          revenue: 220000,
          status: 'trial',
          lastSync: new Date().toISOString(),
          integrations: ['Square POS', 'Rosnet']
        }
      ];

      res.json(corpOverview);
    } catch (error) {
      console.error('Error fetching corporations:', error);
      res.status(500).json({ error: 'Failed to fetch corporations' });
    }
  });

  // Integration Management
  app.get("/api/admin/integrations", async (req, res) => {
    try {
      // Mock integrations data - in production this would come from integration registry
      const integrations = [
        {
          id: '1',
          name: 'Toast POS',
          type: 'pos',
          status: 'active',
          clients: 5,
          version: '2.1.4',
          lastUpdate: '2025-09-01'
        },
        {
          id: '2',
          name: 'Clover POS',
          type: 'pos',
          status: 'active',
          clients: 3,
          version: '1.8.2',
          lastUpdate: '2025-08-28'
        },
        {
          id: '3',
          name: 'Square POS',
          type: 'pos',
          status: 'active',
          clients: 2,
          version: '3.0.1',
          lastUpdate: '2025-09-03'
        },
        {
          id: '4',
          name: 'Rosnet',
          type: 'software',
          status: 'active',
          clients: 10,
          version: '4.2.1',
          lastUpdate: '2025-09-02'
        },
        {
          id: '5',
          name: 'Sysco',
          type: 'vendor',
          status: 'active',
          clients: 8,
          version: '1.5.3',
          lastUpdate: '2025-08-30'
        },
        {
          id: '6',
          name: 'US Foods',
          type: 'vendor',
          status: 'active',
          clients: 6,
          version: '2.0.7',
          lastUpdate: '2025-09-01'
        },
        {
          id: '7',
          name: 'Stripe',
          type: 'payment',
          status: 'active',
          clients: 12,
          version: '5.1.2',
          lastUpdate: '2025-09-04'
        },
        {
          id: '8',
          name: 'PayPal',
          type: 'payment',
          status: 'pending',
          clients: 0,
          version: '3.2.0',
          lastUpdate: '2025-09-05'
        }
      ];

      res.json(integrations);
    } catch (error) {
      console.error('Error fetching integrations:', error);
      res.status(500).json({ error: 'Failed to fetch integrations' });
    }
  });

  // System Alerts
  app.get("/api/admin/alerts", async (req, res) => {
    try {
      // Mock alerts - in production this would come from monitoring system
      const alerts = [
        {
          id: '1',
          level: 'warning',
          message: 'High sync latency detected for Toast POS integration',
          timestamp: new Date(Date.now() - 60000 * 15).toISOString(), // 15 minutes ago
          source: 'Toast POS Monitor'
        },
        {
          id: '2',
          level: 'info',
          message: 'New vendor integration (Performance Foodservice) pending approval',
          timestamp: new Date(Date.now() - 60000 * 35).toISOString(), // 35 minutes ago
          source: 'Integration Manager'
        },
        {
          id: '3',
          level: 'error',
          message: 'Failed sync for Urban Dining Group - Store #4521',
          timestamp: new Date(Date.now() - 60000 * 65).toISOString(), // 65 minutes ago
          source: 'Sync Service'
        },
        {
          id: '4',
          level: 'info',
          message: 'Scheduled maintenance completed successfully',
          timestamp: new Date(Date.now() - 60000 * 120).toISOString(), // 2 hours ago
          source: 'System Maintenance'
        }
      ];

      res.json(alerts);
    } catch (error) {
      console.error('Error fetching alerts:', error);
      res.status(500).json({ error: 'Failed to fetch system alerts' });
    }
  });

  // Add New Integration Endpoint
  app.post("/api/admin/integrations", async (req, res) => {
    try {
      const { name, type, version, apiEndpoint, credentials } = req.body;
      
      // Validate required fields
      if (!name || !type || !version) {
        return res.status(400).json({ error: 'Missing required fields: name, type, version' });
      }

      // Mock integration creation
      const newIntegration = {
        id: Date.now().toString(),
        name,
        type,
        status: 'pending',
        clients: 0,
        version,
        lastUpdate: new Date().toISOString().split('T')[0],
        apiEndpoint,
        credentials: credentials ? '***ENCRYPTED***' : null
      };

      res.status(201).json({
        message: 'Integration created successfully',
        integration: newIntegration
      });
    } catch (error) {
      console.error('Error creating integration:', error);
      res.status(500).json({ error: 'Failed to create integration' });
    }
  });

  // System Performance Metrics
  app.get("/api/admin/performance", async (req, res) => {
    try {
      const metrics = {
        cpu: Math.floor(Math.random() * 40) + 10, // 10-50%
        memory: Math.floor(Math.random() * 30) + 50, // 50-80%
        network: Math.floor(Math.random() * 60) + 20, // 20-80%
        activeSyncOperations: Math.floor(Math.random() * 50) + 10,
        totalTransactionsToday: Math.floor(Math.random() * 10000) + 10000,
        dataProcessedGB: Math.floor(Math.random() * 50) + 100,
        averageResponseTime: Math.floor(Math.random() * 200) + 100
      };

      res.json(metrics);
    } catch (error) {
      console.error('Error fetching performance metrics:', error);
      res.status(500).json({ error: 'Failed to fetch performance metrics' });
    }
  });

  // Global Operations Overview
  app.get("/api/admin/operations", async (req, res) => {
    try {
      // Get recent sync operations 
      const syncOps = await storage.getSyncOperations(100);
      
      const operationsOverview = {
        totalOperationsToday: syncOps.filter((op: any) => {
          const today = new Date().toDateString();
          return new Date(op.startedAt).toDateString() === today;
        }).length,
        successRate: syncOps.length > 0 ? Math.round((syncOps.filter((op: any) => op.status === 'completed').length / syncOps.length) * 100) : 100,
        averageAccuracy: syncOps.length > 0 ? Math.round(syncOps.reduce((sum: number, op: any) => sum + parseFloat(op.accuracy || '0'), 0) / syncOps.length) : 100,
        activeStores: syncOps.filter((op: any) => {
          const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
          return new Date(op.startedAt) > hourAgo;
        }).length
      };

      res.json(operationsOverview);
    } catch (error) {
      console.error('Error fetching operations overview:', error);
      res.status(500).json({ error: 'Failed to fetch operations overview' });
    }
  });
}