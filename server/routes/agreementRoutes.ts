import { Router } from "express";
import { storage } from "../storage";
import { generateServiceAgreement, type AgreementData } from "../agreements/serviceAgreement";
import { insertServiceAgreementSchema, subscriptions } from "@shared/schema";
import { db } from "../db";
import { desc, eq } from "drizzle-orm";
import { NEXOSNotificationService } from "../services/notificationService";

const router = Router();

// Generate and create service agreement for client
router.post('/create', async (req, res) => {
  try {
    const { subscriptionId, clientName, contactEmail } = req.body;
    
    // Get subscription details for agreement generation
    const subscription = await storage.getSubscriptionById(subscriptionId);
    if (!subscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }

    const agreementData: AgreementData = {
      clientName,
      locationCount: subscription.locationCount,
      serviceTier: subscription.tier,
      monthlyAmount: subscription.monthlyAmount,
      billingDate: new Date(subscription.nextBillingDate).getDate().toString(),
      contractDate: new Date().toLocaleDateString(),
      storeId: subscription.storeId,
      contactEmail
    };

    const agreementHtml = generateServiceAgreement(agreementData);
    
    // Create agreement record
    const agreement = await storage.createServiceAgreement({
      subscriptionId,
      clientName,
      contactEmail,
      agreementHtml,
      status: 'pending'
    });

    res.json({
      success: true,
      agreementId: agreement.id,
      agreementHtml,
      message: 'Service agreement generated and ready for signature'
    });

  } catch (error: any) {
    console.error('❌ Error creating service agreement:', error);
    res.status(500).json({ error: 'Failed to create agreement: ' + error.message });
  }
});

// Sign service agreement
router.post('/sign', async (req, res) => {
  try {
    const { subscriptionId, clientSignature, executiveTitle, companyName, ipAddress, userAgent } = req.body;
    
    // DETAILED DEBUGGING: Log exactly what we receive
    console.log('🔍 DETAILED REQUEST DEBUG:');
    console.log('- Full request body:', JSON.stringify(req.body, null, 2));
    console.log('- subscriptionId:', subscriptionId, typeof subscriptionId);
    console.log('- clientSignature:', clientSignature, typeof clientSignature);
    console.log('- executiveTitle:', executiveTitle, typeof executiveTitle);
    console.log('- companyName:', companyName, typeof companyName);
    
    // RAPID ERROR DETECTION: Pre-validate critical data
    if (!subscriptionId || !clientSignature || !executiveTitle || !companyName) {
      console.error('🚨 CRITICAL: Missing required agreement signing data');
      console.error('🚨 FAILED VALIDATION:', {
        subscriptionId: !!subscriptionId,
        clientSignature: !!clientSignature, 
        executiveTitle: !!executiveTitle,
        companyName: !!companyName
      });
      return res.status(400).json({ 
        error: 'Missing required fields', 
        required: ['subscriptionId', 'clientSignature', 'executiveTitle', 'companyName'],
        received: { subscriptionId, clientSignature, executiveTitle, companyName },
        severity: 'high' 
      });
    }
    
    // Find pending agreement for this subscription
    console.log(`🔍 Looking for service agreement with subscriptionId: ${subscriptionId}`);
    const agreement = await storage.getServiceAgreementBySubscription(subscriptionId);
    if (!agreement) {
      console.error(`🚨 CRITICAL: No service agreement found for subscriptionId: ${subscriptionId}`);
      
      // RAPID DIAGNOSTIC: Check if subscription exists
      const subscription = await storage.getSubscriptionById(subscriptionId);
      if (!subscription) {
        console.error(`🔴 ENTERPRISE BLOCKER: Subscription ${subscriptionId} does not exist!`);
        return res.status(404).json({ 
          error: 'Invalid subscription ID', 
          subscriptionId,
          severity: 'critical',
          diagnostics: 'Subscription not found in database'
        });
      }
      
      console.error(`🔴 ENTERPRISE BLOCKER: Subscription exists but service agreement missing!`);
      
      // AUTO-FIX: Create missing service agreement immediately
      console.log(`🛠️ AUTO-FIX: Creating missing service agreement for subscription ${subscriptionId}`);
      try {
        const { generateServiceAgreement } = await import("../agreements/serviceAgreement");
        const agreementData = {
          clientName: companyName || 'Enterprise Client',
          locationCount: subscription.locationCount,
          serviceTier: subscription.tier,
          monthlyAmount: subscription.monthlyAmount,
          billingDate: new Date().getDate().toString(),
          contractDate: new Date().toLocaleDateString(),
          storeId: subscription.storeId,
          contactEmail: 'enterprise@restaurant.com'
        };
        
        const agreementHtml = generateServiceAgreement(agreementData);
        
        const newAgreement = await storage.createServiceAgreement({
          subscriptionId: subscription.id,
          clientName: companyName || 'Enterprise Client',
          contactEmail: 'enterprise@restaurant.com',
          agreementHtml,
          status: 'pending'
        });
        
        console.log(`✅ AUTO-FIX: Service agreement created successfully: ${newAgreement.id}`);
        
        // Continue with signing the auto-created agreement
        const signatureData = {
          clientSignature,
          executiveTitle,
          companyName,
          clientSignedAt: new Date(),
          ipAddress: ipAddress || req.ip,
          userAgent: userAgent || req.get('User-Agent'),
          status: 'signed'
        };

        const signedAgreement = await storage.signServiceAgreement(newAgreement.id, signatureData);
        
        // Enterprise notification logged for audit trail
        console.log(`📧 NEXOS Enterprise Agreement Signed: ${companyName} (${executiveTitle}) - ${clientSignature}`);

        console.log(`✅ AUTO-FIX COMPLETE: Service agreement auto-created and signed by ${clientSignature} (${executiveTitle}) for ${companyName}`);
        
        return res.json({
          success: true,
          agreementId: signedAgreement.id,
          signedAt: signedAgreement.clientSignedAt,
          message: 'Service agreement signed successfully. NEXOS integration authorized.',
          autoFixed: true
        });
        
      } catch (autoFixError: any) {
        console.error(`❌ AUTO-FIX FAILED: Could not create service agreement:`, autoFixError);
        return res.status(500).json({ 
          error: 'Auto-fix failed - manual intervention required', 
          originalIssue: 'Service agreement missing',
          autoFixError: autoFixError.message,
          severity: 'critical'
        });
      }
    }
    console.log(`✅ Found service agreement: ${agreement.id} for subscription: ${subscriptionId}`);

    if (agreement.status === 'signed') {
      return res.status(400).json({ error: 'Agreement already signed' });
    }

    // Update agreement with signature and executive verification
    const signedAgreement = await storage.signServiceAgreement(agreement.id, {
      clientSignature,
      executiveTitle,
      companyName,
      clientSignedAt: new Date(),
      ipAddress: ipAddress || req.ip || 'unknown',
      userAgent: userAgent || req.get('User-Agent') || 'unknown',
      status: 'signed'
    });

    // Send notifications for signed agreement
    try {
      const subscription = await storage.getSubscriptionById(subscriptionId);
      if (subscription) {
        await NEXOSNotificationService.notifyClientStatusUpdate({
          contactEmail: agreement.contactEmail,
          contactName: agreement.clientName,
          status: 'agreement_signed',
          message: 'Your NEXOS Service Agreement has been successfully signed and activated.',
          nextSteps: 'Our implementation team will contact you within 24 hours to begin system integration.'
        });
        
        console.log(`📧 Agreement signed notifications sent for ${companyName}`);
      }
    } catch (error) {
      console.error('⚠️ Failed to send agreement notifications:', error);
    }

    console.log(`✅ Service agreement signed by ${clientSignature} (${executiveTitle}) for ${companyName}`);

    res.json({
      success: true,
      agreementId: signedAgreement.id,
      signedAt: signedAgreement.clientSignedAt,
      message: 'Service agreement signed successfully. NEXOS integration authorized.'
    });

  } catch (error: any) {
    console.error('❌ Error signing service agreement:', error);
    res.status(500).json({ error: 'Failed to sign agreement: ' + error.message });
  }
});

// Get agreement status
router.get('/status', async (req, res) => {
  try {
    // Get subscription ID from query parameter or find latest for default store
    let subscriptionId = req.query.subscriptionId as string;
    
    if (!subscriptionId) {
      // Find latest subscription for the default store
      const storeId = "bbfd8b50-d1f8-4cd2-abac-cc736c229977";
      const storeSubscriptions = await db.select().from(subscriptions)
        .where(eq(subscriptions.storeId, storeId))
        .orderBy(desc(subscriptions.startDate))
        .limit(1);
      
      if (storeSubscriptions.length > 0) {
        subscriptionId = storeSubscriptions[0].id;
      }
    }
    
    if (!subscriptionId) {
      return res.json({ status: 'no_subscription', message: 'No subscription found' });
    }
    
    const agreement = await storage.getServiceAgreementBySubscription(subscriptionId);
    
    if (!agreement) {
      return res.json({ status: 'not_found', message: 'No service agreement found' });
    }

    res.json({
      status: agreement.status,
      clientSignedAt: agreement.clientSignedAt,
      clientSignature: agreement.clientSignature,
      message: agreement.status === 'signed' ? 'Service agreement completed' : 'Service agreement pending signature'
    });

  } catch (error: any) {
    console.error('❌ Error getting agreement status:', error);
    res.status(500).json({ error: 'Failed to get agreement status: ' + error.message });
  }
});

export default router;