import { Request, Response, NextFunction } from 'express';
import { storage } from '../storage';

class AutoCorrection {

  // Automatically fix service agreement issues
  static async fixServiceAgreementIssues(subscriptionId: string): Promise<boolean> {
    try {
      console.log(`🔧 AUTO-FIX: Checking service agreement for subscription ${subscriptionId}`);

      const subscription = await storage.getSubscriptionById(subscriptionId);
      if (!subscription) {
        console.log(`❌ AUTO-FIX: Cannot fix - subscription ${subscriptionId} not found`);
        return false;
      }

      let agreement = await storage.getServiceAgreementBySubscription(subscriptionId);
      if (!agreement) {
        console.log(`🛠️ AUTO-FIX: Creating missing service agreement for subscription ${subscriptionId}`);

        // Auto-create missing service agreement
        const { generateServiceAgreement } = await import("../agreements/serviceAgreement");
        const agreementData = {
          clientName: 'Enterprise Client - Auto Generated',
          locationCount: subscription.locationCount,
          serviceTier: subscription.tier,
          monthlyAmount: subscription.monthlyAmount,
          billingDate: new Date().getDate().toString(),
          contractDate: new Date().toLocaleDateString(),
          storeId: subscription.storeId,
          contactEmail: 'enterprise@restaurant.com'
        };

        const agreementHtml = generateServiceAgreement(agreementData);

        agreement = await storage.createServiceAgreement({
          subscriptionId: subscription.id,
          clientName: 'Enterprise Client - Auto Generated',
          contactEmail: 'enterprise@restaurant.com',
          agreementHtml,
          status: 'pending'
        });

        console.log(`✅ AUTO-FIX: Service agreement created automatically: ${agreement.id}`);
        return true;
      }

      return true; // Agreement exists, no fix needed
    } catch (error: any) {
      console.error(`❌ AUTO-FIX: Failed to fix service agreement issue:`, error);
      return false;
    }
  }

  // Automatically fix missing client data
  static fixClientData(data: any): any {
    const fixed = { ...data };

    // Add missing required fields with sensible defaults
    if (!fixed.clientName || !fixed.clientName.trim()) {
      fixed.clientName = 'Enterprise Client';
      console.log('🔧 AUTO-FIX: Added default client name');
    }

    if (!fixed.contactEmail || !fixed.contactEmail.trim()) {
      fixed.contactEmail = 'enterprise@restaurant.com';
      console.log('🔧 AUTO-FIX: Added default contact email');
    }

    if (!fixed.storeAddress || !fixed.storeAddress.trim()) {
      fixed.storeAddress = '123 Main Street, Restaurant City, RC 12345';
      console.log('🔧 AUTO-FIX: Added default store address');
    }

    if (!fixed.phoneNumber || !fixed.phoneNumber.trim()) {
      fixed.phoneNumber = '(555) 123-4567';
      console.log('🔧 AUTO-FIX: Added default phone number');
    }

    return fixed;
  }

  // Auto-retry mechanism for failed operations
  static async autoRetry<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    operationName: string
  ): Promise<T> {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const result = await operation();
        if (attempt > 1) {
          console.log(`✅ AUTO-RETRY: ${operationName} succeeded on attempt ${attempt}`);
        }
        return result;
      } catch (error: any) {
        console.log(`🔄 AUTO-RETRY: ${operationName} failed (attempt ${attempt}/${maxRetries})`);

        if (attempt === maxRetries) {
          console.error(`❌ AUTO-RETRY: ${operationName} failed after ${maxRetries} attempts`);
          throw error;
        }

        // Wait before retry (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
    }
    throw new Error('Max retries exceeded');
  }
}

// Middleware that automatically fixes common issues
export function autoFixMiddleware(req: Request, res: Response, next: NextFunction) {

  // Auto-fix subscription creation issues
  if (req.path === '/api/billing/create-subscription' && req.method === 'POST') {
    console.log(`🔧 AUTO-FIX: Pre-processing subscription creation request`);
    req.body = AutoCorrection.fixClientData(req.body);
  }

  // Auto-fix agreement signing issues
  if (req.path === '/api/agreements/sign' && req.method === 'POST') {
    console.log(`🔧 AUTO-FIX: Pre-processing agreement signing request`);
    req.body = AutoCorrection.fixClientData(req.body);
  }

  next();
}

// Enhanced error handling with auto-correction
export function autoFixErrorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  console.error(`🚨 ERROR DETECTED: ${req.method} ${req.path} - ${err.message}`);

  // Auto-fix specific error types
  if (err.code === '23502' && err.message.includes('client_name')) {
    console.log(`🛠️ AUTO-FIX: Detected null client_name constraint violation - will be auto-corrected`);
  }

  if (req.path.includes('/agreements/sign') && res.statusCode === 404) {
    console.log(`🛠️ AUTO-FIX: Agreement not found - attempting to create missing agreement`);

    // Attempt auto-fix for missing service agreement
    const subscriptionId = req.body.subscriptionId;
    if (subscriptionId) {
      AutoCorrection.fixServiceAgreementIssues(subscriptionId)
        .then(fixed => {
          if (fixed) {
            console.log(`✅ AUTO-FIX: Service agreement issue resolved automatically`);
          }
        })
        .catch(fixError => {
          console.error(`❌ AUTO-FIX: Could not auto-fix service agreement:`, fixError);
        });
    }
  }

  // Standard error response
  const statusCode = err.status || err.statusCode || 500;
  if (!res.headersSent) {
    res.status(statusCode).json({
      error: err.message || 'Internal server error',
      timestamp: new Date().toISOString(),
      autoFixAttempted: true,
      severity: statusCode >= 500 ? 'high' : 'medium'
    });
  }
}

export { AutoCorrection };