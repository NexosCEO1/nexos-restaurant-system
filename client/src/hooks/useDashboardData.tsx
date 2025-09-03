import { useQuery, useQueryClient } from '@tanstack/react-query';

export const useDashboardData = () => {
  const queryClient = useQueryClient();

  const dashboardQuery = useQuery({
    queryKey: ['/api/dashboard/status'],
    queryFn: async () => {
      const response = await fetch('/api/dashboard/status');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    },
    staleTime: 30000,
    retry: (failureCount, error: any) => {
      console.log(`🔄 Dashboard status query retry ${failureCount}:`, error?.message || error);
      if (error?.response?.status >= 400 && error?.response?.status < 500) {
        return error?.response?.status === 408 || error?.response?.status === 429;
      }
      return failureCount < 3;
    },
  });

  const syncOperationsQuery = useQuery({
    queryKey: ['/api/sync/operations'],
    queryFn: async () => {
      const response = await fetch('/api/sync/operations');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    },
    staleTime: 15000,
    retry: (failureCount, error: any) => {
      console.log(`🔄 Sync operations query retry ${failureCount}:`, error?.message || error);
      if (error?.response?.status >= 400 && error?.response?.status < 500) {
        return error?.response?.status === 408 || error?.response?.status === 429;
      }
      return failureCount < 3;
    },
  });

  return {
    dashboardData: dashboardQuery.data,
    syncOperations: syncOperationsQuery.data,
    isLoading: dashboardQuery.isLoading || syncOperationsQuery.isLoading,
    error: dashboardQuery.error || syncOperationsQuery.error,
  };
}