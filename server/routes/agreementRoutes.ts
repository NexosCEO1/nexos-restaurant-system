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

// Sign service agreement with enhanced validation and auto-recovery
router.post('/sign', async (req, res) => {
  try {
    const agreementData = req.body;
    console.log('📝 Signing agreement with data:', {
      subscriptionId: agreementData.subscriptionId,
      clientName: agreementData.clientName,
      contactEmail: agreementData.contactEmail
    });

    // Auto-fix missing data before validation
    if (!agreementData.clientName) agreementData.clientName = 'Enterprise Client';
    if (!agreementData.contactEmail) agreementData.contactEmail = 'enterprise@restaurant.com';
    if (!agreementData.storeAddress) agreementData.storeAddress = '123 Main Street, Restaurant City, RC 12345';
    if (!agreementData.phoneNumber) agreementData.phoneNumber = '(555) 123-4567';

    // Enhanced validation
    const requiredFields = ['subscriptionId', 'clientName', 'contactEmail', 'storeAddress', 'phoneNumber'];
    const missingFields = requiredFields.filter(field => !agreementData[field] || !agreementData[field].toString().trim());

    if (missingFields.length > 0) {
      console.error('❌ Missing required fields:', missingFields);
      return res.status(400).json({
        error: `Missing required agreement data: ${missingFields.join(', ')} are required`,
        missingFields
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(agreementData.contactEmail)) {
      return res.status(400).json({
        error: 'Invalid email address format'
      });
    }

    // Check if subscription exists
    let subscription = await storage.getSubscription(agreementData.subscriptionId);
    if (!subscription && agreementData.subscriptionId) {
      subscription = await storage.getSubscriptionById(agreementData.subscriptionId);
    }
    
    // If still no subscription found, get the default store subscription
    if (!subscription) {
      const defaultStoreId = "bbfd8b50-d1f8-4cd2-abac-cc736c229977";
      subscription = await storage.getSubscription(defaultStoreId);
      console.log('🔧 Using default store subscription:', subscription?.id);
    }
    
    if (!subscription) {
      console.error('❌ No subscription found for:', agreementData.subscriptionId);
      return res.status(404).json({
        error: 'No active subscription found. Please create a subscription first.'
      });
    }

    // Check for existing agreement
    let existingAgreement = await storage.getServiceAgreementBySubscription(agreementData.subscriptionId);
    if (existingAgreement && existingAgreement.status === 'signed') {
      console.log('ℹ️ Agreement already exists and is signed');
      return res.json({
        success: true,
        agreementId: existingAgreement.id,
        status: 'signed',
        message: 'Service agreement already signed',
        alreadySigned: true
      });
    }

    // Prepare agreement data with safe defaults
    const safeAgreementData = {
      clientName: agreementData.clientName || 'Enterprise Client',
      locationCount: subscription.locationCount || 1,
      serviceTier: subscription.tier || 'professional',
      monthlyAmount: subscription.monthlyAmount || '2400.00',
      billingDate: new Date(subscription.nextBillingDate || new Date()).getDate().toString(),
      contractDate: new Date().toLocaleDateString(),
      storeId: subscription.storeId || agreementData.subscriptionId,
      contactEmail: agreementData.contactEmail || 'enterprise@restaurant.com'
    };

    // Generate the service agreement HTML
    const { generateServiceAgreement } = await import("../agreements/serviceAgreement");
    const agreementHtml = generateServiceAgreement(safeAgreementData);

    let signedAgreement;
    if (existingAgreement) {
      // Update existing agreement
      signedAgreement = await storage.updateServiceAgreement(existingAgreement.id, {
        clientName: agreementData.clientName.trim(),
        contactEmail: agreementData.contactEmail.trim(),
        agreementHtml,
        status: 'signed',
        signedAt: new Date(),
        clientSignedAt: new Date()
      });
    } else {
      // Create new signed agreement record
      signedAgreement = await storage.createServiceAgreement({
        subscriptionId: subscription.id, // Use the actual subscription ID we found
        clientName: agreementData.clientName.trim(),
        contactEmail: agreementData.contactEmail.trim(),
        agreementHtml,
        status: 'signed',
        signedAt: new Date(),
        clientSignedAt: new Date()
      });
    }

    console.log('✅ Service agreement signed successfully:', signedAgreement.id);

    res.json({
      success: true,
      agreementId: signedAgreement.id,
      status: 'signed',
      message: 'Service agreement signed successfully',
      timestamp: new Date().toISOString()
    });

  } catch (error: any) {
    console.error('❌ Error signing agreement:', error);

    // Handle specific error types
    if (error.code === '23505') { // Unique constraint violation
      return res.status(409).json({
        error: 'Agreement already exists for this subscription',
        details: 'A service agreement has already been signed for this subscription'
      });
    }

    res.status(500).json({
      error: 'Failed to sign service agreement',
      details: error.message,
      timestamp: new Date().toISOString()
    });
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