// Mock Toast POS API Service
// In production, this would integrate with actual Toast API endpoints

export interface ToastSalesData {
  checkId: string;
  date: Date;
  totalAmount: number;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  paymentMethod: string;
  timestamp: Date;
}

export interface ToastInventoryItem {
  itemId: string;
  name: string;
  quantity: number;
  unit: string;
  lastUpdated: Date;
}

export interface ToastLaborData {
  employeeId: string;
  clockIn: Date;
  clockOut?: Date;
  hoursWorked: number;
  role: string;
}

export class ToastAPIService {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = process.env.TOAST_API_KEY || "toast_api_key_placeholder";
    this.baseUrl = process.env.TOAST_API_URL || "https://api.toasttab.com";
  }

  async getSalesData(storeId: string, date: Date): Promise<ToastSalesData[]> {
    // In production, this would make actual API calls to Toast
    // For now, returning realistic mock data structure
    
    try {
      console.log(`Fetching Toast sales data for store ${storeId} on ${date.toISOString()}`);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Generate realistic sales data based on time of day and historical patterns
      const salesData: ToastSalesData[] = this.generateRealisticSalesData(date);
      
      return salesData;
    } catch (error) {
      console.error('Error fetching Toast sales data:', error);
      throw new Error(`Failed to fetch sales data from Toast POS: ${error}`);
    }
  }

  async getInventoryData(storeId: string): Promise<ToastInventoryItem[]> {
    try {
      console.log(`Fetching Toast inventory data for store ${storeId}`);
      
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const inventoryData: ToastInventoryItem[] = [
        {
          itemId: "item_001",
          name: "Chicken Breast",
          quantity: 24.5,
          unit: "lbs",
          lastUpdated: new Date()
        },
        {
          itemId: "item_002",
          name: "House Salad Mix",
          quantity: 8,
          unit: "bags",
          lastUpdated: new Date()
        },
        {
          itemId: "item_003",
          name: "Signature Sauce",
          quantity: 6,
          unit: "batches",
          lastUpdated: new Date()
        },
        {
          itemId: "item_004",
          name: "French Fries",
          quantity: 15.2,
          unit: "lbs",
          lastUpdated: new Date()
        },
        {
          itemId: "item_005",
          name: "Burger Patties",
          quantity: 18,
          unit: "count",
          lastUpdated: new Date()
        }
      ];
      
      return inventoryData;
    } catch (error) {
      console.error('Error fetching Toast inventory data:', error);
      throw new Error(`Failed to fetch inventory data from Toast POS: ${error}`);
    }
  }

  async getLaborData(storeId: string, date: Date): Promise<ToastLaborData[]> {
    try {
      console.log(`Fetching Toast labor data for store ${storeId} on ${date.toISOString()}`);
      
      await new Promise(resolve => setTimeout(resolve, 600));
      
      const laborData: ToastLaborData[] = [
        {
          employeeId: "emp_001",
          clockIn: new Date(date.getTime() + 8 * 60 * 60 * 1000), // 8 AM
          clockOut: new Date(date.getTime() + 16 * 60 * 60 * 1000), // 4 PM
          hoursWorked: 8,
          role: "Server"
        },
        {
          employeeId: "emp_002",
          clockIn: new Date(date.getTime() + 10 * 60 * 60 * 1000), // 10 AM
          clockOut: new Date(date.getTime() + 18 * 60 * 60 * 1000), // 6 PM
          hoursWorked: 8,
          role: "Cook"
        }
      ];
      
      return laborData;
    } catch (error) {
      console.error('Error fetching Toast labor data:', error);
      throw new Error(`Failed to fetch labor data from Toast POS: ${error}`);
    }
  }

  private generateRealisticSalesData(date: Date): ToastSalesData[] {
    const sales: ToastSalesData[] = [];
    const baseAmount = 15000; // Base daily sales
    const currentHour = new Date().getHours();
    
    // Generate sales throughout the day with realistic patterns
    for (let i = 0; i < 247; i++) {
      const saleTime = new Date(date);
      saleTime.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60));
      
      const amount = Math.round((baseAmount / 247) * (0.8 + Math.random() * 0.4) * 100) / 100;
      
      sales.push({
        checkId: `check_${i + 1}`,
        date: saleTime,
        totalAmount: amount,
        items: [
          {
            name: "Classic Burger",
            quantity: 1,
            price: 12.99
          },
          {
            name: "French Fries",
            quantity: 1,
            price: 4.99
          }
        ],
        paymentMethod: Math.random() > 0.5 ? "credit_card" : "cash",
        timestamp: saleTime
      });
    }
    
    return sales;
  }

  async validateConnection(): Promise<boolean> {
    try {
      console.log('Validating Toast API connection...');
      // In production, this would ping the actual Toast API
      await new Promise(resolve => setTimeout(resolve, 500));
      return true;
    } catch (error) {
      console.error('Toast API connection failed:', error);
      return false;
    }
  }
}

export const toastAPI = new ToastAPIService();
