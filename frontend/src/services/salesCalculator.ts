import type { Sale, Calendar, Target, Branch, Regional, BranchPerformance, StoreMaturityCategory, MaturityGroupInfo, HourlySale } from '../models/types';
import { ANCHOR_DATE, getDayInfo } from './mockDataSeeder';

// Helper to calculate difference in years between two dates
export function calculateAgeInYears(openDateStr: string, anchorDateStr: string): number {
  const openDate = new Date(openDateStr);
  const anchorDate = new Date(anchorDateStr);
  const diffTime = Math.abs(anchorDate.getTime() - openDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays / 365.25;
}

// Helper to determine Store Maturity Group
export function getMaturityCategory(openDateStr: string, anchorDateStr: string): StoreMaturityCategory {
  const age = calculateAgeInYears(openDateStr, anchorDateStr);
  if (age > 5) return 'Mature';
  if (age >= 3) return 'Stabil';
  return 'Growth';
}

export class SalesCalculator {
  // Get date type ('Weekday' | 'Weekend' | 'Holiday') from a Calendar record or Date String
  static getDateType(dateStr: string, calendarMap: Map<string, Calendar>): 'Weekday' | 'Weekend' | 'Holiday' {
    const cal = calendarMap.get(dateStr);
    if (cal) {
      if (cal.Is_Public_Holiday) return 'Holiday';
      if (cal.Is_Weekend) return 'Weekend';
      return 'Weekday';
    }
    
    // Fallback if calendar entry is missing
    const { isWeekend, isHoliday } = getDayInfo(dateStr);
    if (isHoliday) return 'Holiday';
    if (isWeekend) return 'Weekend';
    return 'Weekday';
  }

  // Aggregate stats: Total Sales, Daily Averages, Target Achievement
  static calculateDashboardKPIs(
    sales: Sale[],
    targets: Target[],
    calendar: Calendar[],
    branchIds: string[]
  ) {
    const calendarMap = new Map<string, Calendar>(calendar.map(c => [c.Date, c]));
    const targetMap = new Map<string, number>(); // key: BranchID_DateType -> targetAmount
    targets.forEach(t => {
      targetMap.set(`${t.Branch_ID}_${t.Date_Type}`, t.Target_Amount);
    });

    let totalSales = 0;
    let totalTarget = 0;
    const uniqueDays = new Set<string>();

    sales.forEach(sale => {
      if (branchIds.includes(sale.Branch_ID)) {
        totalSales += sale.Total_Amount;
        uniqueDays.add(sale.Date);

        // Find target for this day
        const dateType = this.getDateType(sale.Date, calendarMap);
        const targetVal = targetMap.get(`${sale.Branch_ID}_${dateType}`) || 0;
        totalTarget += targetVal;
      }
    });

    const dayCount = uniqueDays.size || 1;
    const averageSalesPerDay = Math.round(totalSales / dayCount);
    
    // Monthly average is calculated over unique months
    const uniqueMonths = new Set<string>();
    uniqueDays.forEach(dateStr => {
      uniqueMonths.add(dateStr.substring(0, 7)); // "YYYY-MM"
    });
    const monthCount = uniqueMonths.size || 1;
    const averageSalesPerMonth = Math.round(totalSales / monthCount);

    const achievementRate = totalTarget > 0 ? (totalSales / totalTarget) * 100 : 0;

    return {
      totalSales,
      totalTarget,
      averageSalesPerDay,
      averageSalesPerMonth,
      achievementRate
    };
  }

  // Calculate Sales Contribution per Regional
  static calculateRegionalContributions(
    sales: Sale[],
    regionals: Regional[],
    branches: Branch[]
  ): { name: string; value: number; percentage: number; color: string }[] {
    const branchToRegionalMap = new Map<string, string>(); // branchId -> regionalId
    branches.forEach(b => branchToRegionalMap.set(b.Branch_ID, b.Regional_ID));

    const regionalSalesMap = new Map<string, number>(); // regionalId -> totalSales
    let grandTotal = 0;

    sales.forEach(sale => {
      const regId = branchToRegionalMap.get(sale.Branch_ID);
      if (regId) {
        regionalSalesMap.set(regId, (regionalSalesMap.get(regId) || 0) + sale.Total_Amount);
        grandTotal += sale.Total_Amount;
      }
    });

    // Define colors for regionals matching Stitch aesthetics
    const regionalColors: Record<string, string> = {
      'REG-01': '#3B82F6', // Jabodetabek (Champion Blue)
      'REG-02': '#22C55E', // Jawa Barat (Healthy Green)
      'REG-03': '#F59E0B'  // Jawa Timur (Warning Orange)
    };

    return regionals.map(reg => {
      const salesAmount = regionalSalesMap.get(reg.Regional_ID) || 0;
      const percentage = grandTotal > 0 ? (salesAmount / grandTotal) * 100 : 0;
      return {
        name: reg.Regional_Name,
        value: salesAmount,
        percentage: parseFloat(percentage.toFixed(1)),
        color: regionalColors[reg.Regional_ID] || '#bec6e0'
      };
    });
  }

  // Calculate Sales Contribution per Branch within regional or overall
  static calculateBranchContributions(
    sales: Sale[],
    branches: Branch[]
  ): { name: string; value: number; percentage: number }[] {
    const branchSalesMap = new Map<string, number>();
    let grandTotal = 0;

    sales.forEach(sale => {
      branchSalesMap.set(sale.Branch_ID, (branchSalesMap.get(sale.Branch_ID) || 0) + sale.Total_Amount);
      grandTotal += sale.Total_Amount;
    });

    return branches.map(br => {
      const salesAmount = branchSalesMap.get(br.Branch_ID) || 0;
      const percentage = grandTotal > 0 ? (salesAmount / grandTotal) * 100 : 0;
      return {
        name: br.Branch_Name,
        value: salesAmount,
        percentage: parseFloat(percentage.toFixed(1))
      };
    }).filter(b => b.value > 0).sort((a, b) => b.value - a.value);
  }

  // Branch Performance Matrix details
  static calculateBranchPerformanceMatrix(
    sales: Sale[],
    targets: Target[],
    calendar: Calendar[],
    branches: Branch[],
    regionals: Regional[]
  ): BranchPerformance[] {
    const calendarMap = new Map<string, Calendar>(calendar.map(c => [c.Date, c]));
    const targetMap = new Map<string, number>(); // key: BranchID_DateType -> targetAmount
    targets.forEach(t => {
      targetMap.set(`${t.Branch_ID}_${t.Date_Type}`, t.Target_Amount);
    });

    const regionalMap = new Map<string, string>(regionals.map(r => [r.Regional_ID, r.Regional_Name]));

    // Aggregate sales and target per branch
    const branchStats = new Map<string, { actual: number; target: number }>();
    branches.forEach(b => branchStats.set(b.Branch_ID, { actual: 0, target: 0 }));

    sales.forEach(sale => {
      const stats = branchStats.get(sale.Branch_ID);
      if (stats) {
        stats.actual += sale.Total_Amount;
        const dateType = this.getDateType(sale.Date, calendarMap);
        const targetVal = targetMap.get(`${sale.Branch_ID}_${dateType}`) || 0;
        stats.target += targetVal;
      }
    });

    return branches.map(b => {
      const stats = branchStats.get(b.Branch_ID) || { actual: 0, target: 0 };
      const achievement = stats.target > 0 ? (stats.actual / stats.target) * 100 : 0;
      
      let healthStatus: 'Champion' | 'Healthy' | 'Warning' | 'Critical';
      if (achievement >= 100) healthStatus = 'Champion';
      else if (achievement >= 90) healthStatus = 'Healthy';
      else if (achievement >= 80) healthStatus = 'Warning';
      else healthStatus = 'Critical';

      return {
        Branch_ID: b.Branch_ID,
        Branch_Name: b.Branch_Name,
        Regional_Name: regionalMap.get(b.Regional_ID) || 'Unknown',
        Target_Amount: stats.target,
        Actual_Sales: stats.actual,
        Achievement_Rate: parseFloat(achievement.toFixed(1)),
        Health_Status: healthStatus
      };
    });
  }

  // Calculate Store Maturity Analytics
  static calculateStoreMaturityAnalytics(
    sales: Sale[],
    targets: Target[],
    calendar: Calendar[],
    branches: Branch[],
    regionals: Regional[],
    anchorDateStr: string = ANCHOR_DATE
  ): MaturityGroupInfo[] {
    const branchPerformances = this.calculateBranchPerformanceMatrix(sales, targets, calendar, branches, regionals);
    const performanceMap = new Map<string, BranchPerformance>(branchPerformances.map(bp => [bp.Branch_ID, bp]));

    const maturityGroups: Record<StoreMaturityCategory, {
      sales: number;
      branches: string[];
      healthBreakdown: { Champion: number; Healthy: number; Warning: number; Critical: number };
    }> = {
      Mature: { sales: 0, branches: [], healthBreakdown: { Champion: 0, Healthy: 0, Warning: 0, Critical: 0 } },
      Stabil: { sales: 0, branches: [], healthBreakdown: { Champion: 0, Healthy: 0, Warning: 0, Critical: 0 } },
      Growth: { sales: 0, branches: [], healthBreakdown: { Champion: 0, Healthy: 0, Warning: 0, Critical: 0 } }
    };

    let totalGlobalSales = 0;

    // Categorize each branch
    branches.forEach(b => {
      const cat = getMaturityCategory(b.Open_Date, anchorDateStr);
      maturityGroups[cat].branches.push(b.Branch_ID);
      
      const bp = performanceMap.get(b.Branch_ID);
      if (bp) {
        maturityGroups[cat].healthBreakdown[bp.Health_Status]++;
      }
    });

    // Sum sales per category
    sales.forEach(sale => {
      const branchId = sale.Branch_ID;
      const branchObj = branches.find(b => b.Branch_ID === branchId);
      if (branchObj) {
        const cat = getMaturityCategory(branchObj.Open_Date, anchorDateStr);
        maturityGroups[cat].sales += sale.Total_Amount;
        totalGlobalSales += sale.Total_Amount;
      }
    });

    const categoryMeta: Record<StoreMaturityCategory, { ageRange: string }> = {
      Mature: { ageRange: '> 5 Years' },
      Stabil: { ageRange: '3 - 5 Years' },
      Growth: { ageRange: '< 3 Years' }
    };

    const categories: StoreMaturityCategory[] = ['Mature', 'Stabil', 'Growth'];

    return categories.map(cat => {
      const group = maturityGroups[cat];
      const percentage = totalGlobalSales > 0 ? (group.sales / totalGlobalSales) * 100 : 0;
      return {
        category: cat,
        ageRange: categoryMeta[cat].ageRange,
        totalSales: group.sales,
        percentage: parseFloat(percentage.toFixed(1)),
        branchCount: group.branches.length,
        healthBreakdown: group.healthBreakdown
      };
    });
  }

  // Daily sales trend (YTD or MTD) formatted for charts
  static calculateSalesTrend(
    sales: Sale[],
    targets: Target[],
    calendar: Calendar[],
    branchIds: string[],
    period: 'MTD' | 'YTD'
  ): { label: string; actual: number; target: number }[] {
    const calendarMap = new Map<string, Calendar>(calendar.map(c => [c.Date, c]));
    const targetMap = new Map<string, number>();
    targets.forEach(t => {
      targetMap.set(`${t.Branch_ID}_${t.Date_Type}`, t.Target_Amount);
    });

    // Group sales and targets by date
    const dailyActuals = new Map<string, number>();
    const dailyTargets = new Map<string, number>();

    sales.forEach(sale => {
      if (branchIds.includes(sale.Branch_ID)) {
        dailyActuals.set(sale.Date, (dailyActuals.get(sale.Date) || 0) + sale.Total_Amount);
        
        const dateType = this.getDateType(sale.Date, calendarMap);
        const tVal = targetMap.get(`${sale.Branch_ID}_${dateType}`) || 0;
        dailyTargets.set(sale.Date, (dailyTargets.get(sale.Date) || 0) + tVal);
      }
    });

    const sortedDates = Array.from(dailyActuals.keys()).sort();

    if (period === 'MTD') {
      // Filter for dates in the same month as anchor date (June 2026)
      const currentMonth = ANCHOR_DATE.substring(0, 7); // "2026-06"
      const mtdDates = sortedDates.filter(d => d.startsWith(currentMonth));
      
      // Group by weeks for the MTD Trend line chart matching the Stitch overview (W1, W2, W3, W4)
      const weeksData = [
        { label: 'W1', actual: 0, target: 0, count: 0 },
        { label: 'W2', actual: 0, target: 0, count: 0 },
        { label: 'W3', actual: 0, target: 0, count: 0 },
        { label: 'W4', actual: 0, target: 0, count: 0 }
      ];

      mtdDates.forEach(dateStr => {
        const day = parseInt(dateStr.substring(8));
        let weekIdx = 0;
        if (day <= 7) weekIdx = 0;
        else if (day <= 14) weekIdx = 1;
        else if (day <= 21) weekIdx = 2;
        else weekIdx = 3;

        weeksData[weekIdx].actual += dailyActuals.get(dateStr) || 0;
        weeksData[weekIdx].target += dailyTargets.get(dateStr) || 0;
        weeksData[weekIdx].count++;
      });

      return weeksData.map(w => ({
        label: w.label,
        actual: w.actual,
        target: w.target
      }));
    } else {
      // YTD: group by month
      const monthlyGroups = new Map<string, { actual: number; target: number }>();
      
      sortedDates.forEach(dateStr => {
        const monthKey = dateStr.substring(0, 7); // "YYYY-MM"
        if (!monthlyGroups.has(monthKey)) {
          monthlyGroups.set(monthKey, { actual: 0, target: 0 });
        }
        const val = monthlyGroups.get(monthKey)!;
        val.actual += dailyActuals.get(dateStr) || 0;
        val.target += dailyTargets.get(dateStr) || 0;
      });

      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return Array.from(monthlyGroups.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([monthKey, val]) => {
          const monthIdx = parseInt(monthKey.substring(5)) - 1;
          const yearShort = monthKey.substring(2, 4);
          return {
            label: `${monthNames[monthIdx]} '${yearShort}`,
            actual: val.actual,
            target: val.target
          };
        });
    }
  }

  // Calculate Branch Target Breakdown per day type
  static calculateBranchTargetBreakdown(
    branchId: string,
    targets: Target[]
  ): { Weekday: number; Weekend: number; Holiday: number } {
    const breakdown = { Weekday: 0, Weekend: 0, Holiday: 0 };
    targets.forEach(t => {
      if (t.Branch_ID === branchId) {
        if (t.Date_Type === 'Weekday') breakdown.Weekday = t.Target_Amount;
        if (t.Date_Type === 'Weekend') breakdown.Weekend = t.Target_Amount;
        if (t.Date_Type === 'Holiday') breakdown.Holiday = t.Target_Amount;
      }
    });
    return breakdown;
  }

  // Generate mock hourly sales trend for a specific branch (Branch Tracker)
  static generateHourlySales(
    branchId: string,
    sales: Sale[],
    targets: Target[],
    calendar: Calendar[],
    dateStr: string
  ): HourlySale[] {
    const calendarMap = new Map<string, Calendar>(calendar.map(c => [c.Date, c]));
    const targetMap = new Map<string, number>();
    targets.forEach(t => {
      targetMap.set(`${t.Branch_ID}_${t.Date_Type}`, t.Target_Amount);
    });

    const daySale = sales.find(s => s.Branch_ID === branchId && s.Date === dateStr);
    const actualTotal = daySale ? daySale.Total_Amount : 0;
    
    const dateType = this.getDateType(dateStr, calendarMap);
    const targetTotal = targetMap.get(`${branchId}_${dateType}`) || 0;

    // Hourly weights representing standard restaurant/F&B traffic peak hours
    // (Lunches around 12:00-14:00, Dinners around 18:00-21:00)
    const hours = [
      { hr: '10:00', weight: 0.03 },
      { hr: '11:00', weight: 0.05 },
      { hr: '12:00', weight: 0.14 },
      { hr: '13:00', weight: 0.12 },
      { hr: '14:00', weight: 0.06 },
      { hr: '15:00', weight: 0.04 },
      { hr: '16:00', weight: 0.05 },
      { hr: '17:00', weight: 0.08 },
      { hr: '18:00', weight: 0.15 },
      { hr: '19:00', weight: 0.16 },
      { hr: '20:00', weight: 0.09 },
      { hr: '21:00', weight: 0.03 }
    ];

    // Seed hourly data
    // To introduce some hourly variability
    return hours.map((h) => {
      // Add minor random noise to hourly weights
      const noise = (Math.random() - 0.5) * 0.02;
      const actualWeight = Math.max(0.01, h.weight + noise);
      
      return {
        Hour: h.hr,
        Actual_Amount: Math.round(actualTotal * actualWeight),
        // Target is distributed smoothly based on standard weight
        Target_Amount: Math.round(targetTotal * h.weight)
      };
    });
  }
}
