
import { useQuery } from '@tanstack/react-query';

async function fetchDashboardStatus() {
  const response = await fetch('/api/dashboard/status');
  if (!response.ok) {
    throw new Error('Failed to fetch dashboard status');
  }
  return response.json();
}

async function fetchSyncOperations() {
  const response = await fetch('/api/sync/operations');
  if (!response.ok) {
    throw new Error('Failed to fetch sync operations');
  }
  return response.json();
}

export function useDashboardData() {
  const statusQuery = useQuery({
    queryKey: ['dashboard', 'status'],
    queryFn: fetchDashboardStatus,
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // 1 minute
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  const syncQuery = useQuery({
    queryKey: ['sync', 'operations'],
    queryFn: fetchSyncOperations,
    staleTime: 30000, // 30 seconds
    refetchInterval: 30000, // 30 seconds
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  return {
    dashboardStatus: statusQuery.data,
    syncOperations: syncQuery.data?.operations || [],
    systemHealth: syncQuery.data?.systemHealth,
    isLoadingStatus: statusQuery.isLoading,
    isLoadingSync: syncQuery.isLoading,
    statusError: statusQuery.error,
    syncError: syncQuery.error,
    refetchStatus: statusQuery.refetch,
    refetchSync: syncQuery.refetch,
  };
}
