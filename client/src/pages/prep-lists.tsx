import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ClipboardList, ChefHat, TrendingUp, Calendar, Clock, Sparkles, RefreshCw, CheckCircle, Package, AlertTriangle } from "lucide-react";
import { format } from "date-fns";

interface PrepListItem {
  id: string;
  itemName: string;
  category: string;
  currentQuantity: number;
  requiredQuantity: number;
  unit: string;
  prepTime: string;
  priority: string;
  completed: boolean;
  notes?: string;
}

interface PrepListMetrics {
  accuracy: number;
  timeSaved: number;
  wasteReduction: number;
  nextGeneration: string;
  itemsCount: number;
  completionRate: number;
}

export default function PrepLists() {
  const { toast } = useToast();
  const [selectedStore, setSelectedStore] = useState("default_store");
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  // Fetch stores
  const { data: stores } = useQuery({
    queryKey: ['/api/stores'],
    queryFn: async () => {
      const response = await fetch('/api/stores');
      if (!response.ok) throw new Error('Failed to load stores');
      return response.json();
    }
  });

  // Fetch prep list
  const { data: prepList, isLoading: prepListLoading } = useQuery({
    queryKey: [`/api/prep-list/${selectedStore}`],
    queryFn: async () => {
      const response = await fetch(`/api/prep-list/${selectedStore}`);
      if (!response.ok) throw new Error('Failed to load prep list');
      return response.json();
    }
  });

  // Regenerate prep list
  const regeneratePrepList = useMutation({
    mutationFn: () => apiRequest("POST", `/api/prep-list/${selectedStore}/regenerate`, {}),
    onSuccess: () => {
      toast({
        title: "Prep List Regenerated",
        description: "AI has optimized your prep list based on latest data",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/prep-list/${selectedStore}`] });
    },
    onError: () => {
      toast({
        title: "Regeneration Failed",
        description: "Unable to regenerate prep list. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Update item status
  const updateItemStatus = useMutation({
    mutationFn: ({ itemId, completed }: { itemId: string; completed: boolean }) => 
      apiRequest("PATCH", `/api/prep-list/item/${itemId}`, { completed }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/prep-list/${selectedStore}`] });
    }
  });

  // Mock data for demo
  const mockPrepItems: PrepListItem[] = [
    {
      id: "1",
      itemName: "Diced Tomatoes",
      category: "Vegetables",
      currentQuantity: 2,
      requiredQuantity: 8,
      unit: "lbs",
      prepTime: "30 min",
      priority: "high",
      completed: false,
      notes: "For lunch rush salads"
    },
    {
      id: "2",
      itemName: "Sliced Onions",
      category: "Vegetables",
      currentQuantity: 3,
      requiredQuantity: 5,
      unit: "lbs",
      prepTime: "20 min",
      priority: "medium",
      completed: true
    },
    {
      id: "3",
      itemName: "Burger Patties",
      category: "Proteins",
      currentQuantity: 15,
      requiredQuantity: 60,
      unit: "units",
      prepTime: "45 min",
      priority: "high",
      completed: false,
      notes: "Weekend special prep"
    },
    {
      id: "4",
      itemName: "Caesar Dressing",
      category: "Sauces",
      currentQuantity: 1,
      requiredQuantity: 3,
      unit: "gallons",
      prepTime: "15 min",
      priority: "low",
      completed: false
    },
    {
      id: "5",
      itemName: "Bread Rolls",
      category: "Bakery",
      currentQuantity: 24,
      requiredQuantity: 96,
      unit: "units",
      prepTime: "2 hours",
      priority: "high",
      completed: false,
      notes: "Start early for proofing"
    }
  ];

  const mockMetrics: PrepListMetrics = {
    accuracy: 96.7,
    timeSaved: 6.5,
    wasteReduction: 23,
    nextGeneration: "5:00 AM",
    itemsCount: mockPrepItems.length,
    completionRate: (mockPrepItems.filter(item => item.completed).length / mockPrepItems.length) * 100
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const items = (prepList as PrepListItem[]) || mockPrepItems;
  const completedCount = items.filter(item => item.completed).length;
  const completionPercentage = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  return (
    <div className="space-y-6" data-testid="page-prep-lists">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <ClipboardList className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold" data-testid="text-page-title">
              Intelligent Prep Lists
            </h1>
            <Badge className="bg-green-100 text-green-800">127% More Accurate</Badge>
          </div>
          <p className="text-gray-600 dark:text-gray-400" data-testid="text-page-description">
            AI-powered prep optimization that eliminates waste and saves hours
          </p>
        </div>
        
        <div className="flex gap-2">
          <Select value={selectedStore} onValueChange={setSelectedStore}>
            <SelectTrigger className="w-48" data-testid="select-store">
              <SelectValue placeholder="Select store" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="default_store">Main Location</SelectItem>
              {stores?.map((store: any) => (
                <SelectItem key={store.id} value={store.id}>
                  {store.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Button 
            onClick={() => regeneratePrepList.mutate()} 
            disabled={regeneratePrepList.isPending}
            data-testid="button-regenerate"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${regeneratePrepList.isPending ? 'animate-spin' : ''}`} />
            {regeneratePrepList.isPending ? 'Regenerating...' : 'Regenerate List'}
          </Button>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <Card data-testid="card-accuracy">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Accuracy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockMetrics.accuracy}%</div>
            <p className="text-xs text-gray-600 dark:text-gray-400">vs manual</p>
          </CardContent>
        </Card>

        <Card data-testid="card-time-saved">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Time Saved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockMetrics.timeSaved} hrs</div>
            <p className="text-xs text-gray-600 dark:text-gray-400">this week</p>
          </CardContent>
        </Card>

        <Card data-testid="card-waste-reduction">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Waste Reduced</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockMetrics.wasteReduction}%</div>
            <p className="text-xs text-gray-600 dark:text-gray-400">less waste</p>
          </CardContent>
        </Card>

        <Card data-testid="card-items">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Prep Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{items.length}</div>
            <p className="text-xs text-gray-600 dark:text-gray-400">to prepare</p>
          </CardContent>
        </Card>

        <Card data-testid="card-completion">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Completion</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completionPercentage}%</div>
            <p className="text-xs text-gray-600 dark:text-gray-400">{completedCount}/{items.length} done</p>
          </CardContent>
        </Card>

        <Card data-testid="card-next-gen">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Next Gen</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockMetrics.nextGeneration}</div>
            <p className="text-xs text-gray-600 dark:text-gray-400">tomorrow</p>
          </CardContent>
        </Card>
      </div>

      {/* AI Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Sparkles className="h-5 w-5 mr-2 text-yellow-500" />
            AI Insights & Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span className="font-medium text-blue-900 dark:text-blue-100">High Demand Alert</span>
              </div>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Burger sales trending 23% above average. Consider increasing patty prep by 15 units.
              </p>
            </div>
            
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Package className="h-4 w-4 text-green-600 dark:text-green-400" />
                <span className="font-medium text-green-900 dark:text-green-100">Inventory Optimization</span>
              </div>
              <p className="text-sm text-green-700 dark:text-green-300">
                Caesar dressing inventory sufficient for 3 days. Delay prep to reduce waste.
              </p>
            </div>
            
            <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                <span className="font-medium text-orange-900 dark:text-orange-100">Weather Impact</span>
              </div>
              <p className="text-sm text-orange-700 dark:text-orange-300">
                Rain forecasted. Historical data shows 15% decrease in foot traffic. Adjust accordingly.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Prep List Table */}
      <Card>
        <CardHeader>
          <CardTitle>Today's Prep List - {format(new Date(), 'EEEE, MMMM d')}</CardTitle>
          <CardDescription>
            AI-optimized quantities based on predicted demand and current inventory
          </CardDescription>
        </CardHeader>
        <CardContent>
          {prepListLoading ? (
            <div className="text-center py-8 text-gray-500">Loading prep list...</div>
          ) : (
            <Table data-testid="table-prep-list">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">Done</TableHead>
                  <TableHead>Item</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Current</TableHead>
                  <TableHead>Required</TableHead>
                  <TableHead>To Prep</TableHead>
                  <TableHead>Prep Time</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => {
                  const toPrepQuantity = Math.max(0, item.requiredQuantity - item.currentQuantity);
                  return (
                    <TableRow key={item.id} className={item.completed ? 'opacity-60' : ''} data-testid={`row-item-${item.id}`}>
                      <TableCell>
                        <Checkbox 
                          checked={item.completed}
                          onCheckedChange={(checked) => 
                            updateItemStatus.mutate({ 
                              itemId: item.id, 
                              completed: checked as boolean 
                            })
                          }
                          data-testid={`checkbox-item-${item.id}`}
                        />
                      </TableCell>
                      <TableCell className="font-medium">
                        {item.completed && <CheckCircle className="inline h-4 w-4 mr-1 text-green-600" />}
                        {item.itemName}
                      </TableCell>
                      <TableCell>{item.category}</TableCell>
                      <TableCell>{item.currentQuantity} {item.unit}</TableCell>
                      <TableCell>{item.requiredQuantity} {item.unit}</TableCell>
                      <TableCell className="font-semibold">
                        {toPrepQuantity > 0 ? (
                          <span className="text-orange-600 dark:text-orange-400">
                            {toPrepQuantity} {item.unit}
                          </span>
                        ) : (
                          <span className="text-green-600 dark:text-green-400">✓ Sufficient</span>
                        )}
                      </TableCell>
                      <TableCell>{item.prepTime}</TableCell>
                      <TableCell>
                        <Badge className={getPriorityColor(item.priority)}>
                          {item.priority}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600 dark:text-gray-400">
                        {item.notes || '-'}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Summary Actions */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-lg font-medium">Prep List Progress</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {completedCount} of {items.length} items completed ({completionPercentage}%)
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" data-testid="button-print">
                Print List
              </Button>
              <Button variant="outline" data-testid="button-export">
                Export CSV
              </Button>
              <Button data-testid="button-mark-complete">
                <CheckCircle className="h-4 w-4 mr-2" />
                Mark Day Complete
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}