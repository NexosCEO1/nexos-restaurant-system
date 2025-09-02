import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { CreditCard, Building2, Users, DollarSign, CheckCircle, Loader2, Rocket, Calendar, Phone, Mail } from "lucide-react";
import { Label } from "@/components/ui/label";
import Footer from "@/components/Footer";

if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const subscriptionSchema = z.object({
  contactName: z.string().min(2, "Contact name must be at least 2 characters"),
  contactEmail: z.string().email("Please enter a valid email address"),
  tier: z.enum(["essential", "professional", "advanced", "enterprise"]),
  locationCount: z.number().min(1, "Must have at least 1 location").max(500, "Maximum 500 locations"),
  storeId: z.string().min(1, "Store ID is required")
});

type SubscriptionFormData = z.infer<typeof subscriptionSchema>;

const PaymentForm = ({ subscriptionData, onSuccess }: { 
  subscriptionData: SubscriptionFormData & { clientSecret: string };
  onSuccess: () => void;
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/subscription`,
      },
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "NEXOS Platform Activated",
        description: "Enterprise hospitality automation system is now operational.",
      });
      onSuccess();
    }

    setIsProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="p-4 bg-muted rounded-lg">
        <h3 className="text-card-foreground font-semibold mb-2">Payment Details</h3>
        <PaymentElement />
      </div>
      
      <Button 
        type="submit" 
        disabled={!stripe || isProcessing}
        className="w-full bg-primary hover:bg-primary/90 text-card-foreground"
        data-testid="button-complete-payment"
      >
        {isProcessing ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Processing Payment...
          </>
        ) : (
          <>
            <CreditCard className="mr-2 h-4 w-4" />
            Begin Enterprise Implementation
          </>
        )}
      </Button>
    </form>
  );
};

export default function Billing() {
  const [currentStep, setCurrentStep] = useState<'form' | 'payment' | 'success'>('form');
  const [subscriptionResponse, setSubscriptionResponse] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch existing subscription if any
  const { data: subscription, isLoading: subscriptionLoading } = useQuery({
    queryKey: ['/api/billing/subscription/bbfd8b50-d1f8-4cd2-abac-cc736c229977'],
    retry: false,
  });

  const form = useForm<SubscriptionFormData>({
    resolver: zodResolver(subscriptionSchema),
    defaultValues: {
      contactName: "",
      contactEmail: "",
      tier: "enterprise",
      locationCount: 100,
      storeId: "bbfd8b50-d1f8-4cd2-abac-cc736c229977"
    }
  });

  // Auto-adjust tier based on location count
  const locationCount = form.watch('locationCount');
  useEffect(() => {
    if (locationCount) {
      let newTier: string;
      if (locationCount >= 1 && locationCount <= 19) {
        newTier = 'essential';
      } else if (locationCount >= 20 && locationCount <= 49) {
        newTier = 'professional';
      } else if (locationCount >= 50 && locationCount <= 99) {
        newTier = 'advanced';
      } else if (locationCount >= 100) {
        newTier = 'enterprise';
      } else {
        return; // Invalid location count, don't change tier
      }
      
      if (form.getValues('tier') !== newTier) {
        form.setValue('tier', newTier as any);
      }
    }
  }, [locationCount, form]);

  const createSubscriptionMutation = useMutation({
    mutationFn: async (data: SubscriptionFormData) => {
      const response = await apiRequest("POST", "/api/billing/create-subscription", data);
      return response.json();
    },
    onSuccess: (data) => {
      setSubscriptionResponse(data);
      setCurrentStep('payment');
      toast({
        title: "Enterprise Service Configured",
        description: `Monthly investment: $${data.billing.monthlyAmount.toLocaleString()}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error Creating Subscription",
        description: error.message || "Failed to create subscription",
        variant: "destructive",
      });
    }
  });

  const onSubmit = (data: SubscriptionFormData) => {
    createSubscriptionMutation.mutate(data);
  };

  const handlePaymentSuccess = () => {
    setCurrentStep('success');
    queryClient.invalidateQueries({ queryKey: ['/api/billing/subscription'] });
  };

  if (currentStep === 'success') {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-2xl mx-auto">
          <Card className="bg-card border-border text-center">
            <CardHeader className="pb-4">
              <div className="mx-auto w-16 h-16 bg-chart-2 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="h-8 w-8 text-card-foreground" />
              </div>
              <CardTitle className="text-2xl text-card-foreground">NEXOS Platform Active</CardTitle>
              <CardDescription className="text-muted-foreground">
                Enterprise hospitality automation platform is now operational
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Your hospitality operations are now integrated with NEXOS enterprise automation.
                Advanced AI-powered vendor ordering and operational intelligence are now active.
              </p>
              <Button 
                onClick={() => window.location.href = '/subscription'} 
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
                data-testid="button-view-subscription"
              >
                Access Enterprise Dashboard
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (currentStep === 'payment' && subscriptionResponse) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-2xl mx-auto">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                Complete NEXOS Enterprise Setup
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Secure enterprise payment processing for hospitality automation platform
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Service Summary */}
              <div className="bg-muted p-4 rounded-lg mb-6">
                <h3 className="text-card-foreground font-semibold mb-3">Enterprise Service Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Service Tier:</span>
                    <span className="text-card-foreground capitalize">{form.getValues('tier')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Locations:</span>
                    <span className="text-card-foreground">{form.getValues('locationCount')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Monthly Total:</span>
                    <span className="text-primary font-semibold">
                      ${subscriptionResponse.billing.monthlyAmount.toLocaleString()}/month
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Implementation Fee:</span>
                    <span className="text-card-foreground">${subscriptionResponse.billing.setupFee.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {subscriptionResponse?.clientSecret ? (
                <Elements 
                  stripe={stripePromise} 
                  options={{ 
                    clientSecret: subscriptionResponse.clientSecret,
                    appearance: {
                      theme: 'night',
                      variables: {
                        colorPrimary: '#0891b2',
                      }
                    }
                  }}
                >
                  <PaymentForm 
                    subscriptionData={{ ...form.getValues(), clientSecret: subscriptionResponse.clientSecret }}
                    onSuccess={handlePaymentSuccess}
                  />
                </Elements>
              ) : (
                <div className="text-center py-8">
                  <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
                  <p className="text-muted-foreground">Setting up secure payment processing...</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-2xl mx-auto">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-card-foreground flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              NEXOS Enterprise Implementation
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Implement enterprise-grade AI automation for hospitality operations
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                
                {/* Contact Information */}
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="contactName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-card-foreground">Contact Name</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            placeholder="Your full name"
                            className="bg-muted border-gray-700 text-card-foreground"
                            data-testid="input-contact-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="contactEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-card-foreground">Email Address</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            type="email"
                            placeholder="contact@restaurant.com"
                            className="bg-muted border-gray-700 text-card-foreground"
                            data-testid="input-contact-email"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Service Configuration */}
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="tier"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-card-foreground">Enterprise Service Tier</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} data-testid="select-tier">
                          <FormControl>
                            <SelectTrigger className="bg-muted border-gray-700 text-card-foreground">
                              <SelectValue placeholder="Select service tier" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-muted border-gray-700">
                            <SelectItem value="essential">Essential - 1-19 locations ($2,750/location)</SelectItem>
                            <SelectItem value="professional">Professional - 20-49 locations ($2,400/location)</SelectItem>
                            <SelectItem value="advanced">Advanced - 50-99 locations ($2,100/location)</SelectItem>
                            <SelectItem value="enterprise">Enterprise - 100+ locations ($1,950/location)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="locationCount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-card-foreground">Number of Locations</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            type="number"
                            min="1"
                            max="500"
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                            className="bg-muted border-gray-700 text-card-foreground"
                            data-testid="input-location-count"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Pricing Preview */}
                {form.watch('tier') && form.watch('locationCount') && (
                  <div className="bg-muted p-4 rounded-lg">
                    <h3 className="text-card-foreground font-semibold mb-3 flex items-center gap-2">
                      <DollarSign className="h-4 w-4" />
                      Pricing Summary
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Service Tier:</span>
                        <span className="text-card-foreground capitalize">{form.watch('tier')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Locations:</span>
                        <span className="text-card-foreground">{form.watch('locationCount')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Per Location:</span>
                        <span className="text-card-foreground">
                          ${(() => {
                            const tierPricing = { essential: 2750, professional: 2400, advanced: 2100, enterprise: 1950 };
                            return tierPricing[form.watch('tier') as keyof typeof tierPricing]?.toLocaleString() || '1,950';
                          })()}/month
                        </span>
                      </div>
                      <div className="border-t border-gray-700 pt-2 flex justify-between text-lg">
                        <span className="text-muted-foreground font-semibold">Monthly Total:</span>
                        <span className="text-primary font-bold" data-testid="text-pricing-total">
                          ${(() => {
                            const tierPricing = { essential: 2750, professional: 2400, advanced: 2100, enterprise: 1950 };
                            const pricePerLocation = tierPricing[form.watch('tier') as keyof typeof tierPricing] || 1950;
                            return (pricePerLocation * form.watch('locationCount')).toLocaleString();
                          })()}/month
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Features Included */}
                <div className="bg-muted p-4 rounded-lg">
                  <h3 className="text-card-foreground font-semibold mb-3">What's Included</h3>
                  <div className="grid gap-2 md:grid-cols-2 text-sm">
                    <div className="flex items-center gap-2 text-chart-2">
                      <CheckCircle className="h-3 w-3" />
                      <span>Universal POS Integration</span>
                    </div>
                    <div className="flex items-center gap-2 text-chart-2">
                      <CheckCircle className="h-3 w-3" />
                      <span>AI Vendor Ordering (96.3% accuracy)</span>
                    </div>
                    <div className="flex items-center gap-2 text-chart-2">
                      <CheckCircle className="h-3 w-3" />
                      <span>23.1% Waste Reduction</span>
                    </div>
                    <div className="flex items-center gap-2 text-chart-2">
                      <CheckCircle className="h-3 w-3" />
                      <span>Automated End-of-Day Operations</span>
                    </div>
                    <div className="flex items-center gap-2 text-chart-2">
                      <CheckCircle className="h-3 w-3" />
                      <span>Military-Grade Security</span>
                    </div>
                    <div className="flex items-center gap-2 text-chart-2">
                      <CheckCircle className="h-3 w-3" />
                      <span>24/7 System Monitoring</span>
                    </div>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  disabled={createSubscriptionMutation.isPending}
                  className="w-full bg-primary hover:bg-primary/90 text-card-foreground"
                  data-testid="button-create-subscription"
                >
                  {createSubscriptionMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Setting Up Enterprise Service...
                    </>
                  ) : (
                    <>
                      <Users className="mr-2 h-4 w-4" />
                      Begin Enterprise Implementation
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>

      {/* Implementation Request Section - Only show for active subscriptions */}
      {subscription && (subscription as any)?.subscription?.status === 'active' ? (
        <div className="mt-8 space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-2">Ready to Go Live?</h2>
            <p className="text-slate-600 dark:text-slate-400">
              Your NEXOS subscription is active. Begin implementation to automate your restaurant operations.
            </p>
          </div>
          <ImplementationRequestForm subscription={(subscription as any)?.subscription} />
        </div>
      ) : null}
      
      <Footer />
    </div>
  );
};

// Implementation Request Component
const ImplementationRequestForm = ({ subscription }: { subscription: any }) => {
  const { toast } = useToast();
  const [isRequesting, setIsRequesting] = useState(false);
  const [formData, setFormData] = useState({
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    preferredStartDate: ''
  });

  const requestImplementation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/implementation/request-implementation", data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "🚀 Implementation Request Sent!",
        description: "NEXOS team will contact you within 24 hours to begin setup.",
      });
      setIsRequesting(false);
      // Redirect to service agreement signing
      setTimeout(() => {
        window.location.href = '/service-agreement';
      }, 2000);
    },
    onError: (error) => {
      toast({
        title: "Request Failed", 
        description: "Please try again or contact support.",
        variant: "destructive",
      });
      setIsRequesting(false);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.contactName || !formData.contactEmail) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    setIsRequesting(true);
    requestImplementation.mutate({
      subscriptionId: subscription.id,
      ...formData
    });
  };

  return (
    <Card className="border-cyan-200 dark:border-cyan-800">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-cyan-700 dark:text-cyan-300">
          <Rocket className="h-5 w-5" />
          Begin NEXOS Implementation
        </CardTitle>
        <CardDescription>
          Ready to automate your restaurant operations? Our team will implement NEXOS and eliminate manual processes.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="contactName" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Primary Contact Name *
              </Label>
              <Input
                id="contactName"
                data-testid="input-contact-name"
                value={formData.contactName}
                onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                placeholder="Manager name"
                required
              />
            </div>
            <div>
              <Label htmlFor="contactEmail" className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Email Address *
              </Label>
              <Input
                id="contactEmail"
                data-testid="input-contact-email"
                type="email"
                value={formData.contactEmail}
                onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                placeholder="manager@restaurant.com"
                required
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="contactPhone" className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                Phone Number
              </Label>
              <Input
                id="contactPhone"
                data-testid="input-contact-phone"
                value={formData.contactPhone}
                onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                placeholder="(555) 123-4567"
              />
            </div>
            <div>
              <Label htmlFor="preferredStartDate" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Preferred Start Date
              </Label>
              <Input
                id="preferredStartDate"
                data-testid="input-preferred-start-date"
                type="date"
                value={formData.preferredStartDate}
                onChange={(e) => setFormData({ ...formData, preferredStartDate: e.target.value })}
              />
            </div>
          </div>

          <div className="bg-cyan-50 dark:bg-cyan-950 p-4 rounded-lg border border-cyan-200 dark:border-cyan-800">
            <h4 className="font-semibold text-cyan-900 dark:text-cyan-100 mb-2">Implementation Includes:</h4>
            <ul className="text-sm text-cyan-800 dark:text-cyan-200 space-y-1">
              <li>• Toast POS → Rosnet automatic sync setup</li>
              <li>• AI-powered prep list generation</li>
              <li>• Automated vendor ordering system</li>
              <li>• Real-time data validation</li>
              <li>• Training and go-live support</li>
            </ul>
          </div>

          <Button 
            type="submit" 
            data-testid="button-begin-implementation"
            className="w-full bg-cyan-600 hover:bg-cyan-700 text-white"
            disabled={isRequesting}
          >
            {isRequesting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Sending Request...
              </>
            ) : (
              <>
                <Rocket className="h-4 w-4 mr-2" />
                Begin Implementation
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}