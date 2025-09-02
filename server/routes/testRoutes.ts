import { Router } from "express";
import { NEXOSNotificationService } from "../services/notificationService";

const router = Router();

// Test email notification system
router.post('/test-email', async (req, res) => {
  try {
    console.log('🧪 Testing email notification system...');
    
    const testData = {
      contactName: "Test Restaurant Manager",
      contactEmail: "test@testrestaurant.com",
      tier: "enterprise",
      locationCount: 25,
      subscriptionId: "test-subscription-123",
      monthlyValue: 48750
    };

    console.log('📧 Sending test implementation notification...');
    
    const emailSent = await NEXOSNotificationService.notifyImplementationRequested(testData);
    
    if (emailSent) {
      console.log('✅ Test email sent successfully!');
      res.json({ 
        success: true, 
        message: 'Test email sent successfully!',
        testData 
      });
    } else {
      console.log('❌ Test email failed to send');
      res.status(500).json({ 
        success: false, 
        message: 'Failed to send test email' 
      });
    }
  } catch (error) {
    console.error('❌ Test email error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Test email system error',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export { router as testRoutes };