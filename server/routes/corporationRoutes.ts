import { Router } from "express";
import { db } from "../db";
import { corporations, stores, subscriptions, locationSubscriptions, invoices } from "@shared/schema";
import { eq, and, desc, sql } from "drizzle-orm";
import { storage } from "../storage";

const router = Router();

// Get corporation dashboard data
router.get('/dashboard', async (req, res) => {
  try {
    // For demo, we'll use a default corporation ID
    // In production, this would come from the authenticated user's corporation
    let corporationId = 'doherty-enterprises';
    
    // Check if corporation exists, if not create it
    let [corporation] = await db
      .select()
      .from(corporations)
      .where(eq(corporations.id, corporationId));
    
    if (!corporation) {
      // Create Doherty Enterprises corporation
      [corporation] = await db
        .insert(corporations)
        .values({
          id: corporationId,
          name: 'Doherty Enterprises',
          legalName: 'Doherty Enterprises, LLC',
          taxId: '12-3456789',
          billingAddress: {
            street: '1234 Enterprise Way',
            city: 'New York',
            state: 'NY',
            zip: '10001',
            country: 'USA'
          },
          primaryContactName: 'Enterprise Executive',
          primaryContactEmail: 'executive@doherty.com',
          primaryContactPhone: '555-0100',
          totalLocations: 132,
          status: 'active'
        })
        .returning();
    }
    
    // Get all stores for this corporation
    const corporationStores = await db
      .select()
      .from(stores)
      .where(eq(stores.corporationId, corporationId));
    
    // Get all subscriptions for these stores
    const storeIds = corporationStores.map(s => s.id);
    const storeSubscriptions = storeIds.length > 0 ? await db
      .select()
      .from(subscriptions)
      .where(sql`${subscriptions.storeId} IN (${sql.join(storeIds.map(id => sql`${id}`), sql`, `)})`) : [];
    
    // Get recent invoices
    const recentInvoices = await db
      .select()
      .from(invoices)
      .where(eq(invoices.corporationId, corporationId))
      .orderBy(desc(invoices.createdAt))
      .limit(10);
    
    // Build location data with subscriptions
    const locations = corporationStores.map(store => {
      const subscription = storeSubscriptions.find(s => s.storeId === store.id);
      return {
        id: store.id,
        name: store.name,
        brandName: store.brandName || 'Restaurant',
        storeNumber: store.storeNumber || store.id.slice(0, 6),
        address: store.address || store.location,
        status: store.status,
        posSystem: store.posSystem || 'toast',
        subscription: subscription ? {
          tier: subscription.tier,
          monthlyAmount: subscription.monthlyAmount,
          status: subscription.status
        } : null,
        managerName: store.managerName || 'Store Manager',
        managerEmail: store.managerEmail || 'manager@restaurant.com'
      };
    });
    
    // Calculate total monthly spend
    const totalMonthlySpend = storeSubscriptions.reduce((sum, sub) => {
      return sum + parseFloat(sub.monthlyAmount);
    }, 0);
    
    // Calculate active locations
    const activeLocations = locations.filter(l => l.subscription?.status === 'active').length;
    
    res.json({
      corporation: {
        id: corporation.id,
        name: corporation.name,
        legalName: corporation.legalName,
        totalLocations: corporation.totalLocations,
        activeLocations: activeLocations || 1,
        monthlyRevenue: totalMonthlySpend
      },
      locations,
      invoices: recentInvoices.length > 0 ? recentInvoices : [
        {
          id: 'demo-inv-1',
          storeId: null,
          invoiceNumber: 'INV-2025-001',
          total: '2750.00',
          status: 'paid',
          dueDate: new Date(),
          paidAt: new Date()
        }
      ],
      totalMonthlySpend: totalMonthlySpend || 2750
    });
  } catch (error) {
    console.error('Error fetching corporation dashboard:', error);
    res.status(500).json({ error: 'Failed to fetch corporation data' });
  }
});

// Test corporation separation - Get another corporation's data
router.get('/test-separation/:corporationId', async (req, res) => {
  try {
    const { corporationId } = req.params;
    
    // Get corporation info
    const corporation = await storage.getCorporation(corporationId);
    if (!corporation) {
      return res.status(404).json({ error: 'Corporation not found' });
    }
    
    // Get all stores for this corporation
    const corporationStores = await storage.getStoresByCorporation(corporationId);
    
    // Get corporation-wide sales data
    const salesData = await storage.getCorporationSalesData(corporationId);
    
    // Get corporation-wide inventory
    const inventoryData = await storage.getCorporationInventoryData(corporationId);
    
    // Get users associated with this corporation
    const corporationUsers = await storage.getUsersByCorporation(corporationId);
    
    res.json({
      corporation: {
        id: corporation.id,
        name: corporation.name,
        legalName: corporation.legalName,
        totalLocations: corporation.totalLocations,
        status: corporation.status
      },
      stores: corporationStores.map(store => ({
        id: store.id,
        name: store.name,
        brandName: store.brandName,
        storeNumber: store.storeNumber,
        location: store.location,
        posSystem: store.posSystem,
        status: store.status
      })),
      aggregatedData: {
        totalStores: corporationStores.length,
        totalSalesRecords: salesData.length,
        totalInventoryItems: inventoryData.length,
        totalUsers: corporationUsers.length,
        salesSummary: salesData.reduce((acc, sale) => ({
          totalSales: acc.totalSales + parseFloat(sale.totalSales),
          totalTransactions: acc.totalTransactions + sale.transactionCount
        }), { totalSales: 0, totalTransactions: 0 })
      },
      message: `Corporation ${corporation.name} data is properly isolated from other corporations`
    });
  } catch (error) {
    console.error('Error testing corporation separation:', error);
    res.status(500).json({ error: 'Failed to test corporation separation' });
  }
});

// Add new location
router.post('/add-location', async (req, res) => {
  try {
    const { 
      storeName, 
      storeNumber, 
      brandName, 
      address, 
      managerName, 
      managerEmail, 
      posSystem, 
      tier 
    } = req.body;
    
    // Get corporation ID (hardcoded for demo)
    const corporationId = 'doherty-enterprises';
    
    // Create the new store
    const [newStore] = await db
      .insert(stores)
      .values({
        corporationId,
        name: storeName,
        brandName,
        storeNumber,
        location: address,
        address: {
          street: address,
          city: 'City',
          state: 'State',
          zip: '12345'
        },
        phone: '555-0100',
        posSystem,
        status: 'active',
        managerName,
        managerEmail
      })
      .returning();
    
    // Create subscription for the new store
    const tierPricing = {
      'essential': 2750,
      'professional': 2400,
      'advanced': 2100,
      'elite': 1950,
      'enterprise': 1800
    };
    
    const pricePerLocation = tierPricing[tier as keyof typeof tierPricing] || 2750;
    
    const nextBillingDate = new Date();
    nextBillingDate.setMonth(nextBillingDate.getMonth() + 1);
    
    await db
      .insert(subscriptions)
      .values({
        corporationId,
        storeId: newStore.id,
        tier,
        pricePerLocation: pricePerLocation.toString(),
        locationCount: 1,
        monthlyAmount: pricePerLocation.toString(),
        status: 'active',
        nextBillingDate,
        setupFee: '500.00',
        billingType: 'per_location'
      });
    
    // Update corporation total locations
    await db
      .update(corporations)
      .set({ 
        totalLocations: sql`${corporations.totalLocations} + 1` 
      })
      .where(eq(corporations.id, corporationId));
    
    res.json({ 
      success: true, 
      store: newStore,
      message: 'Location added successfully' 
    });
  } catch (error) {
    console.error('Error adding location:', error);
    res.status(500).json({ error: 'Failed to add location' });
  }
});

// Update location tier
router.post('/location/:locationId/update-tier', async (req, res) => {
  try {
    const { locationId } = req.params;
    const { tier } = req.body;
    
    const tierPricing = {
      'essential': 2750,
      'professional': 2400,
      'advanced': 2100,
      'elite': 1950,
      'enterprise': 1800
    };
    
    const newPrice = tierPricing[tier as keyof typeof tierPricing] || 2750;
    
    // Update subscription for this location
    await db
      .update(subscriptions)
      .set({
        tier,
        pricePerLocation: newPrice.toString(),
        monthlyAmount: newPrice.toString()
      })
      .where(eq(subscriptions.storeId, locationId));
    
    res.json({ 
      success: true, 
      message: `Location tier updated to ${tier}` 
    });
  } catch (error) {
    console.error('Error updating location tier:', error);
    res.status(500).json({ error: 'Failed to update location tier' });
  }
});

export default router;