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
import { getPricingTier, calculateMonthlyPrice } from "@/utils/pricing";

if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const subscriptionSchema = z.object({
  contactName: z.string().min(2, "Contact name must be at least 2 characters"),
  contactEmail: z.string().email("Please enter a valid email address"),
  tier: z.enum(["essential", "professional", "advanced", "elite", "enterprise"]),
  locationCount: z.number().min(1, "Must have at least 1 location").max(500, "Maximum 500 locations"),
  storeId: z.string().min(1, "Store ID is required")
});

type SubscriptionFormData = z.infer<typeof subscriptionSchema>;

// Embedded Service Agreement Component for billing workflow
const ServiceAgreementComponent = ({ 
  subscriptionId, 
  onAgreementSigned 
}: { 
  subscriptionId: string; 
  onAgreementSigned: () => void;
}) => {
  const [clientSignature, setClientSignature] = useState('');
  const [executiveTitle, setExecutiveTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const { toast } = useToast();

  const signAgreementMutation = useMutation({
    mutationFn: async (signatureData: any) => {
      const response = await apiRequest("POST", "/api/agreements/sign", signatureData);
      return response.json();
    },
    onSuccess: () => {
      onAgreementSigned();
    },
    onError: (error: any) => {
      toast({
        title: "Error Signing Agreement",
        description: error.message || "Failed to process signature",
        variant: "destructive",
      });
    }
  });

  const handleSign = () => {
    if (!clientSignature.trim() || !executiveTitle.trim() || !companyName.trim()) {
      toast({
        title: "Missing Information",
        description: "All fields are required for executive verification",
        variant: "destructive",
      });
      return;
    }

    signAgreementMutation.mutate({
      subscriptionId,
      clientSignature: clientSignature.trim(),
      executiveTitle: executiveTitle.trim(),
      companyName: companyName.trim(),
      ipAddress: undefined,
      userAgent: navigator.userAgent
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-muted p-6 rounded-lg max-h-96 overflow-y-auto">
        <h3 className="font-bold text-lg mb-4">NEXOS Enterprise Service Agreement</h3>
        
        <div className="space-y-4 text-sm">
          <div>
            <h4 className="font-semibold mb-2">1. SERVICE AUTHORIZATION</h4>
            <p>Client authorizes NEXOS to integrate with existing POS and operational systems for automated restaurant management.</p>
          </div>

          <div>
            <h4 className="font-semibold mb-2">2. IMPLEMENTATION TERMS</h4>
            <ul className="list-disc pl-5 space-y-1">
              <li>$500 implementation fee due immediately upon signing</li>
              <li>Monthly service fees begin after 30-day integration period</li>
              <li>Full system automation within 14 business days</li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-2">3. DATA SECURITY</h4>
            <p>NEXOS employs military-grade AES-256 encryption and maintains SOC 2 Type II compliance for all client data.</p>
          </div>

          <div>
            <h4 className="font-semibold mb-2">4. OPERATIONAL GUARANTEE</h4>
            <p>NEXOS guarantees 99.9% uptime and 24/7 system monitoring for uninterrupted restaurant operations.</p>
          </div>
        </div>
      </div>

      <div className="space-y-4 p-4 bg-amber-50 dark:bg-amber-950 rounded-lg border border-amber-200 dark:border-amber-800">
        <h3 className="font-semibold text-amber-900 dark:text-amber-100">Executive Authorization Required</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="executiveTitle" className="text-amber-800 dark:text-amber-200">Executive Title *</Label>
            <Input
              id="executiveTitle"
              data-testid="input-executive-title"
              value={executiveTitle}
              onChange={(e) => setExecutiveTitle(e.target.value)}
              placeholder="CEO, President, Owner, etc."
              className="bg-background"
            />
          </div>
          <div>
            <Label htmlFor="companyName" className="text-amber-800 dark:text-amber-200">Legal Company Name *</Label>
            <Input
              id="companyName"
              data-testid="input-company-name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Company LLC, Inc., etc."
              className="bg-background"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="clientSignature" className="text-amber-800 dark:text-amber-200">Digital Signature *</Label>
          <Input
            id="clientSignature"
            data-testid="input-digital-signature"
            value={clientSignature}
            onChange={(e) => setClientSignature(e.target.value)}
            placeholder="Type your full legal name"
            className="bg-background"
          />
          <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
            By typing your name, you agree to the terms above and authorize NEXOS enterprise implementation
          </p>
        </div>

        <Button
          onClick={handleSign}
          disabled={signAgreementMutation.isPending || !clientSignature.trim() || !executiveTitle.trim() || !companyName.trim()}
          className="w-full bg-amber-600 hover:bg-amber-700 text-white"
          data-testid="button-sign-agreement"
        >
          {signAgreementMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processing Signature...
            </>
          ) : (
            <>
              <CheckCircle className="mr-2 h-4 w-4" />
              Sign Agreement & Authorize Implementation
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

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
        <PaymentElement 
          options={{
            // Configure payment methods - Add ACH, remove Link
            paymentMethodTypes: ['card', 'us_bank_account'],
            wallets: {
              applePay: 'never',
              googlePay: 'never'
            },
            fields: {
              billingDetails: {
                address: 'never'
              }
            }
          }}
        />
        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
          <p className="text-sm text-blue-800 dark:text-blue-200">
            <strong>ACH Bank Transfer Available:</strong> For enhanced security, you can pay via ACH bank transfer. 
            ACH payments typically process within 1-2 business days and provide direct bank-to-bank transfers.
          </p>
        </div>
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
            Pay $500 Implementation Fee (Card or ACH)
          </>
        )}
      </Button>
    </form>
  );
};

export default function Billing() {
  const [currentStep, setCurrentStep] = useState<'form' | 'agreement' | 'payment' | 'success'>('form');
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

  // Auto-adjust tier based on location count using original pricing structure
  const locationCount = form.watch('locationCount');
  useEffect(() => {
    if (locationCount) {
      const pricingTier = getPricingTier(locationCount);
      let newTier: string;
      
      if (pricingTier.name === "NEXOS Essential") {
        newTier = 'essential';
      } else if (pricingTier.name === "NEXOS Professional") {
        newTier = 'professional';
      } else if (pricingTier.name === "NEXOS Advanced") {
        newTier = 'advanced';
      } else if (pricingTier.name === "NEXOS Elite") {
        newTier = 'elite';
      } else if (pricingTier.name === "NEXOS Enterprise") {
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
      setCurrentStep('agreement'); // FORCE agreement step before payment
      toast({
        title: "Enterprise Service Configured",
        description: `Monthly investment: $${data.billing.monthlyAmount.toLocaleString()}. Please sign service agreement to proceed.`,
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

  // Success page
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
                Advanced next-generation vendor ordering and operational intelligence are now active.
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

  // Agreement step - MANDATORY before payment
  if (currentStep === 'agreement' && subscriptionResponse) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                NEXOS Service Agreement Required
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Legal service agreement must be signed before payment processing begins
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-muted p-4 rounded-lg mb-6">
                <h3 className="text-card-foreground font-semibold mb-3">Enterprise Service Summary</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Contact:</span>
                    <span className="text-card-foreground ml-2">{form.getValues('contactName')}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Service Tier:</span>
                    <span className="text-card-foreground ml-2 capitalize">{form.getValues('tier')}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Locations:</span>
                    <span className="text-card-foreground ml-2">{form.getValues('locationCount')}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Monthly Investment:</span>
                    <span className="text-primary font-semibold ml-2">
                      ${subscriptionResponse.billing.monthlyAmount.toLocaleString()}/month
                    </span>
                  </div>
                </div>
              </div>

              {/* Agreement Component */}
              <ServiceAgreementComponent 
                subscriptionId={subscriptionResponse.subscription.id}
                onAgreementSigned={() => {
                  toast({
                    title: "Agreement Signed Successfully", 
                    description: "Proceeding to secure $500 implementation fee payment..."
                  });
                  setCurrentStep('payment');
                }}
              />

              <div className="mt-6 p-4 bg-amber-50 dark:bg-amber-950 rounded-lg border border-amber-200 dark:border-amber-800">
                <p className="text-amber-800 dark:text-amber-200 text-sm flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  <strong>Payment Security:</strong> No payment will be processed until service agreement is legally signed
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Payment step - only accessible after agreement signed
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
                Secure $500 implementation fee payment (agreement signed ✓)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Service Summary */}
              <div className="bg-muted p-4 rounded-lg mb-6">
                <h3 className="text-card-foreground font-semibold mb-3">Implementation Fee Payment</h3>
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
                    <span className="text-muted-foreground">Monthly Service Value:</span>
                    <span className="text-muted-foreground">
                      ${subscriptionResponse.billing.monthlyAmount.toLocaleString()}/month (starts after integration)
                    </span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span className="text-card-foreground">Implementation Fee Due Now:</span>
                    <span className="text-primary">${subscriptionResponse.billing.setupFee.toLocaleString()}</span>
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
                    },
                    // Configure payment methods - adding ACH and removing Link
                    paymentMethodCreation: 'manual'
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

  // Information collection form (step 1)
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
                <div className="space-y-4">
                  <h3 className="text-card-foreground font-semibold flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Primary Contact Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="contactName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-card-foreground">Contact Name</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Primary contact name" 
                              {...field} 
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
                              placeholder="contact@restaurant.com" 
                              type="email" 
                              {...field} 
                              data-testid="input-contact-email"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Location Information */}
                <div className="space-y-4">
                  <h3 className="text-card-foreground font-semibold flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    Restaurant Locations
                  </h3>
                  <FormField
                    control={form.control}
                    name="locationCount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-card-foreground">Number of Locations</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="100" 
                            min="1"
                            max="500"
                            {...field}
                            onChange={(e) => {
                              const value = e.target.value;
                              if (value === '') {
                                field.onChange('');
                              } else {
                                const numValue = parseInt(value);
                                if (!isNaN(numValue) && numValue > 0) {
                                  field.onChange(numValue);
                                }
                              }
                            }}
                            data-testid="input-location-count"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Service Tier */}
                <div className="space-y-4">
                  <h3 className="text-card-foreground font-semibold flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    Service Tier
                  </h3>
                  <FormField
                    control={form.control}
                    name="tier"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-card-foreground">Enterprise Tier</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-tier">
                              <SelectValue placeholder="Select service tier" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="essential">Essential (1-10 locations) - $2,750/location/month</SelectItem>
                            <SelectItem value="professional">Professional (11-25 locations) - $2,400/location/month</SelectItem>
                            <SelectItem value="advanced">Advanced (26-50 locations) - $2,100/location/month</SelectItem>
                            <SelectItem value="elite">Elite (51-199 locations) - $1,950/location/month</SelectItem>
                            <SelectItem value="enterprise">Enterprise (200+ locations) - $1,800/location/month</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button 
                  type="submit" 
                  disabled={createSubscriptionMutation.isPending}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                  data-testid="button-create-subscription"
                >
                  {createSubscriptionMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Configuring Enterprise Service...
                    </>
                  ) : (
                    <>
                      <Rocket className="mr-2 h-4 w-4" />
                      Configure NEXOS Enterprise Service
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}