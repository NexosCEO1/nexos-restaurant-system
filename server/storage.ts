import { type User, type InsertUser, type Store, type InsertStore, type SalesData, type InsertSalesData, type InventoryData, type InsertInventoryData, type PrepListItem, type InsertPrepListItem, type SyncOperation, type InsertSyncOperation, type AuditLog, type InsertAuditLog, type ValidationMetric, type InsertValidationMetric, type Employee, type InsertEmployee, type Shift, type InsertShift, type TimeOffRequest, type InsertTimeOffRequest, type ShiftSwapRequest, type InsertShiftSwapRequest, type LaborBudget, type InsertLaborBudget, type ComplianceRule, type InsertComplianceRule } from "@shared/schema";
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
  private employees: Map<string, Employee>;
  private shifts: Map<string, Shift>;
  private timeOffRequests: Map<string, TimeOffRequest>;
  private shiftSwapRequests: Map<string, ShiftSwapRequest>;
  private laborBudgets: Map<string, LaborBudget>;
  private complianceRules: Map<string, ComplianceRule>;

  constructor() {
    this.users = new Map();
    this.stores = new Map();
    this.salesData = new Map();
    this.inventoryData = new Map();
    this.prepListItems = new Map();
    this.syncOperations = new Map();
    this.auditLogs = new Map();
    this.validationMetrics = new Map();
    this.employees = new Map();
    this.shifts = new Map();
    this.timeOffRequests = new Map();
    this.shiftSwapRequests = new Map();
    this.laborBudgets = new Map();
    this.complianceRules = new Map();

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

  // Employee management methods
  async getEmployee(id: string): Promise<Employee | undefined> {
    return this.employees.get(id);
  }

  async getEmployeesByStore(storeId: string): Promise<Employee[]> {
    return Array.from(this.employees.values()).filter(emp => emp.storeId === storeId);
  }

  async createEmployee(insertEmployee: InsertEmployee): Promise<Employee> {
    const id = randomUUID();
    const employee: Employee = { ...insertEmployee, id };
    this.employees.set(id, employee);
    return employee;
  }

  async updateEmployee(id: string, updates: Partial<Employee>): Promise<void> {
    const employee = this.employees.get(id);
    if (employee) {
      this.employees.set(id, { ...employee, ...updates });
    }
  }

  // Shift management methods
  async getShift(id: string): Promise<Shift | undefined> {
    return this.shifts.get(id);
  }

  async getShiftsByStore(storeId: string, date?: Date): Promise<Shift[]> {
    return Array.from(this.shifts.values()).filter(shift => {
      if (shift.storeId !== storeId) return false;
      if (date) {
        const shiftDate = new Date(shift.date);
        return shiftDate.toDateString() === date.toDateString();
      }
      return true;
    });
  }

  async getShiftsByStoreAndWeek(storeId: string, weekStarting: Date): Promise<Shift[]> {
    const weekEnd = new Date(weekStarting);
    weekEnd.setDate(weekEnd.getDate() + 7);
    
    return Array.from(this.shifts.values()).filter(shift => {
      if (shift.storeId !== storeId) return false;
      const shiftDate = new Date(shift.date);
      return shiftDate >= weekStarting && shiftDate < weekEnd;
    });
  }

  async createShift(insertShift: InsertShift): Promise<Shift> {
    const id = randomUUID();
    const shift: Shift = { 
      ...insertShift, 
      id,
      createdAt: new Date()
    };
    this.shifts.set(id, shift);
    return shift;
  }

  async updateShift(id: string, updates: Partial<Shift>): Promise<void> {
    const shift = this.shifts.get(id);
    if (shift) {
      this.shifts.set(id, { ...shift, ...updates });
    }
  }

  // Time off request methods
  async getTimeOffRequest(id: string): Promise<TimeOffRequest | undefined> {
    return this.timeOffRequests.get(id);
  }

  async getTimeOffRequestsByStore(storeId: string): Promise<TimeOffRequest[]> {
    return Array.from(this.timeOffRequests.values()).filter(req => req.storeId === storeId);
  }

  async createTimeOffRequest(insertTimeOffRequest: InsertTimeOffRequest): Promise<TimeOffRequest> {
    const id = randomUUID();
    const request: TimeOffRequest = { 
      ...insertTimeOffRequest, 
      id,
      requestedAt: new Date()
    };
    this.timeOffRequests.set(id, request);
    return request;
  }

  async updateTimeOffRequest(id: string, updates: Partial<TimeOffRequest>): Promise<void> {
    const request = this.timeOffRequests.get(id);
    if (request) {
      this.timeOffRequests.set(id, { ...request, ...updates });
    }
  }

  // Shift swap request methods
  async getShiftSwapRequest(id: string): Promise<ShiftSwapRequest | undefined> {
    return this.shiftSwapRequests.get(id);
  }

  async getShiftSwapRequestsByStore(storeId: string): Promise<ShiftSwapRequest[]> {
    return Array.from(this.shiftSwapRequests.values()).filter(req => req.storeId === storeId);
  }

  async createShiftSwapRequest(insertShiftSwapRequest: InsertShiftSwapRequest): Promise<ShiftSwapRequest> {
    const id = randomUUID();
    const request: ShiftSwapRequest = { 
      ...insertShiftSwapRequest, 
      id,
      requestedAt: new Date()
    };
    this.shiftSwapRequests.set(id, request);
    return request;
  }

  async updateShiftSwapRequest(id: string, updates: Partial<ShiftSwapRequest>): Promise<void> {
    const request = this.shiftSwapRequests.get(id);
    if (request) {
      this.shiftSwapRequests.set(id, { ...request, ...updates });
    }
  }

  // Labor budget methods
  async getLaborBudget(storeId: string, weekStarting: Date): Promise<LaborBudget | undefined> {
    return Array.from(this.laborBudgets.values()).find(budget => 
      budget.storeId === storeId && 
      new Date(budget.weekStarting).toDateString() === weekStarting.toDateString()
    );
  }

  async createLaborBudget(insertLaborBudget: InsertLaborBudget): Promise<LaborBudget> {
    const id = randomUUID();
    const budget: LaborBudget = { 
      ...insertLaborBudget, 
      id,
      createdAt: new Date()
    };
    this.laborBudgets.set(id, budget);
    return budget;
  }

  async updateLaborBudget(id: string, updates: Partial<LaborBudget>): Promise<void> {
    const budget = this.laborBudgets.get(id);
    if (budget) {
      this.laborBudgets.set(id, { ...budget, ...updates });
    }
  }

  // Compliance rules methods
  async getComplianceRules(storeId: string): Promise<ComplianceRule[]> {
    return Array.from(this.complianceRules.values()).filter(rule => 
      rule.storeId === storeId && rule.isActive
    );
  }

  async createComplianceRule(insertComplianceRule: InsertComplianceRule): Promise<ComplianceRule> {
    const id = randomUUID();
    const rule: ComplianceRule = { 
      ...insertComplianceRule, 
      id,
      createdAt: new Date()
    };
    this.complianceRules.set(id, rule);
    return rule;
  }

  async updateComplianceRule(id: string, updates: Partial<ComplianceRule>): Promise<void> {
    const rule = this.complianceRules.get(id);
    if (rule) {
      this.complianceRules.set(id, { ...rule, ...updates });
    }
  }

  // Sales history for AI predictions
  async getSalesHistory(storeId: string, days: number): Promise<SalesData[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return Array.from(this.salesData.values())
      .filter(data => 
        data.storeId === storeId && 
        new Date(data.date) >= cutoffDate
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }
}

export const storage = new MemStorage();
