import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  Shield, 
  Users, 
  Building2, 
  Server, 
  Activity, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Plus,
  Settings,
  Eye,
  BarChart3,
  Globe,
  Database,
  Zap,
  CreditCard,
  Package,
  Smartphone,
  Wifi,
  TrendingUp,
  Clock,
  MapPin,
  Filter,
  Search,
  Download,
  DollarSign,
  Calendar,
  Trash2,
  AlertCircle
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface NetworkStats {
  totalCorporations: number;
  totalStores: number;
  totalIntegrations: number;
  systemHealth: 'healthy' | 'warning' | 'critical';
  totalRevenue: number;
  monthlyGrowth: number;
}

interface Corporation {
  id: string;
  name: string;
  storeCount: number;
  revenue: number;
  status: 'active' | 'inactive' | 'trial';
  lastSync: string;
  integrations: string[];
}

interface Integration {
  id: string;
  name: string;
  type: 'pos' | 'vendor' | 'payment' | 'software';
  status: 'active' | 'inactive' | 'pending';
  clients: number;
  version: string;
  lastUpdate: string;
}

interface SystemAlert {
  id: string;
  level: 'info' | 'warning' | 'error';
  message: string;
  timestamp: string;
  source: string;
}

interface SubscriptionData {
  id: string;
  corporationId: string;
  corporationName: string;
  tier: string;
  monthlyAmount: number;
  locationCount: number;
  status: 'active' | 'past_due' | 'cancelled';
  startDate: string;
  nextBillingDate: string;
  stores: Store[];
}

interface Store {
  id: string;
  name: string;
  location: string;
  status: 'active' | 'cancelled';
  activatedAt: string;
  contractStartDate: string;
  monthsActive: number;
  canCancel: boolean;
}

export default function MasterAdmin() {
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  
  // Debug function to track tab changes
  const handleTabChange = (value: string) => {
    console.log('🔍 MasterAdmin: Tab changing to:', value);
    console.log('🔍 MasterAdmin: Current activeTab:', activeTab);
    setActiveTab(value);
  };
  
  // Debug effect to track state changes
  React.useEffect(() => {
    console.log('🔍 MasterAdmin: Component mounted, activeTab:', activeTab);
  }, []);
  
  React.useEffect(() => {
    console.log('🔍 MasterAdmin: activeTab state updated to:', activeTab);
  }, [activeTab]);

  // Network Overview Query
  const { data: networkStats } = useQuery<NetworkStats>({
    queryKey: ['/api/admin/network-stats'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Corporations Query
  const { data: corporations } = useQuery<Corporation[]>({
    queryKey: ['/api/admin/corporations'],
    refetchInterval: 60000,
  });

  // Integrations Query
  const { data: integrations } = useQuery<Integration[]>({
    queryKey: ['/api/admin/integrations'],
    refetchInterval: 60000,
  });

  // System Alerts Query
  const { data: alerts } = useQuery<SystemAlert[]>({
    queryKey: ['/api/admin/alerts'],
    refetchInterval: 15000,
  });

  // Mock data for development
  const mockNetworkStats: NetworkStats = {
    totalCorporations: 12,
    totalStores: 247,
    totalIntegrations: 8,
    systemHealth: 'healthy',
    totalRevenue: 2150000,
    monthlyGrowth: 23.5
  };

  const mockCorporations: Corporation[] = [
    {
      id: '1',
      name: 'Doherty Group',
      storeCount: 132,
      revenue: 1250000,
      status: 'active',
      lastSync: '2025-09-05T03:05:47.823Z',
      integrations: ['Toast POS', 'Rosnet', 'Sysco', 'US Foods']
    },
    {
      id: '2', 
      name: 'Restaurant Holdings Inc',
      storeCount: 89,
      revenue: 680000,
      status: 'active',
      lastSync: '2025-09-05T03:04:12.456Z',
      integrations: ['Vitabyte POS', 'Rosnet', 'Food King']
    },
    {
      id: '3',
      name: 'Urban Dining Group',
      storeCount: 26,
      revenue: 220000,
      status: 'trial',
      lastSync: '2025-09-05T02:58:33.789Z',
      integrations: ['Square POS', 'Rosnet']
    }
  ];

  const mockIntegrations: Integration[] = [
    { id: '1', name: 'Toast POS', type: 'pos', status: 'active', clients: 5, version: '2.1.4', lastUpdate: '2025-09-01' },
    { id: '2', name: 'Clover POS', type: 'pos', status: 'active', clients: 3, version: '1.8.2', lastUpdate: '2025-08-28' },
    { id: '3', name: 'Square POS', type: 'pos', status: 'active', clients: 2, version: '3.0.1', lastUpdate: '2025-09-03' },
    { id: '4', name: 'Vitabyte POS', type: 'pos', status: 'active', clients: 4, version: '1.2.8', lastUpdate: '2025-09-05' },
    { id: '5', name: 'Rosnet', type: 'software', status: 'active', clients: 10, version: '4.2.1', lastUpdate: '2025-09-02' },
    { id: '6', name: 'Sysco', type: 'vendor', status: 'active', clients: 8, version: '1.5.3', lastUpdate: '2025-08-30' },
    { id: '7', name: 'US Foods', type: 'vendor', status: 'active', clients: 6, version: '2.0.7', lastUpdate: '2025-09-01' },
    { id: '8', name: 'Stripe', type: 'payment', status: 'active', clients: 12, version: '5.1.2', lastUpdate: '2025-09-04' },
    { id: '9', name: 'PayPal', type: 'payment', status: 'pending', clients: 0, version: '3.2.0', lastUpdate: '2025-09-05' }
  ];

  const mockAlerts: SystemAlert[] = [
    {
      id: '1',
      level: 'warning',
      message: 'High sync latency detected for Toast POS integration',
      timestamp: '2025-09-05T03:02:15.123Z',
      source: 'Toast POS Monitor'
    },
    {
      id: '2',
      level: 'info',
      message: 'New vendor integration (Performance Foodservice) pending approval',
      timestamp: '2025-09-05T02:45:33.789Z',
      source: 'Integration Manager'
    },
    {
      id: '3',
      level: 'error',
      message: 'Failed sync for Urban Dining Group - Store #4521',
      timestamp: '2025-09-05T02:12:08.456Z',
      source: 'Sync Service'
    }
  ];

  const stats = networkStats || mockNetworkStats;
  const corpList = corporations || mockCorporations;
  const integrationList = integrations || mockIntegrations;
  const alertList = alerts || mockAlerts;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
      case 'healthy':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'error':
      case 'critical':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getIntegrationIcon = (type: string) => {
    switch (type) {
      case 'pos':
        return <Smartphone className="w-4 h-4" />;
      case 'vendor':
        return <Package className="w-4 h-4" />;
      case 'payment':
        return <CreditCard className="w-4 h-4" />;
      case 'software':
        return <Database className="w-4 h-4" />;
      default:
        return <Wifi className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6" data-testid="master-admin-dashboard">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Shield className="w-8 h-8 text-primary" />
            Master Admin Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Complete NEXOS Network Control Center
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
          <Button size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Add Integration
          </Button>
        </div>
      </div>

      {/* Network Health Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Corporations</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCorporations}</div>
            <p className="text-xs text-muted-foreground">
              +2 new this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Stores</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalStores}</div>
            <p className="text-xs text-muted-foreground">
              +15 new this week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {getStatusIcon(stats.systemHealth)}
              <span className="text-2xl font-bold capitalize">{stats.systemHealth}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              99.7% uptime
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Growth</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{stats.monthlyGrowth}%</div>
            <p className="text-xs text-muted-foreground">
              Revenue growth
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger 
            value="overview" 
            onClick={() => console.log('🔍 TabsTrigger clicked: overview')}
          >
            Network Overview
          </TabsTrigger>
          <TabsTrigger 
            value="corporations"
            onClick={() => console.log('🔍 TabsTrigger clicked: corporations')}
          >
            Corporations
          </TabsTrigger>
          <TabsTrigger 
            value="subscriptions"
            onClick={() => console.log('🔍 TabsTrigger clicked: subscriptions')}
          >
            Subscriptions
          </TabsTrigger>
          <TabsTrigger 
            value="integrations"
            onClick={() => console.log('🔍 TabsTrigger clicked: integrations')}
          >
            Integrations
          </TabsTrigger>
          <TabsTrigger 
            value="monitoring"
            onClick={() => console.log('🔍 TabsTrigger clicked: monitoring')}
          >
            System Monitoring
          </TabsTrigger>
        </TabsList>

        {/* Network Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Alerts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  System Alerts
                </CardTitle>
                <CardDescription>
                  Latest system notifications and warnings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {alertList.slice(0, 5).map((alert) => (
                    <div key={alert.id} className="flex items-start gap-3 p-3 rounded-lg border">
                      {getStatusIcon(alert.level)}
                      <div className="flex-1">
                        <p className="text-sm font-medium">{alert.message}</p>
                        <p className="text-xs text-muted-foreground">
                          {alert.source} • {new Date(alert.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Top Performing Corporations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Top Performers
                </CardTitle>
                <CardDescription>
                  Highest revenue corporations this month
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {corpList.sort((a, b) => b.revenue - a.revenue).slice(0, 5).map((corp) => (
                    <div key={corp.id} className="flex items-center justify-between p-3 rounded-lg border">
                      <div>
                        <p className="font-medium">{corp.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {corp.storeCount} stores
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">${corp.revenue.toLocaleString()}</p>
                        <Badge variant={corp.status === 'active' ? 'default' : 'secondary'}>
                          {corp.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Corporations Tab */}
        <TabsContent value="corporations" className="space-y-4">
          <div className="flex gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search corporations..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="trial">Trial</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4">
            {corpList.map((corp) => (
              <Card key={corp.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{corp.name}</CardTitle>
                      <CardDescription>
                        {corp.storeCount} stores • Last sync: {new Date(corp.lastSync).toLocaleString()}
                      </CardDescription>
                    </div>
                    <Badge variant={corp.status === 'active' ? 'default' : corp.status === 'trial' ? 'secondary' : 'destructive'}>
                      {corp.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-2">
                      {corp.integrations.map((integration) => (
                        <Badge key={integration} variant="outline">
                          {integration}
                        </Badge>
                      ))}
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold">${corp.revenue.toLocaleString()}</p>
                      <p className="text-sm text-muted-foreground">Monthly Revenue</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Subscriptions Tab - Admin Only */}
        <TabsContent value="subscriptions" className="space-y-4">
          <SubscriptionManagement />
        </TabsContent>

        {/* Integrations Tab */}
        <TabsContent value="integrations" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {integrationList.map((integration) => (
              <Card key={integration.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getIntegrationIcon(integration.type)}
                      <CardTitle className="text-base">{integration.name}</CardTitle>
                    </div>
                    {getStatusIcon(integration.status)}
                  </div>
                  <CardDescription>
                    {integration.type.toUpperCase()} • v{integration.version}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Active Clients:</span>
                      <span className="font-medium">{integration.clients}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Last Update:</span>
                      <span className="font-medium">{integration.lastUpdate}</span>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button size="sm" variant="outline">
                      <Settings className="w-3 h-3 mr-1" />
                      Configure
                    </Button>
                    <Button size="sm" variant="outline">
                      <Eye className="w-3 h-3 mr-1" />
                      Monitor
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* System Monitoring Tab */}
        <TabsContent value="monitoring" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Server className="w-5 h-5" />
                  System Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>CPU Usage</span>
                    <span className="font-medium">23%</span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '23%' }}></div>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span>Memory Usage</span>
                    <span className="font-medium">67%</span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '67%' }}></div>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span>Network I/O</span>
                    <span className="font-medium">45%</span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ width: '45%' }}></div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="w-5 h-5" />
                  Global Operations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Active Sync Operations</span>
                    <span className="font-bold">24</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Transactions Today</span>
                    <span className="font-bold">15,247</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Data Processed (GB)</span>
                    <span className="font-bold">127.3</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average Response Time</span>
                    <span className="font-bold">234ms</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Subscription Management Component - Admin Only
function SubscriptionManagement() {
  const [selectedSubscription, setSelectedSubscription] = useState<SubscriptionData | null>(null);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [selectedStore, setSelectedStore] = useState<string>('');
  const [isProcessingCancellation, setIsProcessingCancellation] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all subscriptions
  const { data: subscriptions, isLoading } = useQuery<SubscriptionData[]>({
    queryKey: ['/api/admin/subscriptions'],
    refetchInterval: 60000,
  });

  // Mock subscription data for development
  const mockSubscriptions: SubscriptionData[] = [
    {
      id: 'sub-1',
      corporationId: 'doherty-enterprises',
      corporationName: 'Doherty Enterprises',
      tier: 'Enterprise',
      monthlyAmount: 198000, // $1,500 x 132 locations
      locationCount: 132,
      status: 'active',
      startDate: '2024-01-15T00:00:00Z',
      nextBillingDate: '2025-10-15T00:00:00Z',
      stores: [
        {
          id: 'store-1',
          name: 'IHOP Downtown',
          location: 'New York, NY',
          status: 'active',
          activatedAt: '2024-01-15T00:00:00Z',
          contractStartDate: '2024-01-15T00:00:00Z',
          monthsActive: 8,
          canCancel: false // Less than 36 months
        },
        {
          id: 'store-2', 
          name: 'Applebees Times Square',
          location: 'New York, NY',
          status: 'active',
          activatedAt: '2021-06-01T00:00:00Z',
          contractStartDate: '2021-06-01T00:00:00Z',
          monthsActive: 39,
          canCancel: true // More than 36 months
        }
      ]
    },
    {
      id: 'sub-2',
      corporationId: 'restaurant-holdings',
      corporationName: 'Restaurant Holdings Inc',
      tier: 'Professional',
      monthlyAmount: 18000, // $1,500 x 12 locations
      locationCount: 12,
      status: 'active',
      startDate: '2024-03-01T00:00:00Z',
      nextBillingDate: '2025-11-01T00:00:00Z',
      stores: [
        {
          id: 'store-3',
          name: 'Vitabyte Cafe',
          location: 'Chicago, IL',
          status: 'active',
          activatedAt: '2024-03-01T00:00:00Z',
          contractStartDate: '2024-03-01T00:00:00Z',
          monthsActive: 6,
          canCancel: false
        }
      ]
    }
  ];

  const subscriptionList = subscriptions || mockSubscriptions;

  // Cancel service mutation with complete software removal
  const cancelServiceMutation = useMutation({
    mutationFn: async ({ storeId, subscriptionId }: { storeId: string; subscriptionId: string }) => {
      setIsProcessingCancellation(true);
      
      // Step 1: Validate 36-month minimum term
      const store = selectedSubscription?.stores.find(s => s.id === storeId);
      if (!store || !store.canCancel) {
        throw new Error(`Service cancellation denied: 36-month minimum term not met. Location has been active for ${store?.monthsActive} months.`);
      }

      // Step 2: Admin-only validation
      const response = await apiRequest('POST', `/api/admin/subscriptions/${subscriptionId}/cancel-store`, {
        storeId,
        adminId: 'current-admin-id', // In production, get from auth context
        reason: 'admin_cancellation',
        removeAllSoftware: true
      });
      
      return response.json();
    },
    onSuccess: (data) => {
      setIsProcessingCancellation(false);
      setShowCancelDialog(false);
      setSelectedStore('');
      
      toast({
        title: "Service Cancelled Successfully",
        description: `Store service cancelled. All NEXOS software has been removed from client systems. Contract end date: ${data.contractEndDate}`,
      });
      
      queryClient.invalidateQueries({ queryKey: ['/api/admin/subscriptions'] });
    },
    onError: (error: any) => {
      setIsProcessingCancellation(false);
      
      toast({
        title: "Cancellation Failed",
        description: error.message || "Unable to cancel service. Please verify minimum term requirements.",
        variant: "destructive",
      });
    }
  });

  const openCancelDialog = (subscription: SubscriptionData) => {
    setSelectedSubscription(subscription);
    setShowCancelDialog(true);
  };

  const handleCancelService = () => {
    if (!selectedSubscription || !selectedStore) {
      toast({
        title: "Selection Required",
        description: "Please select a store to cancel.",
        variant: "destructive",
      });
      return;
    }

    cancelServiceMutation.mutate({ 
      storeId: selectedStore, 
      subscriptionId: selectedSubscription.id 
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const calculateMonthsRemaining = (startDate: string) => {
    const start = new Date(startDate);
    const now = new Date();
    const monthsActive = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 30));
    return Math.max(0, 36 - monthsActive);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-muted-foreground">Loading subscriptions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-green-600" />
            Subscription Management
          </h2>
          <p className="text-muted-foreground">Admin-only access to manage all corporation subscriptions</p>
        </div>
        <Badge variant="destructive" className="bg-red-600">
          ⚠️ Admin Only
        </Badge>
      </div>

      {/* Subscriptions List */}
      <div className="grid gap-6">
        {subscriptionList.map((subscription) => (
          <Card key={subscription.id} className="border-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl">{subscription.corporationName}</CardTitle>
                  <CardDescription>
                    {subscription.tier} Plan • {subscription.locationCount} locations • 
                    {formatCurrency(subscription.monthlyAmount)}/month
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge 
                    variant={subscription.status === 'active' ? 'default' : 'destructive'}
                    className={subscription.status === 'active' ? 'bg-green-600' : ''}
                  >
                    {subscription.status}
                  </Badge>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => openCancelDialog(subscription)}
                    data-testid={`cancel-service-${subscription.id}`}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Cancel Service
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Contract Start:</span>
                    <p className="text-muted-foreground">
                      {new Date(subscription.startDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium">Next Billing:</span>
                    <p className="text-muted-foreground">
                      {new Date(subscription.nextBillingDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium">Annual Revenue:</span>
                    <p className="text-green-600 font-bold">
                      {formatCurrency(subscription.monthlyAmount * 12)}
                    </p>
                  </div>
                </div>

                {/* Store Details */}
                <div>
                  <h4 className="font-medium mb-2">Active Locations ({subscription.stores.length}):</h4>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
                    {subscription.stores.slice(0, 4).map((store) => (
                      <div 
                        key={store.id} 
                        className={`p-3 rounded-lg border ${
                          store.canCancel ? 'border-orange-200 bg-orange-50' : 'border-green-200 bg-green-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-sm">{store.name}</p>
                            <p className="text-xs text-muted-foreground">{store.location}</p>
                          </div>
                          <div className="text-right">
                            <Badge 
                              variant={store.canCancel ? "destructive" : "default"}
                              className="text-xs"
                            >
                              {store.canCancel ? 'Can Cancel' : `${calculateMonthsRemaining(store.contractStartDate)}mo left`}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1">
                              {store.monthsActive} months active
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  {subscription.stores.length > 4 && (
                    <p className="text-sm text-muted-foreground mt-2">
                      +{subscription.stores.length - 4} more locations
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Store Cancellation Dialog */}
      <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle className="w-5 h-5" />
              Cancel Store Service
            </DialogTitle>
            <DialogDescription>
              Select which store to cancel NEXOS service for. This action will completely remove all software from their systems.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="store-select">Select Store to Cancel:</Label>
              <Select value={selectedStore} onValueChange={setSelectedStore}>
                <SelectTrigger data-testid="store-selection-dropdown">
                  <SelectValue placeholder="Choose a store..." />
                </SelectTrigger>
                <SelectContent>
                  {selectedSubscription?.stores.map((store) => (
                    <SelectItem 
                      key={store.id} 
                      value={store.id}
                      disabled={!store.canCancel}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span>{store.name}</span>
                        {!store.canCancel && (
                          <Badge variant="secondary" className="ml-2 text-xs">
                            36mo minimum not met
                          </Badge>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {selectedStore && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <h4 className="font-medium text-red-800 mb-2">⚠️ Complete Software Removal</h4>
                <p className="text-sm text-red-700">
                  This will immediately remove all NEXOS software, integrations, and data access from the selected location's systems.
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCancelDialog(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleCancelService}
              disabled={!selectedStore || isProcessingCancellation}
              data-testid="confirm-cancellation-button"
            >
              {isProcessingCancellation ? (
                <>
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                  Removing Software...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Confirm Cancellation
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}