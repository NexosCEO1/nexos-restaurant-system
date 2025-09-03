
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
    staleTime: 30000,
    refetchInterval: 60000,
    retry: 3,
  });

  const syncQuery = useQuery({
    queryKey: ['sync', 'operations'],
    queryFn: fetchSyncOperations,
    staleTime: 30000,
    refetchInterval: 30000,
    retry: 3,
  });

  return {
    status: statusQuery.data,
    syncOperations: syncQuery.data,
    isStatusLoading: statusQuery.isLoading,
    isSyncLoading: syncQuery.isLoading,
    statusError: statusQuery.error,
    syncError: syncQuery.error,
    refetchStatus: statusQuery.refetch,
    refetchSync: syncQuery.refetch,
  };
}
