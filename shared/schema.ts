import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("manager"),
  storeId: text("store_id").notNull(),
});

export const stores = pgTable("stores", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  location: text("location").notNull(),
  status: text("status").notNull().default("active"),
});

export const salesData = pgTable("sales_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  storeId: text("store_id").notNull(),
  date: timestamp("date").notNull(),
  totalSales: decimal("total_sales", { precision: 10, scale: 2 }).notNull(),
  transactionCount: integer("transaction_count").notNull(),
  source: text("source").notNull(), // 'toast' or 'rosnet'
  syncedAt: timestamp("synced_at").defaultNow(),
  accuracy: decimal("accuracy", { precision: 5, scale: 2 }).default("100.00"),
});

export const inventoryData = pgTable("inventory_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  storeId: text("store_id").notNull(),
  itemName: text("item_name").notNull(),
  quantity: decimal("quantity", { precision: 10, scale: 2 }).notNull(),
  unit: text("unit").notNull(),
  lastUpdated: timestamp("last_updated").defaultNow(),
  source: text("source").notNull(),
});

export const prepListItems = pgTable("prep_list_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  storeId: text("store_id").notNull(),
  itemName: text("item_name").notNull(),
  quantity: decimal("quantity", { precision: 10, scale: 2 }).notNull(),
  unit: text("unit").notNull(),
  demandLevel: text("demand_level").notNull(), // 'low', 'medium', 'high'
  bufferPercentage: integer("buffer_percentage").notNull(),
  generatedAt: timestamp("generated_at").defaultNow(),
  completed: boolean("completed").default(false),
});

export const syncOperations = pgTable("sync_operations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  operationType: text("operation_type").notNull(), // 'sales', 'inventory', 'labor'
  source: text("source").notNull(),
  target: text("target").notNull(),
  status: text("status").notNull(), // 'pending', 'in_progress', 'completed', 'failed'
  recordsProcessed: integer("records_processed").default(0),
  totalRecords: integer("total_records").default(0),
  accuracy: decimal("accuracy", { precision: 5, scale: 2 }).default("100.00"),
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  errorMessage: text("error_message"),
});

export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  operation: text("operation").notNull(),
  source: text("source").notNull(),
  recordCount: integer("record_count").notNull(),
  status: text("status").notNull(),
  accuracy: decimal("accuracy", { precision: 5, scale: 2 }).notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
  details: jsonb("details"),
});

export const validationMetrics = pgTable("validation_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: timestamp("date").notNull(),
  totalRecords: integer("total_records").notNull(),
  validationAccuracy: decimal("validation_accuracy", { precision: 5, scale: 2 }).notNull(),
  anomaliesDetected: integer("anomalies_detected").default(0),
  storeId: text("store_id").notNull(),
});

// Employee Management Tables
export const employees = pgTable("employees", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  storeId: text("store_id").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  position: text("position").notNull(), // 'manager', 'cook', 'server', 'cashier', 'prep'
  hourlyRate: decimal("hourly_rate", { precision: 8, scale: 2 }).notNull(),
  maxHoursPerWeek: integer("max_hours_per_week").default(40),
  availability: jsonb("availability"), // JSON object with days and time ranges
  hireDate: timestamp("hire_date").notNull(),
  status: text("status").notNull().default("active"), // 'active', 'inactive', 'terminated'
  skills: text("skills").array(), // Array of skills: ['grill', 'fryer', 'pos', 'prep']
});

export const shifts = pgTable("shifts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  storeId: text("store_id").notNull(),
  employeeId: text("employee_id").notNull(),
  date: timestamp("date").notNull(),
  startTime: text("start_time").notNull(), // Format: "09:00"
  endTime: text("end_time").notNull(), // Format: "17:00"
  position: text("position").notNull(),
  status: text("status").notNull().default("scheduled"), // 'scheduled', 'completed', 'no_show', 'cancelled'
  hourlyRate: decimal("hourly_rate", { precision: 8, scale: 2 }).notNull(),
  aiGenerated: boolean("ai_generated").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const timeOffRequests = pgTable("time_off_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: text("employee_id").notNull(),
  storeId: text("store_id").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  reason: text("reason"),
  requestType: text("request_type").notNull(), // 'vacation', 'sick', 'personal', 'emergency'
  status: text("status").notNull().default("pending"), // 'pending', 'approved', 'denied'
  autoApproved: boolean("auto_approved").default(false),
  requestedAt: timestamp("requested_at").defaultNow(),
  respondedAt: timestamp("responded_at"),
});

export const shiftSwapRequests = pgTable("shift_swap_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requestorShiftId: text("requestor_shift_id").notNull(),
  targetShiftId: text("target_shift_id").notNull(),
  requestorEmployeeId: text("requestor_employee_id").notNull(),
  targetEmployeeId: text("target_employee_id").notNull(),
  storeId: text("store_id").notNull(),
  reason: text("reason"),
  status: text("status").notNull().default("pending"), // 'pending', 'approved', 'denied', 'completed'
  autoApproved: boolean("auto_approved").default(false),
  requestedAt: timestamp("requested_at").defaultNow(),
  respondedAt: timestamp("responded_at"),
});

export const laborBudgets = pgTable("labor_budgets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  storeId: text("store_id").notNull(),
  weekStarting: timestamp("week_starting").notNull(),
  totalBudget: decimal("total_budget", { precision: 10, scale: 2 }).notNull(),
  currentSpent: decimal("current_spent", { precision: 10, scale: 2 }).default("0.00"),
  positions: jsonb("positions"), // Budget breakdown by position
  createdAt: timestamp("created_at").defaultNow(),
});

export const complianceRules = pgTable("compliance_rules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  storeId: text("store_id").notNull(),
  state: text("state").notNull(),
  city: text("city"),
  ruleType: text("rule_type").notNull(), // 'break_time', 'max_hours', 'overtime', 'minor_restrictions'
  ruleData: jsonb("rule_data").notNull(), // JSON with specific rule parameters
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertStoreSchema = createInsertSchema(stores).omit({ id: true });
export const insertSalesDataSchema = createInsertSchema(salesData).omit({ id: true, syncedAt: true });
export const insertInventoryDataSchema = createInsertSchema(inventoryData).omit({ id: true, lastUpdated: true });
export const insertPrepListItemSchema = createInsertSchema(prepListItems).omit({ id: true, generatedAt: true });
export const insertSyncOperationSchema = createInsertSchema(syncOperations).omit({ id: true, startedAt: true });
export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({ id: true, timestamp: true });
export const insertValidationMetricSchema = createInsertSchema(validationMetrics).omit({ id: true });

// Employee Management Insert Schemas
export const insertEmployeeSchema = createInsertSchema(employees).omit({ id: true });
export const insertShiftSchema = createInsertSchema(shifts).omit({ id: true, createdAt: true });
export const insertTimeOffRequestSchema = createInsertSchema(timeOffRequests).omit({ id: true, requestedAt: true });
export const insertShiftSwapRequestSchema = createInsertSchema(shiftSwapRequests).omit({ id: true, requestedAt: true });
export const insertLaborBudgetSchema = createInsertSchema(laborBudgets).omit({ id: true, createdAt: true });
export const insertComplianceRuleSchema = createInsertSchema(complianceRules).omit({ id: true, createdAt: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Store = typeof stores.$inferSelect;
export type InsertStore = z.infer<typeof insertStoreSchema>;
export type SalesData = typeof salesData.$inferSelect;
export type InsertSalesData = z.infer<typeof insertSalesDataSchema>;
export type InventoryData = typeof inventoryData.$inferSelect;
export type InsertInventoryData = z.infer<typeof insertInventoryDataSchema>;
export type PrepListItem = typeof prepListItems.$inferSelect;
export type InsertPrepListItem = z.infer<typeof insertPrepListItemSchema>;
export type SyncOperation = typeof syncOperations.$inferSelect;
export type InsertSyncOperation = z.infer<typeof insertSyncOperationSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type ValidationMetric = typeof validationMetrics.$inferSelect;
export type InsertValidationMetric = z.infer<typeof insertValidationMetricSchema>;

// Employee Management Types
export type Employee = typeof employees.$inferSelect;
export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;
export type Shift = typeof shifts.$inferSelect;
export type InsertShift = z.infer<typeof insertShiftSchema>;
export type TimeOffRequest = typeof timeOffRequests.$inferSelect;
export type InsertTimeOffRequest = z.infer<typeof insertTimeOffRequestSchema>;
export type ShiftSwapRequest = typeof shiftSwapRequests.$inferSelect;
export type InsertShiftSwapRequest = z.infer<typeof insertShiftSwapRequestSchema>;
export type LaborBudget = typeof laborBudgets.$inferSelect;
export type InsertLaborBudget = z.infer<typeof insertLaborBudgetSchema>;
export type ComplianceRule = typeof complianceRules.$inferSelect;
export type InsertComplianceRule = z.infer<typeof insertComplianceRuleSchema>;
