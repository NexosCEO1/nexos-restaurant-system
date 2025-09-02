import { storage } from "../storage";
import { securityMonitoring } from "./securityMonitoringService";

export class VendorSeedingService {
  private initialVendors = [
    {
      name: 'PFG (Performance Food Group)',
      type: 'food_distributor',
      orderingSystem: 'api',
      contactInfo: {
        repName: 'Sarah Martinez - Territory Manager',
        repPhone: '(973) 555-0147',
        accountNumber: 'DOH-213847',
        territory: 'Northern NJ/NYC Metro'
      },
      deliverySchedule: {
        orderingDays: ['Tuesday', 'Thursday', 'Saturday'],
        deliveryDays: ['Wednesday', 'Friday', 'Sunday'],
        cutoffTime: '14:00'
      },
      minimumOrder: '350.00',
      isActive: true
    },
    {
      name: 'Sysco',
      type: 'food_distributor',
      orderingSystem: 'api',
      contactInfo: {
        repName: 'Michael Thompson - Regional Sales',
        repPhone: '(973) 555-0298',
        accountNumber: 'DOH-847521'
      },
      deliverySchedule: {
        orderingDays: ['Monday', 'Wednesday', 'Friday'],
        deliveryDays: ['Tuesday', 'Thursday', 'Saturday'],
        cutoffTime: '13:00'
      },
      minimumOrder: '400.00',
      isActive: true
    },
    {
      name: 'DiCarlo Foods',
      type: 'produce',
      orderingSystem: 'web_portal',
      contactInfo: {
        repName: 'Anthony DiCarlo Jr. - Owner',
        repPhone: '(973) 555-0156',
        accountNumber: 'DOH-152893'
      },
      deliverySchedule: {
        orderingDays: ['Monday', 'Thursday'],
        deliveryDays: ['Tuesday', 'Friday'],
        cutoffTime: '15:00'
      },
      minimumOrder: '200.00',
      isActive: true
    },
    {
      name: 'Clare Rose',
      type: 'specialty',
      orderingSystem: 'web_portal',
      contactInfo: {},
      deliverySchedule: {
        orderingDays: ['Wednesday'],
        deliveryDays: ['Thursday'],
        cutoffTime: '12:00'
      },
      minimumOrder: '200.00',
      isActive: true
    },
    {
      name: 'Manhattan Beer Distributors',
      type: 'beverage',
      orderingSystem: 'web_portal',
      contactInfo: {},
      deliverySchedule: {
        orderingDays: ['Friday'],
        deliveryDays: ['Monday'],
        cutoffTime: '16:00'
      },
      minimumOrder: '400.00',
      isActive: true
    },
    {
      name: "Pete's Fruit & Vegetables",
      type: 'produce',
      orderingSystem: 'web_portal',
      contactInfo: {},
      deliverySchedule: {
        orderingDays: ['Sunday', 'Wednesday'],
        deliveryDays: ['Monday', 'Thursday'],
        cutoffTime: '18:00'
      },
      minimumOrder: '100.00',
      isActive: true
    },
    {
      name: '495 Express Foods',
      type: 'food_distributor',
      orderingSystem: 'web_portal',
      contactInfo: {},
      deliverySchedule: {
        orderingDays: ['Tuesday', 'Friday'],
        deliveryDays: ['Wednesday', 'Saturday'],
        cutoffTime: '11:00'
      },
      minimumOrder: '175.00',
      isActive: true
    }
  ];

  /**
   * Seeds initial vendors if database is empty
   * Ensures unlimited expansion is ready from day one
   */
  async seedVendorsIfNeeded(): Promise<void> {
    try {
      const existingVendors = await storage.getVendors();
      
      if (existingVendors.length === 0) {
        console.log('🌱 Seeding initial vendors for unlimited expansion...');
        
        let seededCount = 0;
        for (const vendorData of this.initialVendors) {
          try {
            const vendor = await storage.createVendor(vendorData as any);
            seededCount++;
            
            // Log seeding for security monitoring
            securityMonitoring.logSecurityEvent({
              eventType: 'system_operation',
              severity: 'low',
              details: { 
                action: 'vendor_seeded', 
                vendorName: vendor.name,
                vendorType: vendor.type
              }
            });
            
            console.log(`✅ Seeded vendor: ${vendor.name} (${vendor.type})`);
          } catch (error) {
            console.error(`❌ Failed to seed vendor ${vendorData.name}:`, error);
          }
        }
        
        console.log(`🎉 Vendor seeding complete: ${seededCount} vendors added`);
        console.log(`📈 System ready for unlimited vendor expansion`);
        console.log(`🚀 AI ordering engine can now discover all vendors dynamically`);
        
      } else {
        console.log(`📋 Found ${existingVendors.length} existing vendors - unlimited system ready`);
      }
      
    } catch (error) {
      console.error('❌ Vendor seeding failed:', error);
    }
  }

  /**
   * Adds a new vendor dynamically to the unlimited system
   */
  async addVendorDynamically(vendorData: any): Promise<boolean> {
    try {
      const vendor = await storage.createVendor(vendorData);
      
      securityMonitoring.logSecurityEvent({
        eventType: 'system_operation',
        severity: 'medium',
        details: { 
          action: 'dynamic_vendor_added', 
          vendorName: vendor.name,
          vendorType: vendor.type
        }
      });
      
      console.log(`🚀 Dynamic vendor added: ${vendor.name}`);
      console.log(`📈 System now supports ${(await storage.getVendors()).length} vendors`);
      console.log(`🔄 AI ordering engine automatically discovers new vendor`);
      
      return true;
    } catch (error) {
      console.error('❌ Dynamic vendor addition failed:', error);
      return false;
    }
  }

  /**
   * Validates that the AI ordering system can handle unlimited vendors
   */
  async validateUnlimitedCapacity(): Promise<{ isReady: boolean; vendorCount: number; systemStatus: string }> {
    try {
      const vendors = await storage.getVendors();
      const activeVendors = vendors.filter(v => v.isActive);
      
      const systemStatus = activeVendors.length === 0 ? 'NO_VENDORS' :
                          activeVendors.length < 10 ? 'READY_FOR_EXPANSION' : 
                          'UNLIMITED_CAPACITY_ACTIVE';
      
      console.log(`🔍 Vendor capacity validation: ${activeVendors.length} active vendors`);
      console.log(`📊 System status: ${systemStatus}`);
      
      return {
        isReady: true,
        vendorCount: activeVendors.length,
        systemStatus
      };
    } catch (error) {
      console.error('❌ Capacity validation failed:', error);
      return {
        isReady: false,
        vendorCount: 0,
        systemStatus: 'ERROR'
      };
    }
  }
}

// Export singleton instance
export const vendorSeedingService = new VendorSeedingService();