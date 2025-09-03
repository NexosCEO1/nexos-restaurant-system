import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { FileText, Shield, CheckCircle, Loader2, AlertCircle } from "lucide-react";
import Footer from "@/components/Footer";

export default function ServiceAgreement() {
  const [digitalSignature, setDigitalSignature] = useState("");
  const [executiveTitle, setExecutiveTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Handle unhandled promise rejections specifically for this component
  useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error('🚨 Unhandled promise rejection in ServiceAgreement:', event.reason);
      event.preventDefault();
      
      setIsProcessing(false);
      toast({
        title: "Service Agreement Error",
        description: "A technical error occurred. Please refresh the page and try again.",
        variant: "destructive",
      });
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    
    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, [toast]);

  // Get subscription data to pre-fill agreement
  const { data: subscriptionData, isLoading } = useQuery({
    queryKey: ['/api/billing/subscription/bbfd8b50-d1f8-4cd2-abac-cc736c229977'],
    retry: false,
    staleTime: 0, // Always fetch fresh data
    refetchOnMount: true,
  });
  
  const subscription = (subscriptionData as any)?.subscription;

  // Check for existing agreement using dynamic subscription ID
  const { data: existingAgreement } = useQuery({
    queryKey: ['/api/agreements/status'],
    retry: false,
    staleTime: 0, // Always fetch fresh data
    refetchOnMount: true,
  });

  const signAgreementMutation = useMutation({
    mutationFn: async (signatureData: any) => {
      try {
        console.log('🔍 Starting agreement signing process...', signatureData);
        
        // Get FRESH subscription data before signing
        const freshSubResponse = await fetch('/api/billing/subscription/bbfd8b50-d1f8-4cd2-abac-cc736c229977');
        if (!freshSubResponse.ok) {
          const errorText = await freshSubResponse.text();
          console.error('❌ Failed to fetch subscription:', errorText);
          throw new Error(`Failed to fetch subscription data: ${freshSubResponse.status}`);
        }
        
        const freshSubData = await freshSubResponse.json();
        console.log('✅ Fresh subscription data:', freshSubData);
        
        const freshSubscriptionId = freshSubData.subscription?.id;
        
        if (!freshSubscriptionId) {
          console.error('❌ No subscription ID found in response:', freshSubData);
          throw new Error('No active subscription found - please create a subscription first');
        }
        
        // Use fresh subscription ID for signing
        const signingPayload = {
          subscriptionId: freshSubscriptionId,
          clientSignature: signatureData.clientSignature,
          executiveTitle: signatureData.executiveTitle,
          companyName: signatureData.companyName,
          ipAddress: '127.0.0.1',
          userAgent: navigator.userAgent
        };
        
        console.log('🔍 Sending signing payload to backend:', signingPayload);
        
        const response = await apiRequest("POST", "/api/agreements/sign", signingPayload);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('❌ Agreement signing failed:', errorText);
          throw new Error(`Agreement signing failed: ${response.status} - ${errorText}`);
        }
        
        const result = await response.json();
        console.log('✅ Agreement signed successfully:', result);
        return result;
        
      } catch (error: any) {
        console.error('❌ Agreement signing error:', error);
        throw new Error(error.message || 'Failed to sign agreement - please try again');
      }
    },
    onSuccess: (data) => {
      console.log('✅ Agreement mutation succeeded:', data);
      setIsProcessing(false);
      toast({
        title: "Agreement Signed Successfully",
        description: "NEXOS integration authorized! Proceeding to implementation fee payment...",
      });
      
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['/api/agreements/status'] });
      queryClient.invalidateQueries({ queryKey: ['/api/billing/subscription/bbfd8b50-d1f8-4cd2-abac-cc736c229977'] });
      
      // Redirect to billing page after successful signing
      setTimeout(() => {
        console.log('🔄 Redirecting to billing page...');
        window.location.href = '/billing';
      }, 2000);
    },
    onError: (error: any) => {
      console.error('❌ Agreement signing mutation failed:', error);
      setIsProcessing(false);
      toast({
        title: "Error Signing Agreement",
        description: error.message || "Failed to process digital signature - please try again",
        variant: "destructive",
      });
    }
  });

  const handleSignAgreement = async () => {
    try {
      console.log('🔍 Starting agreement signing validation...');
      
      // Comprehensive validation
      if (!digitalSignature.trim()) {
        toast({
          title: "Digital Signature Required",
          description: "Please enter your full legal name as your digital signature",
          variant: "destructive",
        });
        return;
      }

      if (!executiveTitle.trim()) {
        toast({
          title: "Executive Title Required",
          description: "Please specify your executive title/position (CEO, President, GM, etc.)",
          variant: "destructive",
        });
        return;
      }

      if (!companyName.trim()) {
        toast({
          title: "Company Name Required",
          description: "Please enter your company/restaurant name",
          variant: "destructive",
        });
        return;
      }

      if (!agreedToTerms) {
        toast({
          title: "Agreement Confirmation Required",
          description: "Please confirm you agree to the NEXOS service terms before signing",
          variant: "destructive",
        });
        return;
      }

      // Set processing state
      setIsProcessing(true);
      console.log('✅ Validation passed, proceeding with signature...');

      const signatureData = {
        clientSignature: digitalSignature.trim(),
        executiveTitle: executiveTitle.trim(),
        companyName: companyName.trim()
      };

      console.log('🔍 Signature data prepared:', signatureData);
      
      // Trigger the mutation with proper error handling
      signAgreementMutation.mutate(signatureData);
      
    } catch (error: any) {
      console.error('❌ Error in handleSignAgreement:', error);
      setIsProcessing(false);
      toast({
        title: "Signing Process Error",
        description: error.message || "An unexpected error occurred during signing",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if ((existingAgreement as any)?.status === 'signed') {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto">
          <Card className="bg-card border-border text-center">
            <CardHeader>
              <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
              <CardTitle className="text-2xl text-card-foreground">Service Agreement Complete</CardTitle>
              <CardDescription className="text-muted-foreground">
                NEXOS enterprise integration authorized and ready to proceed
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-6">
                Your service agreement was signed on {new Date((existingAgreement as any).clientSignedAt).toLocaleDateString()}.
                NEXOS now has full authorization to integrate with your restaurant systems.
              </p>
              <Button 
                onClick={() => window.location.href = '/billing'} 
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
                data-testid="button-continue-to-billing"
              >
                Continue to Implementation
              </Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <Card className="bg-card border-border">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <FileText className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-3xl text-card-foreground">NEXOS Enterprise Service Agreement</CardTitle>
            <CardDescription className="text-muted-foreground text-lg">
              Legal authorization required before system integration
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Agreement Content */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-card-foreground flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Service Agreement & System Access Authorization
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              This agreement grants NEXOS full access to integrate with your restaurant systems
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="prose prose-slate dark:prose-invert max-w-none">
              
              {/* Agreement Preview */}
              <div className="bg-muted p-6 rounded-lg border border-border max-h-96 overflow-y-auto">
                <div className="text-sm space-y-4">
                  <div className="border-b border-border pb-4">
                    <h3 className="text-lg font-semibold text-primary">NEXOS ENTERPRISE SERVICE AGREEMENT</h3>
                    <p className="text-muted-foreground">Universal Next-Generation Restaurant Operating System</p>
                    <p className="text-sm text-muted-foreground">Titan Innovations LLC</p>
                  </div>

                  <div className="space-y-3">
                    <p><strong>EFFECTIVE DATE:</strong> {new Date().toLocaleDateString()}</p>
                    <p><strong>CLIENT:</strong> Restaurant Enterprise ({subscription?.locationCount} locations)</p>
                    <p><strong>SERVICE TIER:</strong> {subscription?.tier?.charAt(0).toUpperCase() + subscription?.tier?.slice(1)}</p>
                    <p><strong>MONTHLY INVESTMENT:</strong> ${parseFloat(subscription?.monthlyAmount || "0").toLocaleString()}</p>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-semibold text-card-foreground">1. SYSTEM ACCESS AUTHORIZATION</h4>
                    <p className="text-sm">Client grants NEXOS comprehensive access to:</p>
                    <ul className="text-sm space-y-1 ml-4">
                      <li>• <strong>Full API Access:</strong> Toast POS, Rosnet, and connected restaurant systems</li>
                      <li>• <strong>Data Processing Rights:</strong> Process and optimize all operational data</li>
                      <li>• <strong>Automated System Control:</strong> Execute orders, sync operations, integrations</li>
                      <li>• <strong>Real-time Monitoring:</strong> Sales data, inventory levels, operational metrics</li>
                      <li>• <strong>Vendor Integration:</strong> Connect with supplier systems for automated ordering</li>
                    </ul>

                    <h4 className="font-semibold text-card-foreground">2. ENTERPRISE SERVICES INCLUDED</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>✅ Toast POS → Rosnet Auto-Sync</div>
                      <div>✅ Intelligent Vendor Ordering</div>
                      <div>✅ Automated Prep List Generation</div>
                      <div>✅ Real-time Sales Validation</div>
                      <div>✅ End-of-Day Automation</div>
                      <div>✅ Military-Grade Security (AES-256-GCM)</div>
                      <div>✅ 24/7 System Monitoring</div>
                      <div>✅ Enterprise Support</div>
                    </div>

                    <h4 className="font-semibold text-card-foreground">3. SECURITY & COMPLIANCE</h4>
                    <ul className="text-sm space-y-1 ml-4">
                      <li>• Military-grade AES-256-GCM encryption for all data</li>
                      <li>• Real-time threat detection and security monitoring</li>
                      <li>• Comprehensive audit logging with immutable records</li>
                      <li>• Multi-factor authentication for administrative access</li>
                    </ul>

                    <h4 className="font-semibold text-card-foreground">4. SERVICE GUARANTEES</h4>
                    <ul className="text-sm space-y-1 ml-4">
                      <li>• <strong>Uptime:</strong> 99.9% system availability</li>
                      <li>• <strong>Accuracy:</strong> 99%+ in all automated processes</li>
                      <li>• <strong>Response Time:</strong> &lt;2 second average operations</li>
                      <li>• <strong>Support:</strong> 24/7 enterprise technical support</li>
                    </ul>

                    <div className="bg-amber-50 dark:bg-amber-950 p-4 rounded border border-amber-200 dark:border-amber-800">
                      <p className="text-sm text-amber-800 dark:text-amber-200">
                        <strong>Important:</strong> This agreement authorizes NEXOS to perform automated 
                        operations including vendor ordering, inventory management, and system integrations 
                        on your behalf to optimize restaurant operations.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Digital Signature Section */}
              <div className="mt-8 space-y-6">
                <h3 className="text-xl font-semibold text-card-foreground">Digital Signature</h3>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="company" className="text-card-foreground">
                      Company/Restaurant Name *
                    </Label>
                    <Input
                      id="company"
                      data-testid="input-company-name"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Restaurant or company name"
                      className="mb-4"
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="title" className="text-card-foreground">
                      Executive Title/Position *
                    </Label>
                    <Input
                      id="title"
                      data-testid="input-executive-title"
                      value={executiveTitle}
                      onChange={(e) => setExecutiveTitle(e.target.value)}
                      placeholder="CEO, President, General Manager, Operating Partner, etc."
                      className="mb-4"
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      Must be an executive with authority to bind the business to agreements
                    </p>
                  </div>
                  
                  <div>
                    <Label htmlFor="signature" className="text-card-foreground">
                      Full Legal Name (Digital Signature) *
                    </Label>
                    <Input
                      id="signature"
                      data-testid="input-digital-signature"
                      value={digitalSignature}
                      onChange={(e) => setDigitalSignature(e.target.value)}
                      placeholder="Enter your full legal name"
                      className="font-serif text-lg"
                      required
                    />
                    <p className="text-sm text-muted-foreground mt-1">
                      By typing your name, you agree this constitutes a legal digital signature
                    </p>
                  </div>

                  <div className="flex items-start space-x-3">
                    <Checkbox
                      id="agree-terms"
                      checked={agreedToTerms}
                      onCheckedChange={(checked) => setAgreedToTerms(checked as boolean)}
                      data-testid="checkbox-agree-terms"
                    />
                    <Label htmlFor="agree-terms" className="text-sm text-card-foreground leading-relaxed">
                      I acknowledge that I have read, understood, and agree to the terms of this NEXOS Enterprise Service Agreement. 
                      I authorize NEXOS to access and integrate with our restaurant systems as outlined above.
                    </Label>
                  </div>
                </div>

                {/* Warning Notice */}
                <div className="bg-red-50 dark:bg-red-950 p-4 rounded border border-red-200 dark:border-red-800">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-red-800 dark:text-red-200">Authorization Notice</h4>
                      <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                        This agreement grants NEXOS comprehensive access to your restaurant's POS system, 
                        operational software, and vendor systems. Please review all terms carefully before signing.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Sign Button */}
                <Button 
                  onClick={handleSignAgreement}
                  disabled={!digitalSignature.trim() || !executiveTitle.trim() || !companyName.trim() || !agreedToTerms || isProcessing}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-lg py-6"
                  data-testid="button-sign-agreement"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Processing Legal Signature...
                    </>
                  ) : (
                    <>
                      <FileText className="mr-2 h-5 w-5" />
                      Sign NEXOS Enterprise Service Agreement
                    </>
                  )}
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                  After signing, you'll proceed to secure $500 implementation fee payment, then NEXOS integration begins immediately.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
}