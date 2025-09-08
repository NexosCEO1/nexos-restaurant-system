import { EnterpriseToastManager } from "./toast-api";
import { enterpriseConfig } from "../enterprise-config";

// Universal data format for all POS systems
export interface UniversalSalesData {
  storeId: string;
  date: Date;
  totalSales: number;
  transactionCount: number;
  source: string;
  accuracy: string;
  orderData?: any;
}

export interface UniversalInventoryData {
  storeId: string;
  itemName: string;
  quantity: number;
  unit: string;
  source: string;
  lastUpdated: Date;
  cost?: number;
  lowStockThreshold?: number;
}

export interface UniversalLaborData {
  storeId: string;
  employeeId: string;
  employeeName: string;
  clockIn: Date;
  clockOut: Date | null;
  hoursWorked: number;
  overtimeHours: number;
  hourlyRate: number;
  position: string;
  date: string;
  source: string;
}

// Base interface for all POS adapters
export interface POSAdapter {
  validateConnection(storeId: string): Promise<boolean>;
  fetchSalesData(date: string, storeId: string): Promise<UniversalSalesData[]>;
  fetchInventoryData(storeId: string): Promise<UniversalInventoryData[]>;
  fetchLaborData(date: string, storeId: string): Promise<UniversalLaborData[]>;
  getSystemName(): string;
  getSystemVersion(): string;
}

// Toast POS Adapter
export class ToastAdapter implements POSAdapter {
  private manager: EnterpriseToastManager;

  constructor() {
    this.manager = new EnterpriseToastManager();
  }

  async validateConnection(storeId: string): Promise<boolean> {
    const status = await this.manager.getHealthStatus();
    const storeStatus = status.stores.find((s: any) => s.storeId === storeId);
    return storeStatus?.status === 'healthy';
  }

  async fetchSalesData(date: string, storeId: string): Promise<UniversalSalesData[]> {
    const results = await this.manager.processAllStores('sales', date);
    const storeResult = results.find((r: any) => r.storeId === storeId);
    return storeResult?.success ? storeResult.data : [];
  }

  async fetchInventoryData(storeId: string): Promise<UniversalInventoryData[]> {
    const results = await this.manager.processAllStores('inventory');
    const storeResult = results.find((r: any) => r.storeId === storeId);
    return storeResult?.success ? storeResult.data : [];
  }

  async fetchLaborData(date: string, storeId: string): Promise<UniversalLaborData[]> {
    const results = await this.manager.processAllStores('labor', date);
    const storeResult = results.find((r: any) => r.storeId === storeId);
    return storeResult?.success ? storeResult.data : [];
  }

  getSystemName(): string {
    return 'Toast POS';
  }

  getSystemVersion(): string {
    return '2.0';
  }

  addStore(storeId: string, apiKey: string, restaurantGuid: string) {
    this.manager.addStore(storeId, apiKey, restaurantGuid);
  }
}

// Clover POS Adapter
export class CloverAdapter implements POSAdapter {
  private apiKey: string;
  private merchantId: string;
  private baseURL = 'https://api.clover.com/v3/merchants';

  constructor(apiKey: string, merchantId: string) {
    this.apiKey = apiKey;
    this.merchantId = merchantId;
  }

  async validateConnection(storeId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseURL}/${this.merchantId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  async fetchSalesData(date: string, storeId: string): Promise<UniversalSalesData[]> {
    try {
      const response = await fetch(`${this.baseURL}/${this.merchantId}/orders?filter=createdTime>=${date}T00:00:00Z`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      return this.transformCloverOrders(data.elements || [], storeId);
    } catch (error) {
      console.error('Clover sales data fetch error:', error);
      return [];
    }
  }

  async fetchInventoryData(storeId: string): Promise<UniversalInventoryData[]> {
    try {
      const response = await fetch(`${this.baseURL}/${this.merchantId}/items`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      return this.transformCloverInventory(data.elements || [], storeId);
    } catch (error) {
      console.error('Clover inventory data fetch error:', error);
      return [];
    }
  }

  async fetchLaborData(date: string, storeId: string): Promise<UniversalLaborData[]> {
    try {
      const response = await fetch(`${this.baseURL}/${this.merchantId}/employees`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      return this.transformCloverLabor(data.elements || [], storeId, date);
    } catch (error) {
      console.error('Clover labor data fetch error:', error);
      return [];
    }
  }

  getSystemName(): string {
    return 'Clover POS';
  }

  getSystemVersion(): string {
    return '1.0';
  }

  private transformCloverOrders(orders: any[], storeId: string): UniversalSalesData[] {
    return orders.map(order => ({
      storeId,
      date: new Date(order.createdTime),
      totalSales: (order.total || 0) / 100,
      transactionCount: 1,
      source: 'clover',
      accuracy: '100.00',
      orderData: {
        orderId: order.id,
        items: order.lineItems?.elements || [],
        paymentMethod: order.payments?.elements?.[0]?.type || 'unknown',
      },
    }));
  }

  private transformCloverInventory(items: any[], storeId: string): UniversalInventoryData[] {
    return items.map(item => ({
      storeId,
      itemName: item.name,
      quantity: item.stockCount || 0,
      unit: 'each',
      source: 'clover',
      lastUpdated: new Date(),
      cost: item.cost ? item.cost / 100 : 0,
    }));
  }

  private transformCloverLabor(employees: any[], storeId: string, date: string): UniversalLaborData[] {
    return employees.map(employee => ({
      storeId,
      employeeId: employee.id,
      employeeName: employee.name,
      clockIn: new Date(`${date}T09:00:00Z`), // Placeholder - Clover doesn't provide time tracking
      clockOut: new Date(`${date}T17:00:00Z`), // Placeholder
      hoursWorked: 8,
      overtimeHours: 0,
      hourlyRate: employee.hourlyRate ? employee.hourlyRate / 100 : 15,
      position: employee.role || 'staff',
      date,
      source: 'clover',
    }));
  }
}

// Square POS Adapter
export class SquareAdapter implements POSAdapter {
  private accessToken: string;
  private locationId: string;
  private baseURL = 'https://connect.squareup.com/v2';

  constructor(accessToken: string, locationId: string) {
    this.accessToken = accessToken;
    this.locationId = locationId;
  }

  async validateConnection(storeId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseURL}/locations/${this.locationId}`, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Square-Version': '2023-10-18',
          'Content-Type': 'application/json',
        },
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  async fetchSalesData(date: string, storeId: string): Promise<UniversalSalesData[]> {
    try {
      const response = await fetch(`${this.baseURL}/orders/search`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Square-Version': '2023-10-18',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          location_ids: [this.locationId],
          query: {
            filter: {
              date_time_filter: {
                created_at: {
                  start_at: `${date}T00:00:00Z`,
                  end_at: `${date}T23:59:59Z`,
                },
              },
            },
          },
        }),
      });

      const data = await response.json();
      return this.transformSquareOrders(data.orders || [], storeId);
    } catch (error) {
      console.error('Square sales data fetch error:', error);
      return [];
    }
  }

  async fetchInventoryData(storeId: string): Promise<UniversalInventoryData[]> {
    try {
      const response = await fetch(`${this.baseURL}/catalog/list?types=ITEM`, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Square-Version': '2023-10-18',
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      return this.transformSquareInventory(data.objects || [], storeId);
    } catch (error) {
      console.error('Square inventory data fetch error:', error);
      return [];
    }
  }

  async fetchLaborData(date: string, storeId: string): Promise<UniversalLaborData[]> {
    try {
      const response = await fetch(`${this.baseURL}/labor/team-members`, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Square-Version': '2023-10-18',
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      return this.transformSquareLabor(data.team_members || [], storeId, date);
    } catch (error) {
      console.error('Square labor data fetch error:', error);
      return [];
    }
  }

  getSystemName(): string {
    return 'Square POS';
  }

  getSystemVersion(): string {
    return '1.0';
  }

  private transformSquareOrders(orders: any[], storeId: string): UniversalSalesData[] {
    return orders.map(order => ({
      storeId,
      date: new Date(order.created_at),
      totalSales: order.total_money ? order.total_money.amount / 100 : 0,
      transactionCount: 1,
      source: 'square',
      accuracy: '100.00',
      orderData: {
        orderId: order.id,
        items: order.line_items || [],
        paymentMethod: 'square',
      },
    }));
  }

  private transformSquareInventory(items: any[], storeId: string): UniversalInventoryData[] {
    return items
      .filter(item => item.type === 'ITEM')
      .map(item => ({
        storeId,
        itemName: item.item_data?.name || 'Unknown Item',
        quantity: 0, // Square doesn't provide stock levels in catalog API
        unit: 'each',
        source: 'square',
        lastUpdated: new Date(),
        cost: 0,
      }));
  }

  private transformSquareLabor(teamMembers: any[], storeId: string, date: string): UniversalLaborData[] {
    return teamMembers.map(member => ({
      storeId,
      employeeId: member.id,
      employeeName: `${member.given_name} ${member.family_name}`,
      clockIn: new Date(`${date}T09:00:00Z`), // Placeholder
      clockOut: new Date(`${date}T17:00:00Z`), // Placeholder
      hoursWorked: 8,
      overtimeHours: 0,
      hourlyRate: 15, // Placeholder
      position: member.status || 'active',
      date,
      source: 'square',
    }));
  }
}

// TRAY POS Adapter (for Dine Brands - IHOP, Applebee's)
export class TrayAdapter implements POSAdapter {
  private username: string;
  private password: string;
  private baseURL = 'https://api.tray.com/v1';

  constructor(username: string, password: string) {
    this.username = username;
    this.password = password;
  }

  async validateConnection(storeId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseURL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: this.username,
          password: this.password,
        }),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  async fetchSalesData(date: string, storeId: string): Promise<UniversalSalesData[]> {
    // TRAY implementation would go here
    return [];
  }

  async fetchInventoryData(storeId: string): Promise<UniversalInventoryData[]> {
    // TRAY implementation would go here
    return [];
  }

  async fetchLaborData(date: string, storeId: string): Promise<UniversalLaborData[]> {
    // TRAY implementation would go here - includes employee clock-in functionality
    return [];
  }

  getSystemName(): string {
    return 'TRAY POS';
  }

  getSystemVersion(): string {
    return '1.0';
  }
}

// Universal POS Manager - handles all POS systems for enterprise scale
export class UniversalPOSManager {
  private adapters: Map<string, POSAdapter> = new Map();
  private storeSystemMapping: Map<string, string> = new Map(); // storeId -> POS system type

  // Register POS adapters
  constructor() {
    this.adapters.set('toast', new ToastAdapter());
  }

  // Add store with specific POS system
  addStore(storeId: string, posSystem: string, credentials: any) {
    this.storeSystemMapping.set(storeId, posSystem);

    switch (posSystem) {
      case 'toast':
        const toastAdapter = this.adapters.get('toast') as ToastAdapter;
        toastAdapter.addStore(storeId, credentials.apiKey, credentials.restaurantGuid);
        break;
      case 'clover':
        this.adapters.set(`clover-${storeId}`, new CloverAdapter(credentials.apiKey, credentials.merchantId));
        break;
      case 'square':
        this.adapters.set(`square-${storeId}`, new SquareAdapter(credentials.accessToken, credentials.locationId));
        break;
      case 'tray':
        this.adapters.set(`tray-${storeId}`, new TrayAdapter(credentials.username, credentials.password));
        break;
    }
  }

  // Get adapter for specific store
  private getAdapterForStore(storeId: string): POSAdapter | null {
    const posSystem = this.storeSystemMapping.get(storeId);
    if (!posSystem) return null;

    if (posSystem === 'toast') {
      return this.adapters.get('toast') || null;
    }

    return this.adapters.get(`${posSystem}-${storeId}`) || null;
  }

  // Process all stores across all POS systems
  async processAllStores(operation: 'sales' | 'inventory' | 'labor', date?: string) {
    const stores = Array.from(this.storeSystemMapping.entries());
    const batchSize = enterpriseConfig.realtimeSync.maxConcurrentOperations;
    const results = [];

    for (let i = 0; i < stores.length; i += batchSize) {
      const batch = stores.slice(i, i + batchSize);
      
      const batchPromises = batch.map(async ([storeId, posSystem]) => {
        const adapter = this.getAdapterForStore(storeId);
        if (!adapter) {
          return { storeId, success: false, error: 'No adapter found' };
        }

        try {
          let data;
          switch (operation) {
            case 'sales':
              data = await adapter.fetchSalesData(date || new Date().toISOString().split('T')[0], storeId);
              break;
            case 'inventory':
              data = await adapter.fetchInventoryData(storeId);
              break;
            case 'labor':
              data = await adapter.fetchLaborData(date || new Date().toISOString().split('T')[0], storeId);
              break;
          }

          return {
            storeId,
            posSystem,
            success: true,
            data,
            systemName: adapter.getSystemName(),
            systemVersion: adapter.getSystemVersion(),
          };
        } catch (error: any) {
          return {
            storeId,
            posSystem,
            success: false,
            error: error.message,
            systemName: adapter.getSystemName(),
          };
        }
      });

      const batchResults = await Promise.allSettled(batchPromises);
      results.push(...batchResults.map(result => result.status === 'fulfilled' ? result.value : result.reason));
      
      // Delay between batches to avoid overwhelming APIs
      if (i + batchSize < stores.length) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }

    return results;
  }

  // Get health status across all POS systems
  async getSystemHealthStatus() {
    const stores = Array.from(this.storeSystemMapping.entries());
    const healthChecks = await Promise.allSettled(
      stores.map(async ([storeId, posSystem]) => {
        const adapter = this.getAdapterForStore(storeId);
        if (!adapter) {
          return { storeId, posSystem, status: 'no_adapter' };
        }

        const isHealthy = await adapter.validateConnection(storeId);
        return {
          storeId,
          posSystem,
          status: isHealthy ? 'healthy' : 'unhealthy',
          systemName: adapter.getSystemName(),
          systemVersion: adapter.getSystemVersion(),
          lastCheck: new Date().toISOString(),
        };
      })
    );

    const results = healthChecks.map(check => 
      check.status === 'fulfilled' 
        ? check.value 
        : { error: check.reason, status: 'error', storeId: 'unknown', posSystem: 'unknown' }
    );
    
    return {
      overall: results.every(r => r.status === 'healthy') ? 'healthy' : 'degraded',
      systems: this.getSystemSummary(results),
      stores: results,
      totalStores: stores.length,
      healthyStores: results.filter(r => r.status === 'healthy').length,
    };
  }

  private getSystemSummary(results: any[]) {
    const systemCounts = results.reduce((acc, result) => {
      const system = result?.posSystem || 'unknown';
      if (!acc[system]) {
        acc[system] = { total: 0, healthy: 0 };
      }
      acc[system].total++;
      if (result?.status === 'healthy') {
        acc[system].healthy++;
      }
      return acc;
    }, {} as Record<string, { total: number; healthy: number }>);

    return systemCounts;
  }
}

export default UniversalPOSManager;