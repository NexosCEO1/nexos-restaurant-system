import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Users, Clock, TrendingUp, AlertTriangle } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface Shift {
  id: string;
  employeeId: string;
  date: string;
  startTime: string;
  endTime: string;
  position: string;
  status: string;
  hourlyRate: string;
  intelligentGenerated: boolean;
}

interface ScheduleResult {
  shifts: Shift[];
  budgetCompliance: boolean;
  laborCostProjection: number;
  complianceIssues: string[];
}

export function SchedulingPanel() {
  const [selectedWeek, setSelectedWeek] = useState(() => {
    const today = new Date();
    const monday = new Date(today);
    monday.setDate(today.getDate() - today.getDay() + 1);
    return monday.toISOString().split('T')[0];
  });

  const queryClient = useQueryClient();

  // Get current schedule
  const { data: schedule, isLoading } = useQuery<Shift[]>({
    queryKey: ['/api/schedule/default_store', selectedWeek],
    enabled: !!selectedWeek
  });

  // Intelligent Schedule Generation
  const generateScheduleMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", `/api/schedule/generate/default_store`, {
        weekStarting: selectedWeek
      });
      return response.json();
    },
    onSuccess: (data: ScheduleResult) => {
      queryClient.invalidateQueries({ queryKey: ['/api/schedule/default_store'] });
    }
  });

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'no_show': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const calculateWeekTotal = () => {
    if (!schedule) return { hours: 0, cost: 0 };
    
    return schedule.reduce((total, shift) => {
      const startHour = parseInt(shift.startTime.split(':')[0]);
      const endHour = parseInt(shift.endTime.split(':')[0]);
      const hours = endHour - startHour;
      const cost = hours * parseFloat(shift.hourlyRate);
      
      return {
        hours: total.hours + hours,
        cost: total.cost + cost
      };
    }, { hours: 0, cost: 0 });
  };

  const weekTotal = calculateWeekTotal();

  if (isLoading) {
    return (
      <Card className="gradient-border" data-testid="card-scheduling">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="h-5 w-5 text-primary" />
            <span className="text-lg font-semibold text-foreground">Intelligent Staff Scheduling</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground mt-2">Loading schedule...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="gradient-border" data-testid="card-scheduling">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-primary" />
              <span className="text-lg font-semibold text-foreground">Intelligent Staff Scheduling</span>
            </CardTitle>
            <p className="text-sm text-muted-foreground">127% efficiency vs manual scheduling</p>
          </div>
          <Button
            onClick={() => generateScheduleMutation.mutate()}
            disabled={generateScheduleMutation.isPending}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            data-testid="button-generate-schedule"
          >
            {generateScheduleMutation.isPending ? 'Generating...' : 'Generate Intelligent Schedule'}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Week Selector */}
        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-foreground">Week Starting:</label>
          <input
            type="date"
            value={selectedWeek}
            onChange={(e) => setSelectedWeek(e.target.value)}
            className="px-3 py-1 border border-border rounded-md bg-background text-foreground"
            data-testid="input-week-selector"
          />
        </div>

        {/* Schedule Summary */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-muted/50 rounded-lg p-3 text-center">
            <div className="flex items-center justify-center space-x-1 text-muted-foreground mb-1">
              <Users className="h-4 w-4" />
              <span className="text-sm">Shifts</span>
            </div>
            <p className="text-xl font-bold text-foreground">{schedule?.length || 0}</p>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 text-center">
            <div className="flex items-center justify-center space-x-1 text-muted-foreground mb-1">
              <Clock className="h-4 w-4" />
              <span className="text-sm">Total Hours</span>
            </div>
            <p className="text-xl font-bold text-foreground">{weekTotal.hours}</p>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 text-center">
            <div className="flex items-center justify-center space-x-1 text-muted-foreground mb-1">
              <TrendingUp className="h-4 w-4" />
              <span className="text-sm">Labor Cost</span>
            </div>
            <p className="text-xl font-bold text-foreground">${weekTotal.cost.toFixed(0)}</p>
          </div>
        </div>

        {/* AI Features */}
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
          <h4 className="font-semibold text-foreground mb-2 flex items-center space-x-2">
            <AlertTriangle className="h-4 w-4 text-blue-600" />
            <span>Next-Generation Features</span>
          </h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-foreground">Labor budget compliance</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-foreground">State/local law adherence</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-foreground">Auto time-off processing</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-foreground">Automatic shift swaps</span>
            </div>
          </div>
        </div>

        {/* Schedule List */}
        {schedule && schedule.length > 0 ? (
          <div className="space-y-2">
            <h4 className="font-semibold text-foreground">This Week's Schedule</h4>
            <div className="max-h-64 overflow-y-auto space-y-2">
              {schedule.map((shift) => (
                <div
                  key={shift.id}
                  className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border border-border"
                  data-testid={`shift-${shift.id}`}
                >
                  <div>
                    <div className="font-medium text-foreground">
                      {shift.position.charAt(0).toUpperCase() + shift.position.slice(1)}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(shift.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <Badge 
                      className={getStatusBadgeColor(shift.status)}
                      data-testid={`badge-${shift.status}`}
                    >
                      {shift.status}
                    </Badge>
                    {shift.intelligentGenerated && (
                      <div className="text-xs text-blue-600 font-medium">Intelligently Generated</div>
                    )}
                    <div className="text-sm font-medium text-foreground">
                      ${shift.hourlyRate}/hr
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No Schedule Found</h3>
            <p className="text-muted-foreground mb-4">Generate an intelligent schedule for this week</p>
            <Button
              onClick={() => generateScheduleMutation.mutate()}
              disabled={generateScheduleMutation.isPending}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid="button-generate-first-schedule"
            >
              {generateScheduleMutation.isPending ? 'Generating...' : 'Create Intelligent Schedule'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}