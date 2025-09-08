// NEXOS Enterprise Integration Hub - Universal Platform Connector
// Manages all third-party integrations for 10,000+ restaurant locations

import {
  IntegrationService,
  IntegrationResult,
  IntegrationActivity,
  IntegrationHealthReport,
  BatchOperation,
  BatchIntegrationResult,
  RateLimiter,
  IntegrationAuthManager
} from './base/integration-base';

export class EnterpriseIntegrationHub {
  private integrations: Map<string, IntegrationService> = new Map();
  private rateLimiters: Map<string, RateLimiter> = new Map();
  private authManager: IntegrationAuthManager;

  constructor() {
    this.authManager = new IntegrationAuthManager();
    console.log('🚀 Enterprise Integration Hub: INITIALIZED');
    console.log('🔗 Universal Platform Connector: ACTIVE');
    console.log('📈 Scalable to 10,000+ locations worldwide');
    // Integrations will be initialized lazily when first accessed
  }

  private async ensureIntegrationLoaded(integrationName: string): Promise<void> {
    if (this.integrations.has(integrationName)) {
      return; // Already loaded
    }

    try {
      let integrationClass: any;
      
      // Lazy load specific integrations only when needed
      switch (integrationName) {
        case 'quickbooks':
          const { QuickBooksIntegration } = await import('./financial/quickbooks-integration');
          integrationClass = QuickBooksIntegration;
          break;
        default:
          throw new Error(`Integration '${integrationName}' not available`);
      }

      const service = new integrationClass();
      this.registerIntegration(integrationName, service);
      console.log(`✅ Lazy loaded integration: ${integrationName}`);
    } catch (error) {
      console.error(`❌ Failed to load integration '${integrationName}':`, error instanceof Error ? error.message : error);
      throw error;
    }
  }

  private registerIntegration(name: string, service: IntegrationService) {
    this.integrations.set(name, service);
    this.rateLimiters.set(name, new RateLimiter(service.getRateLimit()));
  }

  // Execute integration operations with enterprise-grade reliability
  async executeIntegration(
    integrationName: string, 
    operation: string, 
    data: any, 
    storeId?: string
  ): Promise<IntegrationResult> {
    try {
      // Ensure integration is loaded before using it
      await this.ensureIntegrationLoaded(integrationName);
      
      const integration = this.integrations.get(integrationName);
      if (!integration) {
        throw new Error(`Integration '${integrationName}' not found after loading`);
      }

      // Rate limiting protection
      const rateLimiter = this.rateLimiters.get(integrationName);
      if (!rateLimiter?.canExecute()) {
        throw new Error(`Rate limit exceeded for ${integrationName}`);
      }

      // Authentication verification
      const authValid = await this.authManager.validateAuth(integrationName, storeId);
      if (!authValid) {
        throw new Error(`Authentication failed for ${integrationName}`);
      }

      // Execute integration operation
      const startTime = Date.now();
      const result = await integration.execute(operation, data, storeId);
      const executionTime = Date.now() - startTime;

      // Log integration activity for enterprise monitoring
      await this.logIntegrationActivity({
        integration: integrationName,
        operation,
        storeId,
        success: result.success,
        executionTime,
        dataPoints: result.dataPoints || 0,
        timestamp: new Date()
      });

      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error(`Integration ${integrationName} failed:`, errorMessage);
      
      // Log integration failure with proper error handling
      try {
        await this.logIntegrationActivity({
          integration: integrationName,
          operation,
          storeId,
          success: false,
          error: errorMessage,
          timestamp: new Date()
        });
      } catch (logError) {
        console.error('Failed to log integration activity:', logError instanceof Error ? logError.message : logError);
      }

      // Return error response instead of throwing to prevent unhandled rejections
      return {
        success: false,
        error: errorMessage,
        executionTime: Date.now() - 1000 // Rough estimate
      };
    }
  }

  // Get integration health status for enterprise monitoring
  async getIntegrationHealth(): Promise<IntegrationHealthReport> {
    const healthChecks = [];

    for (const [name, integration] of Array.from(this.integrations.entries())) {
      try {
        const health = await integration.healthCheck();
        healthChecks.push({
          name,
          status: health.healthy ? 'healthy' : 'unhealthy',
          lastCheck: new Date(),
          responseTime: health.responseTime,
          errorRate: health.errorRate || 0,
          rateLimitStatus: this.rateLimiters.get(name)?.getStatus()
        });
      } catch (error) {
        healthChecks.push({
          name,
          status: 'error',
          lastCheck: new Date(),
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    const healthyCount = healthChecks.filter(h => h.status === 'healthy').length;
    const totalCount = healthChecks.length;

    return {
      overallHealth: healthyCount === totalCount ? 'healthy' : 'degraded',
      healthyIntegrations: healthyCount,
      totalIntegrations: totalCount,
      integrations: healthChecks,
      lastUpdated: new Date()
    };
  }

  // Enterprise batch operations for massive scale
  async executeBatchIntegration(
    integrationName: string,
    operations: BatchOperation[]
  ): Promise<BatchIntegrationResult> {
    const integration = this.integrations.get(integrationName);
    if (!integration) {
      throw new Error(`Integration '${integrationName}' not found`);
    }

    const results = [];
    const startTime = Date.now();
    let successCount = 0;
    let errorCount = 0;

    for (const operation of operations) {
      try {
        const result = await this.executeIntegration(
          integrationName, 
          operation.operation, 
          operation.data, 
          operation.storeId
        );
        results.push({ ...operation, result, success: true });
        successCount++;
      } catch (error) {
        results.push({ ...operation, error: error instanceof Error ? error.message : 'Unknown error', success: false });
        errorCount++;
      }
    }

    const totalTime = Date.now() - startTime;

    return {
      integration: integrationName,
      totalOperations: operations.length,
      successCount,
      errorCount,
      results,
      totalExecutionTime: totalTime,
      averageExecutionTime: totalTime / operations.length,
      successRate: (successCount / operations.length) * 100
    };
  }

  private async logIntegrationActivity(activity: IntegrationActivity) {
    // Log to enterprise monitoring system
    console.log(`🔗 Integration Activity: ${activity.integration} - ${activity.operation} - ${activity.success ? 'SUCCESS' : 'FAILED'}`);
    
    // In a real implementation, this would log to your monitoring/analytics system
    // Examples: DataDog, New Relic, CloudWatch, etc.
  }
}


// Lazy import functions to prevent circular dependencies and startup crashes
const getQuickBooksIntegration = async () => {
  const { QuickBooksIntegration } = await import('./financial/quickbooks-integration');
  return QuickBooksIntegration;
};

export default EnterpriseIntegrationHub;