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
  const { data, isLoading: loading, error } = useQuery({
    queryKey: ['dashboard-data'],
    queryFn: async (): Promise<DashboardData> => {
      try {
        const [statusResponse, operationsResponse] = await Promise.all([
          fetch('/api/dashboard/status'),
          fetch('/api/sync/operations')
        ]);

        if (!statusResponse.ok) {
          throw new Error(`Status API error: ${statusResponse.status}`);
        }

        if (!operationsResponse.ok) {
          throw new Error(`Operations API error: ${operationsResponse.status}`);
        }

        const [status, operations] = await Promise.all([
          statusResponse.json(),
          operationsResponse.json()
        ]);

        return { status, operations };
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
        throw error;
      }
    },
    refetchInterval: 30000, // Refresh every 30 seconds
    retry: 3,
    retryDelay: 1000,
  });

  return { 
    data, 
    loading, 
    error: error ? (error as Error).message : null 
  };
}