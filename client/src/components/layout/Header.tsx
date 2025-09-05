
import { Bell, Search, User, CheckCircle2, AlertTriangle, Clock, X } from "lucide-react";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

interface HeaderProps {}

interface SyncOperation {
  id: string;
  operationType: string;
  source: string;
  target: string;
  status: string;
  recordsProcessed: number;
  accuracy: string;
  startedAt: string;
  completedAt: string;
  errorMessage?: string;
}

interface NotificationData {
  operations: SyncOperation[];
  systemHealth: {
    toast: boolean;
    rosnet: boolean;
    overall: string;
  };
}

export function Header({}: HeaderProps) {
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const { data: syncData } = useQuery<NotificationData>({
    queryKey: ['/api/sync/operations'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  useEffect(() => {
    if (syncData?.operations) {
      // Count recent completed operations as notifications
      const recentOps = syncData.operations.filter(op => {
        const completedTime = new Date(op.completedAt).getTime();
        const now = Date.now();
        const fiveMinutesAgo = now - (5 * 60 * 1000);
        return completedTime > fiveMinutesAgo;
      });
      setUnreadCount(recentOps.length);
    }
  }, [syncData]);

  const getOperationIcon = (operation: SyncOperation) => {
    if (operation.status === 'completed') {
      return <CheckCircle2 className="w-4 h-4 text-green-500" />;
    } else if (operation.status === 'failed') {
      return <AlertTriangle className="w-4 h-4 text-red-500" />;
    } else {
      return <Clock className="w-4 h-4 text-yellow-500" />;
    }
  };

  const formatOperationType = (type: string) => {
    return type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <header className="h-16 bg-background border-b border-border flex items-center justify-between px-6">
      <div className="flex items-center space-x-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search..."
            className="pl-10 pr-4 py-2 bg-muted border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary w-80"
          />
        </div>
      </div>
      
      <div className="flex items-center space-x-4">
        <Popover open={notificationOpen} onOpenChange={setNotificationOpen}>
          <PopoverTrigger asChild>
            <Button 
              variant="ghost" 
              size="sm" 
              className="relative p-2 text-muted-foreground hover:text-foreground"
              data-testid="button-notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <Badge 
                  variant="destructive" 
                  className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-0" align="end">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="font-semibold">Notifications</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setNotificationOpen(false)}
                className="h-6 w-6 p-0"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <ScrollArea className="h-80">
              {syncData?.operations && syncData.operations.length > 0 ? (
                <div className="space-y-2 p-4">
                  {syncData.operations.slice(0, 10).map((operation) => (
                    <div key={operation.id} className="flex items-start space-x-3 p-2 rounded-lg hover:bg-muted">
                      {getOperationIcon(operation)}
                      <div className="flex-1 space-y-1">
                        <p className="text-sm font-medium">
                          {formatOperationType(operation.operationType)} Sync
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {operation.source.toUpperCase()} → {operation.target.toUpperCase()}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">
                            {operation.recordsProcessed} records
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatTime(operation.completedAt)}
                          </span>
                        </div>
                        {operation.accuracy && (
                          <Badge variant="outline" className="text-xs">
                            {operation.accuracy}% accuracy
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground">
                  <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No recent notifications</p>
                </div>
              )}
            </ScrollArea>
            {syncData?.systemHealth && (
              <div className="border-t p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">System Status:</span>
                  <Badge 
                    variant={syncData.systemHealth.overall === 'healthy' ? 'default' : 'destructive'}
                    className="text-xs"
                  >
                    {syncData.systemHealth.overall}
                  </Badge>
                </div>
              </div>
            )}
          </PopoverContent>
        </Popover>
        
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-primary-foreground" />
          </div>
          <div>
            <p className="text-sm font-medium">Manager</p>
            <p className="text-xs text-muted-foreground">Store #1247</p>
          </div>
        </div>
      </div>
    </header>
  );
}
