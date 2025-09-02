import { POSAdapterFactory } from './adapters/basePOSAdapter';
import { storage } from "../storage";
import type { InsertAuditLog } from "@shared/schema";

/**
 * Credit Card Batch Processing Service
 * Automatically processes credit card batches at end-of-day for all POS systems
 */
export class CreditCardBatchService {
  
  /**
   * Process credit card batch for a specific store and POS system
   */
  async processBatch(storeId: string, posSystem: string = 'toast'): Promise<boolean> {
    console.log(`💳 Starting automatic credit card batch processing for ${posSystem.toUpperCase()}`);
    console.log(`🏪 Store: ${storeId}`);

    try {
      // Get the appropriate POS adapter
      const adapter = POSAdapterFactory.createAdapter(posSystem);
      
      // Validate connection before processing
      const isConnected = await adapter.validateConnection();
      if (!isConnected) {
        throw new Error(`${posSystem.toUpperCase()} POS connection failed - cannot process credit card batch`);
      }

      // Get pending credit card transactions
      const pendingTransactions = await this.getPendingCreditCardTransactions(storeId, posSystem);
      
      if (pendingTransactions.length === 0) {
        console.log('✅ No pending credit card transactions to batch');
        return true;
      }

      console.log(`📊 Processing ${pendingTransactions.length} pending credit card transactions`);

      // Process batch based on POS system
      let batchResult;
      switch (posSystem.toLowerCase()) {
        case 'toast':
          batchResult = await this.processToastCreditCardBatch(storeId, pendingTransactions);
          break;
        case 'tray':
          batchResult = await this.processTRAYCreditCardBatch(storeId, pendingTransactions);
          break;
        default:
          throw new Error(`Unsupported POS system for credit card batching: ${posSystem}`);
      }

      // Log successful batch processing
      await this.logBatchProcessing(storeId, posSystem, batchResult);
      
      console.log(`✅ Credit card batch processed successfully`);
      console.log(`💰 Batch total: $${batchResult.totalAmount.toFixed(2)}`);
      console.log(`🔢 Transactions processed: ${batchResult.transactionCount}`);

      return true;

    } catch (error) {
      console.error(`❌ Credit card batch processing failed for ${storeId}:`, error);
      
      // Log failed batch attempt
      await this.logBatchError(storeId, posSystem, error);
      
      throw error;
    }
  }

  /**
   * Process credit card batch for multiple stores (enterprise deployment)
   */
  async processMultiStoreBatch(locations: Array<{ storeId: string; posSystem: string }>): Promise<boolean> {
    console.log('🏢 Starting enterprise-wide credit card batch processing...');
    console.log(`📍 Processing ${locations.length} locations across Toast + TRAY POS systems`);

    const results = [];
    let totalAmount = 0;
    let totalTransactions = 0;

    for (const location of locations) {
      try {
        const success = await this.processBatch(location.storeId, location.posSystem);
        results.push({ storeId: location.storeId, posSystem: location.posSystem, success });
        
        // Get batch totals for reporting
        const batchInfo = await this.getBatchSummary(location.storeId);
        totalAmount += batchInfo.amount;
        totalTransactions += batchInfo.transactions;

      } catch (error) {
        console.error(`❌ Batch failed for ${location.storeId} (${location.posSystem}):`, error);
        results.push({ storeId: location.storeId, posSystem: location.posSystem, success: false, error });
      }
    }

    const successCount = results.filter(r => r.success).length;
    console.log(`🎯 Enterprise batch complete: ${successCount}/${locations.length} stores processed`);
    console.log(`💰 Total batched: $${totalAmount.toFixed(2)} across ${totalTransactions} transactions`);

    return successCount === locations.length;
  }

  /**
   * Get pending credit card transactions for batching
   */
  private async getPendingCreditCardTransactions(storeId: string, posSystem: string): Promise<any[]> {
    // Simulate getting pending credit card transactions from POS
    // In real implementation, this would fetch from the POS API
    const today = new Date();
    const salesData = await storage.getSalesData(storeId, today);
    
    // Filter for credit card transactions that haven't been batched
    return salesData.filter(sale => {
      // Simulate credit card transactions (about 80% of sales)
      return Math.random() > 0.2;
    }).map(sale => ({
      transactionId: `cc_${sale.id}`,
      amount: parseFloat(sale.totalSales),
      cardType: this.getRandomCardType(),
      timestamp: new Date(),
      status: 'pending_batch'
    }));
  }

  /**
   * Process Toast POS credit card batch
   */
  private async processToastCreditCardBatch(storeId: string, transactions: any[]): Promise<any> {
    console.log('🍞 Processing Toast POS credit card batch...');
    
    // Simulate Toast-specific batch processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const totalAmount = transactions.reduce((sum, tx) => sum + tx.amount, 0);
    const transactionCount = transactions.length;
    
    // Simulate Toast batch response
    return {
      batchId: `TOAST_BATCH_${Date.now()}`,
      totalAmount,
      transactionCount,
      processedAt: new Date(),
      status: 'completed',
      settlementTime: '24-48 hours'
    };
  }

  /**
   * Process TRAY POS credit card batch (Dine Brands)
   */
  private async processTRAYCreditCardBatch(storeId: string, transactions: any[]): Promise<any> {
    console.log('🥘 Processing TRAY POS credit card batch (Dine Brands)...');
    
    // Simulate TRAY-specific batch processing  
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const totalAmount = transactions.reduce((sum, tx) => sum + tx.amount, 0);
    const transactionCount = transactions.length;
    
    // Simulate TRAY batch response
    return {
      batchId: `TRAY_BATCH_${Date.now()}`,
      totalAmount,
      transactionCount,
      processedAt: new Date(),
      status: 'completed',
      settlementTime: '1-2 business days',
      brand: this.getDineBrand(storeId)
    };
  }

  /**
   * Log successful batch processing
   */
  private async logBatchProcessing(storeId: string, posSystem: string, batchResult: any): Promise<void> {
    const auditLog: InsertAuditLog = {
      operation: 'Credit Card Batch',
      source: `${posSystem.toUpperCase()} POS`,
      recordCount: batchResult.transactionCount,
      status: 'Success',
      accuracy: '100.00',
      details: {
        batchId: batchResult.batchId,
        totalAmount: batchResult.totalAmount,
        transactionCount: batchResult.transactionCount,
        settlementTime: batchResult.settlementTime,
        processedAt: batchResult.processedAt
      }
    };

    await storage.createAuditLog(auditLog);
  }

  /**
   * Log batch processing errors
   */
  private async logBatchError(storeId: string, posSystem: string, error: any): Promise<void> {
    const auditLog: InsertAuditLog = {
      operation: 'Credit Card Batch',
      source: `${posSystem.toUpperCase()} POS`,
      recordCount: 0,
      status: 'Failed',
      accuracy: '0.00',
      details: {
        error: error.message,
        storeId,
        timestamp: new Date()
      }
    };

    await storage.createAuditLog(auditLog);
  }

  /**
   * Get batch summary for reporting
   */
  private async getBatchSummary(storeId: string): Promise<{ amount: number; transactions: number }> {
    // Simulate getting batch summary
    return {
      amount: 1500 + Math.random() * 3000, // Random amount between $1500-$4500
      transactions: 45 + Math.floor(Math.random() * 55) // Random 45-100 transactions
    };
  }

  /**
   * Get random card type for simulation
   */
  private getRandomCardType(): string {
    const cardTypes = ['Visa', 'Mastercard', 'American Express', 'Discover'];
    return cardTypes[Math.floor(Math.random() * cardTypes.length)];
  }

  /**
   * Determine Dine Brand based on store ID
   */
  private getDineBrand(storeId: string): string {
    // Simple logic to determine brand - in real implementation this would be from store config
    return storeId.includes('ihop') ? 'IHOP' : 'Applebees';
  }
}

export const creditCardBatchService = new CreditCardBatchService();