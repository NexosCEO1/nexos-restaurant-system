import { Router } from 'express';
import { endOfDayReconciliationService } from '../services/endOfDayReconciliationService';

const router = Router();

/**
 * Get auto-populated reconciliation data
 * GET /api/end-of-day/reconciliation/:storeId
 * Returns all totals populated from POS - only cash count needs manual entry
 */
router.get('/reconciliation/:storeId', async (req, res) => {
  try {
    const { storeId } = req.params;
    const { posSystem } = req.query;

    console.log(`📊 Auto-populating reconciliation data for store ${storeId}`);

    const reconciliationData = await endOfDayReconciliationService.getReconciliationData(
      storeId, 
      posSystem as string
    );

    res.json({
      success: true,
      data: reconciliationData,
      message: 'Reconciliation data auto-populated from POS - enter cash count to complete'
    });

  } catch (error: any) {
    console.error('Failed to get reconciliation data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve reconciliation data',
      error: error.message
    });
  }
});

/**
 * Complete reconciliation with manual cash count
 * POST /api/end-of-day/reconciliation/:storeId/complete
 * Body: { actualCashCount: number, posSystem?: string }
 */
router.post('/reconciliation/:storeId/complete', async (req, res) => {
  try {
    const { storeId } = req.params;
    const { actualCashCount, posSystem } = req.body;

    if (typeof actualCashCount !== 'number') {
      return res.status(400).json({
        success: false,
        message: 'actualCashCount is required and must be a number'
      });
    }

    console.log(`💵 Completing reconciliation for store ${storeId} with cash count: $${actualCashCount}`);

    const completedReconciliation = await endOfDayReconciliationService.completeReconciliation(
      storeId,
      actualCashCount,
      posSystem
    );

    res.json({
      success: true,
      data: completedReconciliation,
      message: completedReconciliation.requiresManagerApproval 
        ? 'Reconciliation completed - requires manager approval due to cash variance'
        : 'End-of-day reconciliation completed successfully'
    });

  } catch (error: any) {
    console.error('Failed to complete reconciliation:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to complete reconciliation',
      error: error.message
    });
  }
});

/**
 * Demo reconciliation endpoint for testing
 * GET /api/end-of-day/demo/:scenario
 */
router.get('/demo/:scenario', async (req, res) => {
  try {
    const { scenario } = req.params;
    
    let demoData;
    
    switch (scenario) {
      case 'toast-balanced':
        demoData = {
          storeId: 'demo-toast-001',
          posSystem: 'TOAST',
          businessDate: new Date().toISOString().split('T')[0],
          totalSales: 3847.25,
          transactionCount: 143,
          averageTicket: 26.89,
          creditCardTotal: 2923.50,
          debitCardTotal: 456.75,
          cashExpected: 467.00,
          giftCardTotal: 0,
          otherPayments: 0,
          taxTotal: 307.78,
          tipTotal: 576.45,
          discountTotal: 45.50,
          cardBreakdown: {
            'Visa': { count: 67, total: 1456.25 },
            'Mastercard': { count: 34, total: 897.50 },
            'American Express': { count: 12, total: 456.75 },
            'Discover': { count: 8, total: 113.00 }
          },
          actualCashCount: null,
          cashVariance: null,
          generatedAt: new Date(),
          requiresManualInput: ['actualCashCount']
        };
        break;
        
      case 'tray-applebees':
        demoData = {
          storeId: 'demo-applebees-001',
          posSystem: 'TRAY',
          businessDate: new Date().toISOString().split('T')[0],
          totalSales: 5632.80,
          transactionCount: 187,
          averageTicket: 30.12,
          creditCardTotal: 4567.25,
          debitCardTotal: 678.55,
          cashExpected: 387.00,
          giftCardTotal: 0,
          otherPayments: 0,
          taxTotal: 450.62,
          tipTotal: 842.92,
          discountTotal: 67.25,
          cardBreakdown: {
            'Visa': { count: 89, total: 2234.50 },
            'Mastercard': { count: 56, total: 1456.75 },
            'American Express': { count: 18, total: 678.00 },
            'Discover': { count: 14, total: 198.00 }
          },
          actualCashCount: null,
          cashVariance: null,
          generatedAt: new Date(),
          requiresManualInput: ['actualCashCount'],
          brand: 'Applebees'
        };
        break;
        
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid demo scenario. Use: toast-balanced, tray-applebees'
        });
    }

    res.json({
      success: true,
      demo: true,
      scenario,
      data: demoData,
      message: `Demo auto-populated reconciliation for ${scenario.toUpperCase()}`
    });

  } catch (error: any) {
    console.error('Demo reconciliation error:', error);
    res.status(500).json({
      success: false,
      message: 'Demo reconciliation failed',
      error: error.message
    });
  }
});

export default router;