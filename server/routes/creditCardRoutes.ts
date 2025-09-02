import { Router } from 'express';
import { creditCardBatchService } from '../services/creditCardBatchService';
import { storage } from '../storage';

const router = Router();

/**
 * Manual credit card batch processing endpoint
 * POST /api/credit-cards/batch/:storeId
 */
router.post('/batch/:storeId', async (req, res) => {
  try {
    const { storeId } = req.params;
    const { posSystem } = req.body; // Let service auto-detect if not provided

    console.log(`🔐 Universal credit card batch requested for store ${storeId}`);

    const result = await creditCardBatchService.processBatch(storeId, posSystem);

    if (result) {
      res.json({
        success: true,
        message: `Credit card batch processed successfully for ${storeId}`,
        storeId,
        posSystem,
        timestamp: new Date()
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Credit card batch processing failed',
        storeId,
        posSystem
      });
    }

  } catch (error) {
    console.error('Credit card batch processing error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process credit card batch',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * Enterprise multi-store batch processing
 * POST /api/credit-cards/batch-all
 */
router.post('/batch-all', async (req, res) => {
  try {
    const { locations } = req.body;

    if (!locations || !Array.isArray(locations)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid locations array provided'
      });
    }

    console.log(`🏢 Enterprise batch processing requested for ${locations.length} locations`);

    const result = await creditCardBatchService.processMultiStoreBatch(locations);

    res.json({
      success: result,
      message: result 
        ? `Successfully processed credit card batches for all ${locations.length} locations`
        : `Some locations failed during batch processing`,
      processedLocations: locations.length,
      timestamp: new Date()
    });

  } catch (error) {
    console.error('Enterprise batch processing error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process enterprise credit card batches',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * Get credit card batch status for a store
 * GET /api/credit-cards/status/:storeId
 */
router.get('/status/:storeId', async (req, res) => {
  try {
    const { storeId } = req.params;

    // Get recent audit logs for credit card batches
    const auditLogs = await storage.getAuditLogs();
    const recentBatches = auditLogs
      .filter(log => log.operation === 'Credit Card Batch')
      .slice(0, 5)
      .map(log => ({
        timestamp: log.timestamp,
        status: log.status,
        source: log.source,
        transactionCount: log.recordCount,
        details: log.details
      }));

    res.json({
      storeId,
      recentBatches,
      lastBatchStatus: recentBatches[0]?.status || 'No recent batches',
      totalRecentBatches: recentBatches.length
    });

  } catch (error) {
    console.error('Error fetching credit card batch status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch credit card batch status',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * Demo endpoint to simulate different POS credit card batch scenarios
 * GET /api/credit-cards/demo/:scenario
 */
router.get('/demo/:scenario', async (req, res) => {
  try {
    const { scenario } = req.params;
    
    const demoScenarios = {
      'toast-success': {
        posSystem: 'toast',
        storeId: 'demo-toast-001',
        batchId: 'TOAST_BATCH_DEMO_001',
        totalAmount: 2847.50,
        transactionCount: 73,
        status: 'completed',
        settlementTime: '24-48 hours'
      },
      'tray-ihop': {
        posSystem: 'tray',
        storeId: 'demo-ihop-001',
        batchId: 'TRAY_BATCH_IHOP_001',
        totalAmount: 3124.75,
        transactionCount: 89,
        status: 'completed',
        settlementTime: '1-2 business days',
        brand: 'IHOP'
      },
      'tray-applebees': {
        posSystem: 'tray',
        storeId: 'demo-applebees-001',
        batchId: 'TRAY_BATCH_APPLEBEES_001',
        totalAmount: 4567.25,
        transactionCount: 127,
        status: 'completed',
        settlementTime: '1-2 business days',
        brand: 'Applebees'
      }
    };

    const demoData = demoScenarios[scenario as keyof typeof demoScenarios];
    
    if (!demoData) {
      return res.status(404).json({
        success: false,
        message: 'Demo scenario not found',
        availableScenarios: Object.keys(demoScenarios)
      });
    }

    res.json({
      success: true,
      demo: true,
      scenario,
      batchResult: demoData,
      message: `Demo credit card batch for ${demoData.posSystem.toUpperCase()} POS completed successfully`
    });

  } catch (error) {
    console.error('Demo credit card batch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process demo credit card batch',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;