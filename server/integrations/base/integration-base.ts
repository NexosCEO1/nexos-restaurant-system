// Base integration service interface and types for all enterprise integrations
// This file contains shared interfaces and base classes without circular dependencies

// Base integration service interface
export abstract class IntegrationService {
  abstract name: string;
  abstract rateLimit: number; // requests per minute

  abstract execute(operation: string, data: any, storeId?: string): Promise<IntegrationResult>;
  abstract healthCheck(): Promise<HealthCheckResult>;
  abstract getRateLimit(): number;
}

// Type definitions for enterprise integrations
export interface IntegrationResult {
  success: boolean;
  data?: any;
  error?: string;
  dataPoints?: number;
  executionTime?: number;
}

export interface HealthCheckResult {
  healthy: boolean;
  responseTime?: number;
  errorRate?: number;
  lastError?: string;
}

export interface IntegrationActivity {
  integration: string;
  operation: string;
  storeId?: string;
  success: boolean;
  executionTime?: number;
  dataPoints?: number;
  error?: string;
  timestamp: Date;
}

export interface IntegrationHealthReport {
  overallHealth: 'healthy' | 'degraded' | 'unhealthy';
  healthyIntegrations: number;
  totalIntegrations: number;
  integrations: any[];
  lastUpdated: Date;
}

export interface BatchOperation {
  operation: string;
  data: any;
  storeId?: string;
}

export interface BatchIntegrationResult {
  integration: string;
  totalOperations: number;
  successCount: number;
  errorCount: number;
  results: any[];
  totalExecutionTime: number;
  averageExecutionTime: number;
  successRate: number;
}

export interface AuthToken {
  token: string;
  expiresAt: Date;
  refreshToken?: string;
}

export interface RateLimitStatus {
  currentRequests: number;
  maxRequests: number;
  resetTime: Date;
  canExecute: boolean;
}

// Rate limiter for enterprise-grade API protection
export class RateLimiter {
  private requests: number[] = [];
  private maxRequests: number;
  private timeWindow: number = 60000; // 1 minute

  constructor(maxRequestsPerMinute: number) {
    this.maxRequests = maxRequestsPerMinute;
  }

  canExecute(): boolean {
    const now = Date.now();
    this.requests = this.requests.filter(time => now - time < this.timeWindow);
    
    if (this.requests.length < this.maxRequests) {
      this.requests.push(now);
      return true;
    }
    
    return false;
  }

  getStatus(): RateLimitStatus {
    const now = Date.now();
    this.requests = this.requests.filter(time => now - time < this.timeWindow);
    
    return {
      currentRequests: this.requests.length,
      maxRequests: this.maxRequests,
      resetTime: new Date(now + this.timeWindow),
      canExecute: this.requests.length < this.maxRequests
    };
  }
}

// Enterprise authentication manager
export class IntegrationAuthManager {
  private authCache: Map<string, AuthToken> = new Map();

  async validateAuth(integrationName: string, storeId?: string): Promise<boolean> {
    const cacheKey = `${integrationName}_${storeId || 'global'}`;
    const cached = this.authCache.get(cacheKey);
    
    if (cached && cached.expiresAt > new Date()) {
      return true;
    }

    // In real implementation, validate against stored credentials
    // For now, assume valid if environment variables exist
    const envKey = this.getEnvKeyForIntegration(integrationName);
    return !!process.env[envKey];
  }

  private getEnvKeyForIntegration(integrationName: string): string {
    const keyMap: Record<string, string> = {
      'quickbooks': 'QUICKBOOKS_CLIENT_ID',
      'adp': 'ADP_CLIENT_ID',
      'paychex': 'PAYCHEX_API_KEY',
      'doordash': 'DOORDASH_DEVELOPER_ID',
      'ubereats': 'UBEREATS_CLIENT_ID',
      'google_analytics': 'GOOGLE_ANALYTICS_API_KEY',
      'bamboohr': 'BAMBOOHR_API_KEY',
      'pfg_enhanced': 'PFG_API_KEY'
    };
    
    return keyMap[integrationName] || `${integrationName.toUpperCase()}_API_KEY`;
  }
}