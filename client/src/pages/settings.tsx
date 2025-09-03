import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Settings as SettingsIcon, User, Bell, Lock, Database, Wifi } from "lucide-react";

export default function Settings() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      
      <main className="flex-1 p-6">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <SettingsIcon className="w-8 h-8 text-primary" />
              <h1 className="text-3xl font-bold text-foreground" data-testid="text-page-title">
                Settings
              </h1>
              <Badge variant="secondary">Manager Access</Badge>
            </div>
            <p className="text-muted-foreground text-lg" data-testid="text-page-description">
              Configure your NEXOS system preferences and account settings
            </p>
          </div>

          {/* Settings Categories */}
          <div className="space-y-6">
            {/* Account Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5 text-blue-500" />
                  Account Settings
                </CardTitle>
                <CardDescription>
                  Manage your personal account information and preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input id="username" value="manager" disabled />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Input id="role" value="Manager" disabled />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="store">Store Location</Label>
                  <Input id="store" value="Store #1247" disabled />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch id="email-notifications" />
                  <Label htmlFor="email-notifications">Enable email notifications</Label>
                </div>
              </CardContent>
            </Card>

            {/* Notification Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-yellow-500" />
                  Notification Preferences
                </CardTitle>
                <CardDescription>
                  Control when and how you receive system notifications
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="sync-alerts">Sync Status Alerts</Label>
                    <p className="text-sm text-muted-foreground">Get notified about data synchronization status</p>
                  </div>
                  <Switch id="sync-alerts" defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="error-alerts">Error Notifications</Label>
                    <p className="text-sm text-muted-foreground">Receive alerts for system errors and issues</p>
                  </div>
                  <Switch id="error-alerts" defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="vendor-alerts">Vendor Order Alerts</Label>
                    <p className="text-sm text-muted-foreground">Notifications for automated vendor orders</p>
                  </div>
                  <Switch id="vendor-alerts" defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="prep-alerts">Prep List Notifications</Label>
                    <p className="text-sm text-muted-foreground">Daily prep list generation alerts</p>
                  </div>
                  <Switch id="prep-alerts" defaultChecked />
                </div>
              </CardContent>
            </Card>

            {/* Security Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="w-5 h-5 text-red-500" />
                  Security & Privacy
                </CardTitle>
                <CardDescription>
                  Manage security settings and data privacy preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="2fa">Two-Factor Authentication</Label>
                    <p className="text-sm text-muted-foreground">Add extra security to your account</p>
                  </div>
                  <Button variant="outline" size="sm">Setup 2FA</Button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="session-timeout">Auto Logout</Label>
                    <p className="text-sm text-muted-foreground">Automatically log out after 30 minutes of inactivity</p>
                  </div>
                  <Switch id="session-timeout" defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="audit-logging">Audit Logging</Label>
                    <p className="text-sm text-muted-foreground">Track all account activity for security</p>
                  </div>
                  <Switch id="audit-logging" defaultChecked disabled />
                </div>
              </CardContent>
            </Card>

            {/* System Integration */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wifi className="w-5 h-5 text-green-500" />
                  System Integration
                </CardTitle>
                <CardDescription>
                  Configure POS and external system connections
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <Label>Toast POS</Label>
                      <Badge className="bg-green-100 text-green-800">Connected</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Real-time data sync active</p>
                  </div>
                  
                  <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <Label>Rosnet</Label>
                      <Badge className="bg-green-100 text-green-800">Connected</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Data bridge operational</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="auto-sync">Automatic Synchronization</Label>
                    <p className="text-sm text-muted-foreground">Sync data every 2 minutes</p>
                  </div>
                  <Switch id="auto-sync" defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="backup-sync">Backup Synchronization</Label>
                    <p className="text-sm text-muted-foreground">Create daily system backups</p>
                  </div>
                  <Switch id="backup-sync" defaultChecked />
                </div>
              </CardContent>
            </Card>

            {/* Data Management */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-purple-500" />
                  Data Management
                </CardTitle>
                <CardDescription>
                  Configure data retention and export preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="data-retention">Data Retention Period</Label>
                    <p className="text-sm text-muted-foreground">Keep historical data for 7 years (compliance requirement)</p>
                  </div>
                  <Badge variant="outline">7 Years</Badge>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="export-format">Default Export Format</Label>
                    <p className="text-sm text-muted-foreground">Choose format for data exports</p>
                  </div>
                  <Badge variant="outline">Excel (XLSX)</Badge>
                </div>
                
                <div className="pt-4 border-t">
                  <Button variant="outline" className="w-full">
                    <Database className="w-4 h-4 mr-2" />
                    Export Account Data
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Save Changes */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex justify-between items-center">
                  <p className="text-sm text-muted-foreground">
                    Settings are automatically saved when changed
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline">Reset to Defaults</Button>
                    <Button>Save All Changes</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}