import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Brain, RefreshCw } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { PrepListItem } from "@shared/schema";

export function PrepListPanel() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: prepListItems, isLoading } = useQuery({
    queryKey: ['/api/prep-list/default_store'],
    refetchInterval: 60000, // Refresh every minute
  });

  const regenerateMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/prep-list/default_store/regenerate"),
    onSuccess: (response) => {
      toast({
        title: "Prep List Regenerated",
        description: `New prep list generated with ${response.accuracy?.toFixed(1)}% accuracy`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/prep-list/default_store'] });
    },
    onError: () => {
      toast({
        title: "Regeneration Failed",
        description: "Failed to regenerate prep list. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateItemMutation = useMutation({
    mutationFn: ({ itemId, completed }: { itemId: string; completed: boolean }) =>
      apiRequest("PATCH", `/api/prep-list/item/${itemId}`, { completed }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/prep-list/default_store'] });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update prep item status.",
        variant: "destructive",
      });
    },
  });

  const handleItemToggle = (itemId: string, completed: boolean) => {
    updateItemMutation.mutate({ itemId, completed });
  };

  const getDemandColor = (demandLevel: string) => {
    switch (demandLevel) {
      case "high":
        return "text-red-600";
      case "medium":
        return "text-amber-600";
      case "low":
        return "text-blue-600";
      default:
        return "text-muted-foreground";
    }
  };

  const getBufferColor = (bufferPercentage: number) => {
    if (bufferPercentage >= 15) return "text-red-600";
    if (bufferPercentage >= 10) return "text-amber-600";
    return "text-blue-600";
  };

  return (
    <Card className="bg-card border-border" data-testid="prep-list-panel">
      <CardHeader className="border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <Brain className="h-5 w-5 text-primary" />
              <span className="text-lg font-semibold text-foreground">AI-Generated Prep List</span>
            </CardTitle>
            <p className="text-sm text-muted-foreground">Generated at 5:00 AM EST using historical data & forecasting</p>
          </div>
          <Button
            onClick={() => regenerateMutation.mutate()}
            disabled={regenerateMutation.isPending}
            variant="outline"
            size="sm"
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            data-testid="button-regenerate-prep"
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${regenerateMutation.isPending ? 'animate-spin' : ''}`} />
            {regenerateMutation.isPending ? 'Generating...' : 'Regenerate'}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading prep list...</p>
            </div>
          ) : prepListItems && Array.isArray(prepListItems) && prepListItems.length > 0 ? (
            prepListItems.map((item: PrepListItem, index: number) => (
              <div 
                key={item.id} 
                className="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-muted/30 transition-colors"
                data-testid={`prep-item-${index}`}
              >
                <div className="flex items-center space-x-3">
                  <Checkbox
                    checked={item.completed}
                    onCheckedChange={(checked) => handleItemToggle(item.id, !!checked)}
                    className="rounded border-border text-primary focus:ring-primary focus:ring-offset-0"
                    data-testid={`checkbox-${item.itemName.toLowerCase().replace(/\s+/g, '-')}`}
                  />
                  <div>
                    <p className="font-medium text-foreground">{item.itemName}</p>
                    <p className={`text-sm ${getDemandColor(item.demandLevel)}`}>
                      Expected demand: {item.demandLevel.charAt(0).toUpperCase() + item.demandLevel.slice(1)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-foreground">
                    {item.quantity} {item.unit}
                  </p>
                  <p className={`text-xs ${getBufferColor(item.bufferPercentage)}`}>
                    {item.bufferPercentage > 0 ? `+${item.bufferPercentage}% buffer` : 'Standard'}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No prep list generated yet</p>
              <Button
                onClick={() => regenerateMutation.mutate()}
                disabled={regenerateMutation.isPending}
                className="mt-4 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Generate Prep List
              </Button>
            </div>
          )}
          
          <div className="mt-6 p-4 bg-muted/30 rounded-lg">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Accuracy vs Last Week:</span>
                <span className="text-green-600 font-semibold" data-testid="text-prep-accuracy">+127% efficiency</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Food Waste Reduction:</span>
                <span className="text-green-600 font-semibold" data-testid="text-waste-reduction">-23%</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
