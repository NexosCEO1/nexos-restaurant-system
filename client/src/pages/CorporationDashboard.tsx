import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import ContactForm from "@/components/ContactForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Building2, MapPin, DollarSign, Users, TrendingUp, Package, Receipt, Settings, Plus, Search, Filter, FileText } from "lucide-react";
import { AddressAutocomplete } from "@/components/ui/address-autocomplete";
import { useStore } from "@/context/StoreContext";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

// Schema for adding a new location
const addLocationSchema = z.object({
  storeName: z.string().min(2, "Store name must be at least 2 characters"),
  storeNumber: z.string().min(1, "Store number is required"),
  brandName: z.string().min(1, "Brand name is required"),
  address: z.string().min(5, "Address is required"),
  managerName: z.string().min(2, "Manager name is required"),
  managerEmail: z.string().email("Valid email required"),
  posSystem: z.enum(["toast", "tray", "clover", "square"]),
  tier: z.enum(["essential", "professional", "advanced", "elite", "enterprise"])
});

type AddLocationFormData = z.infer<typeof addLocationSchema>;

interface CorporationData {
  corporation: {
    id: string;
    name: string;
    legalName: string;
    totalLocations: number;
    activeLocations: number;
    monthlyRevenue: number;
  };
  locations: Array<{
    id: string;
    name: string;
    brandName: string;
    storeNumber: string;
    address: any;
    status: string;
    posSystem: string;
    subscription: {
      tier: string;
      monthlyAmount: string;
      status: string;
    } | null;
    managerName: string;
    managerEmail: string;
  }>;
  invoices: Array<{
    id: string;
    storeId: string | null;
    invoiceNumber: string;
    total: string;
    status: string;
    dueDate: string;
    paidAt: string | null;
  }>;
  totalMonthlySpend: number;
}

export default function CorporationDashboard() {
  const { toast } = useToast();
  const [selectedTab, setSelectedTab] = useState("locations");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterBrand, setFilterBrand] = useState("all");
  const [showAddLocation, setShowAddLocation] = useState(false);
  const [showContactForm, setShowContactForm] = useState(false);
  const [contactSubject, setContactSubject] = useState("");
  const { setCurrentStore } = useStore();
  
  const form = useForm<AddLocationFormData>({
    resolver: zodResolver(addLocationSchema),
    defaultValues: {
      brandName: "IHOP",
      posSystem: "toast",
      tier: "essential"
    }
  });

  // Fetch corporation data
  const { data: corpData, isLoading } = useQuery<CorporationData>({
    queryKey: ['/api/corporation/dashboard'],
    queryFn: async () => {
      const response = await fetch('/api/corporation/dashboard');
      if (!response.ok) throw new Error('Failed to load corporation data');
      return response.json();
    }
  });

  // Add location mutation
  const addLocation = useMutation({
    mutationFn: async (data: AddLocationFormData) => {
      return apiRequest("POST", "/api/corporation/add-location", data);
    },
    onSuccess: () => {
      toast({
        title: "Location Added",
        description: "New location has been added successfully.",
      });
      setShowAddLocation(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/corporation/dashboard'] });
    },
    onError: () => {
      toast({
        title: "Failed to Add Location",
        description: "Unable to add new location. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Update location tier mutation
  const updateLocationTier = useMutation({
    mutationFn: async ({ locationId, tier }: { locationId: string; tier: string }) => {
      return apiRequest("POST", `/api/corporation/location/${locationId}/update-tier`, { tier });
    },
    onSuccess: () => {
      toast({
        title: "Tier Updated",
        description: "Location service tier has been updated.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/corporation/dashboard'] });
    }
  });

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!corpData) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-muted-foreground">Unable to load corporation data.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Filter locations based on search and brand
  const filteredLocations = corpData.locations.filter(location => {
    const matchesSearch = location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         location.storeNumber.includes(searchTerm);
    const matchesBrand = filterBrand === "all" || location.brandName === filterBrand;
    return matchesSearch && matchesBrand;
  });

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-corp-name">
            {corpData.corporation.name}
          </h1>
          <p className="text-muted-foreground">
            Enterprise Restaurant Management Platform
          </p>
        </div>
        <Badge variant="default" className="bg-chart-2">
          {corpData.corporation.activeLocations} Active Locations
        </Badge>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Locations</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{corpData.corporation.totalLocations}</div>
            <p className="text-xs text-muted-foreground">
              {corpData.corporation.activeLocations} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Investment</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${corpData.totalMonthlySpend.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Per location avg: ${Math.round(corpData.totalMonthlySpend / corpData.corporation.activeLocations).toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Invoices</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {corpData.invoices.filter(i => i.status === 'pending').length}
            </div>
            <p className="text-xs text-muted-foreground">
              ${corpData.invoices
                .filter(i => i.status === 'pending')
                .reduce((sum, i) => sum + parseFloat(i.total), 0)
                .toLocaleString()} due
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Efficiency Gain</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">127%</div>
            <p className="text-xs text-muted-foreground">
              Automation efficiency
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="locations">Locations</TabsTrigger>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* Locations Tab */}
        <TabsContent value="locations" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Restaurant Locations</CardTitle>
                  <CardDescription>
                    Manage NEXOS services across all locations
                  </CardDescription>
                </div>
                <Dialog open={showAddLocation} onOpenChange={setShowAddLocation}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Location
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[525px]">
                    <DialogHeader>
                      <DialogTitle>Add New Location</DialogTitle>
                      <DialogDescription>
                        Add a new restaurant location to your NEXOS platform
                      </DialogDescription>
                    </DialogHeader>
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit((data) => addLocation.mutate(data))} className="space-y-4">
                        <FormField
                          control={form.control}
                          name="storeName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Store Name</FormLabel>
                              <FormControl>
                                <Input placeholder="e.g., IHOP #1234" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="storeNumber"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Store Number</FormLabel>
                                <FormControl>
                                  <Input placeholder="1234" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={form.control}
                            name="brandName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Brand</FormLabel>
                                <FormControl>
                                  <Input placeholder="e.g., IHOP, Applebee's, Custom Brand" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <FormField
                          control={form.control}
                          name="address"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Address</FormLabel>
                              <FormControl>
                                <AddressAutocomplete 
                                  placeholder="Start typing address..." 
                                  {...field} 
                                  data-testid="input-store-address"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="managerName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Manager Name</FormLabel>
                                <FormControl>
                                  <Input placeholder="John Doe" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={form.control}
                            name="managerEmail"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Manager Email</FormLabel>
                                <FormControl>
                                  <Input type="email" placeholder="manager@restaurant.com" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="posSystem"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>POS System</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="toast">Toast POS</SelectItem>
                                    <SelectItem value="tray">TRAY POS</SelectItem>
                                    <SelectItem value="clover">Clover</SelectItem>
                                    <SelectItem value="square">Square</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={form.control}
                            name="tier"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Service Tier</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="essential">Essential ($2,750/mo)</SelectItem>
                                    <SelectItem value="professional">Professional ($2,400/mo)</SelectItem>
                                    <SelectItem value="advanced">Advanced ($2,100/mo)</SelectItem>
                                    <SelectItem value="elite">Elite ($1,950/mo)</SelectItem>
                                    <SelectItem value="enterprise">Enterprise ($1,800/mo)</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="flex justify-end gap-3">
                          <Button type="button" variant="outline" onClick={() => setShowAddLocation(false)}>
                            Cancel
                          </Button>
                          <Button type="submit" disabled={addLocation.isPending}>
                            {addLocation.isPending ? "Adding..." : "Add Location"}
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {/* Search and Filter Bar */}
              <div className="flex gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    placeholder="Search by name or store number..."
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Select value={filterBrand} onValueChange={setFilterBrand}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Brands</SelectItem>
                    <SelectItem value="IHOP">IHOP</SelectItem>
                    <SelectItem value="Applebee's">Applebee's</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Locations Grid */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredLocations.map(location => (
                  <Card 
                    key={location.id} 
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => {
                      setCurrentStore(location);
                      toast({
                        title: "Store Selected",
                        description: `Now managing ${location.name} #${location.storeNumber}`,
                      });
                    }}
                    data-testid={`store-card-${location.storeNumber}`}
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-base">
                            {location.name}
                          </CardTitle>
                          <CardDescription>
                            {location.brandName} • #{location.storeNumber}
                          </CardDescription>
                        </div>
                        <Badge variant={location.status === 'active' ? 'default' : 'secondary'}>
                          {location.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="text-sm space-y-1">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          {typeof location.address === 'string' ? location.address : location.address?.street || 'Address not set'}
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Users className="h-3 w-3" />
                          {location.managerName}
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Package className="h-3 w-3" />
                          {location.posSystem?.toUpperCase() || 'Not configured'}
                        </div>
                      </div>
                      
                      {location.subscription ? (
                        <div className="pt-2 border-t">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">
                              {location.subscription.tier.charAt(0).toUpperCase() + location.subscription.tier.slice(1)}
                            </span>
                            <span className="text-sm font-bold text-primary">
                              ${parseFloat(location.subscription.monthlyAmount).toLocaleString()}/mo
                            </span>
                          </div>
                        </div>
                      ) : (
                        <Button 
                          size="sm" 
                          className="w-full"
                          onClick={() => toast({
                            title: "Activate Location",
                            description: "Contact sales to activate NEXOS for this location.",
                          })}
                        >
                          Activate NEXOS
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Invoices Tab */}
        <TabsContent value="invoices" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Invoice History</CardTitle>
              <CardDescription>
                View and download invoices for all locations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {corpData.invoices.map(invoice => (
                  <div key={invoice.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <p className="font-medium">{invoice.invoiceNumber}</p>
                      <p className="text-sm text-muted-foreground">
                        {invoice.storeId ? `Location Invoice` : `Corporate Invoice`}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Due: {new Date(invoice.dueDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-bold">${parseFloat(invoice.total).toLocaleString()}</p>
                        <Badge variant={invoice.status === 'paid' ? 'default' : 'secondary'}>
                          {invoice.status}
                        </Badge>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => {
                          toast({
                            title: "Downloading Invoice",
                            description: `Invoice ${invoice.invoiceNumber} will be downloaded.`,
                          });
                          // In a real app, this would download the PDF
                          window.open(`/api/invoices/${invoice.id}/download`, '_blank');
                        }}
                      >
                        <FileText className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Corporation Settings</CardTitle>
              <CardDescription>
                Manage billing and administrative settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-medium mb-3">Billing Information</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Legal Name</span>
                    <span>{corpData.corporation.legalName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Monthly Spend</span>
                    <span className="font-bold">${corpData.totalMonthlySpend.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Payment Method</span>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => {
                        toast({
                          title: "Update Payment Method",
                          description: "Redirecting to payment settings...",
                        });
                        // Navigate to billing page
                        window.location.href = "/billing";
                      }}
                    >
                      Update Payment
                    </Button>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-medium mb-3">Bulk Operations</h3>
                <div className="space-y-2">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => {
                      toast({
                        title: "Bulk Update",
                        description: "Contact enterprise support to update tiers for all locations.",
                      });
                      setContactSubject("Bulk Tier Update Request");
                      setShowContactForm(true);
                    }}
                  >
                    <Package className="h-4 w-4 mr-2" />
                    Update All Location Tiers
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => {
                      toast({
                        title: "Bulk Download",
                        description: "Preparing ZIP file with all invoices...",
                      });
                      // In a real app, this would download all invoices as a ZIP
                      window.open(`/api/corporation/${corpData.corporation.id}/invoices/download-all`, '_blank');
                    }}
                  >
                    <Receipt className="h-4 w-4 mr-2" />
                    Download All Invoices
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => {
                      toast({
                        title: "Automation Settings",
                        description: "Opening automation configuration...",
                      });
                      // Navigate to settings page
                      window.location.href = "/settings";
                    }}
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    Configure Automation Rules
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      
      <ContactForm 
        open={showContactForm} 
        onClose={() => setShowContactForm(false)}
        source="Corporation Dashboard"
        defaultSubject={contactSubject}
      />
    </div>
  );
}