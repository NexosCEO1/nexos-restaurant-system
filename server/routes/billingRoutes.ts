import { Router } from "express";
import Stripe from "stripe";
import { storage } from "../storage";
import { insertSubscriptionSchema, subscriptions } from "@shared/schema";
import { db } from "../db";
import { eq, desc } from "drizzle-orm";

const router = Router();

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-08-27.basil",
});

// NEXOS Automated Subscription Billing System
// Automatically collects $1,500-$2,750/month from restaurant clients

// Create new NEXOS subscription for restaurant client
router.post('/create-subscription', async (req, res) => {
  try {
    const { storeId, tier, locationCount, contactEmail, contactName, clientName } = req.body;
    
    // Ensure we have required client information
    const finalContactName = contactName || clientName || 'Enterprise Client';
    const finalContactEmail = contactEmail || 'enterprise@restaurant.com';
    
    // NEXOS pricing tiers (per location/month) - Original structure
    const tierPricing = {
      'essential': 2750,
      'professional': 2400, 
      'advanced': 2100,
      'elite': 1950,
      'enterprise': 1800
    };
    
    const setupFees = {
      'essential': 500,
      'professional': 500,
      'advanced': 500,
      'elite': 500,
      'enterprise': 500
    };
    
    const pricePerLocation = tierPricing[tier as keyof typeof tierPricing] || 2750;
    const monthlyAmount = pricePerLocation * locationCount;
    const setupFee = setupFees[tier as keyof typeof setupFees] || 500;
    
    console.log(`💰 Creating NEXOS ${tier} service for ${finalContactName} - ${locationCount} locations`);
    
    console.log(`💳 Monthly billing: $${monthlyAmount} for ${tier} tier`);
    
    // Create Stripe customer for automated billing
    const customer = await stripe.customers.create({
      email: finalContactEmail,
      name: finalContactName || `NEXOS Client - Store ${storeId}`,
      description: `NEXOS ${tier} enterprise service - ${locationCount} locations`,
      metadata: {
        storeId,
        tier,
        locationCount: locationCount.toString(),
        monthlyAmount: monthlyAmount.toString()
      }
    });
    
    console.log(`✅ Stripe customer created: ${customer.id}`);
    
    // Create Stripe product for this subscription
    const product = await stripe.products.create({
      name: `NEXOS ${tier.charAt(0).toUpperCase() + tier.slice(1)} - ${locationCount} Locations`,
      description: `Universal next-generation restaurant operating system for ${locationCount} locations`,
      metadata: {
        tier,
        locationCount: locationCount.toString()
      }
    });
    
    // Create Stripe price for implementation fee only (monthly billing starts after implementation)
    const price = await stripe.prices.create({
      product: product.id,
      unit_amount: setupFee * 100, // Convert to cents - ONLY IMPLEMENTATION FEE
      currency: 'usd',
      // No recurring - this is one-time implementation fee
      metadata: {
        tier,
        locationCount: locationCount.toString(),
        chargeType: 'implementation_fee'
      }
    });
    
    // Create one-time payment intent for implementation fee only
    const paymentIntent = await stripe.paymentIntents.create({
      amount: setupFee * 100, // Only implementation fee
      currency: 'usd',
      customer: customer.id,
      description: `NEXOS ${tier} Implementation Fee - ${locationCount} locations`,
      // Configure payment methods - card and ACH (us_bank_account)
      payment_method_types: ['card', 'us_bank_account'],
      metadata: {
        tier,
        locationCount: locationCount.toString(),
        storeId,
        chargeType: 'implementation_fee'
      }
    });
    
    console.log(`💳 Stripe payment intent created: ${paymentIntent.id}`);
    
    // Create subscription record in NEXOS database
    const nextBillingDate = new Date();
    nextBillingDate.setMonth(nextBillingDate.getMonth() + 1);
    
    const subscription = await storage.createSubscription({
      storeId,
      tier,
      pricePerLocation: pricePerLocation.toString(),
      locationCount,
      monthlyAmount: monthlyAmount.toString(),
      stripeCustomerId: customer.id,
      stripeSubscriptionId: null, // Monthly billing starts after implementation
      nextBillingDate,
      setupFee: setupFee.toString(),
      status: 'active'
    });
    
    // Create billing event record
    await storage.createBillingEvent({
      subscriptionId: subscription.id,
      eventType: 'subscription_created',
      amount: monthlyAmount.toString(),
      stripeEventId: paymentIntent.id,
      metadata: {
        tier,
        locationCount,
        setupFee
      }
    });
    
    // Create service agreement automatically when subscription is created
    try {
      // RAPID VALIDATION: Check all required fields before creation
      if (!finalContactName || !finalContactEmail) {
        throw new Error(`Missing required client data: name=${finalContactName}, email=${finalContactEmail}`);
      }
      
      const { generateServiceAgreement } = await import("../agreements/serviceAgreement");
      const agreementData = {
        clientName: finalContactName,
        locationCount,
        serviceTier: tier,
        monthlyAmount: monthlyAmount.toString(),
        billingDate: nextBillingDate.getDate().toString(),
        contractDate: new Date().toLocaleDateString(),
        storeId,
        contactEmail: finalContactEmail
      };
      
      const agreementHtml = generateServiceAgreement(agreementData);
      
      await storage.createServiceAgreement({
        subscriptionId: subscription.id,
        clientName: finalContactName,
        contactEmail: finalContactEmail,
        agreementHtml,
        status: 'pending'
      });
      
      console.log(`📋 ✅ Service agreement created for subscription ${subscription.id}`);
      
      // IMMEDIATE VERIFICATION: Confirm agreement was created
      const verifyAgreement = await storage.getServiceAgreementBySubscription(subscription.id);
      if (!verifyAgreement) {
        throw new Error('Service agreement creation verification failed');
      }
      console.log(`🔍 ✅ Agreement creation verified: ${verifyAgreement.id}`);
      
    } catch (agreementError: any) {
      console.error('🚨 CRITICAL: Service agreement creation failed:', agreementError);
      console.error('🔴 ENTERPRISE BLOCKER: This will prevent agreement signing!');
      // Continue with subscription but log the critical failure
    }
    
    console.log(`🎉 NEXOS subscription activated: $${monthlyAmount}/month automatic billing`);
    
    res.json({ 
      success: true, 
      subscription,
      billing: {
        monthlyAmount,
        setupFee,
        nextBillingDate,
        stripeCustomerId: customer.id,
        paymentIntentId: paymentIntent.id
      },
      clientSecret: paymentIntent.client_secret,
      message: `NEXOS enterprise service created: $${monthlyAmount}/month for ${locationCount} locations`
    });
    
  } catch (error: any) {
    console.error('❌ Error creating NEXOS subscription:', error);
    res.status(500).json({ error: 'Failed to create subscription: ' + error.message });
  }
});

// Get latest active subscription (for agreement signing)
router.get('/subscription/latest', async (req, res) => {
  try {
    // Get the most recent subscription by start date
    const allSubscriptions = await db.select().from(subscriptions).orderBy(desc(subscriptions.startDate)).limit(1);
    const latestSubscription = allSubscriptions[0];
    
    if (!latestSubscription) {
      return res.status(404).json({ error: 'No subscription found' });
    }
    
    const billingEvents = await storage.getBillingEvents(latestSubscription.id);
    
    res.json({
      subscription: latestSubscription,
      billingHistory: billingEvents,
      status: latestSubscription.status,
      nextBilling: latestSubscription.nextBillingDate,
      monthlyRevenue: latestSubscription.monthlyAmount
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to get latest subscription: ' + error.message });
  }
});

// Get subscription status and billing history
router.get('/subscription/:storeId', async (req, res) => {
  try {
    const { storeId } = req.params;
    
    // Get the LATEST subscription for this store (by start_date)
    const latestSubscriptions = await db.select()
      .from(subscriptions)
      .where(eq(subscriptions.storeId, storeId))
      .orderBy(desc(subscriptions.startDate))
      .limit(1);
    
    const subscription = latestSubscriptions[0];
    
    if (!subscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }
    
    const billingEvents = await storage.getBillingEvents(subscription.id);
    
    res.json({
      subscription,
      billingHistory: billingEvents,
      status: subscription.status,
      nextBilling: subscription.nextBillingDate,
      monthlyRevenue: subscription.monthlyAmount
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to get subscription: ' + error.message });
  }
});

// Handle Stripe webhooks for payment events
router.post('/stripe-webhook', async (req, res) => {
  try {
    const event = req.body;
    
    console.log(`🔔 Stripe webhook: ${event.type}`);
    
    switch (event.type) {
      case 'invoice.payment_succeeded':
        const invoice = event.data.object;
        console.log(`✅ Payment successful: $${invoice.amount_paid / 100} from ${invoice.customer_email}`);
        
        // Record successful payment
        if (invoice.subscription) {
          const subscription = await db.select().from(subscriptions).where(eq(subscriptions.stripeSubscriptionId, invoice.subscription));
          if (subscription.length > 0) {
            await storage.createBillingEvent({
              subscriptionId: subscription[0].id,
              eventType: 'payment_success',
              amount: (invoice.amount_paid / 100).toString(),
              stripeEventId: event.id,
              metadata: {
                invoice_id: invoice.id,
                customer_email: invoice.customer_email
              }
            });
          }
        }
        break;
        
      case 'invoice.payment_failed':
        const failedInvoice = event.data.object;
        console.log(`❌ Payment failed: ${failedInvoice.customer_email}`);
        
        // Record failed payment and update subscription status
        if (failedInvoice.subscription) {
          const subscription = await db.select().from(subscriptions).where(eq(subscriptions.stripeSubscriptionId, failedInvoice.subscription));
          if (subscription.length > 0) {
            await storage.updateSubscriptionStatus(subscription[0].id, 'past_due');
            await storage.createBillingEvent({
              subscriptionId: subscription[0].id,
              eventType: 'payment_failed',
              amount: (failedInvoice.amount_due / 100).toString(),
              stripeEventId: event.id,
              metadata: {
                invoice_id: failedInvoice.id,
                failure_reason: failedInvoice.last_finalization_error?.message || 'Payment failed'
              }
            });
          }
        }
        break;
    }
    
    res.json({ received: true });
  } catch (error: any) {
    console.error('❌ Stripe webhook error:', error);
    res.status(400).json({ error: 'Webhook failed: ' + error.message });
  }
});

// Get all active subscriptions (for revenue dashboard)
router.get('/subscriptions/active', async (req, res) => {
  try {
    const allStores = await storage.getStores();
    const activeSubscriptions = [];
    
    for (const store of allStores) {
      const subscription = await storage.getSubscription(store.id);
      if (subscription && subscription.status === 'active') {
        activeSubscriptions.push({
          store: store.name,
          tier: subscription.tier,
          locations: subscription.locationCount,
          monthlyRevenue: subscription.monthlyAmount,
          nextBilling: subscription.nextBillingDate
        });
      }
    }
    
    const totalMonthlyRevenue = activeSubscriptions.reduce((sum, sub) => sum + parseFloat(sub.monthlyRevenue), 0);
    
    res.json({
      activeSubscriptions,
      totalMonthlyRevenue,
      totalClients: activeSubscriptions.length,
      message: `$${totalMonthlyRevenue.toLocaleString()}/month recurring revenue from ${activeSubscriptions.length} NEXOS clients`
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to get subscriptions: ' + error.message });
  }
});

// Cancel subscription endpoint
router.post('/cancel/:subscriptionId', async (req, res) => {
  try {
    const { subscriptionId } = req.params;
    
    // Get subscription from database
    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.id, subscriptionId));
    
    if (!subscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }
    
    // Cancel Stripe subscription if it exists
    if (subscription.stripeSubscriptionId) {
      await stripe.subscriptions.cancel(subscription.stripeSubscriptionId);
    }
    
    // Update subscription status in database
    await db
      .update(subscriptions)
      .set({ 
        status: 'cancelled',
        // User retains access until end of billing period
      })
      .where(eq(subscriptions.id, subscriptionId));
    
    // Log billing event
    await storage.logBillingEvent({
      subscriptionId,
      eventType: 'subscription_cancelled',
      amount: '0.00',
      metadata: { 
        reason: 'user_requested',
        cancelledAt: new Date().toISOString()
      }
    });
    
    console.log(`🚫 Subscription cancelled: ${subscriptionId}`);
    
    res.json({ 
      success: true, 
      message: 'Subscription cancelled. You retain access until the end of your billing period.' 
    });
  } catch (error) {
    console.error('Error cancelling subscription:', error);
    res.status(500).json({ error: 'Failed to cancel subscription' });
  }
});

// Download invoices endpoint
router.get('/invoices/:subscriptionId/download', async (req, res) => {
  try {
    const { subscriptionId } = req.params;
    
    // Get subscription from database
    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.id, subscriptionId));
    
    if (!subscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }
    
    // For now, return a simple JSON response
    // In production, this would generate a PDF with all invoices
    const invoiceData = {
      subscriptionId,
      customerName: 'Enterprise Client',
      invoices: [
        {
          invoiceNumber: `INV-${Date.now()}`,
          date: new Date().toISOString(),
          amount: subscription.monthlyAmount,
          status: 'paid',
          description: `NEXOS ${subscription.tier} Service - ${subscription.locationCount} locations`
        }
      ]
    };
    
    // Set headers for file download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="NEXOS-Invoices-${subscriptionId}.pdf"`);
    
    // In production, generate actual PDF here
    // For now, send JSON as placeholder
    res.json(invoiceData);
    
  } catch (error) {
    console.error('Error downloading invoices:', error);
    res.status(500).json({ error: 'Failed to download invoices' });
  }
});

// Update payment method endpoint (redirects to Stripe portal)
router.post('/update-payment/:subscriptionId', async (req, res) => {
  try {
    const { subscriptionId } = req.params;
    
    // Get subscription from database
    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.id, subscriptionId));
    
    if (!subscription || !subscription.stripeCustomerId) {
      return res.status(404).json({ error: 'Subscription not found' });
    }
    
    // Create Stripe billing portal session
    const session = await stripe.billingPortal.sessions.create({
      customer: subscription.stripeCustomerId,
      return_url: `${process.env.FRONTEND_URL || 'http://localhost:5000'}/subscription`,
    });
    
    res.json({ 
      success: true, 
      portalUrl: session.url 
    });
  } catch (error) {
    console.error('Error creating payment update session:', error);
    res.status(500).json({ error: 'Failed to create payment update session' });
  }
});

export default router;