import { type User, type InsertUser, type Store, type InsertStore, type SalesData, type InsertSalesData, type InventoryData, type InsertInventoryData, type PrepListItem, type InsertPrepListItem, type SyncOperation, type InsertSyncOperation, type AuditLog, type InsertAuditLog, type ValidationMetric, type InsertValidationMetric } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Store methods
  getStore(id: string): Promise<Store | undefined>;
  getStores(): Promise<Store[]>;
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
  updateSyncOperationStatus(id: string, status: string, recordsProcessed?: number, accuracy?: number, errorMessage?: string): Promise<void>;

  // Audit log methods
  getAuditLogs(limit?: number): Promise<AuditLog[]>;
  createAuditLog(auditLog: InsertAuditLog): Promise<AuditLog>;

  // Validation metrics methods
  getValidationMetrics(storeId: string, date?: Date): Promise<ValidationMetric[]>;
  createValidationMetric(validationMetric: InsertValidationMetric): Promise<ValidationMetric>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private stores: Map<string, Store>;
  private salesData: Map<string, SalesData>;
  private inventoryData: Map<string, InventoryData>;
  private prepListItems: Map<string, PrepListItem>;
  private syncOperations: Map<string, SyncOperation>;
  private auditLogs: Map<string, AuditLog>;
  private validationMetrics: Map<string, ValidationMetric>;

  constructor() {
    this.users = new Map();
    this.stores = new Map();
    this.salesData = new Map();
    this.inventoryData = new Map();
    this.prepListItems = new Map();
    this.syncOperations = new Map();
    this.auditLogs = new Map();
    this.validationMetrics = new Map();

    // Initialize with sample store and user
    this.initializeDefaultData();
  }

  private initializeDefaultData() {
    const storeId = randomUUID();
    const store: Store = {
      id: storeId,
      name: "Applebee's Store #1247",
      location: "Main Street Location",
      status: "active"
    };
    this.stores.set(storeId, store);

    const userId = randomUUID();
    const user: User = {
      id: userId,
      username: "manager",
      password: "password",
      role: "manager",
      storeId: storeId
    };
    this.users.set(userId, user);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getStore(id: string): Promise<Store | undefined> {
    return this.stores.get(id);
  }

  async getStores(): Promise<Store[]> {
    return Array.from(this.stores.values());
  }

  async createStore(insertStore: InsertStore): Promise<Store> {
    const id = randomUUID();
    const store: Store = { ...insertStore, id };
    this.stores.set(id, store);
    return store;
  }

  async getSalesData(storeId: string, date?: Date): Promise<SalesData[]> {
    return Array.from(this.salesData.values()).filter(data => {
      if (data.storeId !== storeId) return false;
      if (date) {
        const dataDate = new Date(data.date);
        return dataDate.toDateString() === date.toDateString();
      }
      return true;
    });
  }

  async createSalesData(insertSalesData: InsertSalesData): Promise<SalesData> {
    const id = randomUUID();
    const salesData: SalesData = { 
      ...insertSalesData, 
      id,
      syncedAt: new Date(),
      accuracy: insertSalesData.accuracy || "100.00"
    };
    this.salesData.set(id, salesData);
    return salesData;
  }

  async updateSalesDataAccuracy(id: string, accuracy: number): Promise<void> {
    const data = this.salesData.get(id);
    if (data) {
      data.accuracy = accuracy.toString();
      this.salesData.set(id, data);
    }
  }

  async getInventoryData(storeId: string): Promise<InventoryData[]> {
    return Array.from(this.inventoryData.values()).filter(data => data.storeId === storeId);
  }

  async createInventoryData(insertInventoryData: InsertInventoryData): Promise<InventoryData> {
    const id = randomUUID();
    const inventoryData: InventoryData = { 
      ...insertInventoryData, 
      id,
      lastUpdated: new Date()
    };
    this.inventoryData.set(id, inventoryData);
    return inventoryData;
  }

  async updateInventoryData(id: string, quantity: number): Promise<void> {
    const data = this.inventoryData.get(id);
    if (data) {
      data.quantity = quantity.toString();
      data.lastUpdated = new Date();
      this.inventoryData.set(id, data);
    }
  }

  async getPrepListItems(storeId: string): Promise<PrepListItem[]> {
    return Array.from(this.prepListItems.values()).filter(item => item.storeId === storeId);
  }

  async createPrepListItem(insertPrepListItem: InsertPrepListItem): Promise<PrepListItem> {
    const id = randomUUID();
    const prepListItem: PrepListItem = { 
      ...insertPrepListItem, 
      id,
      generatedAt: new Date(),
      completed: false
    };
    this.prepListItems.set(id, prepListItem);
    return prepListItem;
  }

  async updatePrepListItemStatus(id: string, completed: boolean): Promise<void> {
    const item = this.prepListItems.get(id);
    if (item) {
      item.completed = completed;
      this.prepListItems.set(id, item);
    }
  }

  async clearPrepList(storeId: string): Promise<void> {
    const items = Array.from(this.prepListItems.entries());
    for (const [id, item] of items) {
      if (item.storeId === storeId) {
        this.prepListItems.delete(id);
      }
    }
  }

  async getSyncOperations(limit = 10): Promise<SyncOperation[]> {
    const operations = Array.from(this.syncOperations.values())
      .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime())
      .slice(0, limit);
    return operations;
  }

  async createSyncOperation(insertSyncOperation: InsertSyncOperation): Promise<SyncOperation> {
    const id = randomUUID();
    const syncOperation: SyncOperation = { 
      ...insertSyncOperation, 
      id,
      startedAt: new Date(),
      recordsProcessed: 0,
      totalRecords: insertSyncOperation.totalRecords || 0,
      accuracy: "100.00",
      completedAt: null,
      errorMessage: null
    };
    this.syncOperations.set(id, syncOperation);
    return syncOperation;
  }

  async updateSyncOperationStatus(id: string, status: string, recordsProcessed?: number, accuracy?: number, errorMessage?: string): Promise<void> {
    const operation = this.syncOperations.get(id);
    if (operation) {
      operation.status = status;
      if (recordsProcessed !== undefined) operation.recordsProcessed = recordsProcessed;
      if (accuracy !== undefined) operation.accuracy = accuracy.toString();
      if (errorMessage !== undefined) operation.errorMessage = errorMessage;
      if (status === 'completed' || status === 'failed') {
        operation.completedAt = new Date();
      }
      this.syncOperations.set(id, operation);
    }
  }

  async getAuditLogs(limit = 20): Promise<AuditLog[]> {
    return Array.from(this.auditLogs.values())
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);
  }

  async createAuditLog(insertAuditLog: InsertAuditLog): Promise<AuditLog> {
    const id = randomUUID();
    const auditLog: AuditLog = { 
      ...insertAuditLog, 
      id,
      timestamp: new Date(),
      details: insertAuditLog.details || {}
    };
    this.auditLogs.set(id, auditLog);
    return auditLog;
  }

  async getValidationMetrics(storeId: string, date?: Date): Promise<ValidationMetric[]> {
    return Array.from(this.validationMetrics.values()).filter(metric => {
      if (metric.storeId !== storeId) return false;
      if (date) {
        const metricDate = new Date(metric.date);
        return metricDate.toDateString() === date.toDateString();
      }
      return true;
    });
  }

  async createValidationMetric(insertValidationMetric: InsertValidationMetric): Promise<ValidationMetric> {
    const id = randomUUID();
    const validationMetric: ValidationMetric = { ...insertValidationMetric, id };
    this.validationMetrics.set(id, validationMetric);
    return validationMetric;
  }
}

export const storage = new MemStorage();
