import { Router } from "express";
import { storage } from "../storage";
import { NEXOSNotificationService } from "../services/notificationService";
import { encryptionService } from "../services/encryptionService";
import { 
  insertImplementationRequestSchema,
  insertClientCredentialSchema,
  insertImplementationStepSchema 
} from "@shared/schema";
import { z } from "zod";

const router = Router();

// Request implementation after successful subscription
router.post('/request-implementation', async (req, res) => {
  try {
    const { 
      subscriptionId, 
      contactName, 
      contactEmail, 
      contactPhone,
      preferredStartDate 
    } = req.body;

    console.log('🚀 Implementation request received for subscription:', subscriptionId);

    // Get subscription details for notification
    const subscription = await storage.getSubscriptionById(subscriptionId);
    if (!subscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }

    // Calculate monthly value for business priority
    const monthlyValue = parseFloat(subscription.monthlyAmount);

    // Create implementation request
    const implementationRequest = await storage.createImplementationRequest({
      subscriptionId,
      storeId: subscription.storeId,
      contactName,
      contactEmail,
      contactPhone,
      status: 'requested',
      tier: subscription.tier,
      locationCount: subscription.locationCount,
      preferredStartDate: preferredStartDate ? new Date(preferredStartDate) : undefined
    });

    // Create initial implementation steps
    const steps = [
      'credentials_collection',
      'toast_connection_test', 
      'rosnet_connection_test',
      'data_sync_validation',
      'go_live_deployment'
    ];

    for (const stepName of steps) {
      await storage.createImplementationStep({
        implementationId: implementationRequest.id,
        stepName,
        status: 'pending'
      });
    }

    // 📧 INSTANT NOTIFICATION TO NEXOS TEAM
    const notificationSent = await NEXOSNotificationService.notifyImplementationRequested({
      contactName,
      contactEmail,
      tier: subscription.tier,
      locationCount: subscription.locationCount,
      subscriptionId,
      monthlyValue
    });

    // Log notification for audit trail
    if (notificationSent) {
      await storage.createImplementationNotification({
        implementationId: implementationRequest.id,
        notificationType: 'implementation_requested',
        sentTo: 'implementations@nexos.io'
      });
    }

    // Notify client that request was received
    await NEXOSNotificationService.notifyClientStatusUpdate({
      contactEmail,
      contactName,
      status: 'requested',
      message: 'Your NEXOS implementation request has been received! Our team will contact you within 24 hours to begin the setup process.',
      nextSteps: 'Please prepare your Toast POS and Rosnet login credentials for our initial setup call.'
    });

    console.log(`✅ Implementation request created: ${implementationRequest.id}`);
    console.log(`📧 Notification sent to NEXOS team: ${notificationSent ? 'SUCCESS' : 'FAILED'}`);

    res.json({
      success: true,
      implementationId: implementationRequest.id,
      status: 'requested',
      message: 'Implementation request received. NEXOS team has been notified and will contact you within 24 hours.',
      nextSteps: 'Prepare your Toast POS and Rosnet credentials for the setup call.'
    });

  } catch (error) {
    console.error('❌ Error creating implementation request:', error);
    res.status(500).json({ error: 'Failed to create implementation request' });
  }
});

// Submit client credentials (secured with encryption)
router.post('/submit-credentials', async (req, res) => {
  try {
    const { 
      implementationId,
      systemType, // 'toast', 'rosnet', 'clover', etc.
      credentialType, // 'api_key', 'username_password'
      credentials // Will be encrypted before storage
    } = req.body;

    console.log(`🔐 Credentials received for ${systemType} system`);

    // Validate and sanitize credentials with military-grade security
    const validation = encryptionService.validateCredentials(credentials);
    if (!validation.valid) {
      console.log(`❌ Credential validation failed: ${validation.issues.join(', ')}`);
      return res.status(400).json({ 
        error: 'Credentials do not meet security requirements', 
        issues: validation.issues 
      });
    }

    // Sanitize all input fields
    if (credentials.username) {
      credentials.username = encryptionService.sanitizeInput(credentials.username);
    }
    if (credentials.apiKey) {
      credentials.apiKey = encryptionService.sanitizeInput(credentials.apiKey);
    }

    // Encrypt credentials using military-grade AES-256-GCM encryption
    const encryptedCredentials = encryptionService.encryptCredentials(JSON.stringify(credentials));

    // Store encrypted credentials
    const clientCredential = await storage.createClientCredential({
      implementationId,
      systemType,
      credentialType,
      encryptedCredentials
    });

    // Update implementation step status
    const stepName = `${systemType}_credentials_received`;
    await storage.updateImplementationStep(implementationId, stepName, {
      status: 'completed',
      completedAt: new Date(),
      notes: `${systemType.toUpperCase()} credentials received and encrypted`
    });

    // Notify NEXOS team that credentials are available
    const implementation = await storage.getImplementationRequest(implementationId);
    if (implementation) {
      await NEXOSNotificationService.notifyClientStatusUpdate({
        contactEmail: 'implementations@nexos.io',
        contactName: 'NEXOS Team',
        status: 'credentials_received',
        message: `Client ${implementation.contactName} has submitted ${systemType.toUpperCase()} credentials. Ready for connection testing.`,
        nextSteps: `Test ${systemType.toUpperCase()} connection and update client on progress.`
      });
    }

    res.json({
      success: true,
      message: `${systemType.toUpperCase()} credentials received and securely stored`,
      nextStep: 'NEXOS team will test the connection and update you on progress'
    });

  } catch (error) {
    console.error('❌ Error storing credentials:', error);
    res.status(500).json({ error: 'Failed to store credentials' });
  }
});

// Get implementation status
router.get('/status/:implementationId', async (req, res) => {
  try {
    const { implementationId } = req.params;

    const implementation = await storage.getImplementationRequest(implementationId);
    if (!implementation) {
      return res.status(404).json({ error: 'Implementation not found' });
    }

    const steps = await storage.getImplementationSteps(implementationId);
    
    res.json({
      implementation,
      steps,
      overallProgress: Math.round((steps.filter(s => s.status === 'completed').length / steps.length) * 100)
    });

  } catch (error) {
    console.error('❌ Error fetching implementation status:', error);
    res.status(500).json({ error: 'Failed to fetch implementation status' });
  }
});

// NEXOS team endpoint to update implementation status
router.post('/admin/update-status', async (req, res) => {
  try {
    const { 
      implementationId,
      stepName,
      status,
      notes,
      notifyClient = true
    } = req.body;

    // Update step status
    await storage.updateImplementationStep(implementationId, stepName, {
      status,
      completedAt: status === 'completed' ? new Date() : undefined,
      notes,
      completedBy: 'NEXOS Team' // TODO: Add actual team member authentication
    });

    // Optionally notify client of progress
    if (notifyClient) {
      const implementation = await storage.getImplementationRequest(implementationId);
      if (implementation) {
        let message = '';
        let nextSteps = '';

        switch (stepName) {
          case 'toast_connection_test':
            message = status === 'completed' 
              ? 'Toast POS connection successfully established! Data sync is working perfectly.'
              : 'Testing Toast POS connection...';
            break;
          case 'rosnet_connection_test':
            message = status === 'completed'
              ? 'Rosnet connection successfully established! Ready for data integration.'
              : 'Testing Rosnet connection...';
            break;
          case 'go_live_deployment':
            message = status === 'completed'
              ? '🎉 NEXOS is now live! Your restaurant operations are fully automated.'
              : 'Preparing for go-live deployment...';
            nextSteps = status === 'completed' 
              ? 'Your automated systems are running. Check your dashboard for real-time sync status.'
              : '';
            break;
        }

        if (message) {
          await NEXOSNotificationService.notifyClientStatusUpdate({
            contactEmail: implementation.contactEmail,
            contactName: implementation.contactName,
            status: stepName,
            message,
            nextSteps
          });
        }
      }
    }

    res.json({ success: true, message: 'Implementation status updated' });

  } catch (error) {
    console.error('❌ Error updating implementation status:', error);
    res.status(500).json({ error: 'Failed to update implementation status' });
  }
});

export default router;