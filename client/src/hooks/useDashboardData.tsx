import { useState, useEffect } from 'react';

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
  // Assuming these were part of the original /api/dashboard/data structure
  // If not, they should be removed or adjusted based on actual API responses.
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
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [statusResponse, operationsResponse] = await Promise.all([
          fetch('/api/dashboard/status').catch(err => {
            console.error('Status fetch error:', err);
            throw new Error('Failed to fetch status');
          }),
          fetch('/api/sync/operations').catch(err => {
            console.error('Operations fetch error:', err);
            throw new Error('Failed to fetch operations');
          })
        ]);

        if (!statusResponse.ok) {
          throw new Error(`Status API error: ${statusResponse.status}`);
        }

        if (!operationsResponse.ok) {
          throw new Error(`Operations API error: ${operationsResponse.status}`);
        }

        const [status, operations] = await Promise.all([
          statusResponse.json().catch(err => {
            console.error('Status JSON parse error:', err);
            throw new Error('Failed to parse status data');
          }),
          operationsResponse.json().catch(err => {
            console.error('Operations JSON parse error:', err);
            throw new Error('Failed to parse operations data');
          })
        ]);

        setData({ status, operations });
        setError(null);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
        setError(error instanceof Error ? error.message : 'Unknown error');
        setData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchData().catch(error => {
      console.error('Initial dashboard data fetch failed:', error);
    });

    // Refresh every 30 seconds
    const interval = setInterval(() => {
      fetchData().catch(error => {
        console.error('Periodic dashboard data fetch failed:', error);
      });
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  return { data, loading, error };
}