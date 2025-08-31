import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, FolderSync, AlertTriangle } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function SyncStatusPanel() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: operations, isLoading } = useQuery({
    queryKey: ['/api/sync/operations'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const manualCloseMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/eod/manual"),
    onSuccess: () => {
      toast({
        title: "Manual EOD Started",
        description: "End-of-day closure has been initiated.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/sync/operations'] });
    },
    onError: () => {
      toast({
        title: "EOD Failed",
        description: "Failed to initiate end-of-day closure.",
        variant: "destructive",
      });
    },
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="text-green-600 text-sm" />;
      case "in_progress":
        return <FolderSync className="text-amber-600 text-sm animate-spin" />;
      case "failed":
        return <AlertTriangle className="text-red-600 text-sm" />;
      default:
        return <Clock className="text-blue-600 text-sm" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-50";
      case "in_progress":
        return "bg-amber-50";
      case "failed":
        return "bg-red-50";
      default:
        return "bg-muted/50";
    }
  };

  const getStatusTextColor = (status: string) => {
    switch (status) {
      case "completed":
        return "text-green-600";
      case "in_progress":
        return "text-amber-600";
      case "failed":
        return "text-red-600";
      default:
        return "text-foreground";
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <Card className="bg-card border-border" data-testid="sync-status-panel">
      <CardHeader className="border-b border-border">
        <CardTitle className="text-lg font-semibold text-foreground">Real-Time FolderSync Status</CardTitle>
        <p className="text-sm text-muted-foreground">Live data transfer monitoring</p>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading sync operations...</p>
            </div>
          ) : operations && Array.isArray(operations) && operations.length > 0 ? (
            operations.map((operation: any, index: number) => (
              <div 
                key={operation.id || index} 
                className={`flex items-center justify-between p-4 rounded-lg ${getStatusColor(operation.status)}`}
                data-testid={`sync-operation-${index}`}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                    {getStatusIcon(operation.status)}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">
                      {operation.operationType === 'sales' ? 'Sales Data Transfer' : 
                       operation.operationType === 'inventory' ? 'Inventory Update' :
                       operation.operationType === 'labor' ? 'Labor Data FolderSync' :
                       operation.operationType === 'full_sync' ? 'Full Data FolderSync' :
                       operation.operationType === 'end_of_day' ? 'End of Day Close' :
                       operation.operationType}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {operation.source} → {operation.target}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-medium ${getStatusTextColor(operation.status)}`}>
                    {operation.status === 'completed' ? 'Completed' :
                     operation.status === 'in_progress' ? 'In Progress' :
                     operation.status === 'failed' ? 'Failed' :
                     'Scheduled'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {operation.status === 'in_progress' && operation.totalRecords > 0 
                      ? `${Math.round((operation.recordsProcessed / operation.totalRecords) * 100)}% complete`
                      : formatTime(operation.startedAt || operation.completedAt)
                    }
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No sync operations yet</p>
            </div>
          )}
          
          <div className="mt-6 p-4 gradient-border rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-foreground">End-of-Day Closure</p>
                <p className="text-sm text-muted-foreground">Automated at 2:00 AM EST</p>
              </div>
              <Button 
                onClick={() => manualCloseMutation.mutate()}
                disabled={manualCloseMutation.isPending}
                className="bg-primary text-primary-foreground text-sm hover:bg-primary/90"
                data-testid="button-manual-closure"
              >
                {manualCloseMutation.isPending ? 'Processing...' : 'Manual Close'}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
