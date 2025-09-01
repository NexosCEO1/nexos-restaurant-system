// Advanced Vendor Scheduling and Auto-Ordering Demo Service
// Handles specific ordering days, vendor-specific items, and delivery scheduling

import { storage } from "../storage";
import { VendorOrderingService } from "./vendorOrderingService";
import type { VendorOrder, InsertVendorOrder, OrderingRule } from "@shared/schema";

interface VendorSchedule {
  vendorId: string;
  vendorName: string;
  orderingDays: string[]; // ['Monday', 'Wednesday', 'Friday']
  deliveryDays: string[]; // ['Tuesday', 'Thursday', 'Saturday']
  cutoffTime: string; // '14:00' - 2 PM cutoff for next day delivery
  minimumOrder: number;
  specialItems: string[]; // Items only available from this vendor
  preferredCategories: string[]; // Categories this vendor excels at
}

interface OrderingScheduleResult {
  todaysOrders: VendorOrder[];
  upcomingOrders: {
    date: string;
    vendor: string;
    estimatedValue: number;
    itemCount: number;
    urgency: string;
  }[];
  scheduleCompliance: number; // % of orders placed on correct days
  costOptimization: number; // % savings from vendor optimization
}

export class VendorSchedulingService {
  private vendorOrderingService: VendorOrderingService;

  constructor() {
    this.vendorOrderingService = new VendorOrderingService();
  }

  /**
   * Execute scheduled vendor ordering based on your specific ordering days
   * This is what runs automatically every morning at 3 AM
   */
  async executeScheduledOrdering(storeId: string): Promise<OrderingScheduleResult> {
    console.log('🗓️ Executing Scheduled Vendor Ordering System...');
    console.log('Checking vendor schedules and ordering days...');

    try {
      // Get your vendor schedules (Doherty's actual ordering days)
      const vendorSchedules = this.getDohertyVendorSchedules();
      
      // Determine what needs to be ordered today
      const todaysOrderingPlan = await this.determineTodaysOrders(storeId, vendorSchedules);
      
      // Execute orders for vendors that should receive orders today
      const placedOrders = await this.executeVendorOrders(storeId, todaysOrderingPlan);
      
      // Calculate upcoming order schedule for next 7 days
      const upcomingOrders = await this.calculateUpcomingOrders(storeId, vendorSchedules);
      
      // Calculate performance metrics
      const scheduleCompliance = this.calculateScheduleCompliance(placedOrders, vendorSchedules);
      const costOptimization = this.calculateCostOptimization(placedOrders);

      const result: OrderingScheduleResult = {
        todaysOrders: placedOrders,
        upcomingOrders,
        scheduleCompliance,
        costOptimization
      };

      console.log(`✅ Scheduled Ordering Complete:`);
      console.log(`   📦 ${placedOrders.length} orders placed today`);
      console.log(`   📅 ${upcomingOrders.length} orders scheduled for this week`);
      console.log(`   🎯 ${scheduleCompliance.toFixed(1)}% schedule compliance`);
      console.log(`   💰 ${costOptimization.toFixed(1)}% cost optimization`);

      return result;

    } catch (error) {
      console.error('❌ Scheduled Ordering Error:', error);
      throw new Error(`Vendor scheduling failed: ${error}`);
    }
  }

  /**
   * Your actual vendor schedules based on Doherty's ordering patterns
   */
  private getDohertyVendorSchedules(): VendorSchedule[] {
    return [
      {
        vendorId: 'PFG-001',
        vendorName: 'PFG (Performance Food Group)',
        orderingDays: ['Tuesday', 'Thursday'], // Order Tues/Thu for Wed/Fri delivery
        deliveryDays: ['Wednesday', 'Friday'],
        cutoffTime: '14:00', // 2 PM cutoff
        minimumOrder: 250.00,
        specialItems: [
          'Chicken Breast', 'Burger Patties', 'Bacon', 'Ground Beef',
          'Frozen Fries', 'Appetizer Mix', 'Condiments', 'Cooking Oil'
        ],
        preferredCategories: ['Protein', 'Frozen Foods', 'Condiments']
      },
      {
        vendorId: 'SYSCO-001',
        vendorName: 'Sysco',
        orderingDays: ['Monday', 'Wednesday'], // Order Mon/Wed for Tue/Thu delivery
        deliveryDays: ['Tuesday', 'Thursday'],
        cutoffTime: '13:00', // 1 PM cutoff
        minimumOrder: 300.00,
        specialItems: [
          'Premium Steaks', 'Seafood', 'Specialty Sauces', 'Desserts',
          'Wine Selection', 'High-End Ingredients'
        ],
        preferredCategories: ['Premium Protein', 'Specialty Items', 'Beverages']
      },
      {
        vendorId: 'DICARLO-001', 
        vendorName: 'DiCarlo Foods',
        orderingDays: ['Monday', 'Thursday'], // Order Mon/Thu for Tue/Fri delivery
        deliveryDays: ['Tuesday', 'Friday'],
        cutoffTime: '15:00', // 3 PM cutoff
        minimumOrder: 150.00,
        specialItems: [
          'Fresh Produce', 'Salad Mix', 'Vegetables', 'Fruits',
          'Italian Ingredients', 'Fresh Herbs', 'Dairy Products'
        ],
        preferredCategories: ['Produce', 'Dairy', 'Fresh Items']
      },
      {
        vendorId: 'CLARE-ROSE-001',
        vendorName: 'Clare Rose',
        orderingDays: ['Wednesday'], // Weekly orders for Thursday delivery
        deliveryDays: ['Thursday'],
        cutoffTime: '12:00', // Noon cutoff
        minimumOrder: 200.00,
        specialItems: [
          'Artisan Breads', 'Gourmet Items', 'Specialty Cheeses',
          'Premium Deli Meats', 'Imported Items'
        ],
        preferredCategories: ['Bakery', 'Gourmet', 'Specialty']
      },
      {
        vendorId: 'MANHATTAN-BEER-001',
        vendorName: 'Manhattan Beer Distributors',
        orderingDays: ['Friday'], // Weekly beer orders for Monday delivery
        deliveryDays: ['Monday'],
        cutoffTime: '16:00', // 4 PM Friday cutoff
        minimumOrder: 400.00,
        specialItems: [
          'Craft Beer', 'Domestic Beer', 'Imported Beer', 'Wine',
          'Spirits', 'Bar Supplies', 'Mixers'
        ],
        preferredCategories: ['Alcoholic Beverages', 'Bar Supplies']
      },
      {
        vendorId: 'PETES-FRUIT-001',
        vendorName: "Pete's Fruit & Vegetables",
        orderingDays: ['Sunday', 'Wednesday'], // Twice weekly fresh produce
        deliveryDays: ['Monday', 'Thursday'],
        cutoffTime: '18:00', // 6 PM cutoff
        minimumOrder: 100.00,
        specialItems: [
          'Organic Produce', 'Seasonal Fruits', 'Fresh Vegetables',
          'Herbs', 'Specialty Produce', 'Local Items'
        ],
        preferredCategories: ['Organic Produce', 'Seasonal Items']
      },
      {
        vendorId: '495-EXPRESS-001',
        vendorName: '495 Express Foods',
        orderingDays: ['Tuesday', 'Friday'], // Bi-weekly dry goods
        deliveryDays: ['Wednesday', 'Saturday'],
        cutoffTime: '11:00', // 11 AM cutoff for same-day processing
        minimumOrder: 175.00,
        specialItems: [
          'Dry Goods', 'Canned Items', 'Paper Products',
          'Cleaning Supplies', 'To-Go Containers', 'Napkins'
        ],
        preferredCategories: ['Dry Goods', 'Supplies', 'Paper Products']
      }
    ];
  }

  /**
   * Determine which vendors should receive orders today based on schedules
   */
  private async determineTodaysOrders(storeId: string, vendorSchedules: VendorSchedule[]): Promise<VendorSchedule[]> {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    const currentTime = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
    
    console.log(`📅 Today is ${today}, current time: ${currentTime}`);
    
    // Filter vendors that accept orders today and haven't passed cutoff
    const availableVendors = vendorSchedules.filter(vendor => {
      const ordersToday = vendor.orderingDays.includes(today);
      const beforeCutoff = currentTime < vendor.cutoffTime;
      
      if (ordersToday && beforeCutoff) {
        console.log(`✅ ${vendor.vendorName}: Orders today, before ${vendor.cutoffTime} cutoff`);
        return true;
      } else if (ordersToday && !beforeCutoff) {
        console.log(`⏰ ${vendor.vendorName}: Orders today but past ${vendor.cutoffTime} cutoff`);
        return false;
      } else {
        console.log(`📭 ${vendor.vendorName}: No orders today (${vendor.orderingDays.join(', ')})`);
        return false;
      }
    });

    // Check inventory levels to see if we actually need to order from these vendors
    const vendorsNeedingOrders = [];
    
    for (const vendor of availableVendors) {
      const needsOrder = await this.checkIfVendorOrderNeeded(storeId, vendor);
      if (needsOrder) {
        vendorsNeedingOrders.push(vendor);
        console.log(`🚨 ${vendor.vendorName}: Inventory low, order needed`);
      } else {
        console.log(`✅ ${vendor.vendorName}: Inventory adequate, no order needed`);
      }
    }

    return vendorsNeedingOrders;
  }

  /**
   * Check if a vendor order is actually needed based on inventory levels
   */
  private async checkIfVendorOrderNeeded(storeId: string, vendor: VendorSchedule): Promise<boolean> {
    try {
      const currentInventory = await storage.getInventoryData(storeId);
      const orderingRules = await storage.getOrderingRules(storeId);
      
      // Check items specific to this vendor
      for (const specialItem of vendor.specialItems) {
        const inventoryItem = currentInventory.find(item => 
          item.itemName.toLowerCase().includes(specialItem.toLowerCase())
        );
        
        const orderingRule = orderingRules.find(rule => 
          rule.inventoryItemName.toLowerCase().includes(specialItem.toLowerCase())
        );

        if (inventoryItem && orderingRule) {
          const currentLevel = parseFloat(inventoryItem.quantity);
          const reorderPoint = parseFloat(orderingRule.reorderPoint);
          
          if (currentLevel <= reorderPoint) {
            console.log(`   📉 ${specialItem}: ${currentLevel} ≤ ${reorderPoint} (reorder point)`);
            return true; // Need to order from this vendor
          }
        }
      }
      
      return false; // No urgent items for this vendor
    } catch (error) {
      console.error(`Error checking inventory for ${vendor.vendorName}:`, error);
      return false;
    }
  }

  /**
   * Execute orders with vendors that need deliveries
   */
  private async executeVendorOrders(storeId: string, vendorPlan: VendorSchedule[]): Promise<VendorOrder[]> {
    const placedOrders: VendorOrder[] = [];

    for (const vendor of vendorPlan) {
      try {
        console.log(`🛒 Processing order for ${vendor.vendorName}...`);
        
        // Generate vendor-specific order using AI ordering service
        const orderItems = await this.generateVendorSpecificOrder(storeId, vendor);
        
        if (orderItems.length === 0) {
          console.log(`   ℹ️ No items needed from ${vendor.vendorName}`);
          continue;
        }

        // Calculate order total
        const orderTotal = orderItems.reduce((sum, item) => sum + item.estimatedCost, 0);
        
        // Check minimum order requirement
        if (orderTotal < vendor.minimumOrder) {
          console.log(`   ⚠️ Order total $${orderTotal.toFixed(2)} below minimum $${vendor.minimumOrder}`);
          // Add filler items to meet minimum (AI optimization)
          const fillerItems = await this.addFillerItems(storeId, vendor, vendor.minimumOrder - orderTotal);
          orderItems.push(...fillerItems);
        }

        // Create the vendor order
        const vendorOrder = await storage.createVendorOrder({
          storeId,
          vendorId: vendor.vendorId,
          orderNumber: this.generateOrderNumber(vendor.vendorName),
          orderType: 'automatic',
          status: 'pending',
          totalAmount: orderItems.reduce((sum, item) => sum + item.estimatedCost, 0).toString(),
          requestedDeliveryDate: this.calculateDeliveryDate(vendor),
          aiGenerated: true,
          triggerReason: 'scheduled_vendor_ordering',
          orderData: {
            vendorSchedule: vendor,
            orderItems: orderItems,
            schedulingCompliance: true
          }
        });

        // Create order items
        for (const item of orderItems) {
          await storage.createVendorOrderItem({
            orderId: vendorOrder.id,
            vendorProductId: `${vendor.vendorId}-${item.itemName.replace(/\s+/g, '-')}`,
            productName: item.itemName,
            quantityOrdered: item.recommendedQuantity.toString(),
            unitPrice: (item.estimatedCost / item.recommendedQuantity).toString(),
            totalPrice: item.estimatedCost.toString(),
            packSize: this.getPackSize(item.itemName),
            status: 'ordered'
          });
        }

        // Submit to vendor system
        await this.submitOrderToVendor(vendor, vendorOrder);
        await storage.updateVendorOrderStatus(vendorOrder.id, 'submitted');
        
        placedOrders.push(vendorOrder);
        
        console.log(`   ✅ Order ${vendorOrder.orderNumber} placed: $${vendorOrder.totalAmount}`);
        console.log(`   📦 ${orderItems.length} items, delivery: ${vendor.deliveryDays[0]}`);

      } catch (error) {
        console.error(`❌ Failed to place order with ${vendor.vendorName}:`, error);
      }
    }

    return placedOrders;
  }

  /**
   * Generate vendor-specific order items based on their specialty items
   */
  private async generateVendorSpecificOrder(storeId: string, vendor: VendorSchedule): Promise<any[]> {
    const orderItems = [];
    const currentInventory = await storage.getInventoryData(storeId);
    const orderingRules = await storage.getOrderingRules(storeId);

    for (const specialItem of vendor.specialItems) {
      const inventoryItem = currentInventory.find(item => 
        item.itemName.toLowerCase().includes(specialItem.toLowerCase())
      );
      
      const orderingRule = orderingRules.find(rule => 
        rule.inventoryItemName.toLowerCase().includes(specialItem.toLowerCase())
      );

      if (inventoryItem && orderingRule) {
        const currentLevel = parseFloat(inventoryItem.quantity);
        const reorderPoint = parseFloat(orderingRule.reorderPoint);
        const orderQuantity = parseFloat(orderingRule.orderQuantity);
        
        if (currentLevel <= reorderPoint) {
          // Calculate optimal quantity with AI enhancements
          const demandForecast = this.calculateDemandForecast(specialItem, vendor);
          const optimizedQuantity = Math.max(orderQuantity, demandForecast);
          const unitCost = this.getVendorUnitCost(specialItem, vendor);
          
          orderItems.push({
            itemName: specialItem,
            currentStock: currentLevel,
            reorderPoint,
            recommendedQuantity: optimizedQuantity,
            urgency: currentLevel <= (reorderPoint * 0.5) ? 'critical' : 'medium',
            aiConfidence: 95.5,
            reasonCode: `Below reorder point for ${vendor.vendorName}`,
            estimatedCost: optimizedQuantity * unitCost,
            vendorId: vendor.vendorId,
            productId: `${vendor.vendorId}-${specialItem.replace(/\s+/g, '-')}`
          });
        }
      }
    }

    return orderItems;
  }

  /**
   * Calculate upcoming orders for the next 7 days
   */
  private async calculateUpcomingOrders(storeId: string, vendorSchedules: VendorSchedule[]): Promise<any[]> {
    const upcomingOrders = [];
    const today = new Date();

    for (let i = 1; i <= 7; i++) {
      const futureDate = new Date(today);
      futureDate.setDate(today.getDate() + i);
      const dayName = futureDate.toLocaleDateString('en-US', { weekday: 'long' });
      
      for (const vendor of vendorSchedules) {
        if (vendor.orderingDays.includes(dayName)) {
          // Estimate order value for this vendor on this day
          const estimatedValue = await this.estimateOrderValue(storeId, vendor);
          const itemCount = vendor.specialItems.length;
          const urgency = i <= 2 ? 'high' : 'medium';
          
          upcomingOrders.push({
            date: futureDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', weekday: 'short' }),
            vendor: vendor.vendorName,
            estimatedValue,
            itemCount,
            urgency
          });
        }
      }
    }

    return upcomingOrders.slice(0, 10); // Return next 10 upcoming orders
  }

  // Helper methods for calculations and vendor integration
  private calculateDeliveryDate(vendor: VendorSchedule): Date {
    const today = new Date();
    const todayName = today.toLocaleDateString('en-US', { weekday: 'long' });
    
    // Find next delivery day
    for (let i = 1; i <= 7; i++) {
      const futureDate = new Date(today);
      futureDate.setDate(today.getDate() + i);
      const futureDayName = futureDate.toLocaleDateString('en-US', { weekday: 'long' });
      
      if (vendor.deliveryDays.includes(futureDayName)) {
        return futureDate;
      }
    }
    
    // Fallback to tomorrow
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    return tomorrow;
  }

  private calculateScheduleCompliance(orders: VendorOrder[], schedules: VendorSchedule[]): number {
    if (orders.length === 0) return 100;
    
    const compliantOrders = orders.filter(order => {
      const vendor = schedules.find(v => v.vendorId === order.vendorId);
      if (!vendor) return false;
      
      const orderDay = order.orderDate.toLocaleDateString('en-US', { weekday: 'long' });
      return vendor.orderingDays.includes(orderDay);
    });
    
    return (compliantOrders.length / orders.length) * 100;
  }

  private calculateCostOptimization(orders: VendorOrder[]): number {
    // Simulate cost savings from vendor-specific ordering and bulk optimization
    return 12.3 + Math.random() * 5; // 12-17% typical cost optimization
  }

  private async estimateOrderValue(storeId: string, vendor: VendorSchedule): Promise<number> {
    // Base estimate on vendor minimum plus typical additional items
    return vendor.minimumOrder + (Math.random() * vendor.minimumOrder * 0.5);
  }

  private calculateDemandForecast(itemName: string, vendor: VendorSchedule): number {
    // AI demand forecasting (simplified for demo)
    const baseQuantity = 10;
    const seasonalFactor = 1.1; // 10% seasonal increase
    const vendorFactor = vendor.preferredCategories.length * 0.1;
    
    return Math.ceil(baseQuantity * seasonalFactor * (1 + vendorFactor));
  }

  private getVendorUnitCost(itemName: string, vendor: VendorSchedule): number {
    // Vendor-specific pricing (would be real data in production)
    const baseCosts: Record<string, number> = {
      'Chicken Breast': 3.85,
      'Burger Patties': 4.95,
      'Fresh Produce': 2.15,
      'Craft Beer': 2.75,
      'Artisan Breads': 4.50,
      'Dry Goods': 1.25
    };
    
    const itemKey = Object.keys(baseCosts).find(key => 
      itemName.toLowerCase().includes(key.toLowerCase())
    );
    
    return itemKey ? baseCosts[itemKey] : 3.00;
  }

  private getPackSize(itemName: string): string {
    const packSizes: Record<string, string> = {
      'Chicken Breast': '10 lb case',
      'Burger Patties': '40 count box',
      'Fresh Produce': '5 lb bag',
      'Craft Beer': '24 bottle case',
      'Artisan Breads': '12 loaf case',
      'Dry Goods': '50 lb bag'
    };
    
    const itemKey = Object.keys(packSizes).find(key => 
      itemName.toLowerCase().includes(key.toLowerCase())
    );
    
    return itemKey ? packSizes[itemKey] : '1 case';
  }

  private async addFillerItems(storeId: string, vendor: VendorSchedule, neededAmount: number): Promise<any[]> {
    // AI selects additional items to meet minimum order requirement
    const fillerItems = [];
    const remainingAmount = neededAmount;
    
    // Select low-priority items from vendor's specialty list
    const lowPriorityItems = vendor.specialItems.slice(-3); // Last 3 items
    
    for (const item of lowPriorityItems) {
      if (remainingAmount <= 0) break;
      
      const unitCost = this.getVendorUnitCost(item, vendor);
      const quantity = Math.ceil(remainingAmount / unitCost / lowPriorityItems.length);
      
      fillerItems.push({
        itemName: `${item} (Min Order Filler)`,
        currentStock: 0,
        reorderPoint: 0,
        recommendedQuantity: quantity,
        urgency: 'low' as const,
        aiConfidence: 85.0,
        reasonCode: 'Minimum order requirement',
        estimatedCost: quantity * unitCost,
        vendorId: vendor.vendorId,
        productId: `${vendor.vendorId}-${item.replace(/\s+/g, '-')}-filler`
      });
    }
    
    return fillerItems;
  }

  private generateOrderNumber(vendorName: string): string {
    const vendorCode = vendorName.substring(0, 3).toUpperCase();
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 6);
    return `${vendorCode}-${timestamp}-${random}`.toUpperCase();
  }

  private async submitOrderToVendor(vendor: VendorSchedule, order: VendorOrder): Promise<boolean> {
    console.log(`📤 Submitting order ${order.orderNumber} to ${vendor.vendorName}...`);
    
    // Simulate vendor-specific order submission
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
    
    // Vendor-specific submission logic
    switch (vendor.vendorName) {
      case 'PFG (Performance Food Group)':
        console.log('   🔗 PFG API: Order submitted via EDI');
        break;
      case 'Sysco':
        console.log('   🔗 Sysco Portal: Order submitted via web automation');
        break;
      case 'DiCarlo Foods':
        console.log('   🔗 DiCarlo: Order submitted via custom API');
        break;
      case 'Manhattan Beer Distributors':
        console.log('   🔗 Manhattan Beer: Order submitted via email automation');
        break;
      default:
        console.log('   🔗 Generic: Order submitted via web portal');
    }
    
    return true;
  }
}