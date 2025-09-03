
import { useQuery } from '@tanstack/react-query';
import { getQueryFn } from '@/lib/queryClient';

export function useDashboardData() {
  const dashboardQuery = useQuery({
    queryKey: ['/api/dashboard/status'],
    queryFn: getQueryFn({ on401: "throw" }),
    refetchInterval: 30000,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000)
  });

  const syncQuery = useQuery({
    queryKey: ['/api/sync/operations'],
    queryFn: getQueryFn({ on401: "throw" }),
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
