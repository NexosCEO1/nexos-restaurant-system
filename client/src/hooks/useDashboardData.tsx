import { useQuery } from '@tanstack/react-query';

export function useDashboardData() {
  return useQuery({
    queryKey: ['/api/dashboard/status'],
    queryFn: async () => {
      const response = await fetch('/api/dashboard/status');
      if (!response.ok) {
        throw new Error('Failed to fetch dashboard data');
      }
      return response.json();
    },
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // 1 minute
    retry: 3,
  });
}

export function useSyncOperations() {
  return useQuery({
    queryKey: ['/api/sync/operations'],
    queryFn: async () => {
      const response = await fetch('/api/sync/operations');
      if (!response.ok) {
        throw new Error('Failed to fetch sync operations');
      }
      return response.json();
    },
    staleTime: 15000, // 15 seconds
    refetchInterval: 30000, // 30 seconds
    retry: 3,
  });
}