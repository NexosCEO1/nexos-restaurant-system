import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, AlertCircle, DollarSign, Calendar, MapPin, TrendingUp, CreditCard, Download, FileText, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";

interface SubscriptionData {
  subscription: {
    id: string;
    storeId: string;
    tier: string;
    pricePerLocation: string;
    locationCount: number;
    monthlyAmount: string;
    stripeCustomerId: string | null;
    stripeSubscriptionId: string | null;
    nextBillingDate: string;
    setupFee: string;
    status: string;
    startDate: string;
    setupFeePaid: boolean | null;
  };
  billingHistory: Array<{
    id: string;
    subscriptionId: string;
    eventType: string;
    amount: string;
    timestamp: string;
    stripeEventId: string | null;
    metadata: any;
  }>;
  status: string;
  nextBilling: string;
  monthlyRevenue: string;
}

export default function Subscription() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  
  const { data: subscriptionData, isLoading, error } = useQuery<SubscriptionData>({
    queryKey: ['/api/billing/subscription', 'bbfd8b50-d1f8-4cd2-abac-cc736c229977'],
    queryFn: async () => {
      const response = await fetch('/api/billing/subscription/bbfd8b50-d1f8-4cd2-abac-cc736c229977');
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('No subscription found');
        }
        throw new Error('Failed to load subscription');
      }
      return response.json();
    }
  });
  
  // Cancel subscription mutation
  const cancelSubscription = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/billing/cancel/${subscriptionData?.subscription.id}`);
    },
    onSuccess: () => {
      toast({
        title: "Service Cancelled",
        description: "Your NEXOS service has been cancelled. You'll retain access until the end of your billing period.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/billing/subscription'] });
    },
    onError: () => {
      toast({
        title: "Cancellation Failed",
        description: "Unable to cancel service. Please contact support.",
        variant: "destructive",
      });
    }
  });
  
  // Download invoices handler
  const downloadInvoices = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/billing/invoices/${subscriptionData?.subscription.id}/download`);
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `NEXOS-Invoices-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    },
    onSuccess: () => {
      toast({
        title: "Invoices Downloaded",
        description: "Your invoice history has been downloaded successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Download Failed",
        description: "Unable to download invoices. Please try again.",
        variant: "destructive",
      });
    }
  });
  
  // Update payment method handler
  const updatePaymentMethod = () => {
    setLocation('/billing');
    toast({
      title: "Update Payment Method",
      description: "Redirecting to billing page to update your payment information.",
    });
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-64 mb-6"></div>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="h-48 bg-muted rounded"></div>
            <div className="h-48 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !subscriptionData) {
    return (
      <div className="max-w-6xl mx-auto">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-destructive" />
                Enterprise Service Access Required
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Activate NEXOS enterprise platform for hospitality operations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                This location requires enterprise-level NEXOS platform access. 
                Contact our hospitality technology specialists to activate full automation capabilities.
              </p>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground" data-testid="button-contact-sales">
                Contact Enterprise Sales
              </Button>
            </CardContent>
          </Card>
        </div>
    );
  }

  const { subscription, billingHistory } = subscriptionData;
  const isActive = subscription.status === 'active';
  const monthlyAmount = parseFloat(subscription.monthlyAmount);
  const nextBillingDate = new Date(subscription.nextBillingDate);
  const setupFee = parseFloat(subscription.setupFee);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground" data-testid="text-subscription-title">
              NEXOS Enterprise Platform
            </h1>
            <p className="text-muted-foreground">
              Next-generation operating system for hospitality organizations
            </p>
          </div>
          <Badge 
            variant={isActive ? "default" : "destructive"}
            className={isActive ? "bg-chart-2" : "bg-destructive"}
            data-testid="badge-subscription-status"
          >
            {isActive ? "Active" : subscription.status}
          </Badge>
        </div>

        {/* Subscription Overview */}
        <div className="grid gap-6 md:grid-cols-2">
          
          {/* Plan Details */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                {subscription.tier.charAt(0).toUpperCase() + subscription.tier.slice(1)} Plan
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Enterprise service tier and coverage
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Locations Covered
                </span>
                <span className="text-card-foreground font-semibold" data-testid="text-location-count">
                  {subscription.locationCount}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Per Location
                </span>
                <span className="text-card-foreground font-semibold" data-testid="text-price-per-location">
                  ${parseInt(subscription.pricePerLocation).toLocaleString()}/month
                </span>
              </div>
              
              <Separator className="bg-border" />
              
              <div className="flex justify-between items-center text-lg">
                <span className="text-muted-foreground font-semibold">Monthly Investment</span>
                <span className="text-primary font-bold" data-testid="text-monthly-total">
                  ${monthlyAmount.toLocaleString()}/month
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Billing Information */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground flex items-center gap-2">
                <Calendar className="h-5 w-5 text-accent" />
                Enterprise Billing
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Automated enterprise service billing
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Next Billing</span>
                <span className="text-card-foreground font-semibold" data-testid="text-next-billing">
                  {nextBillingDate.toLocaleDateString()}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Implementation Fee</span>
                <span className="text-card-foreground font-semibold" data-testid="text-setup-fee">
                  ${setupFee.toLocaleString()} {subscription.setupFeePaid ? "(Paid)" : "(Pending)"}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Service Start</span>
                <span className="text-card-foreground font-semibold" data-testid="text-start-date">
                  {new Date(subscription.startDate).toLocaleDateString()}
                </span>
              </div>
              
              <Separator className="bg-border" />
              
              <div className="flex items-center gap-2 text-chart-2">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm">Enterprise billing active</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Billing History */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-card-foreground flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-chart-2" />
              Transaction History
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Enterprise service billing transactions
            </CardDescription>
          </CardHeader>
          <CardContent>
            {billingHistory.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No billing events yet
              </p>
            ) : (
              <div className="space-y-3">
                {billingHistory.map((event) => (
                  <div 
                    key={event.id} 
                    className="flex justify-between items-center p-3 bg-muted rounded-lg"
                    data-testid={`billing-event-${event.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`h-2 w-2 rounded-full ${
                        event.eventType === 'payment_success' ? 'bg-chart-2' :
                        event.eventType === 'payment_failed' ? 'bg-destructive' :
                        'bg-primary'
                      }`} />
                      <div>
                        <p className="text-card-foreground font-medium">
                          {event.eventType === 'payment_success' ? 'Payment Received' :
                           event.eventType === 'payment_failed' ? 'Payment Failed' :
                           event.eventType === 'subscription_created' ? 'Subscription Created' :
                           event.eventType}
                        </p>
                        <p className="text-muted-foreground text-sm">
                          {new Date(event.timestamp).toLocaleDateString()} at {new Date(event.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-card-foreground font-semibold">
                        ${parseFloat(event.amount).toLocaleString()}
                      </p>
                      {event.metadata && (
                        <p className="text-muted-foreground text-sm">
                          {event.metadata.tier && `${event.metadata.tier} tier`}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <Button 
            variant="outline" 
            className="border-border text-card-foreground hover:bg-muted"
            data-testid="button-download-invoices"
            onClick={() => downloadInvoices.mutate()}
            disabled={downloadInvoices.isPending}
          >
            {downloadInvoices.isPending ? (
              <>
                <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full mr-2" />
                Downloading...
              </>
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                Download Invoices
              </>
            )}
          </Button>
          <Button 
            variant="outline" 
            className="border-border text-card-foreground hover:bg-muted"
            data-testid="button-update-payment"
            onClick={updatePaymentMethod}
          >
            <CreditCard className="h-4 w-4 mr-2" />
            Update Payment Method
          </Button>
          <Button 
            variant="outline" 
            className="border-destructive text-destructive hover:bg-destructive/10"
            data-testid="button-cancel-subscription"
            onClick={() => {
              if (confirm('Are you sure you want to cancel your NEXOS service? You will retain access until the end of your billing period.')) {
                cancelSubscription.mutate();
              }
            }}
            disabled={cancelSubscription.isPending}
          >
            {cancelSubscription.isPending ? (
              <>
                <div className="animate-spin h-4 w-4 border-2 border-destructive border-t-transparent rounded-full mr-2" />
                Cancelling...
              </>
            ) : (
              <>
                <X className="h-4 w-4 mr-2" />
                Cancel Service
              </>
            )}
          </Button>
        </div>

        {/* Features Included */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-card-foreground">Enterprise Features</CardTitle>
            <CardDescription className="text-muted-foreground">
              Your NEXOS {subscription.tier} enterprise platform includes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="flex items-center gap-2 text-chart-2">
                <CheckCircle className="h-4 w-4" />
                <span>Universal POS Integration</span>
              </div>
              <div className="flex items-center gap-2 text-chart-2">
                <CheckCircle className="h-4 w-4" />
                <span>Intelligent Vendor Ordering</span>
              </div>
              <div className="flex items-center gap-2 text-chart-2">
                <CheckCircle className="h-4 w-4" />
                <span>Automated End-of-Day Operations</span>
              </div>
              <div className="flex items-center gap-2 text-chart-2">
                <CheckCircle className="h-4 w-4" />
                <span>Real-time Data Synchronization</span>
              </div>
              <div className="flex items-center gap-2 text-chart-2">
                <CheckCircle className="h-4 w-4" />
                <span>Military-Grade Security</span>
              </div>
              <div className="flex items-center gap-2 text-chart-2">
                <CheckCircle className="h-4 w-4" />
                <span>24/7 System Monitoring</span>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
  );
}