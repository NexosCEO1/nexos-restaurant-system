import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, AlertCircle, DollarSign, Calendar, MapPin, TrendingUp, CreditCard } from "lucide-react";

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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-muted rounded w-64 mb-6"></div>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="h-48 bg-muted rounded"></div>
              <div className="h-48 bg-muted rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !subscriptionData) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-6xl mx-auto">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-destructive" />
                No NEXOS Subscription
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Set up your automated restaurant operating system subscription
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Your restaurant doesn't have an active NEXOS subscription yet. 
                Contact our sales team to start automating your restaurant operations.
              </p>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground" data-testid="button-contact-sales">
                Contact Sales Team
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const { subscription, billingHistory } = subscriptionData;
  const isActive = subscription.status === 'active';
  const monthlyAmount = parseFloat(subscription.monthlyAmount);
  const nextBillingDate = new Date(subscription.nextBillingDate);
  const setupFee = parseFloat(subscription.setupFee);

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground" data-testid="text-subscription-title">
              NEXOS Subscription
            </h1>
            <p className="text-muted-foreground">
              Universal AI-powered restaurant operating system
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
              <CardDescription className="text-gray-400">
                Your current NEXOS service tier
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-300 flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Locations Covered
                </span>
                <span className="text-white font-semibold" data-testid="text-location-count">
                  {subscription.locationCount}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-300 flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Per Location
                </span>
                <span className="text-white font-semibold" data-testid="text-price-per-location">
                  ${parseInt(subscription.pricePerLocation).toLocaleString()}/month
                </span>
              </div>
              
              <Separator className="bg-gray-700" />
              
              <div className="flex justify-between items-center text-lg">
                <span className="text-gray-300 font-semibold">Monthly Total</span>
                <span className="text-orange-500 font-bold" data-testid="text-monthly-total">
                  ${monthlyAmount.toLocaleString()}/month
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Billing Information */}
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Calendar className="h-5 w-5 text-blue-500" />
                Billing Information
              </CardTitle>
              <CardDescription className="text-gray-400">
                Automated monthly payments
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Next Billing</span>
                <span className="text-white font-semibold" data-testid="text-next-billing">
                  {nextBillingDate.toLocaleDateString()}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Setup Fee</span>
                <span className="text-white font-semibold" data-testid="text-setup-fee">
                  ${setupFee.toLocaleString()} {subscription.setupFeePaid ? "(Paid)" : "(Pending)"}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Started</span>
                <span className="text-white font-semibold" data-testid="text-start-date">
                  {new Date(subscription.startDate).toLocaleDateString()}
                </span>
              </div>
              
              <Separator className="bg-gray-700" />
              
              <div className="flex items-center gap-2 text-green-400">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm">Automatic billing enabled</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Billing History */}
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-green-500" />
              Billing History
            </CardTitle>
            <CardDescription className="text-gray-400">
              Recent payment and subscription events
            </CardDescription>
          </CardHeader>
          <CardContent>
            {billingHistory.length === 0 ? (
              <p className="text-gray-400 text-center py-8">
                No billing events yet
              </p>
            ) : (
              <div className="space-y-3">
                {billingHistory.map((event) => (
                  <div 
                    key={event.id} 
                    className="flex justify-between items-center p-3 bg-gray-800 rounded-lg"
                    data-testid={`billing-event-${event.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`h-2 w-2 rounded-full ${
                        event.eventType === 'payment_success' ? 'bg-green-500' :
                        event.eventType === 'payment_failed' ? 'bg-red-500' :
                        'bg-blue-500'
                      }`} />
                      <div>
                        <p className="text-white font-medium">
                          {event.eventType === 'payment_success' ? 'Payment Received' :
                           event.eventType === 'payment_failed' ? 'Payment Failed' :
                           event.eventType === 'subscription_created' ? 'Subscription Created' :
                           event.eventType}
                        </p>
                        <p className="text-gray-400 text-sm">
                          {new Date(event.timestamp).toLocaleDateString()} at {new Date(event.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-white font-semibold">
                        ${parseFloat(event.amount).toLocaleString()}
                      </p>
                      {event.metadata && (
                        <p className="text-gray-400 text-sm">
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
            className="border-gray-700 text-white hover:bg-gray-800"
            data-testid="button-download-invoices"
          >
            Download Invoices
          </Button>
          <Button 
            variant="outline" 
            className="border-gray-700 text-white hover:bg-gray-800"
            data-testid="button-update-payment"
          >
            Update Payment Method
          </Button>
          <Button 
            variant="outline" 
            className="border-red-600 text-red-400 hover:bg-red-900/20"
            data-testid="button-cancel-subscription"
          >
            Cancel Subscription
          </Button>
        </div>

        {/* Features Included */}
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">Features Included</CardTitle>
            <CardDescription className="text-gray-400">
              Your NEXOS {subscription.tier} plan includes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="flex items-center gap-2 text-green-400">
                <CheckCircle className="h-4 w-4" />
                <span>Universal POS Integration</span>
              </div>
              <div className="flex items-center gap-2 text-green-400">
                <CheckCircle className="h-4 w-4" />
                <span>AI-Powered Vendor Ordering</span>
              </div>
              <div className="flex items-center gap-2 text-green-400">
                <CheckCircle className="h-4 w-4" />
                <span>Automated End-of-Day Operations</span>
              </div>
              <div className="flex items-center gap-2 text-green-400">
                <CheckCircle className="h-4 w-4" />
                <span>Real-time Data Synchronization</span>
              </div>
              <div className="flex items-center gap-2 text-green-400">
                <CheckCircle className="h-4 w-4" />
                <span>Military-Grade Security</span>
              </div>
              <div className="flex items-center gap-2 text-green-400">
                <CheckCircle className="h-4 w-4" />
                <span>24/7 System Monitoring</span>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}