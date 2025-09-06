// Multi-POS System Integration Routes - Toast + TRAY POS Support
import { Router } from "express";
import { SyncService } from "../services/syncService";
import { POSAdapterFactory } from "../services/adapters/basePOSAdapter";

const router = Router();
const syncService = new SyncService();

/**
 * Demo: Multi-POS Integration Test
 * POST /api/multi-pos/demo
 */
router.post('/demo', async (req, res) => {
  try {
    const demoLocations = [
      { storeId: 'ihop_001', posSystem: 'tray', brand: 'IHOP' },
      { storeId: 'applebees_001', posSystem: 'tray', brand: "Applebee's" },
      { storeId: 'doherty_001', posSystem: 'toast', brand: 'Doherty Enterprises' }
    ];
    
    console.log('🎬 STARTING MULTI-POS INTEGRATION DEMO');
    console.log('====================================');
    console.log('Testing Toast POS + TRAY POS integration');
    
    const results = [];
    
    for (const location of demoLocations) {
      try {
        console.log(`\n🔄 Testing ${location.brand} location ${location.storeId} (${location.posSystem.toUpperCase()} POS)`);
        
        // Test POS adapter
        const adapter = POSAdapterFactory.createAdapter(location.posSystem);
        const connectionTest = await adapter.validateConnection();
        
        if (connectionTest) {
          console.log(`✅ ${location.posSystem.toUpperCase()} POS connection successful`);
          
          // Test data retrieval
          const salesData = await adapter.getSalesData(location.storeId, new Date());
          const inventoryData = await adapter.getInventoryData(location.storeId);
          const laborData = await adapter.getLaborData(location.storeId, new Date());
          
          results.push({
            location: location.brand,
            storeId: location.storeId,
            posSystem: location.posSystem.toUpperCase(),
            status: 'connected',
            dataPoints: {
              sales: salesData.length,
              inventory: inventoryData.length,
              labor: laborData.length
            },
            totalRecords: salesData.length + inventoryData.length + laborData.length
          });
          
          console.log(`📊 Data retrieved: ${salesData.length} sales, ${inventoryData.length} inventory, ${laborData.length} labor`);
        } else {
          console.log(`❌ ${location.posSystem.toUpperCase()} POS connection failed`);
          
          results.push({
            location: location.brand,
            storeId: location.storeId,  
            posSystem: location.posSystem.toUpperCase(),
            status: 'connection_failed',
            dataPoints: null,
            totalRecords: 0
          });
        }
        
      } catch (error) {
        console.error(`❌ Error testing ${location.brand}:`, error);
        results.push({
          location: location.brand,
          storeId: location.storeId,
          posSystem: location.posSystem.toUpperCase(),
          status: 'error',
          error: error instanceof Error ? error.message : 'Unknown error',
          dataPoints: null,
          totalRecords: 0
        });
      }
    }
    
    console.log('\n====================================');
    console.log('🎬 MULTI-POS INTEGRATION DEMO COMPLETE');
    
    const summary = {
      totalLocations: results.length,
      connectedSystems: results.filter(r => r.status === 'connected').length,
      totalRecords: results.reduce((sum, r) => sum + r.totalRecords, 0),
      posSystemsSupported: ['TOAST', 'TRAY'],
      brandsCovered: ['IHOP', "Applebee's", 'Doherty Enterprises']
    };
    
    res.json({
      success: true,
      message: 'Multi-POS integration demo completed successfully',
      summary,
      locationResults: results,
      capabilities: {
        universalSync: true,
        realTimeUpdates: true,
        multiPlatformSupport: true,
        brandAgnostic: true,
        enterpriseReady: true
      }
    });
    
  } catch (error) {
    console.error('Multi-POS demo error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to execute multi-POS demo',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * Get supported POS systems
 * GET /api/multi-pos/systems
 */
router.get('/systems', async (req, res) => {
  try {
    const supportedSystems = [
      {
        name: 'Toast POS',
        id: 'toast',
        description: 'Leading restaurant POS system',
        capabilities: ['Sales', 'Inventory', 'Labor', 'Menu Management'],
        currentlyActive: true
      },
      {
        name: 'TRAY POS',
        id: 'tray', 
        description: 'Dine Brands enterprise POS (IHOP, Applebee\'s)',
        capabilities: ['Sales', 'Inventory', 'Labor', 'Employee Clock-In'],
        currentlyActive: true
      },
      {
        name: 'Vitabyte POS',
        id: 'vitabyte',
        description: 'All-in-One F&B Platform with Simphony Oracle & RPower',
        capabilities: ['Sales', 'Inventory', 'Payment Processing', 'Online Ordering'],
        currentlyActive: true
      },
      {
        name: 'Clover POS',
        id: 'clover',
        description: 'Enterprise POS system',
        capabilities: ['Sales', 'Inventory', 'Labor', 'Payment Processing'],
        currentlyActive: false,
        note: 'Available for future integration'
      }
    ];
    
    res.json({
      success: true,
      supportedSystems,
      totalSupported: supportedSystems.length,
      activeIntegrations: supportedSystems.filter(s => s.currentlyActive).length
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get POS systems',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export { router as multiPOSRoutes };