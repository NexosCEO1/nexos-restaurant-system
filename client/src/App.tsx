import React from 'react';
import { Router, Route } from 'wouter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import Dashboard from '@/pages/dashboard';
import Analytics from '@/pages/analytics';
import PrepLists from '@/pages/prep-lists';
import DataFolderSync from '@/pages/data-folder-sync';
import VendorManagement from '@/pages/vendor-management';
import Settings from '@/pages/settings';
import Billing from '@/pages/billing';
import Subscription from '@/pages/subscription';
import AuditLogs from '@/pages/audit-logs';
import Pricing from '@/pages/pricing';
import Scheduling from '@/pages/scheduling';
import TermsOfService from '@/pages/TermsOfService';
import PrivacyPolicy from '@/pages/PrivacyPolicy';
import ServiceAgreement from '@/pages/ServiceAgreement';
import CorporationDashboard from '@/pages/CorporationDashboard';
import OAuthLogin from '@/pages/OAuthLogin';
import MasterAdmin from '@/pages/MasterAdmin';
import DemoApp from '@/pages/DemoApp';
import LoginPage from '@/components/LoginPage';
import { useWebSocket } from '@/hooks/useWebSocket';
import { StoreProvider } from '@/context/StoreContext';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('🚨 React Error Boundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center space-y-4">
            <h1 className="text-2xl font-bold text-destructive">Something went wrong</h1>
            <p className="text-muted-foreground">The application encountered an unexpected error.</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchOnWindowFocus: false,
      // Default queryFn to handle all API requests
      queryFn: async ({ queryKey }) => {
        const url = Array.isArray(queryKey) ? queryKey[0] : queryKey;
        const response = await fetch(String(url));
        if (!response.ok) {
          if (response.status === 404) {
            return null;
          }
          throw new Error(`API request failed: ${response.statusText}`);
        }
        return response.json();
      },
    },
  },
});

function AppContent() {
  // WebSocket hook can now safely use QueryClient context
  const { connected, error: wsError } = useWebSocket();

  // AGGRESSIVE ROUTING FIX: Prevent any paths on nexossolutions.net  
  React.useEffect(() => {
    const hostname = window.location.hostname;
    const pathname = window.location.pathname;
    
    // NUCLEAR OPTION: nexossolutions.net must ALWAYS be at root
    if (hostname.includes('nexossolutions.net') && pathname !== '/') {
      console.log('🚫 BLOCKING PATH:', pathname, 'on nexossolutions.net - forcing root');
      window.location.href = 'https://nexossolutions.net/';
      return;
    }
  }, []);

  // CONTINUOUS MONITORING: Check every second to prevent redirects
  React.useEffect(() => {
    const interval = setInterval(() => {
      const hostname = window.location.hostname;
      const pathname = window.location.pathname;
      
      if (hostname.includes('nexossolutions.net') && pathname !== '/') {
        console.log('🚨 DETECTED UNWANTED PATH:', pathname, '- redirecting to root');
        window.location.href = 'https://nexossolutions.net/';
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // STRICT DOMAIN ROUTING: Only show demo on nexossolutionsdemo.net
  const isDemoRequest = window.location.hostname.includes('nexossolutionsdemo.net');
  const isMasterAdminDomain = window.location.hostname.includes('nexossolutions.net') || !isDemoRequest;
  
  // Debug logging
  console.log('🚀 NEXOS FIXED ROUTING:');
  console.log('- Full URL:', window.location.href);
  console.log('- Hostname:', window.location.hostname);
  console.log('- Pathname:', window.location.pathname);
  console.log('- Show Demo?', isDemoRequest);
  console.log('- Show Master Admin?', isMasterAdminDomain);
  
  const [isAuthenticated, setIsAuthenticated] = React.useState(() => {
    return localStorage.getItem('nexos_master_auth') === 'authenticated';
  });

  const handleLogin = (password: string) => {
    // Simple password check for master admin access
    if (password === 'NexosCEO$') {
      localStorage.setItem('nexos_master_auth', 'authenticated');
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    localStorage.removeItem('nexos_master_auth');
    setIsAuthenticated(false);
  };
  
  // DEMO: Show demo page for /demo paths or demo domain
  if (isDemoRequest) {
    console.log('✅ Rendering Demo App');
    return (
      <div className="min-h-screen bg-background">
        <DemoApp />
      </div>
    );
  }

  // If it's master admin domain but not authenticated, show login
  if (isMasterAdminDomain && !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="w-full max-w-md space-y-8 p-6">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-blue-600">
              <div className="h-6 w-6 text-white font-bold">N</div>
            </div>
            <h2 className="mt-6 text-3xl font-bold tracking-tight text-white">
              NEXOS Master Admin
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              Secure access to enterprise management system
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur border border-white/20 rounded-lg p-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">Authentication Required</h3>
                <p className="text-gray-300 text-sm">Enter the master admin password to access the system</p>
              </div>

              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target as HTMLFormElement);
                const password = formData.get('password') as string;
                if (handleLogin(password)) {
                  // Login successful, component will re-render
                } else {
                  alert('Invalid password. Access denied.');
                }
              }} className="space-y-4">
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
                    Master Password
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white/90 text-black placeholder-gray-500"
                    placeholder="Enter master admin password"
                    data-testid="input-master-password"
                  />
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md transition-colors"
                  data-testid="button-login-submit"
                >
                  Access System
                </button>
              </form>
            </div>
          </div>

          <div className="text-center">
            <p className="text-xs text-gray-500">
              NEXOS Enterprise Management System • Secure Access Portal
            </p>
          </div>
        </div>
      </div>
    );
  }
  
  // If it's master admin domain and authenticated, show admin dashboard

  return (
    <Router>
      <div className="min-h-screen bg-background">
        <div className="flex h-screen overflow-hidden">
          <Sidebar />
          <div className="flex-1 flex flex-col overflow-hidden">
            <Header onLogout={isMasterAdminDomain ? handleLogout : undefined} />
            <main className="flex-1 overflow-auto p-6">
              <Route path="/" component={isMasterAdminDomain ? MasterAdmin : Dashboard} />
              <Route path="/analytics" component={Analytics} />
              <Route path="/prep-lists" component={PrepLists} />
              <Route path="/data-folder-sync" component={DataFolderSync} />
              <Route path="/vendor-management" component={VendorManagement} />
              <Route path="/scheduling" component={Scheduling} />
              <Route path="/settings" component={Settings} />
              <Route path="/billing" component={Billing} />
              <Route path="/subscription" component={Subscription} />
              <Route path="/audit-logs" component={AuditLogs} />
              <Route path="/pricing" component={Pricing} />
              <Route path="/terms" component={TermsOfService} />
              <Route path="/privacy" component={PrivacyPolicy} />
              <Route path="/service-agreement" component={ServiceAgreement} />
              <Route path="/corporation" component={CorporationDashboard} />
              <Route path="/oauth-login" component={OAuthLogin} />
              <Route path="/master-admin" component={MasterAdmin} />
              <Route path="/nexos-admin-private" component={MasterAdmin} />
              <Route path="/demo" component={DemoApp} />
            </main>
          </div>
        </div>
        <Toaster />
      </div>
    </Router>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <StoreProvider>
          <AppContent />
        </StoreProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;