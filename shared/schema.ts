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

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertStoreSchema = createInsertSchema(stores).omit({ id: true });
export const insertSalesDataSchema = createInsertSchema(salesData).omit({ id: true, syncedAt: true });
export const insertInventoryDataSchema = createInsertSchema(inventoryData).omit({ id: true, lastUpdated: true });
export const insertPrepListItemSchema = createInsertSchema(prepListItems).omit({ id: true, generatedAt: true });
export const insertSyncOperationSchema = createInsertSchema(syncOperations).omit({ id: true, startedAt: true });
export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({ id: true, timestamp: true });
export const insertValidationMetricSchema = createInsertSchema(validationMetrics).omit({ id: true });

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
