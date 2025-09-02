import { Router } from "express";
import Stripe from "stripe";
import { storage } from "../storage";
import { insertSubscriptionSchema, subscriptions } from "@shared/schema";
import { db } from "../db";
import { eq } from "drizzle-orm";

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
    const { storeId, tier, locationCount, contactEmail, contactName } = req.body;
    
    // NEXOS pricing tiers (per location/month)
    const tierPricing = {
      'essential': 2750,
      'professional': 2400, 
      'advanced': 2100,
      'enterprise': 1950
    };
    
    const setupFees = {
      'essential': 500,
      'professional': 750,
      'advanced': 1000,
      'enterprise': 1500
    };
    
    const pricePerLocation = tierPricing[tier as keyof typeof tierPricing] || 1950;
    const monthlyAmount = pricePerLocation * locationCount;
    const setupFee = setupFees[tier as keyof typeof setupFees] || 1000;
    
    console.log(`💰 Creating NEXOS ${tier} service for ${contactName} - ${locationCount} locations`);
    
    console.log(`💳 Monthly billing: $${monthlyAmount} for ${tier} tier`);
    
    // Create Stripe customer for automated billing
    const customer = await stripe.customers.create({
      email: contactEmail,
      name: contactName || `NEXOS Client - Store ${storeId}`,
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
      description: `Universal AI-powered restaurant operating system for ${locationCount} locations`,
      metadata: {
        tier,
        locationCount: locationCount.toString()
      }
    });
    
    // Create Stripe price for monthly billing
    const price = await stripe.prices.create({
      product: product.id,
      unit_amount: monthlyAmount * 100, // Convert to cents
      currency: 'usd',
      recurring: {
        interval: 'month'
      },
      metadata: {
        tier,
        locationCount: locationCount.toString()
      }
    });
    
    // Create Stripe subscription for automatic monthly billing
    const stripeSubscription = await stripe.subscriptions.create({
      customer: customer.id,
      items: [{
        price: price.id,
        quantity: 1
      }],
      payment_behavior: 'default_incomplete',
      payment_settings: {
        payment_method_types: ['card'],
        save_default_payment_method: 'on_subscription'
      },
      expand: ['latest_invoice.payment_intent'],
      metadata: {
        storeId,
        tier,
        locationCount: locationCount.toString()
      }
    });
    
    console.log(`🔄 Stripe subscription created: ${stripeSubscription.id}`);
    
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
      stripeSubscriptionId: stripeSubscription.id,
      nextBillingDate,
      setupFee: setupFee.toString(),
      status: 'active'
    });
    
    // Create billing event record
    await storage.createBillingEvent({
      subscriptionId: subscription.id,
      eventType: 'subscription_created',
      amount: monthlyAmount.toString(),
      stripeEventId: stripeSubscription.id,
      metadata: {
        tier,
        locationCount,
        setupFee
      }
    });
    
    console.log(`🎉 NEXOS subscription activated: $${monthlyAmount}/month automatic billing`);
    
    res.json({ 
      success: true, 
      subscription,
      billing: {
        monthlyAmount,
        setupFee,
        nextBillingDate,
        stripeCustomerId: customer.id,
        stripeSubscriptionId: stripeSubscription.id
      },
      clientSecret: (stripeSubscription.latest_invoice as any)?.payment_intent?.client_secret,
      message: `NEXOS enterprise service created: $${monthlyAmount}/month for ${locationCount} locations`
    });
    
  } catch (error: any) {
    console.error('❌ Error creating NEXOS subscription:', error);
    res.status(500).json({ error: 'Failed to create subscription: ' + error.message });
  }
});

// Get subscription status and billing history
router.get('/subscription/:storeId', async (req, res) => {
  try {
    const { storeId } = req.params;
    const subscription = await storage.getSubscription(storeId);
    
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

export default router;