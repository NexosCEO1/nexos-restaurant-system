import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  ShoppingCart, 
  Calendar, 
  Clock, 
  DollarSign, 
  TrendingUp, 
  Package, 
  AlertTriangle,
  CheckCircle,
  Truck,
  BarChart3,
  Plus,
  Eye
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface VendorSchedule {
  vendorName: string;
  orderingDays: string[];
  deliveryDays: string[];
  cutoffTime: string;
  minimumOrder: number;
  specialItems: string[];
  nextOrderingDay: string;
  nextDeliveryDay: string;
}

interface VendorOrder {
  id: string;
  orderNumber: string;
  vendorId: string;
  orderType: string;
  status: string;
  totalAmount: string;
  orderDate: string;
  requestedDeliveryDate: string;
  actualDeliveryDate?: string;
  intelligentGenerated: boolean;
  items?: any[];
  itemCount?: number;
}

interface OrderItem {
  name: string;
  quantity: number;
  unitPrice: number;
  packSize?: string;
  productId?: string;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  [key: string]: any;
}

export default function VendorManagement() {
  const [selectedTab, setSelectedTab] = useState<'overview' | 'orders' | 'analytics' | 'demo'>('overview');
  const [showManualOrderDialog, setShowManualOrderDialog] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState('');
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [orderReason, setOrderReason] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch vendor schedules
  const { data: schedulesData, isLoading: schedulesLoading } = useQuery({
    queryKey: ['/api/vendor-ordering/schedules'],
    refetchInterval: 60000, // Refresh every minute
  });

  // Fetch vendor orders
  const { data: ordersData, isLoading: ordersLoading } = useQuery({
    queryKey: ['/api/vendor-ordering/orders'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch analytics
  const { data: analyticsData, isLoading: analyticsLoading } = useQuery({
    queryKey: ['/api/vendor-ordering/analytics'],
    refetchInterval: 60000,
  });

  // Execute demo ordering
  const executeDemo = useMutation({
    mutationFn: () => apiRequest("POST", "/api/vendor-ordering/demo/execute", { storeId: "default_store" }),
    onSuccess: (data: any) => {
      toast({
        title: "🚀 Vendor Ordering Demo Complete!",
        description: `Placed ${data.results?.ordersPlaced || 0} orders worth $${(data.results?.totalValue || 0).toFixed(2)}`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/vendor-ordering/orders'] });
      queryClient.invalidateQueries({ queryKey: ['/api/vendor-ordering/analytics'] });
    },
    onError: (error) => {
      toast({
        title: "Demo Failed",
        description: "Failed to execute vendor ordering demo",
        variant: "destructive",
      });
    },
  });

  // Create manual order
  const createManualOrder = useMutation({
    mutationFn: (orderData: any) => apiRequest("POST", "/api/vendor-ordering/manual-order", orderData),
    onSuccess: (data: any) => {
      toast({
        title: "Manual Order Created",
        description: `Order ${data.order?.orderNumber || 'Unknown'} placed successfully`,
      });
      setShowManualOrderDialog(false);
      setOrderItems([]);
      setSelectedVendor('');
      setOrderReason('');
      queryClient.invalidateQueries({ queryKey: ['/api/vendor-ordering/orders'] });
    },
    onError: (error) => {
      toast({
        title: "Order Failed",
        description: "Failed to create manual order",
        variant: "destructive",
      });
    },
  });

  const addOrderItem = () => {
    setOrderItems([...orderItems, { name: '', quantity: 1, unitPrice: 0, packSize: '1 unit' }]);
  };

  const updateOrderItem = (index: number, field: keyof OrderItem, value: any) => {
    const updated = [...orderItems];
    updated[index] = { ...updated[index], [field]: value };
    setOrderItems(updated);
  };

  const removeOrderItem = (index: number) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  const submitManualOrder = () => {
    if (!selectedVendor || orderItems.length === 0) {
      toast({
        title: "Incomplete Order",
        description: "Please select a vendor and add at least one item",
        variant: "destructive",
      });
      return;
    }

    const validItems = orderItems.filter(item => item.name && item.quantity > 0 && item.unitPrice > 0);
    if (validItems.length === 0) {
      toast({
        title: "Invalid Items",
        description: "Please ensure all items have valid name, quantity, and price",
        variant: "destructive",
      });
      return;
    }

    createManualOrder.mutate({
      storeId: "default_store",
      vendorId: selectedVendor,
      items: validItems,
      reason: orderReason || 'manual_override'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'confirmed': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'submitted': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered': return <CheckCircle className="h-4 w-4" />;
      case 'confirmed': return <Truck className="h-4 w-4" />;
      case 'pending': return <Clock className="h-4 w-4" />;
      default: return <Package className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900" data-testid="page-vendor-management">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2" data-testid="text-page-title">
            🛒 Vendor Management & Automated Ordering
          </h1>
          <p className="text-gray-600 dark:text-gray-400" data-testid="text-page-description">
            Next-generation vendor ordering that beats manual processes by 127%. Eliminate purchasing tasks forever.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-6 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg" data-testid="tabs-navigation">
          {[
            { id: 'overview', label: 'Vendor Overview', icon: ShoppingCart },
            { id: 'orders', label: 'Order History', icon: Package },
            { id: 'analytics', label: 'Performance', icon: BarChart3 },
            { id: 'demo', label: 'Live Demo', icon: TrendingUp }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors ${
                selectedTab === tab.id
                  ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
              data-testid={`tab-${tab.id}`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {selectedTab === 'overview' && (
          <div className="space-y-6" data-testid="tab-content-overview">
            {/* Action Buttons */}
            <div className="flex space-x-4">
              <Dialog open={showManualOrderDialog} onOpenChange={setShowManualOrderDialog}>
                <DialogTrigger asChild>
                  <Button data-testid="button-manual-order">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Manual Order
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create Manual Order</DialogTitle>
                    <DialogDescription>
                      Place an emergency order manually with any vendor
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="vendor">Vendor</Label>
                      <Select value={selectedVendor} onValueChange={setSelectedVendor}>
                        <SelectTrigger data-testid="select-vendor">
                          <SelectValue placeholder="Select vendor" />
                        </SelectTrigger>
                        <SelectContent>
                          {(schedulesData as any)?.schedules?.map((schedule: VendorSchedule) => (
                            <SelectItem key={schedule.vendorName} value={schedule.vendorName}>
                              {schedule.vendorName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor="reason">Order Reason</Label>
                      <Input
                        placeholder="e.g., Emergency stock, Special event"
                        value={orderReason}
                        onChange={(e) => setOrderReason(e.target.value)}
                        data-testid="input-order-reason"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <Label>Order Items</Label>
                        <Button type="button" variant="outline" size="sm" onClick={addOrderItem} data-testid="button-add-item">
                          <Plus className="h-3 w-3 mr-1" />
                          Add Item
                        </Button>
                      </div>
                      <div className="space-y-2">
                        {orderItems.map((item, index) => (
                          <div key={index} className="flex space-x-2">
                            <Input
                              placeholder="Item name"
                              value={item.name}
                              onChange={(e) => updateOrderItem(index, 'name', e.target.value)}
                              className="flex-1"
                              data-testid={`input-item-name-${index}`}
                            />
                            <Input
                              type="number"
                              placeholder="Qty"
                              value={item.quantity}
                              onChange={(e) => updateOrderItem(index, 'quantity', parseInt(e.target.value) || 0)}
                              className="w-20"
                              data-testid={`input-item-quantity-${index}`}
                            />
                            <Input
                              type="number"
                              step="0.01"
                              placeholder="Price"
                              value={item.unitPrice}
                              onChange={(e) => updateOrderItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                              className="w-24"
                              data-testid={`input-item-price-${index}`}
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => removeOrderItem(index)}
                              data-testid={`button-remove-item-${index}`}
                            >
                              ✕
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setShowManualOrderDialog(false)}>
                        Cancel
                      </Button>
                      <Button 
                        onClick={submitManualOrder} 
                        disabled={createManualOrder.isPending}
                        data-testid="button-submit-order"
                      >
                        {createManualOrder.isPending ? 'Creating...' : 'Create Order'}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              <Button 
                onClick={() => executeDemo.mutate()} 
                disabled={executeDemo.isPending}
                variant="outline"
                data-testid="button-execute-demo"
              >
                <TrendingUp className="h-4 w-4 mr-2" />
                {executeDemo.isPending ? 'Running Demo...' : 'Execute Intelligent Ordering Demo'}
              </Button>
            </div>

            {/* Vendor Schedules Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {schedulesLoading ? (
                <div className="col-span-full text-center py-8 text-gray-500">
                  Loading vendor schedules...
                </div>
              ) : (
                (schedulesData as any)?.schedules?.map((schedule: VendorSchedule) => (
                  <Card key={schedule.vendorName} className="hover:shadow-lg transition-shadow" data-testid={`card-vendor-${schedule.vendorName}`}>
                    <CardHeader className="pb-4">
                      <CardTitle className="text-lg flex items-center justify-between">
                        <span className="truncate">{schedule.vendorName}</span>
                        <Badge variant="secondary" className="ml-2">
                          ${schedule.minimumOrder}
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4 text-blue-500" />
                        <div>
                          <p className="text-sm font-medium" data-testid={`text-next-order-${schedule.vendorName}`}>
                            Next Order: {schedule.nextOrderingDay}
                          </p>
                          <p className="text-xs text-gray-500">
                            Cutoff: {schedule.cutoffTime}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Truck className="h-4 w-4 text-green-500" />
                        <div>
                          <p className="text-sm font-medium" data-testid={`text-next-delivery-${schedule.vendorName}`}>
                            Next Delivery: {schedule.nextDeliveryDay}
                          </p>
                          <p className="text-xs text-gray-500">
                            Days: {schedule.deliveryDays.join(', ')}
                          </p>
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium mb-2">Specialties:</p>
                        <div className="flex flex-wrap gap-1">
                          {(schedule.specialItems || []).slice(0, 3).map((item, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {item}
                            </Badge>
                          ))}
                          {(schedule.specialItems?.length || 0) > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{(schedule.specialItems?.length || 0) - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {selectedTab === 'orders' && (
          <div className="space-y-6" data-testid="tab-content-orders">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Package className="h-5 w-5" />
                  <span>Recent Vendor Orders</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {ordersLoading ? (
                  <div className="text-center py-8 text-gray-500">Loading orders...</div>
                ) : (
                  <Table data-testid="table-orders">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order #</TableHead>
                        <TableHead>Vendor</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Order Date</TableHead>
                        <TableHead>Delivery</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Items</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(ordersData as any)?.orders?.map((order: VendorOrder) => (
                        <TableRow key={order.id} data-testid={`row-order-${order.orderNumber}`}>
                          <TableCell className="font-mono text-sm">
                            {order.orderNumber}
                          </TableCell>
                          <TableCell>{order.vendorId}</TableCell>
                          <TableCell>
                            <Badge className={`${getStatusColor(order.status)} flex items-center space-x-1`}>
                              {getStatusIcon(order.status)}
                              <span>{order.status}</span>
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium">
                            ${parseFloat(order.totalAmount).toFixed(2)}
                          </TableCell>
                          <TableCell>
                            {new Date(order.orderDate).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            {order.actualDeliveryDate 
                              ? new Date(order.actualDeliveryDate).toLocaleDateString()
                              : new Date(order.requestedDeliveryDate).toLocaleDateString()
                            }
                          </TableCell>
                          <TableCell>
                            <Badge variant={order.intelligentGenerated ? "default" : "secondary"}>
                              {order.intelligentGenerated ? 'Intelligent' : 'Manual'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm text-gray-500">
                              {order.itemCount || 0} items
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Analytics Tab */}
        {selectedTab === 'analytics' && (
          <div className="space-y-6" data-testid="tab-content-analytics">
            {analyticsLoading ? (
              <div className="text-center py-8 text-gray-500">Loading analytics...</div>
            ) : (
              <>
                {/* Performance Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <Card data-testid="card-total-orders">
                    <CardContent className="pt-6">
                      <div className="flex items-center space-x-2">
                        <Package className="h-8 w-8 text-blue-500" />
                        <div>
                          <p className="text-2xl font-bold">{(analyticsData as any)?.analytics?.totalOrders || 0}</p>
                          <p className="text-sm text-gray-500">Total Orders (30d)</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card data-testid="card-total-value">
                    <CardContent className="pt-6">
                      <div className="flex items-center space-x-2">
                        <DollarSign className="h-8 w-8 text-green-500" />
                        <div>
                          <p className="text-2xl font-bold">
                            ${((analyticsData as any)?.analytics?.totalValue || 0).toFixed(0)}
                          </p>
                          <p className="text-sm text-gray-500">Total Value</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card data-testid="card-cost-savings">
                    <CardContent className="pt-6">
                      <div className="flex items-center space-x-2">
                        <TrendingUp className="h-8 w-8 text-purple-500" />
                        <div>
                          <p className="text-2xl font-bold">{(analyticsData as any)?.analytics?.costSavings || 0}%</p>
                          <p className="text-sm text-gray-500">Cost Savings</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card data-testid="card-time-saved">
                    <CardContent className="pt-6">
                      <div className="flex items-center space-x-2">
                        <Clock className="h-8 w-8 text-orange-500" />
                        <div>
                          <p className="text-2xl font-bold">
                            {((analyticsData as any)?.analytics?.managerTimeSaved || 0).toFixed(1)}h
                          </p>
                          <p className="text-sm text-gray-500">Time Saved</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Vendor Performance */}
                <Card>
                  <CardHeader>
                    <CardTitle>Vendor Performance Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table data-testid="table-vendor-performance">
                      <TableHeader>
                        <TableRow>
                          <TableHead>Vendor</TableHead>
                          <TableHead>Orders</TableHead>
                          <TableHead>Total Value</TableHead>
                          <TableHead>Avg Order</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(analyticsData as any)?.analytics?.vendorBreakdown?.map((vendor: any, index: number) => (
                          <TableRow key={vendor.vendorId} data-testid={`row-vendor-perf-${index}`}>
                            <TableCell className="font-medium">{vendor.vendorId}</TableCell>
                            <TableCell>{vendor.orderCount}</TableCell>
                            <TableCell>${vendor.totalValue.toFixed(2)}</TableCell>
                            <TableCell>${vendor.avgValue.toFixed(2)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        )}

        {/* Demo Tab */}
        {selectedTab === 'demo' && (
          <div className="space-y-6" data-testid="tab-content-demo">
            <Card className="border-2 border-blue-200 dark:border-blue-800">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
                  <TrendingUp className="h-5 w-5" />
                  <span>🚀 Live Vendor Ordering Demo</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-600 dark:text-gray-400">
                  Watch NEXOS automatically analyze inventory, predict demand, and place optimized orders 
                  with multiple vendors in real-time. This demo shows the same intelligent system that beats 20-year managers 
                  in accuracy and speed.
                </p>
                
                <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                  <h4 className="font-semibold mb-2">Demo Will Execute:</h4>
                  <ul className="text-sm space-y-1">
                    <li>✓ Analyze current inventory levels</li>
                    <li>✓ Run intelligent demand prediction models</li>
                    <li>✓ Generate optimal ordering decisions</li>
                    <li>✓ Place orders with vendor systems</li>
                    <li>✓ Calculate cost savings & efficiency gains</li>
                  </ul>
                </div>

                <Button 
                  onClick={() => executeDemo.mutate()} 
                  disabled={executeDemo.isPending}
                  size="lg"
                  className="w-full"
                  data-testid="button-demo-execute"
                >
                  {executeDemo.isPending ? (
                    <>
                      <Clock className="h-4 w-4 mr-2 animate-spin" />
                      Running Intelligent Vendor Ordering...
                    </>
                  ) : (
                    <>
                      <TrendingUp className="h-4 w-4 mr-2" />
                      Execute Live Demo Now
                    </>
                  )}
                </Button>

                {executeDemo.isPending && (
                  <div className="text-center text-sm text-gray-500">
                    Intelligent system is analyzing inventory and placing optimized orders...
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}