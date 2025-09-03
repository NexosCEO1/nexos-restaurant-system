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
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
