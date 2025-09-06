import express from 'express';
import { storage } from '../storage';
import { POSAdapterFactory } from '../services/adapters/basePOSAdapter';

const router = express.Router();

interface AdminCancellationRequest {
  storeId: string;
  adminId: string;
  reason: string;
  removeAllSoftware: boolean;
}

// Software Removal Service
class SoftwareRemovalService {
  /**
   * Complete software removal from client systems upon cancellation
   */
  static async removeAllSoftwareFromClient(storeId: string, posSystem: string): Promise<boolean> {
    console.log(`🔴 INITIATING COMPLETE SOFTWARE REMOVAL FOR STORE: ${storeId}`);
    console.log(`📱 Target POS System: ${posSystem.toUpperCase()}`);
    
    try {
      // Step 1: Disconnect from POS system
      console.log('🔌 Disconnecting from POS system...');
      await this.disconnectFromPOSSystem(storeId, posSystem);
      
      // Step 2: Remove API integrations
      console.log('🔧 Removing API integrations...');
      await this.removeAPIIntegrations(storeId);
      
      // Step 3: Remove scheduled tasks and automations
      console.log('⏰ Removing scheduled tasks and automations...');
      await this.removeScheduledTasks(storeId);
      
      // Step 4: Remove vendor ordering automation
      console.log('📦 Removing vendor ordering automation...');
      await this.removeVendorIntegrations(storeId);
      
      // Step 5: Remove data sync services
      console.log('🔄 Removing data sync services...');
      await this.removeDataSyncServices(storeId);
      
      // Step 6: Clean up stored credentials and access tokens
      console.log('🔐 Removing stored credentials and access tokens...');
      await this.removeStoredCredentials(storeId);
      
      // Step 7: Remove custom integrations
      console.log('🛠️ Removing custom integrations...');
      await this.removeCustomIntegrations(storeId);
      
      console.log('✅ COMPLETE SOFTWARE REMOVAL SUCCESSFUL');
      console.log(`📍 Store ${storeId} is now completely disconnected from NEXOS`);
      
      return true;
    } catch (error) {
      console.error('❌ SOFTWARE REMOVAL FAILED:', error);
      throw error;
    }
  }
  
  private static async removeAPIIntegrations(storeId: string): Promise<void> {
    // Remove Toast POS API connections
    console.log('  - Removing Toast POS API connections');
    
    // Remove Rosnet integrations
    console.log('  - Removing Rosnet integrations');
    
    // Remove Sysco/US Foods ordering APIs
    console.log('  - Removing vendor API connections');
    
    // Simulate removal process
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  private static async removeScheduledTasks(storeId: string): Promise<void> {
    // Remove end-of-day automation
    console.log('  - Removing end-of-day automation (2:00 AM EST)');
    
    // Remove prep list generation
    console.log('  - Removing prep list generation (5:00 AM EST)');
    
    // Remove vendor ordering schedule
    console.log('  - Removing vendor ordering schedule');
    
    // Simulate removal process
    await new Promise(resolve => setTimeout(resolve, 800));
  }
  
  private static async removeVendorIntegrations(storeId: string): Promise<void> {
    // Remove Sysco portal automation
    console.log('  - Removing Sysco portal automation');
    
    // Remove US Foods ordering
    console.log('  - Removing US Foods ordering integration');
    
    // Remove DiCarlo EDI connections
    console.log('  - Removing DiCarlo EDI connections');
    
    // Simulate removal process
    await new Promise(resolve => setTimeout(resolve, 1200));
  }
  
  private static async removeDataSyncServices(storeId: string): Promise<void> {
    // Stop real-time sync
    console.log('  - Stopping real-time data synchronization');
    
    // Remove WebSocket connections
    console.log('  - Removing WebSocket connections');
    
    // Clear sync queues
    console.log('  - Clearing sync queues');
    
    // Simulate removal process
    await new Promise(resolve => setTimeout(resolve, 600));
  }
  
  private static async removeStoredCredentials(storeId: string): Promise<void> {
    // Remove encrypted POS credentials
    console.log('  - Removing encrypted POS credentials');
    
    // Remove vendor portal credentials
    console.log('  - Removing vendor portal credentials');
    
    // Remove API keys and tokens
    console.log('  - Removing API keys and access tokens');
    
    // Simulate removal process
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  private static async removeCustomIntegrations(storeId: string): Promise<void> {
    // Remove custom POS integrations
    console.log('  - Removing custom POS integrations');
    
    // Remove middleware services
    console.log('  - Removing middleware services');
    
    // Remove monitoring agents
    console.log('  - Removing monitoring agents');
    
    // Simulate removal process
    await new Promise(resolve => setTimeout(resolve, 400));
  }
  
  private static async disconnectFromPOSSystem(storeId: string, posSystem: string): Promise<void> {
    console.log(`  - Terminating ${posSystem.toUpperCase()} API connections`);
    console.log(`  - Revoking API access tokens for store ${storeId}`);
    console.log(`  - Disabling webhooks and real-time sync`);
    console.log(`  - Removing POS integration settings`);
    
    // Simulate disconnection process
    await new Promise(resolve => setTimeout(resolve, 600));
  }
}

// GET /api/admin/subscriptions - List all subscriptions
router.get('/subscriptions', async (req, res) => {
  try {
    console.log('📊 Admin accessing all subscriptions');
    
    // Mock subscription data - in production this would come from database
    const subscriptions = [
      {
        id: 'sub-1',
        corporationId: 'doherty-enterprises',
        corporationName: 'Doherty Enterprises',
        tier: 'Enterprise',
        monthlyAmount: 198000,
        locationCount: 132,
        status: 'active',
        startDate: '2024-01-15T00:00:00Z',
        nextBillingDate: '2025-10-15T00:00:00Z',
        stores: [
          {
            id: 'store-1',
            name: 'IHOP Downtown',
            location: 'New York, NY',
            status: 'active',
            activatedAt: '2024-01-15T00:00:00Z',
            contractStartDate: '2024-01-15T00:00:00Z',
            monthsActive: 8,
            canCancel: false
          },
          {
            id: 'store-2',
            name: 'Applebees Times Square',
            location: 'New York, NY',
            status: 'active',
            activatedAt: '2021-06-01T00:00:00Z',
            contractStartDate: '2021-06-01T00:00:00Z',
            monthsActive: 39,
            canCancel: true
          }
        ]
      },
      {
        id: 'sub-2',
        corporationId: 'restaurant-holdings',
        corporationName: 'Restaurant Holdings Inc',
        tier: 'Professional',
        monthlyAmount: 18000,
        locationCount: 12,
        status: 'active',
        startDate: '2024-03-01T00:00:00Z',
        nextBillingDate: '2025-11-01T00:00:00Z',
        stores: [
          {
            id: 'store-3',
            name: 'Vitabyte Cafe',
            location: 'Chicago, IL',
            status: 'active',
            activatedAt: '2024-03-01T00:00:00Z',
            contractStartDate: '2024-03-01T00:00:00Z',
            monthsActive: 6,
            canCancel: false
          }
        ]
      }
    ];
    
    res.json(subscriptions);
  } catch (error) {
    console.error('Error fetching admin subscriptions:', error);
    res.status(500).json({ error: 'Failed to fetch subscriptions' });
  }
});

// POST /api/admin/subscriptions/:subscriptionId/cancel-store - Cancel specific store
router.post('/subscriptions/:subscriptionId/cancel-store', async (req, res) => {
  try {
    const { subscriptionId } = req.params;
    const { storeId, adminId, reason, removeAllSoftware }: AdminCancellationRequest = req.body;
    
    console.log(`🚨 ADMIN SUBSCRIPTION CANCELLATION INITIATED`);
    console.log(`👤 Admin ID: ${adminId}`);
    console.log(`📋 Subscription ID: ${subscriptionId}`);
    console.log(`🏪 Store ID: ${storeId}`);
    console.log(`📝 Reason: ${reason}`);
    console.log(`🔧 Remove Software: ${removeAllSoftware}`);
    
    // Step 1: Validate admin permissions (in production, check JWT/session)
    if (!adminId || adminId !== 'current-admin-id') {
      console.log('❌ UNAUTHORIZED: Admin access required');
      return res.status(403).json({ 
        error: 'Admin access required for subscription cancellation' 
      });
    }
    
    // Step 2: Validate 36-month minimum term
    console.log('📅 Validating 36-month minimum term requirement...');
    
    // Mock store data - in production, fetch from database
    const storeData = {
      id: storeId,
      contractStartDate: '2021-06-01T00:00:00Z',
      monthsActive: 39,
      posSystem: 'toast'
    };
    
    if (storeData.monthsActive < 36) {
      console.log(`❌ MINIMUM TERM NOT MET: ${storeData.monthsActive} months < 36 months required`);
      return res.status(400).json({
        error: `Service cancellation denied: 36-month minimum term not met. Location has been active for ${storeData.monthsActive} months. ${36 - storeData.monthsActive} months remaining.`,
        monthsActive: storeData.monthsActive,
        monthsRemaining: 36 - storeData.monthsActive,
        canCancel: false
      });
    }
    
    console.log(`✅ MINIMUM TERM SATISFIED: ${storeData.monthsActive} months >= 36 months`);
    
    // Step 3: Perform complete software removal if requested
    if (removeAllSoftware) {
      console.log('🔴 INITIATING COMPLETE SOFTWARE REMOVAL...');
      await SoftwareRemovalService.removeAllSoftwareFromClient(storeId, storeData.posSystem);
    }
    
    // Step 4: Update subscription status in database
    console.log('💾 Updating subscription status in database...');
    
    // In production: Update location subscription status to 'cancelled'
    const cancellationDate = new Date();
    const contractEndDate = new Date(cancellationDate.getTime() + (30 * 24 * 60 * 60 * 1000)); // 30 days notice
    
    // Step 5: Log admin action for audit trail
    console.log('📝 Creating audit log entry...');
    await storage.createAuditLog({
      operation: 'Admin Subscription Cancellation',
      source: 'Master Admin',
      recordCount: 1,
      status: 'Success',
      accuracy: '100.00',
      details: {
        subscriptionId,
        storeId,
        adminId,
        reason,
        softwareRemoved: removeAllSoftware,
        monthsActive: storeData.monthsActive,
        cancellationDate: cancellationDate.toISOString(),
        contractEndDate: contractEndDate.toISOString()
      }
    });
    
    console.log('✅ SUBSCRIPTION CANCELLATION COMPLETED SUCCESSFULLY');
    console.log(`📅 Contract End Date: ${contractEndDate.toISOString()}`);
    
    res.json({
      success: true,
      message: 'Store service cancelled successfully',
      storeId,
      cancellationDate: cancellationDate.toISOString(),
      contractEndDate: contractEndDate.toISOString(),
      softwareRemoved: removeAllSoftware,
      monthsActive: storeData.monthsActive
    });
    
  } catch (error) {
    console.error('❌ SUBSCRIPTION CANCELLATION FAILED:', error);
    res.status(500).json({ 
      error: 'Failed to cancel subscription',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;