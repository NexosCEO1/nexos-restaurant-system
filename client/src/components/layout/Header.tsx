
import { Bell, Search, User, CheckCircle2, AlertTriangle, Clock, X, LogOut, ChevronDown } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { StoreSwitcher } from "@/components/ui/store-switcher";
import { useStore } from "@/context/StoreContext";

interface HeaderProps {
  onLogout?: () => void;
}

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

export function Header({ onLogout }: HeaderProps) {
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const { currentStore, setCurrentStore } = useStore();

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

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setNotificationOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
        <div className="relative" ref={dropdownRef}>
          <button 
            className="relative p-2 text-muted-foreground hover:text-foreground"
            onClick={() => setNotificationOpen(!notificationOpen)}
            data-testid="button-notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
          
          {notificationOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-background border border-border rounded-md shadow-lg z-50">
              <div className="flex items-center justify-between p-4 border-b border-border">
                <h3 className="font-semibold">Notifications</h3>
                <button
                  onClick={() => setNotificationOpen(false)}
                  className="p-1 hover:bg-muted rounded"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              <div className="max-h-80 overflow-y-auto">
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
                            <span className="inline-block bg-muted text-xs px-2 py-1 rounded">
                              {operation.accuracy}% accuracy
                            </span>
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
              </div>
              
              {syncData?.systemHealth && (
                <div className="border-t border-border p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">System Status:</span>
                    <span className={`px-2 py-1 rounded text-xs ${
                      syncData.systemHealth.overall === 'healthy' 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                    }`}>
                      {syncData.systemHealth.overall}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-4">
          <StoreSwitcher 
            currentStore={currentStore}
            onStoreChange={(store) => setCurrentStore(store)}
          />
          
          <div className="relative" ref={userMenuRef}>
            <button 
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center space-x-3 hover:bg-muted/50 rounded-lg p-2 transition-colors"
              data-testid="button-user-menu"
            >
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-primary-foreground" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium">Master Admin</p>
                <p className="text-xs text-muted-foreground">
                  {currentStore ? `${currentStore.name} #${currentStore.storeNumber}` : 'NEXOS System'}
                </p>
              </div>
              {onLogout && <ChevronDown className="w-4 h-4 text-muted-foreground" />}
            </button>

            {onLogout && userMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-popover border border-border rounded-lg shadow-lg z-50">
                <div className="p-2">
                  <button
                    onClick={() => {
                      onLogout();
                      setUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm text-destructive hover:bg-destructive/10 rounded-md transition-colors"
                    data-testid="button-logout"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
