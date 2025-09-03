
import React from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { useWebSocket } from '@/hooks/useWebSocket';
import { StatusCards } from '@/components/dashboard/StatusCards';
import { SyncStatusPanel } from '@/components/dashboard/SyncStatusPanel';
import { PrepListPanel } from '@/components/dashboard/PrepListPanel';
import { DataValidationPanel } from '@/components/dashboard/DataValidationPanel';
import { FoodCostAnalyticsPanel } from '@/components/dashboard/FoodCostAnalyticsPanel';
import { SchedulingPanel } from '@/components/dashboard/SchedulingPanel';

function Dashboard() {
  const { data: dashboardData, isLoading } = useDashboardData();
  const { connected } = useWebSocket();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">
            Real-time operations overview and system status
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-sm text-muted-foreground">
            {connected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>

      {/* Status Cards */}
      <StatusCards data={dashboardData} />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SyncStatusPanel data={dashboardData} />
        <PrepListPanel data={dashboardData} />
        <DataValidationPanel data={dashboardData} />
        <FoodCostAnalyticsPanel data={dashboardData} />
      </div>

      {/* Full Width Scheduling Panel */}
      <SchedulingPanel data={dashboardData} />
    </div>
  );
}

export default Dashboard;
