import { type User, type InsertUser, type Corporation, type InsertCorporation, type Store, type InsertStore, type SalesData, type InsertSalesData, type InventoryData, type InsertInventoryData, type PrepListItem, type InsertPrepListItem, type SyncOperation, type InsertSyncOperation, type AuditLog, type InsertAuditLog, type ValidationMetric, type InsertValidationMetric, type Employee, type InsertEmployee, type Shift, type InsertShift, type TimeOffRequest, type InsertTimeOffRequest, type ShiftSwapRequest, type InsertShiftSwapRequest, type LaborBudget, type InsertLaborBudget, type ComplianceRule, type InsertComplianceRule, type Vendor, type InsertVendor, type StoreVendorCredential, type InsertStoreVendorCredential, type VendorProduct, type InsertVendorProduct, type ProductMapping, type InsertProductMapping, type OrderingRule, type InsertOrderingRule, type VendorOrder, type InsertVendorOrder, type VendorOrderItem, type InsertVendorOrderItem, type OrderingAnalytics, type InsertOrderingAnalytics, type Subscription, type InsertSubscription, type BillingEvent, type InsertBillingEvent, type ServiceAgreement, type InsertServiceAgreement, type ImplementationRequest, type InsertImplementationRequest, type ClientCredential, type InsertClientCredential, type ImplementationStep, type InsertImplementationStep, type ImplementationNotification, type InsertImplementationNotification, users, corporations, stores, salesData, inventoryData, prepListItems, syncOperations, auditLogs, validationMetrics, employees, shifts, timeOffRequests, shiftSwapRequests, laborBudgets, complianceRules, vendors, storeVendorCredentials, vendorProducts, productMapping, orderingRules, vendorOrders, vendorOrderItems, orderingAnalytics, subscriptions, billingEvents, serviceAgreements, implementationRequests, clientCredentials, implementationSteps, implementationNotifications } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByGoogleId(googleId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserGoogleId(id: string, googleId: string): Promise<void>;
  validatePassword(id: string, password: string): Promise<boolean>;

  // Corporation methods
  getCorporation(id: string): Promise<Corporation | undefined>;
  createCorporation(corporation: InsertCorporation): Promise<Corporation>;
  updateCorporationTotalLocations(id: string, totalLocations: number): Promise<void>;
  getCorporationSalesData(corporationId: string, date?: Date): Promise<SalesData[]>;
  getCorporationInventoryData(corporationId: string): Promise<InventoryData[]>;
  getUsersByCorporation(corporationId: string): Promise<User[]>;
  
  // Store methods
  getStore(id: string): Promise<Store | undefined>;
  getStores(): Promise<Store[]>;
  getStoresByCorporation(corporationId: string): Promise<Store[]>;
  createStore(store: InsertStore): Promise<Store>;

  // Sales data methods
  getSalesData(storeId: string, date?: Date): Promise<SalesData[]>;
  createSalesData(salesData: InsertSalesData): Promise<SalesData>;
  updateSalesDataAccuracy(id: string, accuracy: number): Promise<void>;

  // Inventory methods
  getInventoryData(storeId: string): Promise<InventoryData[]>;
  createInventoryData(inventoryData: InsertInventoryData): Promise<InventoryData>;
  updateInventoryData(id: string, quantity: number): Promise<void>;

  // Prep list methods
  getPrepListItems(storeId: string): Promise<PrepListItem[]>;
  createPrepListItem(prepListItem: InsertPrepListItem): Promise<PrepListItem>;
  updatePrepListItemStatus(id: string, completed: boolean): Promise<void>;
  clearPrepList(storeId: string): Promise<void>;

  // Sync operations methods
  getSyncOperations(limit?: number): Promise<SyncOperation[]>;
  createSyncOperation(syncOperation: InsertSyncOperation): Promise<SyncOperation>;
  updateSyncOperationStatus(id: string, status: 'completed' | 'failed', recordsProcessed: number, accuracy: number, errorMessage?: string): Promise<void>;

  // Audit log methods
  getAuditLogs(limit?: number): Promise<AuditLog[]>;
  createAuditLog(auditLog: InsertAuditLog): Promise<AuditLog>;

  // Validation metrics methods
  getValidationMetrics(storeId: string, date?: Date): Promise<ValidationMetric[]>;
  createValidationMetric(validationMetric: InsertValidationMetric): Promise<ValidationMetric>;

  // Employee management methods
  getEmployee(id: string): Promise<Employee | undefined>;
  getEmployeesByStore(storeId: string): Promise<Employee[]>;
  createEmployee(employee: InsertEmployee): Promise<Employee>;
  updateEmployee(id: string, updates: Partial<Employee>): Promise<void>;

  // Shift management methods
  getShift(id: string): Promise<Shift | undefined>;
  getShiftsByStore(storeId: string, date?: Date): Promise<Shift[]>;
  getShiftsByStoreAndWeek(storeId: string, weekStarting: Date): Promise<Shift[]>;
  createShift(shift: InsertShift): Promise<Shift>;
  updateShift(id: string, updates: Partial<Shift>): Promise<void>;

  // Time off request methods
  getTimeOffRequest(id: string): Promise<TimeOffRequest | undefined>;
  getTimeOffRequestsByStore(storeId: string): Promise<TimeOffRequest[]>;
  createTimeOffRequest(request: InsertTimeOffRequest): Promise<TimeOffRequest>;
  updateTimeOffRequest(id: string, updates: Partial<TimeOffRequest>): Promise<void>;

  // Shift swap request methods
  getShiftSwapRequest(id: string): Promise<ShiftSwapRequest | undefined>;
  getShiftSwapRequestsByStore(storeId: string): Promise<ShiftSwapRequest[]>;
  createShiftSwapRequest(request: InsertShiftSwapRequest): Promise<ShiftSwapRequest>;
  updateShiftSwapRequest(id: string, updates: Partial<ShiftSwapRequest>): Promise<void>;

  // Labor budget methods
  getLaborBudget(storeId: string, weekStarting: Date): Promise<LaborBudget | undefined>;
  createLaborBudget(budget: InsertLaborBudget): Promise<LaborBudget>;
  updateLaborBudget(id: string, updates: Partial<LaborBudget>): Promise<void>;

  // Compliance rules methods
  getComplianceRules(storeId: string): Promise<ComplianceRule[]>;
  createComplianceRule(rule: InsertComplianceRule): Promise<ComplianceRule>;
  updateComplianceRule(id: string, updates: Partial<ComplianceRule>): Promise<void>;

  // Sales history for AI predictions
  getSalesHistory(storeId: string, days: number): Promise<SalesData[]>;
  getSalesDataRange(storeId: string, startDate: Date, endDate: Date): Promise<SalesData[]>;

  // Vendor ordering methods
  getVendors(): Promise<Vendor[]>;
  createVendor(vendor: InsertVendor): Promise<Vendor>;

  getStoreVendorCredentials(storeId: string): Promise<StoreVendorCredential[]>;
  createStoreVendorCredential(credential: InsertStoreVendorCredential): Promise<StoreVendorCredential>;

  getVendorProducts(vendorId: string): Promise<VendorProduct[]>;
  createVendorProduct(product: InsertVendorProduct): Promise<VendorProduct>;

  getProductMappings(storeId: string): Promise<ProductMapping[]>;
  createProductMapping(mapping: InsertProductMapping): Promise<ProductMapping>;

  getOrderingRules(storeId: string): Promise<OrderingRule[]>;
  createOrderingRule(rule: InsertOrderingRule): Promise<OrderingRule>;

  getVendorOrders(storeId: string): Promise<VendorOrder[]>;
  createVendorOrder(order: InsertVendorOrder): Promise<VendorOrder>;
  updateVendorOrderStatus(orderId: string, status: string): Promise<void>;

  createVendorOrderItem(item: InsertVendorOrderItem): Promise<VendorOrderItem>;

  createOrderingAnalytics(analytics: InsertOrderingAnalytics): Promise<OrderingAnalytics>;

  // Billing & Subscription methods
  getSubscription(storeId: string): Promise<Subscription | undefined>;
  getSubscriptionById(id: string): Promise<Subscription | undefined>;
  createSubscription(subscription: InsertSubscription): Promise<Subscription>;
  updateSubscriptionStripeInfo(id: string, stripeCustomerId: string, stripeSubscriptionId: string): Promise<void>;
  updateSubscriptionStatus(id: string, status: string): Promise<void>;

  createBillingEvent(event: InsertBillingEvent): Promise<BillingEvent>;
  getBillingEvents(subscriptionId: string): Promise<BillingEvent[]>;

  // Implementation management methods
  getImplementationRequest(id: string): Promise<ImplementationRequest | undefined>;
  createImplementationRequest(request: InsertImplementationRequest): Promise<ImplementationRequest>;
  updateImplementationRequest(id: string, updates: Partial<ImplementationRequest>): Promise<void>;

  createClientCredential(credential: InsertClientCredential): Promise<ClientCredential>;
  getClientCredentials(implementationId: string): Promise<ClientCredential[]>;

  getImplementationSteps(implementationId: string): Promise<ImplementationStep[]>;
  createImplementationStep(step: InsertImplementationStep): Promise<ImplementationStep>;
  updateImplementationStep(implementationId: string, stepName: string, updates: Partial<ImplementationStep>): Promise<void>;

  createImplementationNotification(notification: InsertImplementationNotification): Promise<ImplementationNotification>;

  // Service agreement methods
  createServiceAgreement(insertAgreement: InsertServiceAgreement): Promise<ServiceAgreement>;
  getServiceAgreementBySubscription(subscriptionId: string): Promise<ServiceAgreement | undefined>;
  signServiceAgreement(agreementId: string, signatureData: {
    clientSignature: string;
    executiveTitle: string;
    companyName: string;
    clientSignedAt: Date;
    ipAddress: string;
    userAgent: string;
    status: string;
  }): Promise<ServiceAgreement>;
  updateServiceAgreement(agreementId: string, updateData: Partial<ServiceAgreement>): Promise<ServiceAgreement | undefined>;
}

export class DatabaseStorage implements IStorage {
  // Database storage implementation using Drizzle ORM
  private db = db;

  async ensureInitialData() {
    // Import vendor seeding service dynamically to avoid circular imports
    const { vendorSeedingService } = await import("./services/vendorSeedingService");

    // Ensure we have at least one store for initial setup
    const existingStores = await db.select().from(stores).limit(1);
    if (existingStores.length === 0) {
      const storeId = randomUUID();
      const store: Store = {
        id: storeId,
        name: "Applebee's Store #1247",
        location: "Main Street Location",
        status: "active"
      };
      await db.insert(stores).values(store);
      console.log("✅ Initial store created");
    }

    // Seed vendors for unlimited expansion if needed
    await vendorSeedingService.seedVendorsIfNeeded();

    // Ensure we have at least one user for initial setup
    const existingUsers = await db.select().from(users).limit(1);
    if (existingUsers.length === 0) {
      const userId = randomUUID();
      const user: User = {
        id: userId,
        username: "manager",
        password: "password",
        role: "manager",
        storeId: "bbfd8b50-d1f8-4cd2-abac-cc736c229977"
      };
      await db.insert(users).values(user);
      console.log("✅ Initial user created");
    }
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [createdUser] = await db.insert(users).values(insertUser).returning();
    return createdUser;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserByGoogleId(googleId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.googleId, googleId));
    return user || undefined;
  }

  async updateUserGoogleId(id: string, googleId: string): Promise<void> {
    await db.update(users).set({ googleId }).where(eq(users.id, id));
  }

  async validatePassword(id: string, password: string): Promise<boolean> {
    const user = await this.getUser(id);
    if (!user) return false;
    // In a real app, you would hash the password and compare
    // For now, we're doing a simple string comparison
    return user.password === password;
  }

  // Store methods
  async getStore(id: string): Promise<Store | undefined> {
    const [store] = await db.select().from(stores).where(eq(stores.id, id));
    return store || undefined;
  }

  async getStores(): Promise<Store[]> {
    return await db.select().from(stores);
  }

  async getStoresByCorporation(corporationId: string): Promise<Store[]> {
    return await db.select().from(stores).where(eq(stores.corporationId, corporationId));
  }

  // Corporation methods
  async getCorporation(id: string): Promise<Corporation | undefined> {
    const [corporation] = await db.select().from(corporations).where(eq(corporations.id, id));
    return corporation || undefined;
  }

  async createCorporation(insertCorporation: InsertCorporation): Promise<Corporation> {
    const [createdCorporation] = await db.insert(corporations).values(insertCorporation).returning();
    return createdCorporation;
  }

  async updateCorporationTotalLocations(id: string, totalLocations: number): Promise<void> {
    await db.update(corporations)
      .set({ totalLocations })
      .where(eq(corporations.id, id));
  }

  async getCorporationSalesData(corporationId: string, date?: Date): Promise<SalesData[]> {
    // Get all stores for this corporation
    const corporationStores = await this.getStoresByCorporation(corporationId);
    const storeIds = corporationStores.map(store => store.id);
    
    if (storeIds.length === 0) return [];
    
    let query = db.select().from(salesData)
      .where(sql`${salesData.storeId} IN (${sql.join(storeIds.map(id => sql`${id}`), sql`, `)})`);
    
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      
      query = query.where(
        and(
          sql`${salesData.storeId} IN (${sql.join(storeIds.map(id => sql`${id}`), sql`, `)})`,
          gte(salesData.date, startOfDay),
          lte(salesData.date, endOfDay)
        )
      ) as any;
    }
    
    return await query;
  }

  async getCorporationInventoryData(corporationId: string): Promise<InventoryData[]> {
    // Get all stores for this corporation
    const corporationStores = await this.getStoresByCorporation(corporationId);
    const storeIds = corporationStores.map(store => store.id);
    
    if (storeIds.length === 0) return [];
    
    return await db.select().from(inventoryData)
      .where(sql`${inventoryData.storeId} IN (${sql.join(storeIds.map(id => sql`${id}`), sql`, `)})`);
  }

  async getUsersByCorporation(corporationId: string): Promise<User[]> {
    return await db.select().from(users).where(eq(users.corporationId, corporationId));
  }

  async createStore(insertStore: InsertStore): Promise<Store> {
    const [createdStore] = await db.insert(stores).values(insertStore).returning();
    return createdStore;
  }

  // Sales data methods
  async getSalesData(storeId: string, date?: Date): Promise<SalesData[]> {
    let query = db.select().from(salesData).where(eq(salesData.storeId, storeId));

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      query = query.where(
        and(
          eq(salesData.storeId, storeId),
          gte(salesData.date, startOfDay),
          lte(salesData.date, endOfDay)
        )
      ) as any;
    }

    return await query;
  }

  async createSalesData(insertSalesData: InsertSalesData): Promise<SalesData> {
    const id = randomUUID();
    const data: SalesData = { 
      ...insertSalesData, 
      id,
      syncedAt: new Date(),
      accuracy: insertSalesData.accuracy || "100.00"
    };
    const [createdData] = await db.insert(salesData).values(data).returning();
    return createdData;
  }

  async updateSalesDataAccuracy(id: string, accuracy: number): Promise<void> {
    await db
      .update(salesData)
      .set({ accuracy: accuracy.toString() })
      .where(eq(salesData.id, id));
  }

  // Inventory methods
  async getInventoryData(storeId: string): Promise<InventoryData[]> {
    return await db.select().from(inventoryData).where(eq(inventoryData.storeId, storeId));
  }

  async createInventoryData(insertInventoryData: InsertInventoryData): Promise<InventoryData> {
    const id = randomUUID();
    const data: InventoryData = { 
      ...insertInventoryData, 
      id,
      lastUpdated: new Date()
    };
    const [createdData] = await db.insert(inventoryData).values(data).returning();
    return createdData;
  }

  async updateInventoryData(id: string, quantity: number): Promise<void> {
    await db
      .update(inventoryData)
      .set({ quantity: quantity.toString(), lastUpdated: new Date() })
      .where(eq(inventoryData.id, id));
  }

  // Prep list methods
  async getPrepListItems(storeId: string): Promise<PrepListItem[]> {
    return await db.select().from(prepListItems).where(eq(prepListItems.storeId, storeId));
  }

  async createPrepListItem(insertPrepListItem: InsertPrepListItem): Promise<PrepListItem> {
    const id = randomUUID();
    const item: PrepListItem = { 
      ...insertPrepListItem, 
      id,
      generatedAt: new Date(),
      completed: false
    };
    const [createdItem] = await db.insert(prepListItems).values(item).returning();
    return createdItem;
  }

  async updatePrepListItemStatus(id: string, completed: boolean): Promise<void> {
    await db
      .update(prepListItems)
      .set({ completed })
      .where(eq(prepListItems.id, id));
  }

  async clearPrepList(storeId: string): Promise<void> {
    await db.delete(prepListItems).where(eq(prepListItems.storeId, storeId));
  }

  // Sync operations methods
  async getSyncOperations(limit = 10): Promise<SyncOperation[]> {
    return await db
      .select()
      .from(syncOperations)
      .orderBy(desc(syncOperations.startedAt))
      .limit(limit);
  }

  async createSyncOperation(insertSyncOperation: InsertSyncOperation): Promise<SyncOperation> {
    const id = randomUUID();
    const operation: SyncOperation = { 
      ...insertSyncOperation, 
      id,
      startedAt: new Date(),
      recordsProcessed: 0,
      totalRecords: insertSyncOperation.totalRecords || 0,
      accuracy: "100.00",
      completedAt: null,
      errorMessage: null
    };
    const [createdOperation] = await db.insert(syncOperations).values(operation).returning();
    return createdOperation;
  }

  async updateSyncOperationStatus(
    id: string, 
    status: 'completed' | 'failed', 
    recordsProcessed: number, 
    accuracy: number,
    errorMessage?: string
  ): Promise<void> {
    await db.update(syncOperations)
      .set({
        status,
        recordsProcessed,
        accuracy: accuracy.toString(),
        completedAt: new Date(),
        ...(errorMessage && { errorMessage })
      })
      .where(eq(syncOperations.id, id));
  }

  // Audit log methods
  async getAuditLogs(limit = 20): Promise<AuditLog[]> {
    return await db
      .select()
      .from(auditLogs)
      .orderBy(desc(auditLogs.timestamp))
      .limit(limit);
  }

  async createAuditLog(insertAuditLog: InsertAuditLog): Promise<AuditLog> {
    const id = randomUUID();
    const log: AuditLog = { 
      ...insertAuditLog, 
      id,
      timestamp: new Date(),
      details: insertAuditLog.details || {}
    };
    const [createdLog] = await db.insert(auditLogs).values(log).returning();
    return createdLog;
  }

  // Validation metrics methods
  async getValidationMetrics(storeId: string, date?: Date): Promise<ValidationMetric[]> {
    let query = db.select().from(validationMetrics).where(eq(validationMetrics.storeId, storeId));

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      query = query.where(
        and(
          eq(validationMetrics.storeId, storeId),
          gte(validationMetrics.date, startOfDay),
          lte(validationMetrics.date, endOfDay)
        )
      ) as any;
    }

    return await query;
  }

  async createValidationMetric(insertValidationMetric: InsertValidationMetric): Promise<ValidationMetric> {
    const id = randomUUID();
    const metric: ValidationMetric = { 
      ...insertValidationMetric, 
      id,
      timestamp: new Date()
    };
    const [createdMetric] = await db.insert(validationMetrics).values(metric).returning();
    return createdMetric;
  }

  // Employee management methods
  async getEmployee(id: string): Promise<Employee | undefined> {
    const [employee] = await db.select().from(employees).where(eq(employees.id, id));
    return employee || undefined;
  }

  async getEmployeesByStore(storeId: string): Promise<Employee[]> {
    return await db.select().from(employees).where(eq(employees.storeId, storeId));
  }

  async createEmployee(insertEmployee: InsertEmployee): Promise<Employee> {
    const id = randomUUID();
    const employee: Employee = { ...insertEmployee, id };
    const [createdEmployee] = await db.insert(employees).values(employee).returning();
    return createdEmployee;
  }

  async updateEmployee(id: string, updates: Partial<Employee>): Promise<void> {
    await db
      .update(employees)
      .set(updates)
      .where(eq(employees.id, id));
  }

  // Shift management methods
  async getShift(id: string): Promise<Shift | undefined> {
    const [shift] = await db.select().from(shifts).where(eq(shifts.id, id));
    return shift || undefined;
  }

  async getShiftsByStore(storeId: string, date?: Date): Promise<Shift[]>{
    let query = db.select().from(shifts).where(eq(shifts.storeId, storeId));

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      query = query.where(
        and(
          eq(shifts.storeId, storeId),
          gte(shifts.date, startOfDay),
          lte(shifts.date, endOfDay)
        )
      ) as any;
    }

    return await query;
  }

  async getShiftsByStoreAndWeek(storeId: string, weekStarting: Date): Promise<Shift[]> {
    const weekEnd = new Date(weekStarting);
    weekEnd.setDate(weekEnd.getDate() + 7);

    return await db
      .select()
      .from(shifts)
      .where(
        and(
          eq(shifts.storeId, storeId),
          gte(shifts.date, weekStarting),
          lte(shifts.date, weekEnd)
        )
      );
  }

  async createShift(insertShift: InsertShift): Promise<Shift> {
    const id = randomUUID();
    const shift: Shift = { 
      ...insertShift, 
      id,
      createdAt: new Date()
    };
    const [createdShift] = await db.insert(shifts).values(shift).returning();
    return createdShift;
  }

  async updateShift(id: string, updates: Partial<Shift>): Promise<void> {
    await db
      .update(shifts)
      .set(updates)
      .where(eq(shifts.id, id));
  }

  // Time off request methods
  async getTimeOffRequest(id: string): Promise<TimeOffRequest | undefined> {
    const [request] = await db.select().from(timeOffRequests).where(eq(timeOffRequests.id, id));
    return request || undefined;
  }

  async getTimeOffRequestsByStore(storeId: string): Promise<TimeOffRequest[]> {
    return await db.select().from(timeOffRequests).where(eq(timeOffRequests.storeId, storeId));
  }

  async createTimeOffRequest(insertTimeOffRequest: InsertTimeOffRequest): Promise<TimeOffRequest> {
    const id = randomUUID();
    const request: TimeOffRequest = { 
      ...insertTimeOffRequest, 
      id,
      requestedAt: new Date()
    };
    const [createdRequest] = await db.insert(timeOffRequests).values(request).returning();
    return createdRequest;
  }

  async updateTimeOffRequest(id: string, updates: Partial<TimeOffRequest>): Promise<void> {
    await db
      .update(timeOffRequests)
      .set(updates)
      .where(eq(timeOffRequests.id, id));
  }

  // Shift swap request methods
  async getShiftSwapRequest(id: string): Promise<ShiftSwapRequest | undefined> {
    const [request] = await db.select().from(shiftSwapRequests).where(eq(shiftSwapRequests.id, id));
    return request || undefined;
  }

  async getShiftSwapRequestsByStore(storeId: string): Promise<ShiftSwapRequest[]> {
    return await db.select().from(shiftSwapRequests).where(eq(shiftSwapRequests.storeId, storeId));
  }

  async createShiftSwapRequest(insertShiftSwapRequest: InsertShiftSwapRequest): Promise<ShiftSwapRequest> {
    const id = randomUUID();
    const request: ShiftSwapRequest = { 
      ...insertShiftSwapRequest, 
      id,
      requestedAt: new Date()
    };
    const [createdRequest] = await db.insert(shiftSwapRequests).values(request).returning();
    return createdRequest;
  }

  async updateShiftSwapRequest(id: string, updates: Partial<ShiftSwapRequest>): Promise<void> {
    await db
      .update(shiftSwapRequests)
      .set(updates)
      .where(eq(shiftSwapRequests.id, id));
  }

  // Labor budget methods
  async getLaborBudget(storeId: string, weekStarting: Date): Promise<LaborBudget | undefined> {
    const [budget] = await db
      .select()
      .from(laborBudgets)
      .where(
        and(
          eq(laborBudgets.storeId, storeId),
          eq(laborBudgets.weekStarting, weekStarting)
        )
      );
    return budget || undefined;
  }

  async createLaborBudget(insertLaborBudget: InsertLaborBudget): Promise<LaborBudget> {
    const id = randomUUID();
    const budget: LaborBudget = { 
      ...insertLaborBudget, 
      id,
      createdAt: new Date()
    };
    const [createdBudget] = await db.insert(laborBudgets).values(budget).returning();
    return createdBudget;
  }

  async updateLaborBudget(id: string, updates: Partial<LaborBudget>): Promise<void> {
    await db
      .update(laborBudgets)
      .set(updates)
      .where(eq(laborBudgets.id, id));
  }

  // Compliance rules methods
  async getComplianceRules(storeId: string): Promise<ComplianceRule[]> {
    return await db
      .select()
      .from(complianceRules)
      .where(
        and(
          eq(complianceRules.storeId, storeId),
          eq(complianceRules.isActive, true)
        )
      );
  }

  async createComplianceRule(insertComplianceRule: InsertComplianceRule): Promise<ComplianceRule> {
    const id = randomUUID();
    const rule: ComplianceRule = { 
      ...insertComplianceRule, 
      id,
      createdAt: new Date()
    };
    const [createdRule] = await db.insert(complianceRules).values(rule).returning();
    return createdRule;
  }

  async updateComplianceRule(id: string, updates: Partial<ComplianceRule>): Promise<void> {
    await db
      .update(complianceRules)
      .set(updates)
      .where(eq(complianceRules.id, id));
  }

  // Sales history for AI predictions
  async getSalesHistory(storeId: string, days: number): Promise<SalesData[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    return await db
      .select()
      .from(salesData)
      .where(
        and(
          eq(salesData.storeId, storeId),
          gte(salesData.date, cutoffDate)
        )
      )
      .orderBy(desc(salesData.date));
  }

  async getSalesDataRange(storeId: string, startDate: Date, endDate: Date): Promise<SalesData[]> {
    return await db
      .select()
      .from(salesData)
      .where(
        and(
          eq(salesData.storeId, storeId),
          gte(salesData.date, startDate),
          lte(salesData.date, endDate)
        )
      )
      .orderBy(desc(salesData.date));
  }

  // Vendor ordering method implementations
  async getVendors(): Promise<Vendor[]> {
    return await db
      .select()
      .from(vendors)
      .where(eq(vendors.isActive, true))
      .orderBy(vendors.name);
  }

  async createVendor(insertVendor: InsertVendor): Promise<Vendor> {
    const id = randomUUID();
    const vendor: Vendor = { 
      ...insertVendor, 
      id,
      createdAt: new Date()
    };
    const [createdVendor] = await db.insert(vendors).values(vendor).returning();
    return createdVendor;
  }

  async getStoreVendorCredentials(storeId: string): Promise<StoreVendorCredential[]> {
    return await db
      .select()
      .from(storeVendorCredentials)
      .where(
        and(
          eq(storeVendorCredentials.storeId, storeId),
          eq(storeVendorCredentials.isActive, true)
        )
      );
  }

  async createStoreVendorCredential(insertCredential: InsertStoreVendorCredential): Promise<StoreVendorCredential> {
    const id = randomUUID();
    const credential: StoreVendorCredential = { 
      ...insertCredential, 
      id,
      lastOrderDate: null
    };
    const [createdCredential] = await db.insert(storeVendorCredentials).values(credential).returning();
    return createdCredential;
  }

  async getVendorProducts(vendorId: string): Promise<VendorProduct[]> {
    return await db
      .select()
      .from(vendorProducts)
      .where(
        and(
          eq(vendorProducts.vendorId, vendorId),
          eq(vendorProducts.isActive, true)
        )
      )
      .orderBy(vendorProducts.category, vendorProducts.productName);
  }

  async createVendorProduct(insertProduct: InsertVendorProduct): Promise<VendorProduct> {
    const id = randomUUID();
    const product: VendorProduct = { 
      ...insertProduct, 
      id,
      lastPriceUpdate: new Date()
    };
    const [createdProduct] = await db.insert(vendorProducts).values(product).returning();
    return createdProduct;
  }

  async getProductMappings(storeId: string): Promise<ProductMapping[]> {
    return await db
      .select()
      .from(productMapping)
      .where(
        and(
          eq(productMapping.storeId, storeId),
          eq(productMapping.isActive, true)
        )
      )
      .orderBy(productMapping.inventoryItemName);
  }

  async createProductMapping(insertMapping: InsertProductMapping): Promise<ProductMapping> {
    const id = randomUUID();
    const mapping: ProductMapping = { 
      ...insertMapping, 
      id
    };
    const [createdMapping] = await db.insert(productMapping).values(mapping).returning();
    return createdMapping;
  }

  async getOrderingRules(storeId: string): Promise<OrderingRule[]> {
    return await db
      .select()
      .from(orderingRules)
      .where(eq(orderingRules.storeId, storeId))
      .orderBy(orderingRules.inventoryItemName);
  }

  async createOrderingRule(insertRule: InsertOrderingRule): Promise<OrderingRule> {
    const id = randomUUID();
    const rule: OrderingRule = { 
      ...insertRule, 
      id,
      lastReviewed: new Date()
    };
    const [createdRule] = await db.insert(orderingRules).values(rule).returning();
    return createdRule;
  }

  async getVendorOrders(storeId: string): Promise<VendorOrder[]> {
    return await db
      .select()
      .from(vendorOrders)
      .where(eq(vendorOrders.storeId, storeId))
      .orderBy(desc(vendorOrders.orderDate));
  }

  async createVendorOrder(insertOrder: InsertVendorOrder): Promise<VendorOrder> {
    const id = randomUUID();
    const order: VendorOrder = { 
      ...insertOrder, 
      id,
      orderDate: new Date(),
      vendorOrderId: null,
      actualDeliveryDate: null
    };
    const [createdOrder] = await db.insert(vendorOrders).values(order).returning();
    return createdOrder;
  }

  async updateVendorOrderStatus(orderId: string, status: string): Promise<void> {
    await db
      .update(vendorOrders)
      .set({ status })
      .where(eq(vendorOrders.id, orderId));
  }

  async createVendorOrderItem(insertItem: InsertVendorOrderItem): Promise<VendorOrderItem> {
    const id = randomUUID();
    const item: VendorOrderItem = { 
      ...insertItem, 
      id,
      quantityReceived: null
    };
    const [createdItem] = await db.insert(vendorOrderItems).values(item).returning();
    return createdItem;
  }

  async createOrderingAnalytics(insertAnalytics: InsertOrderingAnalytics): Promise<OrderingAnalytics> {
    const id = randomUUID();
    const analytics: OrderingAnalytics = { 
      ...insertAnalytics, 
      id
    };
    const [createdAnalytics] = await db.insert(orderingAnalytics).values(analytics).returning();
    return createdAnalytics;
  }

  // Billing & Subscription methods implementation
  async getSubscription(storeId: string): Promise<Subscription | undefined> {
    const [subscription] = await db.select().from(subscriptions).where(eq(subscriptions.storeId, storeId));
    return subscription || undefined;
  }

  async getSubscriptionById(id: string): Promise<Subscription | undefined> {
    const [subscription] = await db.select().from(subscriptions).where(eq(subscriptions.id, id));
    return subscription || undefined;
  }

  async createSubscription(insertSubscription: InsertSubscription): Promise<Subscription> {
    const id = randomUUID();
    const subscription: Subscription = { 
      ...insertSubscription, 
      id,
      startDate: new Date()
    };
    const [createdSubscription] = await db.insert(subscriptions).values(subscription).returning();
    return createdSubscription;
  }

  async updateSubscriptionStripeInfo(id: string, stripeCustomerId: string, stripeSubscriptionId: string): Promise<void> {
    await db
      .update(subscriptions)
      .set({ stripeCustomerId, stripeSubscriptionId })
      .where(eq(subscriptions.id, id));
  }

  async updateSubscriptionStatus(id: string, status: string): Promise<void> {
    await db
      .update(subscriptions)
      .set({ status })
      .where(eq(subscriptions.id, id));
  }

  async createBillingEvent(insertEvent: InsertBillingEvent): Promise<BillingEvent> {
    const id = randomUUID();
    const event: BillingEvent = { 
      ...insertEvent, 
      id,
      timestamp: new Date()
    };
    const [createdEvent] = await db.insert(billingEvents).values(event).returning();
    return createdEvent;
  }

  async getBillingEvents(subscriptionId: string): Promise<BillingEvent[]> {
    return await db.select().from(billingEvents).where(eq(billingEvents.subscriptionId, subscriptionId)).orderBy(desc(billingEvents.timestamp));
  }

  // Implementation management methods
  async getImplementationRequest(id: string): Promise<ImplementationRequest | undefined> {
    const [request] = await db.select().from(implementationRequests).where(eq(implementationRequests.id, id));
    return request || undefined;
  }

  async createImplementationRequest(insertRequest: InsertImplementationRequest): Promise<ImplementationRequest> {
    const id = randomUUID();
    const request: ImplementationRequest = { 
      ...insertRequest, 
      id,
      requestedAt: new Date(),
      updatedAt: new Date()
    };
    const [createdRequest] = await db.insert(implementationRequests).values(request).returning();
    return createdRequest;
  }

  async updateImplementationRequest(id: string, updates: Partial<ImplementationRequest>): Promise<void> {
    await db.update(implementationRequests)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(implementationRequests.id, id));
  }

  async createClientCredential(insertCredential: InsertClientCredential): Promise<ClientCredential> {
    const id = randomUUID();
    const credential: ClientCredential = { 
      ...insertCredential, 
      id,
      submittedAt: new Date()
    };
    const [createdCredential] = await db.insert(clientCredentials).values(credential).returning();
    return createdCredential;
  }

  async getClientCredentials(implementationId: string): Promise<ClientCredential[]> {
    return await db.select().from(clientCredentials)
      .where(eq(clientCredentials.implementationId, implementationId));
  }

  async getImplementationSteps(implementationId: string): Promise<ImplementationStep[]> {
    return await db.select().from(implementationSteps)
      .where(eq(implementationSteps.implementationId, implementationId));
  }

  async createImplementationStep(insertStep: InsertImplementationStep): Promise<ImplementationStep> {
    const id = randomUUID();
    const step: ImplementationStep = { ...insertStep, id };
    const [createdStep] = await db.insert(implementationSteps).values(step).returning();
    return createdStep;
  }

  async updateImplementationStep(implementationId: string, stepName: string, updates: Partial<ImplementationStep>): Promise<void> {
    await db.update(implementationSteps)
      .set(updates)
      .where(and(
        eq(implementationSteps.implementationId, implementationId),
        eq(implementationSteps.stepName, stepName)
      ));
  }

  async createImplementationNotification(insertNotification: InsertImplementationNotification): Promise<ImplementationNotification> {
    const id = randomUUID();
    const notification: ImplementationNotification = { 
      ...insertNotification, 
      id,
      sentAt: new Date()
    };
    const [createdNotification] = await db.insert(implementationNotifications).values(notification).returning();
    return createdNotification;
  }

  // Service agreement methods
  async createServiceAgreement(insertAgreement: InsertServiceAgreement): Promise<ServiceAgreement> {
    const id = randomUUID();
    const agreement: ServiceAgreement = { 
      ...insertAgreement, 
      id,
      createdAt: new Date(),
      nexosSignedAt: new Date() // Assuming nexosSignedAt is meant to be populated on creation or as part of initial agreement
    };
    const [createdAgreement] = await db.insert(serviceAgreements).values(agreement).returning();
    return createdAgreement;
  }

  async getServiceAgreementBySubscription(subscriptionId: string): Promise<ServiceAgreement | undefined> {
    const [agreement] = await db.select().from(serviceAgreements).where(eq(serviceAgreements.subscriptionId, subscriptionId));
    return agreement || undefined;
  }

  async signServiceAgreement(agreementId: string, signatureData: {
    clientSignature: string;
    executiveTitle: string;
    companyName: string;
    clientSignedAt: Date;
    ipAddress: string;
    userAgent: string;
    status: string;
  }): Promise<ServiceAgreement> {
    const [updatedAgreement] = await db
      .update(serviceAgreements)
      .set(signatureData)
      .where(eq(serviceAgreements.id, agreementId))
      .returning();
    return updatedAgreement;
  }

  async updateServiceAgreement(agreementId: string, updateData: Partial<ServiceAgreement>): Promise<ServiceAgreement | undefined> {
    console.log('📝 Updating service agreement:', agreementId);

    try {
      const [agreement] = await db
        .update(serviceAgreements)
        .set({
          ...updateData,
          updatedAt: new Date()
        })
        .where(eq(serviceAgreements.id, agreementId))
        .returning();

      if (!agreement) {
        console.warn(`Service agreement with ID ${agreementId} not found for update.`);
        return undefined;
      }

      console.log('✅ Service agreement updated:', agreement.id);
      return agreement;
    } catch (error) {
      console.error(`❌ Failed to update service agreement with ID ${agreementId}:`, error);
      throw error;
    }
  }
}

export const storage = new DatabaseStorage();

// Initialize default data
storage.ensureInitialData().catch(console.error);