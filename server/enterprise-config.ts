import { Pool } from '@neondatabase/serverless';

// Enterprise-scale database configuration for 10,000+ locations
export const enterpriseConfig = {
  // Database connection pooling for massive scale
  connectionPoolConfig: {
    max: 50, // Maximum connections per pool
    min: 10, // Minimum connections per pool
    acquire: 60000, // Maximum time to wait for connection
    idle: 10000, // Time before closing idle connections
    evict: 1000, // Check for idle connections every second
  },

  // Multi-tenant data isolation
  tenantIsolation: {
    enabled: true,
    shardingStrategy: 'corporation_id', // Shard by corporation
    maxCorporationsPerShard: 100, // 100 corporations per database shard
    maxStoresPerCorporation: 500, // Support up to 500 locations per corporation
  },

  // Real-time processing configuration
  realtimeSync: {
    maxBatchSize: 1000, // Process up to 1000 records per batch
    processingInterval: 30000, // Process every 30 seconds for scale
    maxConcurrentOperations: 20, // 20 parallel sync operations
    retryAttempts: 3,
    backoffMultiplier: 2,
  },

  // AI/ML processing configuration
  aiProcessing: {
    demandForecastingEnabled: true,
    batchProcessingSize: 500, // Process 500 locations at once
    predictionInterval: 'hourly', // Generate predictions every hour
    modelUpdateFrequency: 'weekly', // Retrain models weekly
    historicalDataWindow: 90, // Use 90 days of historical data
  },

  // Vendor ordering automation
  vendorOrdering: {
    maxOrdersPerMinute: 100, // Up to 100 orders per minute
    orderingWindowStart: '02:00', // Start ordering at 2 AM EST
    orderingWindowEnd: '06:00', // End ordering at 6 AM EST
    emergencyOrderingEnabled: true,
    minimumOrderValue: 50, // Minimum $50 orders
  },

  // Performance monitoring
  monitoring: {
    logLevel: 'info',
    metricsCollection: true,
    performanceThresholds: {
      databaseQueryTimeout: 10000, // 10 second query timeout
      apiResponseTime: 2000, // 2 second API response limit
      syncOperationTimeout: 300000, // 5 minute sync timeout
    },
  },

  // Security configuration
  security: {
    encryptionEnabled: true,
    dataRetentionDays: 2555, // 7 years for compliance
    auditLoggingEnabled: true,
    accessControlEnabled: true,
    ipWhitelistingEnabled: false, // Disabled for multi-location access
  },

  // Cache configuration for performance
  caching: {
    enabled: true,
    corporationCacheTtl: 3600, // 1 hour for corporation data
    storeCacheTtl: 1800, // 30 minutes for store data
    menuCacheTtl: 86400, // 24 hours for menu data
    pricingCacheTtl: 3600, // 1 hour for pricing data
  },

  // Auto-scaling configuration
  autoScaling: {
    enabled: true,
    minInstances: 3, // Minimum 3 instances for redundancy
    maxInstances: 50, // Scale up to 50 instances
    scaleUpThreshold: 80, // Scale up at 80% CPU/memory
    scaleDownThreshold: 30, // Scale down at 30% CPU/memory
    cooldownPeriod: 300, // 5 minute cooldown between scaling events
  },
};

// Database sharding configuration for enterprise scale
export const shardingConfig = {
  shards: [
    {
      name: 'primary',
      connectionString: process.env.DATABASE_URL,
      regions: ['us-east-1', 'us-west-2'],
      maxCorporations: 100,
    },
    {
      name: 'secondary',
      connectionString: process.env.DATABASE_URL_2 || process.env.DATABASE_URL,
      regions: ['us-central-1', 'eu-west-1'],
      maxCorporations: 100,
    },
    {
      name: 'tertiary',
      connectionString: process.env.DATABASE_URL_3 || process.env.DATABASE_URL,
      regions: ['ap-southeast-1', 'ap-northeast-1'],
      maxCorporations: 100,
    },
  ],
};

// Performance optimization configuration
export const performanceConfig = {
  // Database indexing strategy
  indexes: {
    // Critical indexes for 10,000+ location queries
    corporationQueries: ['corporation_id', 'status', 'created_at'],
    storeQueries: ['store_id', 'corporation_id', 'pos_system', 'status'],
    salesQueries: ['store_id', 'date', 'source', 'synced_at'],
    inventoryQueries: ['store_id', 'last_updated', 'source'],
    syncQueries: ['operation_type', 'status', 'started_at'],
    vendorQueries: ['vendor_id', 'store_id', 'order_date', 'status'],
  },

  // Query optimization
  queryOptimization: {
    enableQueryCache: true,
    preparedStatements: true,
    connectionReuse: true,
    batchQueries: true,
    lazyLoading: true,
  },

  // Background job processing
  backgroundJobs: {
    maxConcurrentJobs: 10,
    jobRetryAttempts: 3,
    jobTimeout: 1800000, // 30 minutes
    queueMaxSize: 10000,
    processInterval: 5000, // Process jobs every 5 seconds
  },
};

// Enterprise feature flags
export const featureFlags = {
  // AI/ML features
  aiDemandForecasting: true,
  aiScheduleOptimization: true,
  aiVendorOrdering: true,
  aiWasteReduction: true,

  // Integration features
  toastIntegration: true,
  cloverIntegration: true,
  squareIntegration: true,
  trayIntegration: true,
  rosnetIntegration: true,

  // Vendor features
  performanceFoodGroupIntegration: true,
  syscoIntegration: false, // Future integration
  dicarloIntegration: false, // Future integration
  automaticOrdering: true,

  // Enterprise features
  multiTenantIsolation: true,
  enterpriseReporting: true,
  complianceTracking: true,
  auditLogging: true,
  customBranding: true,

  // Billing features
  perLocationBilling: true,
  enterprisePricing: true,
  volumeDiscounts: true,
  setupFeeWaiver: false,
};

export default enterpriseConfig;