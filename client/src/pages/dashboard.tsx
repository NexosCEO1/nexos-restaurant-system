import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { FeaturesShowcase } from "@/components/showcase/FeaturesShowcase";
import { useDashboardData } from "@/hooks/useDashboardData";
import { useWebSocket } from "@/hooks/useWebSocket";
import Footer from "@/components/Footer";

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
        
        <div className="flex-1">
          <FeaturesShowcase />
        </div>
        
        <Footer />
      </main>
    </div>
  );
}
