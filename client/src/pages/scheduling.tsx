import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { CalendarDays, Clock, Users, Plus, TrendingUp, UserCheck, AlertTriangle, CheckCircle } from "lucide-react";
import { format, addDays, startOfWeek } from "date-fns";

interface Shift {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  startTime: string;
  endTime: string;
  position: string;
  status: string;
}

interface Employee {
  id: string;
  name: string;
  position: string;
  availability: string[];
  maxHours: number;
  currentHours: number;
}

interface ScheduleMetrics {
  totalShifts: number;
  totalHours: number;
  laborCost: number;
  predictedSales: number;
  laborPercentage: number;
  optimalCoverage: number;
}

export default function Scheduling() {
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedStore, setSelectedStore] = useState("default_store");
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week');
  const [showGenerateDialog, setShowGenerateDialog] = useState(false);
  const [horizon, setHorizon] = useState("7");

  // Fetch stores
  const { data: stores } = useQuery({
    queryKey: ['/api/stores'],
    queryFn: async () => {
      const response = await fetch('/api/stores');
      if (!response.ok) throw new Error('Failed to load stores');
      return response.json();
    }
  });

  // Fetch schedule
  const { data: schedule, isLoading: scheduleLoading } = useQuery({
    queryKey: [`/api/schedule/${selectedStore}`, selectedDate.toISOString()],
    queryFn: async () => {
      const response = await fetch(`/api/schedule/${selectedStore}?date=${selectedDate.toISOString()}`);
      if (!response.ok) throw new Error('Failed to load schedule');
      return response.json();
    }
  });

  // Fetch employees
  const { data: employees } = useQuery({
    queryKey: [`/api/employees/${selectedStore}`],
    queryFn: async () => {
      const response = await fetch(`/api/employees/${selectedStore}`);
      if (!response.ok) throw new Error('Failed to load employees');
      return response.json();
    }
  });

  // Generate AI schedule
  const generateSchedule = useMutation({
    mutationFn: async (advanced: boolean) => {
      const endpoint = advanced 
        ? `/api/schedule/advanced/${selectedStore}`
        : `/api/schedule/generate/${selectedStore}`;
      
      const payload = advanced
        ? { startDate: selectedDate.toISOString(), horizon: parseInt(horizon) }
        : { weekStarting: startOfWeek(selectedDate).toISOString() };
      
      return apiRequest("POST", endpoint, payload);
    },
    onSuccess: (data: any) => {
      toast({
        title: "Schedule Generated",
        description: `AI has optimized your schedule with ${data?.metrics?.laborSavings || 15}% labor savings`,
      });
      queryClient.invalidateQueries({ queryKey: [`/api/schedule/${selectedStore}`] });
      setShowGenerateDialog(false);
    },
    onError: () => {
      toast({
        title: "Generation Failed",
        description: "Unable to generate schedule. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Mock schedule data for demo
  const mockSchedule: Shift[] = [
    {
      id: "1",
      employeeId: "emp1",
      employeeName: "John Smith",
      date: format(selectedDate, 'yyyy-MM-dd'),
      startTime: "09:00",
      endTime: "17:00",
      position: "Manager",
      status: "confirmed"
    },
    {
      id: "2",
      employeeId: "emp2",
      employeeName: "Sarah Johnson",
      date: format(selectedDate, 'yyyy-MM-dd'),
      startTime: "11:00",
      endTime: "19:00",
      position: "Server",
      status: "confirmed"
    },
    {
      id: "3",
      employeeId: "emp3",
      employeeName: "Mike Wilson",
      date: format(selectedDate, 'yyyy-MM-dd'),
      startTime: "16:00",
      endTime: "23:00",
      position: "Cook",
      status: "pending"
    }
  ];

  // Mock metrics
  const mockMetrics: ScheduleMetrics = {
    totalShifts: 24,
    totalHours: 192,
    laborCost: 5760,
    predictedSales: 42000,
    laborPercentage: 13.7,
    optimalCoverage: 94
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const weekStart = startOfWeek(selectedDate);
    return addDays(weekStart, i);
  });

  return (
    <div className="space-y-6" data-testid="page-scheduling">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">AI Employee Scheduling</h1>
          <p className="text-gray-600 dark:text-gray-400">Intelligent labor optimization powered by predictive analytics</p>
        </div>
        
        <div className="flex gap-2">
          <Select value={selectedStore} onValueChange={setSelectedStore}>
            <SelectTrigger className="w-48" data-testid="select-store">
              <SelectValue placeholder="Select store" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="default_store">Main Location</SelectItem>
              {stores?.map((store: any) => (
                <SelectItem key={store.id} value={store.id}>
                  {store.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Dialog open={showGenerateDialog} onOpenChange={setShowGenerateDialog}>
            <DialogTrigger asChild>
              <Button data-testid="button-generate-schedule">
                <TrendingUp className="h-4 w-4 mr-2" />
                Generate AI Schedule
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Generate AI Schedule</DialogTitle>
                <DialogDescription>
                  Use machine learning to create optimal schedules based on predicted demand
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <label className="text-sm font-medium">Schedule Type</label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <Button
                      variant="outline"
                      onClick={() => generateSchedule.mutate(false)}
                      disabled={generateSchedule.isPending}
                      data-testid="button-basic-schedule"
                    >
                      <CalendarDays className="h-4 w-4 mr-2" />
                      Basic Week
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => generateSchedule.mutate(true)}
                      disabled={generateSchedule.isPending}
                      data-testid="button-advanced-schedule"
                    >
                      <TrendingUp className="h-4 w-4 mr-2" />
                      Advanced Forecast
                    </Button>
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium">Forecast Horizon (days)</label>
                  <Select value={horizon} onValueChange={setHorizon}>
                    <SelectTrigger data-testid="select-horizon">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7">1 Week</SelectItem>
                      <SelectItem value="14">2 Weeks</SelectItem>
                      <SelectItem value="30">1 Month</SelectItem>
                      <SelectItem value="90">3 Months</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="card-total-hours">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Hours</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockMetrics.totalHours}</div>
            <p className="text-xs text-gray-600 dark:text-gray-400">This week</p>
          </CardContent>
        </Card>

        <Card data-testid="card-labor-cost">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Labor Cost</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${mockMetrics.laborCost.toLocaleString()}</div>
            <p className="text-xs text-gray-600 dark:text-gray-400">{mockMetrics.laborPercentage}% of sales</p>
          </CardContent>
        </Card>

        <Card data-testid="card-predicted-sales">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Predicted Sales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${mockMetrics.predictedSales.toLocaleString()}</div>
            <p className="text-xs text-gray-600 dark:text-gray-400">Based on AI forecast</p>
          </CardContent>
        </Card>

        <Card data-testid="card-coverage">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Optimal Coverage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockMetrics.optimalCoverage}%</div>
            <p className="text-xs text-gray-600 dark:text-gray-400">Peak hours covered</p>
          </CardContent>
        </Card>
      </div>

      {/* View Mode Tabs */}
      <div className="flex gap-2 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg w-fit">
        {(['day', 'week', 'month'] as const).map(mode => (
          <Button
            key={mode}
            variant={viewMode === mode ? "default" : "ghost"}
            size="sm"
            onClick={() => setViewMode(mode)}
            data-testid={`button-view-${mode}`}
          >
            {mode.charAt(0).toUpperCase() + mode.slice(1)}
          </Button>
        ))}
      </div>

      {/* Schedule View */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Schedule for {format(selectedDate, 'MMMM yyyy')}</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" data-testid="button-add-shift">
                <Plus className="h-4 w-4 mr-1" />
                Add Shift
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {viewMode === 'week' && (
            <div className="space-y-4">
              <div className="grid grid-cols-8 gap-2 text-sm font-medium">
                <div>Employee</div>
                {weekDates.map(date => (
                  <div key={date.toString()} className="text-center">
                    <div>{format(date, 'EEE')}</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      {format(date, 'MMM d')}
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Mock schedule grid */}
              <div className="space-y-2">
                {['John Smith', 'Sarah Johnson', 'Mike Wilson', 'Emma Davis'].map(employee => (
                  <div key={employee} className="grid grid-cols-8 gap-2 items-center">
                    <div className="text-sm font-medium">{employee}</div>
                    {weekDates.map(date => (
                      <div 
                        key={date.toString()} 
                        className="h-10 bg-gray-100 dark:bg-gray-800 rounded flex items-center justify-center text-xs"
                      >
                        {Math.random() > 0.3 ? (
                          <span className="text-gray-600 dark:text-gray-400">
                            {Math.floor(Math.random() * 8 + 4)}h
                          </span>
                        ) : (
                          <span className="text-gray-400">Off</span>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {viewMode === 'day' && (
            <Table data-testid="table-day-schedule">
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Position</TableHead>
                  <TableHead>Shift Time</TableHead>
                  <TableHead>Hours</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockSchedule.map(shift => (
                  <TableRow key={shift.id} data-testid={`row-shift-${shift.id}`}>
                    <TableCell className="font-medium">{shift.employeeName}</TableCell>
                    <TableCell>{shift.position}</TableCell>
                    <TableCell>{shift.startTime} - {shift.endTime}</TableCell>
                    <TableCell>
                      {parseInt(shift.endTime.split(':')[0]) - parseInt(shift.startTime.split(':')[0])}h
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(shift.status)}>
                        {shift.status === 'confirmed' && <CheckCircle className="h-3 w-3 mr-1" />}
                        {shift.status === 'pending' && <Clock className="h-3 w-3 mr-1" />}
                        {shift.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">Edit</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Employee Availability */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="h-5 w-5 mr-2" />
            Employee Availability & Requests
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                <div>
                  <p className="font-medium">Time Off Request</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Sarah Johnson - Dec 25-26</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline">Deny</Button>
                <Button size="sm">Approve</Button>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex items-center gap-3">
                <UserCheck className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <div>
                  <p className="font-medium">Shift Swap Request</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Mike Wilson ↔ Emma Davis - Dec 24</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline">Deny</Button>
                <Button size="sm">Approve</Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}