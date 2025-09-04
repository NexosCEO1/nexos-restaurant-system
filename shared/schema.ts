import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// ===== MULTI-TENANT CORPORATION SYSTEM =====
export const corporations = pgTable("corporations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(), // e.g., "Doherty Enterprises"
  legalName: text("legal_name").notNull(), // e.g., "Doherty Enterprises, LLC"
  taxId: text("tax_id"), // EIN for billing
  billingAddress: jsonb("billing_address").notNull(),
  primaryContactName: text("primary_contact_name").notNull(),
  primaryContactEmail: text("primary_contact_email").notNull(),
  primaryContactPhone: text("primary_contact_phone"),
  totalLocations: integer("total_locations").default(0),
  status: text("status").notNull().default("active"), // 'active', 'inactive', 'suspended'
  createdAt: timestamp("created_at").defaultNow(),
});

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email"),
  name: text("name"),
  googleId: text("google_id").unique(), // Google OAuth ID
  profilePicture: text("profile_picture"), // URL to profile image
  authProvider: text("auth_provider").default("local"), // 'local', 'google', 'replit'
  role: text("role").notNull().default("manager"), // 'super_admin', 'corp_admin', 'manager', 'staff'
  storeId: text("store_id"), // Optional - null for corporate users
  corporationId: text("corporation_id"), // Links to corporation
  canAccessAllStores: boolean("can_access_all_stores").default(false), // For corporate admins
  lastLogin: timestamp("last_login"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const stores = pgTable("stores", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  corporationId: text("corporation_id").notNull(), // Links to corporation
  name: text("name").notNull(), // e.g., "IHOP #1234"
  brandName: text("brand_name"), // e.g., "IHOP", "Applebee's"
  storeNumber: text("store_number"), // e.g., "1234"
  location: text("location").notNull(),
  address: jsonb("address").notNull(), // Full address details
  phone: text("phone"),
  timezone: text("timezone").notNull().default("America/New_York"),
  posSystem: text("pos_system"), // 'toast', 'tray', 'clover', 'square'
  status: text("status").notNull().default("active"),
  openedDate: timestamp("opened_date"),
  managerName: text("manager_name"),
  managerEmail: text("manager_email"),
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
  station: text("station").notNull().default("General"), // Station-based organization: 'Grill Station', 'Prep Station', etc.
  demandLevel: text("demand_level").notNull(), // 'low', 'medium', 'high'
  bufferPercentage: integer("buffer_percentage").notNull(),
  eliminatesManualCounting: boolean("eliminates_manual_counting").default(true), // Tracks automation benefit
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
export const insertCorporationSchema = createInsertSchema(corporations).omit({ id: true, createdAt: true });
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
export type Corporation = typeof corporations.$inferSelect;
export type InsertCorporation = z.infer<typeof insertCorporationSchema>;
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

// ===== VENDOR ORDERING SYSTEM TABLES =====

// Vendor Management
export const vendors = pgTable("vendors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(), // 'PFG', 'Sysco', 'DiCarlo', etc.
  type: text("type").notNull(), // 'food_distributor', 'beverage', 'produce', 'specialty'
  apiEndpoint: text("api_endpoint"), // Vendor's ordering API endpoint
  orderingSystem: text("ordering_system").notNull(), // 'web_portal', 'api', 'edi', 'email'
  contactInfo: jsonb("contact_info"), // Phone, email, rep contact
  deliverySchedule: jsonb("delivery_schedule"), // Days and times they deliver
  minimumOrder: decimal("minimum_order", { precision: 10, scale: 2 }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Store-specific vendor credentials and settings
export const storeVendorCredentials = pgTable("store_vendor_credentials", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  storeId: text("store_id").notNull(),
  vendorId: text("vendor_id").notNull(),
  accountNumber: text("account_number"), // Store's account # with vendor
  username: text("username"), // Encrypted login credentials
  password: text("password"), // Encrypted login credentials  
  apiKey: text("api_key"), // If vendor uses API keys
  deliveryAddress: jsonb("delivery_address"),
  specialInstructions: text("special_instructions"),
  creditLimit: decimal("credit_limit", { precision: 10, scale: 2 }),
  paymentTerms: text("payment_terms"), // 'NET30', 'COD', etc.
  isActive: boolean("is_active").default(true),
  lastOrderDate: timestamp("last_order_date"),
});

// Product catalog from vendors
export const vendorProducts = pgTable("vendor_products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vendorId: text("vendor_id").notNull(),
  vendorProductId: text("vendor_product_id").notNull(), // Vendor's internal product ID
  productName: text("product_name").notNull(),
  category: text("category").notNull(), // 'protein', 'produce', 'dairy', 'dry_goods'
  packSize: text("pack_size").notNull(), // '10 lb case', '50 ct box', etc.
  unit: text("unit").notNull(), // 'case', 'each', 'pound'
  currentPrice: decimal("current_price", { precision: 10, scale: 4 }),
  lastPriceUpdate: timestamp("last_price_update").defaultNow(),
  availability: text("availability").default("in_stock"), // 'in_stock', 'limited', 'out_of_stock'
  leadTime: integer("lead_time").default(1), // Days needed for delivery
  isActive: boolean("is_active").default(true),
});

// Product mapping - connects your inventory items to vendor products
export const productMapping = pgTable("product_mapping", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  storeId: text("store_id").notNull(),
  inventoryItemName: text("inventory_item_name").notNull(), // From your inventoryData table
  vendorProductId: text("vendor_product_id").notNull(),
  conversionFactor: decimal("conversion_factor", { precision: 10, scale: 4 }).default("1.0"), // e.g., 1 case = 10 lbs
  preferredVendor: boolean("preferred_vendor").default(false), // If multiple vendors sell same item
  costPerUnit: decimal("cost_per_unit", { precision: 10, scale: 4 }),
  lastOrderQuantity: decimal("last_order_quantity", { precision: 10, scale: 2 }),
  isActive: boolean("is_active").default(true),
});

// Ordering rules and AI parameters
export const orderingRules = pgTable("ordering_rules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  storeId: text("store_id").notNull(),
  inventoryItemName: text("inventory_item_name").notNull(),
  reorderPoint: decimal("reorder_point", { precision: 10, scale: 2 }).notNull(), // When to order
  maxStock: decimal("max_stock", { precision: 10, scale: 2 }).notNull(), // Maximum to keep
  orderQuantity: decimal("order_quantity", { precision: 10, scale: 2 }).notNull(), // Standard order amount
  safetyStock: decimal("safety_stock", { precision: 10, scale: 2 }).notNull(), // Buffer stock
  leadTimeDays: integer("lead_time_days").default(1),
  orderFrequency: text("order_frequency").default("daily"), // 'daily', 'weekly', 'bi_weekly'
  seasonalAdjustment: decimal("seasonal_adjustment", { precision: 5, scale: 2 }).default("1.0"),
  autoOrderEnabled: boolean("auto_order_enabled").default(true),
  lastReviewed: timestamp("last_reviewed").defaultNow(),
});

// Vendor orders placed by the system
export const vendorOrders = pgTable("vendor_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  storeId: text("store_id").notNull(),
  vendorId: text("vendor_id").notNull(),
  orderNumber: text("order_number").unique().notNull(), // Generated order number
  vendorOrderId: text("vendor_order_id"), // Vendor's confirmation number
  orderType: text("order_type").default("automatic"), // 'automatic', 'manual', 'emergency'
  status: text("status").default("pending"), // 'pending', 'submitted', 'confirmed', 'delivered', 'cancelled'
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }),
  orderDate: timestamp("order_date").defaultNow(),
  requestedDeliveryDate: timestamp("requested_delivery_date").notNull(),
  actualDeliveryDate: timestamp("actual_delivery_date"),
  aiGenerated: boolean("ai_generated").default(true),
  triggerReason: text("trigger_reason"), // 'low_inventory', 'prep_forecast', 'manual_override'
  orderData: jsonb("order_data"), // Full order details for vendor system
  notes: text("notes"),
});

// Individual items in vendor orders
export const vendorOrderItems = pgTable("vendor_order_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: text("order_id").notNull(),
  vendorProductId: text("vendor_product_id").notNull(),
  productName: text("product_name").notNull(),
  quantityOrdered: decimal("quantity_ordered", { precision: 10, scale: 2 }).notNull(),
  quantityReceived: decimal("quantity_received", { precision: 10, scale: 2 }),
  unitPrice: decimal("unit_price", { precision: 10, scale: 4 }).notNull(),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  packSize: text("pack_size"),
  status: text("status").default("ordered"), // 'ordered', 'delivered', 'partial', 'cancelled'
});

// AI ordering predictions and analytics
export const orderingAnalytics = pgTable("ordering_analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  storeId: text("store_id").notNull(),
  date: timestamp("date").notNull(),
  totalOrdersPlaced: integer("total_orders_placed").default(0),
  totalOrderValue: decimal("total_order_value", { precision: 10, scale: 2 }).default("0.00"),
  accuracyScore: decimal("accuracy_score", { precision: 5, scale: 2 }).default("100.00"), // How accurate were predictions
  wasteReduction: decimal("waste_reduction", { precision: 5, scale: 2 }).default("0.00"), // % waste reduced
  costSavings: decimal("cost_savings", { precision: 10, scale: 2 }).default("0.00"), // $ saved vs manual
  managerTimesSaved: decimal("manager_hours_saved", { precision: 5, scale: 2 }).default("0.00"), // Hours saved
  vendorPerformance: jsonb("vendor_performance"), // Delivery times, accuracy by vendor
});

// Vendor ordering insert schemas
export const insertVendorSchema = createInsertSchema(vendors).omit({ id: true, createdAt: true });
export const insertStoreVendorCredentialSchema = createInsertSchema(storeVendorCredentials).omit({ id: true });
export const insertVendorProductSchema = createInsertSchema(vendorProducts).omit({ id: true, lastPriceUpdate: true });
export const insertProductMappingSchema = createInsertSchema(productMapping).omit({ id: true });
export const insertOrderingRuleSchema = createInsertSchema(orderingRules).omit({ id: true, lastReviewed: true });
export const insertVendorOrderSchema = createInsertSchema(vendorOrders).omit({ id: true, orderDate: true });
export const insertVendorOrderItemSchema = createInsertSchema(vendorOrderItems).omit({ id: true });
export const insertOrderingAnalyticsSchema = createInsertSchema(orderingAnalytics).omit({ id: true });

// NEXOS Billing & Subscription Management - Multi-Location
export const subscriptions = pgTable("subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  corporationId: text("corporation_id").notNull(), // Links to corporation
  storeId: text("store_id"), // Optional - specific store or null for corp-wide
  tier: text("tier").notNull(), // 'essential', 'professional', 'advanced', 'enterprise'
  pricePerLocation: decimal("price_per_location", { precision: 10, scale: 2 }).notNull(),
  locationCount: integer("location_count").notNull().default(1),
  monthlyAmount: decimal("monthly_amount", { precision: 10, scale: 2 }).notNull(),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  stripePaymentMethodId: text("stripe_payment_method_id"),
  status: text("status").notNull().default("active"), // 'active', 'past_due', 'cancelled', 'incomplete'
  startDate: timestamp("start_date").notNull().defaultNow(),
  nextBillingDate: timestamp("next_billing_date").notNull(),
  setupFee: decimal("setup_fee", { precision: 10, scale: 2 }).default("0.00"),
  setupFeePaid: boolean("setup_fee_paid").default(false),
  billingType: text("billing_type").notNull().default("per_location"), // 'per_location', 'bundled', 'custom'
});

// Individual location subscriptions for per-location billing
export const locationSubscriptions = pgTable("location_subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  subscriptionId: text("subscription_id").notNull(), // Links to main subscription
  storeId: text("store_id").notNull(), // Specific store
  tier: text("tier").notNull(),
  monthlyAmount: decimal("monthly_amount", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("active"),
  activatedAt: timestamp("activated_at").defaultNow(),
  deactivatedAt: timestamp("deactivated_at"),
});

// Invoices for each location
export const invoices = pgTable("invoices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  corporationId: text("corporation_id").notNull(),
  storeId: text("store_id"), // Specific store or null for corp invoice
  subscriptionId: text("subscription_id").notNull(),
  invoiceNumber: text("invoice_number").unique().notNull(),
  stripeInvoiceId: text("stripe_invoice_id"),
  billingPeriodStart: timestamp("billing_period_start").notNull(),
  billingPeriodEnd: timestamp("billing_period_end").notNull(),
  dueDate: timestamp("due_date").notNull(),
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  tax: decimal("tax", { precision: 10, scale: 2 }).default("0.00"),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("pending"), // 'draft', 'pending', 'paid', 'overdue', 'void'
  paidAt: timestamp("paid_at"),
  paymentMethod: text("payment_method"), // 'card', 'ach', 'wire', 'check'
  invoicePdfUrl: text("invoice_pdf_url"),
  lineItems: jsonb("line_items").notNull(), // Detailed breakdown
  createdAt: timestamp("created_at").defaultNow(),
});

export const billingEvents = pgTable("billing_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  subscriptionId: text("subscription_id").notNull(),
  eventType: text("event_type").notNull(), // 'payment_success', 'payment_failed', 'invoice_created', 'subscription_updated'
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  stripeEventId: text("stripe_event_id"),
  metadata: jsonb("metadata"),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Service agreements for legal compliance
export const serviceAgreements = pgTable("service_agreements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  subscriptionId: text("subscription_id").notNull(),
  clientName: text("client_name").notNull(),
  contactEmail: text("contact_email").notNull(),
  agreementHtml: text("agreement_html").notNull(),
  clientSignature: text("client_signature"), // Digital signature data
  executiveTitle: text("executive_title"), // Executive position/title for verification
  companyName: text("company_name"), // Company/restaurant name for verification
  clientSignedAt: timestamp("client_signed_at"),
  nexosSignedAt: timestamp("nexos_signed_at").defaultNow(),
  status: text("status").notNull().default("pending"), // 'pending', 'signed', 'executed'
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Billing insert schemas
export const insertSubscriptionSchema = createInsertSchema(subscriptions).omit({ id: true, startDate: true });
export const insertLocationSubscriptionSchema = createInsertSchema(locationSubscriptions).omit({ id: true, activatedAt: true });
export const insertInvoiceSchema = createInsertSchema(invoices).omit({ id: true, createdAt: true });
export const insertBillingEventSchema = createInsertSchema(billingEvents).omit({ id: true, timestamp: true });
export const insertServiceAgreementSchema = createInsertSchema(serviceAgreements).omit({ id: true, createdAt: true, nexosSignedAt: true });

// Billing types
export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;
export type LocationSubscription = typeof locationSubscriptions.$inferSelect;
export type InsertLocationSubscription = z.infer<typeof insertLocationSubscriptionSchema>;
export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type BillingEvent = typeof billingEvents.$inferSelect;
export type InsertBillingEvent = z.infer<typeof insertBillingEventSchema>;
export type ServiceAgreement = typeof serviceAgreements.$inferSelect;
export type InsertServiceAgreement = z.infer<typeof insertServiceAgreementSchema>;

// Vendor ordering types
export type Vendor = typeof vendors.$inferSelect;
export type InsertVendor = z.infer<typeof insertVendorSchema>;
export type StoreVendorCredential = typeof storeVendorCredentials.$inferSelect;
export type InsertStoreVendorCredential = z.infer<typeof insertStoreVendorCredentialSchema>;
export type VendorProduct = typeof vendorProducts.$inferSelect;
export type InsertVendorProduct = z.infer<typeof insertVendorProductSchema>;
export type ProductMapping = typeof productMapping.$inferSelect;
export type InsertProductMapping = z.infer<typeof insertProductMappingSchema>;
export type OrderingRule = typeof orderingRules.$inferSelect;
export type InsertOrderingRule = z.infer<typeof insertOrderingRuleSchema>;
export type VendorOrder = typeof vendorOrders.$inferSelect;
export type InsertVendorOrder = z.infer<typeof insertVendorOrderSchema>;
export type VendorOrderItem = typeof vendorOrderItems.$inferSelect;
export type InsertVendorOrderItem = z.infer<typeof insertVendorOrderItemSchema>;
export type OrderingAnalytics = typeof orderingAnalytics.$inferSelect;
export type InsertOrderingAnalytics = z.infer<typeof insertOrderingAnalyticsSchema>;

// Implementation Management System
export const implementationRequests = pgTable("implementation_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  subscriptionId: text("subscription_id").notNull(),
  storeId: text("store_id").notNull(),
  contactName: text("contact_name").notNull(),
  contactEmail: text("contact_email").notNull(),
  contactPhone: text("contact_phone"),
  status: text("status").notNull().default("requested"), // 'requested', 'credential_collection', 'testing', 'live', 'completed'
  tier: text("tier").notNull(),
  locationCount: integer("location_count").notNull(),
  preferredStartDate: timestamp("preferred_start_date"),
  actualStartDate: timestamp("actual_start_date"),
  completedDate: timestamp("completed_date"),
  nexosTeamAssigned: text("nexos_team_assigned"), // NEXOS team member handling implementation
  implementationNotes: text("implementation_notes"),
  requestedAt: timestamp("requested_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const clientCredentials = pgTable("client_credentials", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  implementationId: text("implementation_id").notNull(),
  systemType: text("system_type").notNull(), // 'toast', 'clover', 'rosnet', 'square', 'tray'
  credentialType: text("credential_type").notNull(), // 'api_key', 'username_password', 'oauth_token'
  encryptedCredentials: text("encrypted_credentials").notNull(), // Military-grade encrypted credentials
  testSuccessful: boolean("test_successful").default(false),
  lastTested: timestamp("last_tested"),
  isActive: boolean("is_active").default(true),
  submittedAt: timestamp("submitted_at").defaultNow(),
});

export const implementationSteps = pgTable("implementation_steps", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  implementationId: text("implementation_id").notNull(),
  stepName: text("step_name").notNull(), // 'credentials_received', 'toast_connected', 'rosnet_connected', 'test_sync', 'go_live'
  status: text("status").notNull().default("pending"), // 'pending', 'in_progress', 'completed', 'failed'
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  completedBy: text("completed_by"), // NEXOS team member who completed step
  notes: text("notes"),
  errorMessage: text("error_message"),
});

export const implementationNotifications = pgTable("implementation_notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  implementationId: text("implementation_id").notNull(),
  notificationType: text("notification_type").notNull(), // 'implementation_requested', 'credentials_needed', 'testing_complete', 'go_live_ready'
  sentTo: text("sent_to").notNull(), // Email address
  sentAt: timestamp("sent_at").defaultNow(),
  emailProvider: text("email_provider").default("sendgrid"),
  status: text("status").default("sent"), // 'sent', 'failed', 'bounced'
});

// Implementation insert schemas
export const insertImplementationRequestSchema = createInsertSchema(implementationRequests).omit({ id: true, requestedAt: true, updatedAt: true });
export const insertClientCredentialSchema = createInsertSchema(clientCredentials).omit({ id: true, submittedAt: true });
export const insertImplementationStepSchema = createInsertSchema(implementationSteps).omit({ id: true });
export const insertImplementationNotificationSchema = createInsertSchema(implementationNotifications).omit({ id: true, sentAt: true });

// Billing types
export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;
export type BillingEvent = typeof billingEvents.$inferSelect;
export type InsertBillingEvent = z.infer<typeof insertBillingEventSchema>;
export type ServiceAgreement = typeof serviceAgreements.$inferSelect;
export type InsertServiceAgreement = z.infer<typeof insertServiceAgreementSchema>;

// Implementation types
export type ImplementationRequest = typeof implementationRequests.$inferSelect;
export type InsertImplementationRequest = z.infer<typeof insertImplementationRequestSchema>;
export type ClientCredential = typeof clientCredentials.$inferSelect;
export type InsertClientCredential = z.infer<typeof insertClientCredentialSchema>;
export type ImplementationStep = typeof implementationSteps.$inferSelect;
export type InsertImplementationStep = z.infer<typeof insertImplementationStepSchema>;
export type ImplementationNotification = typeof implementationNotifications.$inferSelect;
export type InsertImplementationNotification = z.infer<typeof insertImplementationNotificationSchema>;
