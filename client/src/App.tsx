import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Dashboard from "@/pages/dashboard";
import VendorManagement from "@/pages/vendor-management";
import Pricing from "@/pages/pricing";
import Subscription from "@/pages/subscription";
import Billing from "@/pages/billing";
import DataFolderSync from "@/pages/data-folder-sync";
import PrepLists from "@/pages/prep-lists";
import Analytics from "@/pages/analytics";
import AuditLogs from "@/pages/audit-logs";
import Settings from "@/pages/settings";
import ServiceAgreement from "@/pages/ServiceAgreement";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import TermsOfService from "@/pages/TermsOfService";
import NotFound from "@/pages/not-found";
import { Component, ErrorInfo, ReactNode } from "react";
import { useWebSocket } from "@/hooks/useWebSocket";

// Error Boundary Component
class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    console.error('🚨 React Error Boundary caught error:', error);
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('🚨 Error Boundary Details:', {
      error: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-6">
          <div className="text-center space-y-4">
            <h1 className="text-2xl font-bold text-red-600">System Error Detected</h1>
            <p className="text-muted-foreground">
              NEXOS encountered an unexpected error. Please refresh the page.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90"
            >
              Refresh Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}


function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/vendor-management" component={VendorManagement} />
      <Route path="/pricing" component={Pricing} />
      <Route path="/subscription" component={Subscription} />
      <Route path="/billing" component={Billing} />
      <Route path="/data-folder-sync" component={DataFolderSync} />
      <Route path="/prep-lists" component={PrepLists} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/audit-logs" component={AuditLogs} />
      <Route path="/settings" component={Settings} />
      <Route path="/service-agreement" component={ServiceAgreement} />
      <Route path="/privacy-policy" component={PrivacyPolicy} />
      <Route path="/terms-of-service" component={TermsOfService} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const { connected, error: wsError } = useWebSocket();

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background">
        <div className="w-full max-w-none mx-auto">
          <Switch>
            <Route path="/" component={Dashboard} />
            <Route path="/billing" component={Billing} />
            <Route path="/subscription" component={Subscription} />
            <Route path="/service-agreement" component={ServiceAgreement} />
            <Route path="/settings" component={Settings} />
            <Route path="/analytics" component={Analytics} />
            <Route path="/vendor-management" component={VendorManagement} />
            <Route path="/prep-lists" component={PrepLists} />
            <Route path="/audit-logs" component={AuditLogs} />
            <Route path="/data-folder-sync" component={DataFolderSync} />
            <Route path="/pricing" component={Pricing} />
            <Route path="/privacy" component={PrivacyPolicy} />
            <Route path="/terms" component={TermsOfService} />
            <Route component={NotFound} />
          </Switch>
        </div>

        {/* WebSocket Status Indicator */}
        {wsError && (
          <div className="fixed bottom-4 right-4 bg-red-500 text-white px-4 py-2 rounded shadow-lg">
            Connection Issue: {wsError}
          </div>
        )}

        <Toaster />
      </div>
    </ErrorBoundary>
  );
}

export default App;