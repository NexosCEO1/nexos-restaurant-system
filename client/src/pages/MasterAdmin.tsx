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
  Download
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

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

export default function MasterAdmin() {
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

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
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Network Overview</TabsTrigger>
          <TabsTrigger value="corporations">Corporations</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
          <TabsTrigger value="monitoring">System Monitoring</TabsTrigger>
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