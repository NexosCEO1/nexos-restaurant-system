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
  return useQuery({
    queryKey: ["/api/dashboard/data"],
    refetchInterval: 30000, // Refresh every 30 seconds
    staleTime: 25000, // Consider data stale after 25 seconds
    retry: (failureCount, error) => {
      console.warn(`Dashboard data fetch attempt ${failureCount + 1} failed:`, error);
      return failureCount < 3;
    },
    onError: (error) => {
      console.error('Dashboard data fetch error:', error);
    }
  });
}