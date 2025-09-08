import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import { sql } from 'drizzle-orm';
import ws from "ws";
import * as schema from "@shared/schema";
import { enterpriseConfig, shardingConfig } from "./enterprise-config";

neonConfig.webSocketConstructor = ws;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Enterprise-scale connection pool configuration
const poolConfig = {
  connectionString: process.env.DATABASE_URL,
  max: enterpriseConfig.connectionPoolConfig.max,
  min: enterpriseConfig.connectionPoolConfig.min,
  acquire: enterpriseConfig.connectionPoolConfig.acquire,
  idle: enterpriseConfig.connectionPoolConfig.idle,
};

export const pool = new Pool(poolConfig);
export const db = drizzle({ client: pool, schema });

// Multi-shard database configuration for enterprise scale
export const shardedDatabases = shardingConfig.shards.map(shard => {
  const shardPoolConfig = {
    ...poolConfig,
    connectionString: shard.connectionString,
  };
  
  const shardPool = new Pool(shardPoolConfig);
  
  return {
    name: shard.name,
    pool: shardPool,
    db: drizzle({ client: shardPool, schema }),
    maxCorporations: shard.maxCorporations,
    regions: shard.regions,
  };
});

// Get database shard for corporation
export function getShardForCorporation(corporationId: string) {
  // Simple hash-based sharding for now
  const hash = corporationId.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0);
    return a & a;
  }, 0);
  
  const shardIndex = Math.abs(hash) % shardedDatabases.length;
  return shardedDatabases[shardIndex];
}

// Enterprise database health monitoring
export async function checkDatabaseHealth() {
  const healthChecks = await Promise.allSettled(
    shardedDatabases.map(async (shard) => {
      try {
        const result = await shard.db.execute(sql`SELECT 1 as health`);
        return {
          shard: shard.name,
          status: 'healthy',
          responseTime: Date.now(),
        };
      } catch (error: any) {
        return {
          shard: shard.name,
          status: 'unhealthy',
          error: error?.message || 'Unknown error',
        };
      }
    })
  );

  return {
    overall: healthChecks.every(check => check.status === 'fulfilled') ? 'healthy' : 'degraded',
    shards: healthChecks.map(check => check.status === 'fulfilled' ? check.value : check.reason),
    timestamp: new Date().toISOString(),
  };
}