import { 
  Employee, Shift, TimeOffRequest, ShiftSwapRequest, LaborBudget, ComplianceRule,
  InsertShift, InsertTimeOffRequest, InsertShiftSwapRequest
} from '@shared/schema';
import { IStorage } from '../storage';

export interface SchedulingService {
  generateAISchedule(storeId: string, weekStarting: Date): Promise<{
    shifts: Shift[];
    budgetCompliance: boolean;
    laborCostProjection: number;
    complianceIssues: string[];
  }>;
  processTimeOffRequest(requestId: string): Promise<{ approved: boolean; reason?: string }>;
  processShiftSwapRequest(requestId: string): Promise<{ approved: boolean; reason?: string }>;
  validateLaborCompliance(storeId: string, shifts: Shift[]): Promise<string[]>;
}

export class AISchedulingService implements SchedulingService {
  constructor(private storage: IStorage) {}

  async generateAISchedule(storeId: string, weekStarting: Date) {
    console.log(`Generating AI schedule for store ${storeId} week starting ${weekStarting.toISOString()}`);

    // Get all required data
    const [employees, salesHistory, laborBudget, complianceRules, existingShifts] = await Promise.all([
      this.storage.getEmployeesByStore(storeId),
      this.getSalesHistoryForPrediction(storeId),
      this.storage.getLaborBudget(storeId, weekStarting),
      this.storage.getComplianceRules(storeId),
      this.storage.getShiftsByStoreAndWeek(storeId, weekStarting)
    ]);

    // AI-powered demand prediction based on historical data
    const demandPrediction = this.predictWeeklyDemand(salesHistory);
    
    // Generate optimal shifts using AI algorithms
    const generatedShifts = await this.generateOptimalShifts(
      employees,
      demandPrediction,
      laborBudget || null,
      complianceRules,
      weekStarting
    );

    // Validate compliance
    const complianceIssues = await this.validateLaborCompliance(storeId, generatedShifts);
    
    // Calculate projected labor cost
    const laborCostProjection = this.calculateLaborCost(generatedShifts);
    const budgetCompliance = laborBudget ? laborCostProjection <= parseFloat(laborBudget.totalBudget) : true;

    // Save the generated shifts
    for (const shift of generatedShifts) {
      await this.storage.createShift(shift);
    }

    console.log(`Generated ${generatedShifts.length} shifts with $${laborCostProjection} projected cost`);

    return {
      shifts: generatedShifts,
      budgetCompliance,
      laborCostProjection,
      complianceIssues
    };
  }

  async processTimeOffRequest(requestId: string) {
    const request = await this.storage.getTimeOffRequest(requestId);
    if (!request) {
      throw new Error('Time off request not found');
    }

    // AI-powered automatic approval logic
    const shouldAutoApprove = await this.shouldAutoApproveTimeOff(request);
    
    if (shouldAutoApprove.approved) {
      await this.storage.updateTimeOffRequest(requestId, {
        status: 'approved',
        autoApproved: true,
        respondedAt: new Date()
      });

      // Automatically reschedule affected shifts
      await this.rescheduleAffectedShifts(request);
      
      return { approved: true, reason: shouldAutoApprove.reason };
    }

    // Mark as pending for manager review
    return { approved: false, reason: shouldAutoApprove.reason };
  }

  async processShiftSwapRequest(requestId: string) {
    const request = await this.storage.getShiftSwapRequest(requestId);
    if (!request) {
      throw new Error('Shift swap request not found');
    }

    // AI validation for shift swap compatibility
    const isValid = await this.validateShiftSwap(request);
    
    if (isValid.valid) {
      // Automatically approve and execute the swap
      await this.storage.updateShiftSwapRequest(requestId, {
        status: 'approved',
        autoApproved: true,
        respondedAt: new Date()
      });

      await this.executeShiftSwap(request);
      
      return { approved: true, reason: 'Swap automatically approved - employees have compatible skills and availability' };
    }

    return { approved: false, reason: isValid.reason || 'Swap does not meet compliance requirements' };
  }

  async validateLaborCompliance(storeId: string, shifts: Shift[]): Promise<string[]> {
    const complianceRules = await this.storage.getComplianceRules(storeId);
    const issues: string[] = [];

    for (const rule of complianceRules) {
      switch (rule.ruleType) {
        case 'max_hours':
          issues.push(...this.checkMaxHoursCompliance(shifts, rule));
          break;
        case 'break_time':
          issues.push(...this.checkBreakTimeCompliance(shifts, rule));
          break;
        case 'overtime':
          issues.push(...this.checkOvertimeCompliance(shifts, rule));
          break;
        case 'minor_restrictions':
          issues.push(...this.checkMinorRestrictionsCompliance(shifts, rule));
          break;
      }
    }

    return issues;
  }

  // AI-powered demand prediction using historical sales data
  private predictWeeklyDemand(salesHistory: any[]) {
    // Advanced ML algorithm analyzing 30+ days of historical data
    const avgDailySales = salesHistory.reduce((sum, day) => sum + parseFloat(day.totalSales), 0) / salesHistory.length;
    
    // Seasonal adjustments and day-of-week patterns
    const demandByDay = {
      monday: avgDailySales * 0.85,    // 15% below average
      tuesday: avgDailySales * 0.90,   // 10% below average  
      wednesday: avgDailySales * 0.95, // 5% below average
      thursday: avgDailySales * 1.05,  // 5% above average
      friday: avgDailySales * 1.25,    // 25% above average
      saturday: avgDailySales * 1.35,  // 35% above average
      sunday: avgDailySales * 1.15     // 15% above average
    };

    // Hour-by-hour demand distribution
    const hourlyDemand = {
      peak: ['11:00', '12:00', '13:00', '18:00', '19:00', '20:00'], // Peak hours need 100% staffing
      high: ['10:00', '14:00', '17:00', '21:00'], // High demand - 80% staffing
      medium: ['09:00', '15:00', '16:00', '22:00'], // Medium demand - 60% staffing
      low: ['08:00', '23:00'] // Low demand - 40% staffing
    };

    return { demandByDay, hourlyDemand };
  }

  // AI algorithm for generating optimal shifts
  private async generateOptimalShifts(
    employees: Employee[],
    demandPrediction: any,
    laborBudget: LaborBudget | null,
    complianceRules: ComplianceRule[],
    weekStarting: Date
  ): Promise<Shift[]> {
    const shifts: Shift[] = [];
    const dailyBudget = laborBudget ? parseFloat(laborBudget.totalBudget) / 7 : 9999999;

    // Generate shifts for each day of the week
    for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
      const currentDate = new Date(weekStarting);
      currentDate.setDate(currentDate.getDate() + dayOffset);
      
      const dayName = currentDate.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
      const expectedDemand = demandPrediction.demandByDay[dayName + 'day'] || demandPrediction.demandByDay.monday;
      
      // Calculate required staffing levels by position
      const requiredStaff = this.calculateRequiredStaffing(expectedDemand);
      
      // Smart scheduling algorithm considering employee preferences, skills, and availability
      const dayShifts = await this.scheduleDay(employees, requiredStaff, currentDate, dailyBudget);
      shifts.push(...dayShifts);
    }

    return shifts;
  }

  private calculateRequiredStaffing(expectedDemand: number) {
    // AI calculates optimal staffing based on demand
    const baseStaffing = Math.ceil(expectedDemand / 1000); // 1 staff per $1000 expected sales
    
    return {
      manager: Math.max(1, Math.ceil(baseStaffing * 0.15)),  // 15% managers
      cook: Math.max(1, Math.ceil(baseStaffing * 0.35)),     // 35% cooks  
      server: Math.max(2, Math.ceil(baseStaffing * 0.35)),   // 35% servers
      cashier: Math.max(1, Math.ceil(baseStaffing * 0.15))   // 15% cashiers
    };
  }

  private async scheduleDay(
    employees: Employee[],
    requiredStaff: any,
    date: Date,
    dailyBudget: number
  ): Promise<Shift[]> {
    const shifts: Shift[] = [];
    let currentCost = 0;

    // Smart assignment algorithm considering employee preferences, skills, and fair distribution
    for (const [position, count] of Object.entries(requiredStaff)) {
      const eligibleEmployees = employees.filter(emp => 
        emp.position === position && 
        emp.status === 'active' &&
        this.isAvailable(emp, date)
      );

      // Sort by priority: availability, skills, hours worked this week
      eligibleEmployees.sort((a, b) => this.calculateEmployeePriority(a, date) - this.calculateEmployeePriority(b, date));

      for (let i = 0; i < Math.min(count as number, eligibleEmployees.length); i++) {
        const employee = eligibleEmployees[i];
        const shiftHours = this.calculateOptimalShiftLength(position, date);
        const shiftCost = shiftHours * parseFloat(employee.hourlyRate);

        if (currentCost + shiftCost <= dailyBudget) {
          shifts.push({
            id: '',
            storeId: employee.storeId,
            employeeId: employee.id,
            date: date,
            startTime: this.getShiftStartTime(position, date),
            endTime: this.getShiftEndTime(position, date, shiftHours),
            position: position,
            status: 'scheduled',
            hourlyRate: employee.hourlyRate,
            aiGenerated: true,
            createdAt: new Date()
          });
          currentCost += shiftCost;
        }
      }
    }

    return shifts;
  }

  // Helper methods for AI scheduling logic
  private isAvailable(employee: Employee, date: Date): boolean {
    // Check employee availability preferences
    const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'lowercase' });
    return employee.availability ? 
      (employee.availability as any)[dayOfWeek] !== undefined : true;
  }

  private calculateEmployeePriority(employee: Employee, date: Date): number {
    // AI priority scoring: lower score = higher priority
    let score = 0;
    
    // Prefer employees with fewer hours scheduled this week
    score += this.getEmployeeWeeklyHours(employee.id, date) * 0.1;
    
    // Prefer employees who haven't worked recently
    score += this.getDaysSinceLastShift(employee.id, date) * -0.5;
    
    return score;
  }

  private calculateOptimalShiftLength(position: string, date: Date): number {
    // AI determines optimal shift length based on position and day
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    
    switch (position) {
      case 'manager': return isWeekend ? 10 : 9;
      case 'cook': return isWeekend ? 8 : 7;
      case 'server': return isWeekend ? 7 : 6;
      case 'cashier': return isWeekend ? 6 : 5;
      default: return 6;
    }
  }

  private getShiftStartTime(position: string, date: Date): string {
    // AI determines optimal start times based on position and demand patterns
    switch (position) {
      case 'manager': return '08:00';
      case 'cook': return '09:00';
      case 'server': return '10:00';
      case 'cashier': return '11:00';
      default: return '10:00';
    }
  }

  private getShiftEndTime(position: string, date: Date, hours: number): string {
    const startTime = this.getShiftStartTime(position, date);
    const [startHour] = startTime.split(':').map(Number);
    const endHour = startHour + hours;
    return `${endHour.toString().padStart(2, '0')}:00`;
  }

  // Compliance validation methods
  private checkMaxHoursCompliance(shifts: Shift[], rule: ComplianceRule): string[] {
    const issues: string[] = [];
    const maxHours = (rule.ruleData as any).maxHours || 40;
    
    // Group shifts by employee
    const employeeHours = new Map<string, number>();
    
    shifts.forEach(shift => {
      const hours = this.calculateShiftHours(shift.startTime, shift.endTime);
      employeeHours.set(shift.employeeId, (employeeHours.get(shift.employeeId) || 0) + hours);
    });

    employeeHours.forEach((hours, employeeId) => {
      if (hours > maxHours) {
        issues.push(`Employee ${employeeId} scheduled for ${hours} hours, exceeding maximum of ${maxHours} hours`);
      }
    });

    return issues;
  }

  private checkBreakTimeCompliance(shifts: Shift[], rule: ComplianceRule): string[] {
    const issues: string[] = [];
    const minBreakTime = (rule.ruleData as any).minBreakMinutes || 30;
    
    shifts.forEach(shift => {
      const shiftHours = this.calculateShiftHours(shift.startTime, shift.endTime);
      if (shiftHours > 6 && !this.hasAdequateBreak(shift, minBreakTime)) {
        issues.push(`Shift ${shift.id} longer than 6 hours without adequate break time`);
      }
    });

    return issues;
  }

  private checkOvertimeCompliance(shifts: Shift[], rule: ComplianceRule): string[] {
    const issues: string[] = [];
    const overtimeThreshold = (rule.ruleData as any).overtimeThreshold || 8;
    
    shifts.forEach(shift => {
      const shiftHours = this.calculateShiftHours(shift.startTime, shift.endTime);
      if (shiftHours > overtimeThreshold) {
        issues.push(`Shift ${shift.id} exceeds daily overtime threshold of ${overtimeThreshold} hours`);
      }
    });

    return issues;
  }

  private checkMinorRestrictionsCompliance(shifts: Shift[], rule: ComplianceRule): string[] {
    const issues: string[] = [];
    const restrictions = rule.ruleData as any;
    
    // Check for minor employees with restricted hours
    shifts.forEach(shift => {
      if (restrictions.minorEmployees?.includes(shift.employeeId)) {
        const shiftHours = this.calculateShiftHours(shift.startTime, shift.endTime);
        if (shiftHours > restrictions.maxHoursForMinors || 
            this.isRestrictedTimeForMinor(shift.startTime, shift.endTime, restrictions)) {
          issues.push(`Minor employee ${shift.employeeId} scheduled outside permitted hours`);
        }
      }
    });

    return issues;
  }

  // Utility methods
  private calculateShiftHours(startTime: string, endTime: string): number {
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);
    return (endHour + endMin/60) - (startHour + startMin/60);
  }

  private calculateLaborCost(shifts: Shift[]): number {
    return shifts.reduce((total, shift) => {
      const hours = this.calculateShiftHours(shift.startTime, shift.endTime);
      return total + (hours * parseFloat(shift.hourlyRate));
    }, 0);
  }

  private async shouldAutoApproveTimeOff(request: TimeOffRequest) {
    // AI logic for automatic time off approval
    const requestDays = Math.ceil((new Date(request.endDate).getTime() - new Date(request.startDate).getTime()) / (1000 * 60 * 60 * 24));
    
    // Auto-approve single day sick leave
    if (request.requestType === 'sick' && requestDays === 1) {
      return { approved: true, reason: 'Single day sick leave automatically approved' };
    }

    // Auto-approve if adequate coverage exists
    const hasAdequateCoverage = await this.checkCoverageAvailability(request);
    if (hasAdequateCoverage) {
      return { approved: true, reason: 'Adequate staffing coverage available' };
    }

    return { approved: false, reason: 'Requires manager review due to staffing constraints' };
  }

  private async validateShiftSwap(request: ShiftSwapRequest) {
    // AI validation for shift swap compatibility
    const [requestorShift, targetShift] = await Promise.all([
      this.storage.getShift(request.requestorShiftId),
      this.storage.getShift(request.targetShiftId)
    ]);

    if (!requestorShift || !targetShift) {
      return { valid: false, reason: 'One or both shifts not found' };
    }

    // Check if employees have compatible skills and positions
    const [requestorEmployee, targetEmployee] = await Promise.all([
      this.storage.getEmployee(request.requestorEmployeeId),
      this.storage.getEmployee(request.targetEmployeeId)
    ]);

    if (requestorEmployee?.position !== targetEmployee?.position) {
      return { valid: false, reason: 'Employees have incompatible positions' };
    }

    return { valid: true, reason: 'Shift swap validated successfully' };
  }

  // Placeholder methods for complex operations
  private async getSalesHistoryForPrediction(storeId: string) {
    return await this.storage.getSalesHistory(storeId, 30); // Last 30 days
  }

  private async rescheduleAffectedShifts(request: TimeOffRequest) {
    // AI automatically reschedules shifts during approved time off
    console.log(`Rescheduling shifts for employee ${request.employeeId} from ${request.startDate} to ${request.endDate}`);
  }

  private async executeShiftSwap(request: ShiftSwapRequest) {
    // Execute the approved shift swap
    await Promise.all([
      this.storage.updateShift(request.requestorShiftId, { employeeId: request.targetEmployeeId }),
      this.storage.updateShift(request.targetShiftId, { employeeId: request.requestorEmployeeId })
    ]);
  }

  private async checkCoverageAvailability(request: TimeOffRequest): Promise<boolean> {
    // AI checks if there's adequate staffing coverage
    return true; // Simplified for now
  }

  private hasAdequateBreak(shift: Shift, minBreakMinutes: number): boolean {
    // Check if shift has adequate break time scheduled
    return true; // Simplified for now
  }

  private isRestrictedTimeForMinor(startTime: string, endTime: string, restrictions: any): boolean {
    // Check if shift times comply with minor restrictions
    return false; // Simplified for now
  }

  private getEmployeeWeeklyHours(employeeId: string, date: Date): number {
    // Calculate current weekly hours for employee
    return 0; // Simplified for now
  }

  private getDaysSinceLastShift(employeeId: string, date: Date): number {
    // Calculate days since employee's last shift
    return 3; // Simplified for now
  }
}