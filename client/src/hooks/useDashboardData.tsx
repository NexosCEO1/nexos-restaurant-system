
import { useQuery } from '@tanstack/react-query';

async function fetchDashboardStatus() {
  try {
    const response = await fetch('/api/dashboard/status');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Dashboard status fetch error:', error);
    throw error;
  }
}

async function fetchSyncOperations() {
  try {
    const response = await fetch('/api/sync/operations');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Sync operations fetch error:', error);
    throw error;
  }
}

export function useDashboardData() {
  const dashboardQuery = useQuery({
    queryKey: ['/api/dashboard/status'],
    queryFn: fetchDashboardStatus,
    refetchInterval: 30000,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    onError: (error) => {
      console.log(`🔄 Dashboard status query retry ${attemptIndex}:`, error.message);
    }
  });

  const syncQuery = useQuery({
    queryKey: ['/api/sync/operations'],
    queryFn: fetchSyncOperations,
    refetchInterval: 15000,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    onError: (error) => {
      console.log(`🔄 Sync operations query retry ${attemptIndex}:`, error.message);
    }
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
