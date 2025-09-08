import { enterpriseConfig } from "../enterprise-config";

// Real Toast POS API integration for enterprise scale
export class ToastAPIIntegrator {
  private apiKey: string;
  private baseURL: string;
  private rateLimiter: RateLimiter;

  constructor(apiKey: string, restaurantGuid: string) {
    this.apiKey = apiKey;
    this.baseURL = `https://ws-api.toasttab.com/restaurants/v1/restaurants/${restaurantGuid}`;
    this.rateLimiter = new RateLimiter(400, 60000); // 400 requests per minute
  }

  // Fetch real sales data from Toast POS
  async fetchSalesData(date: string, storeId: string) {
    try {
      await this.rateLimiter.acquire();
      
      const response = await fetch(`${this.baseURL}/orders?businessDate=${date}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Toast-Restaurant-External-ID': storeId,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Toast API Error: ${response.status} ${response.statusText}`);
      }

      const orders = await response.json();
      
      return this.transformOrdersToSalesData(orders, storeId);
    } catch (error: any) {
      console.error(`Toast API Error for store ${storeId}:`, error.message);
      throw error;
    }
  }

  // Fetch real inventory data from Toast POS
  async fetchInventoryData(storeId: string) {
    try {
      await this.rateLimiter.acquire();

      const response = await fetch(`${this.baseURL}/stock/items`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Toast-Restaurant-External-ID': storeId,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Toast Inventory API Error: ${response.status}`);
      }

      const inventory = await response.json();
      return this.transformInventoryData(inventory, storeId);
    } catch (error: any) {
      console.error(`Toast Inventory Error for store ${storeId}:`, error.message);
      throw error;
    }
  }

  // Fetch labor/employee data from Toast POS
  async fetchLaborData(date: string, storeId: string) {
    try {
      await this.rateLimiter.acquire();

      const response = await fetch(`${this.baseURL}/labor/timeEntries?businessDate=${date}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Toast-Restaurant-External-ID': storeId,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Toast Labor API Error: ${response.status}`);
      }

      const laborData = await response.json();
      return this.transformLaborData(laborData, storeId);
    } catch (error: any) {
      console.error(`Toast Labor Error for store ${storeId}:`, error.message);
      throw error;
    }
  }

  // Transform Toast orders to NEXOS sales data format
  private transformOrdersToSalesData(orders: any[], storeId: string) {
    return orders.map(order => ({
      storeId,
      date: new Date(order.openedDate),
      totalSales: (order.total || 0) / 100, // Toast uses cents
      transactionCount: 1,
      source: 'toast',
      accuracy: '100.00',
      orderData: {
        orderId: order.guid,
        orderNumber: order.orderNumber,
        items: order.selections?.map((item: any) => ({
          name: item.item?.name,
          quantity: item.quantity,
          price: item.price / 100,
        })) || [],
        paymentMethod: order.payments?.[0]?.type || 'unknown',
        orderType: order.orderType,
        customer: order.customer,
      },
    }));
  }

  // Transform Toast inventory to NEXOS format
  private transformInventoryData(inventory: any[], storeId: string) {
    return inventory.map(item => ({
      storeId,
      itemName: item.name,
      quantity: item.stockQuantity || 0,
      unit: item.unitOfMeasure || 'each',
      source: 'toast',
      lastUpdated: new Date(),
      cost: item.cost ? item.cost / 100 : 0,
      lowStockThreshold: item.lowStockThreshold || 0,
    }));
  }

  // Transform Toast labor data to NEXOS format
  private transformLaborData(laborData: any[], storeId: string) {
    return laborData.map(entry => ({
      storeId,
      employeeId: entry.employee?.guid,
      employeeName: `${entry.employee?.firstName} ${entry.employee?.lastName}`,
      clockIn: new Date(entry.inDate),
      clockOut: entry.outDate ? new Date(entry.outDate) : null,
      hoursWorked: entry.regularHours || 0,
      overtimeHours: entry.overtimeHours || 0,
      hourlyRate: entry.hourlyWage ? entry.hourlyWage / 100 : 0,
      position: entry.jobReference?.name || 'unknown',
      date: entry.businessDate,
      source: 'toast',
    }));
  }

  // Validate API connection
  async validateConnection(storeId: string): Promise<boolean> {
    try {
      await this.rateLimiter.acquire();

      const response = await fetch(`${this.baseURL}/configuration`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Toast-Restaurant-External-ID': storeId,
          'Content-Type': 'application/json',
        },
      });

      return response.ok;
    } catch (error) {
      return false;
    }
  }
}

// Rate limiter for API calls
class RateLimiter {
  private tokens: number;
  private lastRefill: number;
  private maxTokens: number;
  private refillRate: number;

  constructor(maxTokens: number, refillInterval: number) {
    this.maxTokens = maxTokens;
    this.tokens = maxTokens;
    this.lastRefill = Date.now();
    this.refillRate = maxTokens / refillInterval;
  }

  async acquire(): Promise<void> {
    return new Promise((resolve, reject) => {
      const now = Date.now();
      const timeSinceRefill = now - this.lastRefill;
      const tokensToAdd = Math.floor(timeSinceRefill * this.refillRate);
      
      this.tokens = Math.min(this.maxTokens, this.tokens + tokensToAdd);
      this.lastRefill = now;

      if (this.tokens >= 1) {
        this.tokens--;
        resolve();
      } else {
        const waitTime = (1 - this.tokens) / this.refillRate;
        setTimeout(() => {
          this.tokens = 0;
          resolve();
        }, waitTime);
      }
    });
  }
}

// Multi-store Toast integration manager for enterprise scale
export class EnterpriseToastManager {
  private integrators: Map<string, ToastAPIIntegrator> = new Map();
  private errorTracker: Map<string, number> = new Map();
  private maxRetries = 3;

  // Add store with Toast credentials
  addStore(storeId: string, apiKey: string, restaurantGuid: string) {
    const integrator = new ToastAPIIntegrator(apiKey, restaurantGuid);
    this.integrators.set(storeId, integrator);
    this.errorTracker.set(storeId, 0);
  }

  // Process all stores in parallel with error handling
  async processAllStores(operation: 'sales' | 'inventory' | 'labor', date?: string) {
    const stores = Array.from(this.integrators.entries());
    const batchSize = enterpriseConfig.realtimeSync.maxConcurrentOperations;
    const results = [];

    // Process stores in batches to avoid overwhelming APIs
    for (let i = 0; i < stores.length; i += batchSize) {
      const batch = stores.slice(i, i + batchSize);
      
      const batchPromises = batch.map(async ([storeId, integrator]) => {
        try {
          let data;
          switch (operation) {
            case 'sales':
              data = await integrator.fetchSalesData(date || new Date().toISOString().split('T')[0], storeId);
              break;
            case 'inventory':
              data = await integrator.fetchInventoryData(storeId);
              break;
            case 'labor':
              data = await integrator.fetchLaborData(date || new Date().toISOString().split('T')[0], storeId);
              break;
          }
          
          this.errorTracker.set(storeId, 0); // Reset error count on success
          return { storeId, success: true, data };
        } catch (error: any) {
          const errorCount = this.errorTracker.get(storeId) || 0;
          this.errorTracker.set(storeId, errorCount + 1);
          
          console.error(`Store ${storeId} ${operation} sync failed (attempt ${errorCount + 1}):`, error.message);
          return { storeId, success: false, error: error.message };
        }
      });

      const batchResults = await Promise.allSettled(batchPromises);
      results.push(...batchResults.map(result => result.status === 'fulfilled' ? result.value : result.reason));
      
      // Small delay between batches to avoid rate limiting
      if (i + batchSize < stores.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    return results;
  }

  // Get health status for all stores
  async getHealthStatus() {
    const stores = Array.from(this.integrators.entries());
    const healthChecks = await Promise.allSettled(
      stores.map(async ([storeId, integrator]) => {
        const isHealthy = await integrator.validateConnection(storeId);
        const errorCount = this.errorTracker.get(storeId) || 0;
        
        return {
          storeId,
          status: isHealthy && errorCount < this.maxRetries ? 'healthy' : 'unhealthy',
          errorCount,
          lastCheck: new Date().toISOString(),
        };
      })
    );

    return {
      overall: healthChecks.every(check => check.status === 'fulfilled' && check.value.status === 'healthy') ? 'healthy' : 'degraded',
      stores: healthChecks.map(check => check.status === 'fulfilled' ? check.value : { error: check.reason }),
      totalStores: stores.length,
      healthyStores: healthChecks.filter(check => check.status === 'fulfilled' && check.value.status === 'healthy').length,
    };
  }
}

export default EnterpriseToastManager;