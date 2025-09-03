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

// Assuming apiRequest is defined elsewhere and handles API calls
// declare function apiRequest(method: string, url: string, data?: any): Promise<Response>;

export const useDashboardData = () => {
  const dashboardQuery = useQuery({
    queryKey: ['/api/dashboard/status'],
    queryFn: () => apiRequest('GET', '/api/dashboard/status').then(res => res.json()),
    retry: 3,
    staleTime: 30000, // 30 seconds
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const syncOperationsQuery = useQuery({
    queryKey: ['/api/sync/operations'],
    queryFn: () => apiRequest('GET', '/api/sync/operations').then(res => res.json()),
    retry: 3,
    staleTime: 15000, // 15 seconds
    refetchInterval: 15000, // Refetch every 15 seconds
  });

  return {
    dashboardData: dashboardQuery.data,
    syncOperations: syncOperationsQuery.data,
    isLoading: dashboardQuery.isLoading || syncOperationsQuery.isLoading,
    error: dashboardQuery.error || syncOperationsQuery.error,
    refetchDashboard: dashboardQuery.refetch,
    refetchSync: syncOperationsQuery.refetch,
  };
};