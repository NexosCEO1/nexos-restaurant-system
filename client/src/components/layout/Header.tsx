import { Button } from "@/components/ui/button";
import { FolderSync } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface HeaderProps {
  dashboardData?: any;
  isConnected: boolean;
}

export function Header({ dashboardData, isConnected }: HeaderProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const manualSyncMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/sync/manual"),
    onSuccess: () => {
      toast({
        title: "Manual FolderSync Started",
        description: "Data synchronization has been initiated.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/status'] });
    },
    onError: (error) => {
      toast({
        title: "FolderSync Failed",
        description: "Failed to initiate manual sync. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleManualSync = () => {
    manualSyncMutation.mutate();
  };

  const getLastSyncTime = () => {
    if (dashboardData?.validation?.lastSync) {
      return dashboardData.validation.lastSync;
    }
    return "2 minutes ago";
  };

  return (
    <header className="bg-card border-b border-border px-6 py-4" data-testid="header">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Operations Dashboard</h2>
          <p className="text-muted-foreground">Real-time data bridge feeding Toast POS data into Rosnet</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div 
              className={`w-3 h-3 rounded-full ${isConnected ? 'status-online' : 'status-error'}`}
              data-testid="connection-indicator"
            />
            <span className="text-sm text-muted-foreground">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Last FolderSync</p>
            <p className="text-sm font-medium text-foreground" data-testid="last-sync-time">
              {getLastSyncTime()}
            </p>
          </div>
          <Button 
            onClick={handleManualSync}
            disabled={manualSyncMutation.isPending}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            data-testid="button-manual-sync"
          >
            <FolderSync className={`mr-2 h-4 w-4 ${manualSyncMutation.isPending ? 'animate-spin' : ''}`} />
            {manualSyncMutation.isPending ? 'Syncing...' : 'Manual FolderSync'}
          </Button>
        </div>
      </div>
    </header>
  );
}
