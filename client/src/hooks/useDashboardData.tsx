
import { useQuery } from '@tanstack/react-query';

export function useDashboardData() {
  const dashboardQuery = useQuery({
    queryKey: ['/api/dashboard/status'],
    queryFn: async () => {
      const response = await fetch('/api/dashboard/status');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    },
    refetchInterval: 30000,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  const syncQuery = useQuery({
    queryKey: ['/api/sync/operations'],
    queryFn: async () => {
      const response = await fetch('/api/sync/operations');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    },
    refetchInterval: 30000,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  return {
    dashboardData: dashboardQuery.data,
    syncOperations: syncQuery.data,
    isLoading: dashboardQuery.isLoading || syncQuery.isLoading,
    error: dashboardQuery.error || syncQuery.error,
  };
}
