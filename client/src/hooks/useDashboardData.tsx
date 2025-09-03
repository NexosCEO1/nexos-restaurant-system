
import { useQuery } from '@tanstack/react-query';

export function useDashboardData() {
  const dashboardQuery = useQuery({
    queryKey: ['dashboard-status'],
    queryFn: async () => {
      const response = await fetch('/api/dashboard/status');
      if (!response.ok) {
        throw new Error('Failed to load dashboard status');
      }
      return response.json();
    },
    refetchInterval: 30000,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000)
  });

  const syncQuery = useQuery({
    queryKey: ['sync-operations'],
    queryFn: async () => {
      const response = await fetch('/api/sync/operations');
      if (!response.ok) {
        throw new Error('Failed to load sync operations');
      }
      return response.json();
    },
    refetchInterval: 15000,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000)
  });

  return {
    data: {
      dashboard: dashboardQuery.data,
      syncOperations: syncQuery.data
    },
    isLoading: dashboardQuery.isLoading || syncQuery.isLoading,
    error: dashboardQuery.error || syncQuery.error,
    refetch: () => {
      dashboardQuery.refetch();
      syncQuery.refetch();
    }
  };
}
