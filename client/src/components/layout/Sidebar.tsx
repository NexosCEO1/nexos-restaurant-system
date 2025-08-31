import { Utensils, TrendingUp, FolderSync, ClipboardList, BarChart, FileText, Settings } from "lucide-react";

export function Sidebar() {
  const menuItems = [
    { icon: TrendingUp, label: "Dashboard", active: true },
    { icon: FolderSync, label: "Data FolderSync" },
    { icon: ClipboardList, label: "Prep Lists" },
    { icon: BarChart, label: "Analytics" },
    { icon: FileText, label: "Audit Logs" },
    { icon: Settings, label: "Settings" },
  ];

  return (
    <aside className="w-64 bg-card border-r border-border flex flex-col" data-testid="sidebar">
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Utensils className="text-primary-foreground text-lg" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground">Restaurant Bridge</h1>
            <p className="text-sm text-muted-foreground">Doherty Enterprises</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item, index) => (
            <li key={index}>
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
