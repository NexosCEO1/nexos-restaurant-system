import { Utensils, TrendingUp, FolderSync, ClipboardList, BarChart, FileText, Settings, ShoppingCart, DollarSign, CreditCard, Plus, Building2, CalendarDays, Shield } from "lucide-react";
import { Link, useLocation } from "wouter";

export function Sidebar() {
  const [location] = useLocation();
  
  const menuItems = [
    { icon: TrendingUp, label: "Dashboard", path: "/", active: location === "/" },
    { icon: ShoppingCart, label: "Vendor Management", path: "/vendor-management", active: location === "/vendor-management" },
    { icon: CalendarDays, label: "Scheduling", path: "/scheduling", active: location === "/scheduling" },
    { icon: DollarSign, label: "Pricing & ROI", path: "/pricing", active: location === "/pricing" },
    { icon: Building2, label: "Corporation", path: "/corporation", active: location === "/corporation" },
    { icon: CreditCard, label: "Subscription", path: "/subscription", active: location === "/subscription" },
    { icon: Plus, label: "New Subscription", path: "/billing", active: location === "/billing" },
    { icon: FolderSync, label: "Data FolderSync", path: "/data-folder-sync", active: location === "/data-folder-sync" },
    { icon: ClipboardList, label: "Prep Lists", path: "/prep-lists", active: location === "/prep-lists" },
    { icon: BarChart, label: "Analytics", path: "/analytics", active: location === "/analytics" },
    { icon: FileText, label: "Audit Logs", path: "/audit-logs", active: location === "/audit-logs" },
    { icon: Settings, label: "Settings", path: "/settings", active: location === "/settings" },
    { icon: Shield, label: "Master Admin", path: "/master-admin", active: location === "/master-admin" },
  ];

  return (
    <aside className="w-52 professional-glass border-r border-border flex flex-col" data-testid="sidebar">
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Utensils className="text-primary-foreground text-lg" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground tracking-tight">NEXOS</h1>
            <p className="text-xs text-muted-foreground font-medium">Next-Generation Restaurant Operating System</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item, index) => (
            <li key={index}>
              {item.path === "#" ? (
                <button
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md transition-colors ${
                    item.active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground opacity-50 cursor-not-allowed"
                  }`}
                  disabled
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              ) : (
                <Link href={item.path}>
                  <button
                    className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md transition-colors ${
                      item.active
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                    }`}
                    data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </button>
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>
      
      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
            <span className="text-muted-foreground text-sm font-medium">M</span>
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">Manager</p>
            <p className="text-xs text-muted-foreground">Store #1247</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
