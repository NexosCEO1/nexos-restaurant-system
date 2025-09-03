import { useQuery } from '@tanstack/react-query';

interface DashboardData {
  status: {
    status: string;
    accuracy: number;
    improvement: string;
  };
  operations: {
    status: string;
    pending: number;
    eta: string;
  };
  sales?: {
    total: number;
    growth: string;
    yesterday: number;
  };
  prep?: {
    accuracy: number;
    improvement: string;
  };
  validation?: {
    accuracy: number;
    processed: number;
    anomalies: number;
    lastSync?: string;
  };
}

export function useDashboardData() {
  const { data: statusData, error: statusError } = useQuery({
    queryKey: ['/api/dashboard/status'],
    retry: (failureCount, error: any) => {
      console.log(`🔄 Dashboard status query retry ${failureCount}:`, error?.message);
      return failureCount < 2;
    },
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // 1 minute
    onError: (error: any) => {
      console.error('🚨 Dashboard status query error:', error);
    },
  });

  const { data: syncData, error: syncError } = useQuery({
    queryKey: ['/api/sync/operations'],
    retry: (failureCount, error: any) => {
      console.log(`🔄 Sync operations query retry ${failureCount}:`, error?.message);
      return failureCount < 2;
    },
    staleTime: 30000,
    refetchInterval: 30000, // 30 seconds for sync data
    onError: (error: any) => {
      console.error('🚨 Sync operations query error:', error);
    },
  });

  const data = (statusData && syncData) ? { status: statusData, operations: syncData } : null;
  const loading = !statusData && !syncData;
  const error = statusError ? (statusError as Error).message : syncError ? (syncError as Error).message : null;

  return { 
    data, 
    loading, 
    error
  };
}