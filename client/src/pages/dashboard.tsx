import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { StatusCards } from "@/components/dashboard/StatusCards";
import { FoodCostAnalyticsPanel } from "@/components/dashboard/FoodCostAnalyticsPanel";
import { SyncStatusPanel } from "@/components/dashboard/SyncStatusPanel";
import { PrepListPanel } from "@/components/dashboard/PrepListPanel";
import { DataValidationPanel } from "@/components/dashboard/DataValidationPanel";
import { SchedulingPanel } from "@/components/dashboard/SchedulingPanel";
import { AdvancedSchedulingPanel } from "@/components/dashboard/AdvancedSchedulingPanel";
import { useDashboardData } from "@/hooks/useDashboardData";
import { useWebSocket } from "@/hooks/useWebSocket";

export default function Dashboard() {
  const { data: dashboardData, isLoading } = useDashboardData();
  const { isConnected } = useWebSocket();

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      
      <main className="flex-1 flex flex-col">
        <Header dashboardData={dashboardData} isConnected={isConnected} />
        
        <div className="flex-1 p-6 space-y-6">
          <StatusCards data={dashboardData} />
          
          <FoodCostAnalyticsPanel />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SyncStatusPanel />
            <PrepListPanel />
          </div>

          <SchedulingPanel />

          <AdvancedSchedulingPanel />
          
          <DataValidationPanel />
        </div>
      </main>
    </div>
  );
}
