import { useQuery } from "@tanstack/react-query";

interface DashboardData {
  toast: {
    status: string;
    accuracy: number;
    improvement: string;
  };
  rosnet: {
    status: string;
    pending: number;
    eta: string;
  };
  sales: {
    total: number;
    growth: string;
    yesterday: number;
  };
  prep: {
    accuracy: number;
    improvement: string;
  };
  validation: {
    accuracy: number;
    processed: number;
    anomalies: number;
    lastSync?: string;
  };
}

export function useDashboardData() {
  return useQuery<DashboardData>({
    queryKey: ['/api/dashboard/status'],
    refetchInterval: 30000, // Refresh every 30 seconds for real-time updates
    staleTime: 10000, // Consider data stale after 10 seconds
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}
