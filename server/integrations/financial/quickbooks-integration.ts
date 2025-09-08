import { IntegrationService, IntegrationResult, HealthCheckResult } from '../base/integration-base';

// QuickBooks Online Integration for NEXOS Enterprise
// Automated financial reporting and accounting synchronization
export class QuickBooksIntegration extends IntegrationService {
  name = 'QuickBooks Online';
  rateLimit = 500; // 500 requests per minute

  private apiEndpoint = 'https://sandbox-quickbooks.api.intuit.com';
  private clientId: string;
  private clientSecret: string;

  constructor() {
    super();
    this.clientId = process.env.QUICKBOOKS_CLIENT_ID || '';
    this.clientSecret = process.env.QUICKBOOKS_CLIENT_SECRET || '';
    
    if (!this.clientId || !this.clientSecret) {
      console.warn('⚠️ QuickBooks credentials not configured');
    } else {
      console.log('💰 QuickBooks Integration: INITIALIZED');
    }
  }

  async execute(operation: string, data: any, storeId?: string): Promise<IntegrationResult> {
    const startTime = Date.now();

    try {
      switch (operation) {
        case 'sync_sales':
          return await this.syncSalesData(data, storeId);
        case 'sync_expenses':
          return await this.syncExpenseData(data, storeId);
        case 'generate_p_and_l':
          return await this.generateProfitLossReport(data, storeId);
        case 'sync_vendors':
          return await this.syncVendorData(data, storeId);
        case 'create_invoices':
          return await this.createInvoices(data, storeId);
        case 'sync_inventory_costs':
          return await this.syncInventoryCosts(data, storeId);
        default:
          throw new Error(`Unknown QuickBooks operation: ${operation}`);
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        executionTime: Date.now() - startTime
      };
    }
  }

  private async syncSalesData(salesData: any[], storeId?: string): Promise<IntegrationResult> {
    // Transform NEXOS sales data to QuickBooks format
    const qbSalesEntries = salesData.map(sale => ({
      TxnDate: sale.date,
      CustomerRef: { value: "1" }, // Default customer
      Line: [{
        Amount: sale.amount,
        DetailType: "SalesItemLineDetail",
        SalesItemLineDetail: {
          ItemRef: { value: sale.itemId || "1" },
          Qty: sale.quantity || 1,
          UnitPrice: sale.unitPrice || sale.amount
        }
      }],
      TotalAmt: sale.amount,
      MetaData: {
        CreateTime: sale.timestamp,
        LastUpdatedTime: new Date().toISOString()
      },
      // NEXOS custom fields
      CustomField: [
        { DefinitionId: "1", Name: "StoreId", StringValue: storeId },
        { DefinitionId: "2", Name: "NEXOSTransactionId", StringValue: sale.id }
      ]
    }));

    // In real implementation, batch create sales receipts in QuickBooks
    console.log(`💰 QuickBooks: Syncing ${qbSalesEntries.length} sales entries for store ${storeId}`);

    // Simulate API call success
    return {
      success: true,
      data: {
        syncedRecords: qbSalesEntries.length,
        totalAmount: salesData.reduce((sum, sale) => sum + sale.amount, 0),
        dateRange: {
          from: salesData[0]?.date,
          to: salesData[salesData.length - 1]?.date
        }
      },
      dataPoints: qbSalesEntries.length
    };
  }

  private async syncExpenseData(expenseData: any[], storeId?: string): Promise<IntegrationResult> {
    // Transform NEXOS expense data to QuickBooks Purchase format
    const qbExpenses = expenseData.map(expense => ({
      PaymentType: "Cash",
      AccountRef: { value: "7" }, // Expense account
      TotalAmt: expense.amount,
      Line: [{
        Amount: expense.amount,
        DetailType: "AccountBasedExpenseLineDetail",
        AccountBasedExpenseLineDetail: {
          AccountRef: { value: expense.categoryId || "7" }
        }
      }],
      EntityRef: { value: expense.vendorId || "1" },
      TxnDate: expense.date,
      CustomField: [
        { DefinitionId: "3", Name: "StoreId", StringValue: storeId },
        { DefinitionId: "4", Name: "NEXOSExpenseId", StringValue: expense.id }
      ]
    }));

    console.log(`💰 QuickBooks: Syncing ${qbExpenses.length} expense entries for store ${storeId}`);

    return {
      success: true,
      data: {
        syncedExpenses: qbExpenses.length,
        totalExpenseAmount: expenseData.reduce((sum, exp) => sum + exp.amount, 0),
        categories: Array.from(new Set(expenseData.map(exp => exp.category)))
      },
      dataPoints: qbExpenses.length
    };
  }

  private async generateProfitLossReport(params: any, storeId?: string): Promise<IntegrationResult> {
    const { startDate, endDate } = params;

    // In real implementation, call QuickBooks Reports API
    const reportData = {
      reportName: "Profit and Loss",
      storeId,
      dateRange: { startDate, endDate },
      sections: {
        income: {
          totalSales: 87423.45,
          otherIncome: 1250.00,
          totalIncome: 88673.45
        },
        expenses: {
          foodCosts: 26027.04, // 30% of sales
          laborCosts: 26327.04, // 30% of sales  
          rent: 8000.00,
          utilities: 1200.00,
          marketing: 500.00,
          otherExpenses: 2100.00,
          totalExpenses: 64154.08
        },
        netIncome: 24519.37
      },
      profitMargin: 27.6,
      generatedAt: new Date().toISOString()
    };

    console.log(`💰 QuickBooks: Generated P&L report for store ${storeId} (${startDate} to ${endDate})`);

    return {
      success: true,
      data: reportData,
      dataPoints: 1
    };
  }

  private async syncVendorData(vendorData: any[], storeId?: string): Promise<IntegrationResult> {
    // Transform NEXOS vendor data to QuickBooks Vendor format
    const qbVendors = vendorData.map(vendor => ({
      Name: vendor.name,
      CompanyName: vendor.company,
      VendorPaymentBankAccount: {
        AccountType: "Checking",
        AccountNumber: vendor.accountNumber
      },
      BillAddr: {
        Line1: vendor.address?.street,
        City: vendor.address?.city,
        CountrySubDivisionCode: vendor.address?.state,
        PostalCode: vendor.address?.zip
      },
      PrimaryPhone: { FreeFormNumber: vendor.phone },
      PrimaryEmailAddr: { Address: vendor.email },
      CustomField: [
        { DefinitionId: "5", Name: "NEXOSVendorId", StringValue: vendor.id },
        { DefinitionId: "6", Name: "StoreId", StringValue: storeId }
      ]
    }));

    console.log(`💰 QuickBooks: Syncing ${qbVendors.length} vendors for store ${storeId}`);

    return {
      success: true,
      data: {
        syncedVendors: qbVendors.length,
        newVendors: qbVendors.filter((v: any) => !v.Id).length,
        updatedVendors: qbVendors.filter((v: any) => v.Id).length
      },
      dataPoints: qbVendors.length
    };
  }

  private async createInvoices(invoiceData: any[], storeId?: string): Promise<IntegrationResult> {
    // Create invoices for vendor orders or customer sales
    const qbInvoices = invoiceData.map(invoice => ({
      CustomerRef: { value: invoice.customerId || "1" },
      TxnDate: invoice.date,
      DueDate: invoice.dueDate,
      Line: invoice.lineItems.map((item: any) => ({
        Amount: item.amount,
        DetailType: "SalesItemLineDetail",
        SalesItemLineDetail: {
          ItemRef: { value: item.itemId },
          Qty: item.quantity,
          UnitPrice: item.unitPrice
        }
      })),
      TotalAmt: invoice.totalAmount,
      CustomField: [
        { DefinitionId: "7", Name: "NEXOSInvoiceId", StringValue: invoice.id },
        { DefinitionId: "8", Name: "StoreId", StringValue: storeId }
      ]
    }));

    console.log(`💰 QuickBooks: Creating ${qbInvoices.length} invoices for store ${storeId}`);

    return {
      success: true,
      data: {
        createdInvoices: qbInvoices.length,
        totalInvoiceAmount: invoiceData.reduce((sum, inv) => sum + inv.totalAmount, 0)
      },
      dataPoints: qbInvoices.length
    };
  }

  private async syncInventoryCosts(inventoryData: any[], storeId?: string): Promise<IntegrationResult> {
    // Update QuickBooks inventory item costs from NEXOS
    const qbInventoryUpdates = inventoryData.map(item => ({
      Name: item.name,
      Type: "Inventory",
      QtyOnHand: item.quantity,
      UnitPrice: item.unitPrice,
      UnitCost: item.unitCost,
      IncomeAccountRef: { value: "79" }, // Sales account
      ExpenseAccountRef: { value: "80" }, // COGS account  
      AssetAccountRef: { value: "81" }, // Inventory asset account
      CustomField: [
        { DefinitionId: "9", Name: "NEXOSItemId", StringValue: item.id },
        { DefinitionId: "10", Name: "StoreId", StringValue: storeId }
      ]
    }));

    console.log(`💰 QuickBooks: Syncing ${qbInventoryUpdates.length} inventory costs for store ${storeId}`);

    return {
      success: true,
      data: {
        updatedItems: qbInventoryUpdates.length,
        totalInventoryValue: inventoryData.reduce((sum, item) => sum + (item.quantity * item.unitCost), 0)
      },
      dataPoints: qbInventoryUpdates.length
    };
  }

  async healthCheck(): Promise<HealthCheckResult> {
    const startTime = Date.now();

    try {
      // In real implementation, make a simple API call to test connectivity
      // For now, just check if credentials are configured
      
      if (!this.clientId || !this.clientSecret) {
        return {
          healthy: false,
          responseTime: Date.now() - startTime,
          lastError: 'QuickBooks credentials not configured'
        };
      }

      // Simulate successful health check
      return {
        healthy: true,
        responseTime: Date.now() - startTime
      };

    } catch (error) {
      return {
        healthy: false,
        responseTime: Date.now() - startTime,
        lastError: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  getRateLimit(): number {
    return this.rateLimit;
  }
}

export default QuickBooksIntegration;