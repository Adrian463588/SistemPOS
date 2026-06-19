import { getDatabase } from '../config/database';
import { DecryptedUser } from '../middleware/authMiddleware';

export interface Branch {
  Branch_ID: string;
  Branch_Name: string;
  Regional_ID: string;
  Open_Date: string;
  Status: string;
}

export class SalesService {
  // Helper: Query active branches based on global filters and user RBAC scopes (Row-Level Security)
  static async getScopedBranches(
    filters: { regionalId: string; branchId: string },
    user: DecryptedUser
  ): Promise<Branch[]> {
    const db = await getDatabase();
    let query = 'SELECT * FROM Dim_Branch WHERE 1=1';
    const params: any[] = [];

    // 1. Force RBAC locks from token
    if (user.allowedRegionalId) {
      query += ' AND Regional_ID = ?';
      params.push(user.allowedRegionalId);
    }
    if (user.allowedBranchId) {
      query += ' AND Branch_ID = ?';
      params.push(user.allowedBranchId);
    }

    // 2. Apply requested filters if not locked
    if (filters.regionalId && filters.regionalId !== 'all' && !user.allowedRegionalId) {
      query += ' AND Regional_ID = ?';
      params.push(filters.regionalId);
    }
    if (filters.branchId && filters.branchId !== 'all' && !user.allowedBranchId) {
      query += ' AND Branch_ID = ?';
      params.push(filters.branchId);
    }

    return db.all(query, params);
  }

  // Get KPIs: Total Sales, Target Amount, Averages, and Achievement
  static async getDashboardKPIs(
    filters: { startDate: string; endDate: string; regionalId: string; branchId: string },
    user: DecryptedUser
  ) {
    const db = await getDatabase();
    const branches = await this.getScopedBranches(filters, user);
    if (branches.length === 0) {
      return { totalSales: 0, totalTarget: 0, averageSalesPerDay: 0, averageSalesPerMonth: 0, achievementRate: 0 };
    }

    const branchIds = branches.map(b => b.Branch_ID);
    const placeholders = branchIds.map(() => '?').join(',');

    // Single query joining Sales, Calendar, and Targets
    const kpiQuery = `
      SELECT 
        SUM(Fact_Sales.Total_Amount) as totalSales,
        SUM(Fact_Target.Target_Amount) as totalTarget,
        COUNT(DISTINCT Fact_Sales.Date) as dayCount,
        COUNT(DISTINCT substr(Fact_Sales.Date, 1, 7)) as monthCount
      FROM Fact_Sales
      JOIN Dim_Calendar ON Fact_Sales.Date = Dim_Calendar.Date
      JOIN Fact_Target ON Fact_Sales.Branch_ID = Fact_Target.Branch_ID
        AND Fact_Target.Date_Type = (
          CASE 
            WHEN Dim_Calendar.Is_Public_Holiday = 1 THEN 'Holiday'
            WHEN Dim_Calendar.Is_Weekend = 1 THEN 'Weekend'
            ELSE 'Weekday'
          END
        )
      WHERE Fact_Sales.Date BETWEEN ? AND ?
        AND Fact_Sales.Branch_ID IN (${placeholders})
    `;

    const result = await db.get(kpiQuery, [filters.startDate, filters.endDate, ...branchIds]);

    const totalSales = result.totalSales || 0;
    const totalTarget = result.totalTarget || 0;
    const dayCount = result.dayCount || 1;
    const monthCount = result.monthCount || 1;

    return {
      totalSales,
      totalTarget,
      averageSalesPerDay: Math.round(totalSales / dayCount),
      averageSalesPerMonth: Math.round(totalSales / monthCount),
      achievementRate: totalTarget > 0 ? (totalSales / totalTarget) * 100 : 0
    };
  }

  // Get Regional contributions
  static async getRegionalContributions(
    filters: { startDate: string; endDate: string; regionalId: string; branchId: string },
    user: DecryptedUser
  ) {
    const db = await getDatabase();
    const branches = await this.getScopedBranches(filters, user);
    if (branches.length === 0) return [];

    const branchIds = branches.map(b => b.Branch_ID);
    const placeholders = branchIds.map(() => '?').join(',');

    const query = `
      SELECT 
        Dim_Branch.Regional_ID,
        Dim_Regional.Regional_Name,
        SUM(Fact_Sales.Total_Amount) as value
      FROM Fact_Sales
      JOIN Dim_Branch ON Fact_Sales.Branch_ID = Dim_Branch.Branch_ID
      JOIN Dim_Regional ON Dim_Branch.Regional_ID = Dim_Regional.Regional_ID
      WHERE Fact_Sales.Date BETWEEN ? AND ?
        AND Fact_Sales.Branch_ID IN (${placeholders})
      GROUP BY Dim_Branch.Regional_ID
    `;

    const rows = await db.all(query, [filters.startDate, filters.endDate, ...branchIds]);

    // Calculate sum for percentages
    const grandTotal = rows.reduce((sum, r) => sum + r.value, 0);

    const regionalColors: Record<string, string> = {
      'REG-01': '#3B82F6', // Jabodetabek (Champion Blue)
      'REG-02': '#22C55E', // Jawa Barat (Healthy Green)
      'REG-03': '#F59E0B'  // Jawa Timur (Warning Orange)
    };

    return rows.map(r => ({
      name: r.Regional_Name,
      value: r.value,
      percentage: grandTotal > 0 ? parseFloat(((r.value / grandTotal) * 100).toFixed(1)) : 0,
      color: regionalColors[r.Regional_ID] || '#bec6e0'
    }));
  }

  // Get Branch contributions
  static async getBranchContributions(
    filters: { startDate: string; endDate: string; regionalId: string; branchId: string },
    user: DecryptedUser
  ) {
    const db = await getDatabase();
    const branches = await this.getScopedBranches(filters, user);
    if (branches.length === 0) return [];

    const branchIds = branches.map(b => b.Branch_ID);
    const placeholders = branchIds.map(() => '?').join(',');

    const query = `
      SELECT 
        Dim_Branch.Branch_Name as name,
        SUM(Fact_Sales.Total_Amount) as value
      FROM Fact_Sales
      JOIN Dim_Branch ON Fact_Sales.Branch_ID = Dim_Branch.Branch_ID
      WHERE Fact_Sales.Date BETWEEN ? AND ?
        AND Fact_Sales.Branch_ID IN (${placeholders})
      GROUP BY Fact_Sales.Branch_ID
      ORDER BY value DESC
    `;

    const rows = await db.all(query, [filters.startDate, filters.endDate, ...branchIds]);
    const grandTotal = rows.reduce((sum, r) => sum + r.value, 0);

    return rows.map(r => ({
      name: r.name,
      value: r.value,
      percentage: grandTotal > 0 ? parseFloat(((r.value / grandTotal) * 100).toFixed(1)) : 0
    }));
  }

  // Get Branch performance matrix (Actual, Target, Achievement, Health)
  static async getBranchPerformanceMatrix(
    filters: { startDate: string; endDate: string; regionalId: string; branchId: string },
    user: DecryptedUser
  ) {
    const db = await getDatabase();
    const branches = await this.getScopedBranches(filters, user);
    if (branches.length === 0) return [];

    const branchIds = branches.map(b => b.Branch_ID);
    const placeholders = branchIds.map(() => '?').join(',');

    const query = `
      SELECT 
        Fact_Sales.Branch_ID,
        Dim_Branch.Branch_Name,
        Dim_Regional.Regional_Name,
        SUM(Fact_Sales.Total_Amount) as Actual_Sales,
        SUM(Fact_Target.Target_Amount) as Target_Amount
      FROM Fact_Sales
      JOIN Dim_Branch ON Fact_Sales.Branch_ID = Dim_Branch.Branch_ID
      JOIN Dim_Regional ON Dim_Branch.Regional_ID = Dim_Regional.Regional_ID
      JOIN Dim_Calendar ON Fact_Sales.Date = Dim_Calendar.Date
      JOIN Fact_Target ON Fact_Sales.Branch_ID = Fact_Target.Branch_ID
        AND Fact_Target.Date_Type = (
          CASE 
            WHEN Dim_Calendar.Is_Public_Holiday = 1 THEN 'Holiday'
            WHEN Dim_Calendar.Is_Weekend = 1 THEN 'Weekend'
            ELSE 'Weekday'
          END
        )
      WHERE Fact_Sales.Date BETWEEN ? AND ?
        AND Fact_Sales.Branch_ID IN (${placeholders})
      GROUP BY Fact_Sales.Branch_ID
    `;

    const rows = await db.all(query, [filters.startDate, filters.endDate, ...branchIds]);

    return rows.map(r => {
      const achievement = r.Target_Amount > 0 ? (r.Actual_Sales / r.Target_Amount) * 100 : 0;
      let healthStatus: 'Champion' | 'Healthy' | 'Warning' | 'Critical';
      
      if (achievement >= 100) healthStatus = 'Champion';
      else if (achievement >= 90) healthStatus = 'Healthy';
      else if (achievement >= 80) healthStatus = 'Warning';
      else healthStatus = 'Critical';

      return {
        Branch_ID: r.Branch_ID,
        Branch_Name: r.Branch_Name,
        Regional_Name: r.Regional_Name,
        Target_Amount: r.Target_Amount,
        Actual_Sales: r.Actual_Sales,
        Achievement_Rate: parseFloat(achievement.toFixed(1)),
        Health_Status: healthStatus
      };
    });
  }

  // Get Store Maturity splits (Mature vs Stabil vs Growth)
  static async getStoreMaturityAnalytics(
    filters: { startDate: string; endDate: string; regionalId: string; branchId: string },
    user: DecryptedUser
  ) {
    const db = await getDatabase();
    const branches = await this.getScopedBranches(filters, user);
    if (branches.length === 0) return [];

    // Calculate Branch performance health list first to map breakdowns
    const bpList = await this.getBranchPerformanceMatrix(filters, user);
    const healthMap = new Map<string, string>(bpList.map(bp => [bp.Branch_ID, bp.Health_Status]));

    const branchIds = branches.map(b => b.Branch_ID);
    const placeholders = branchIds.map(() => '?').join(',');

    // SQL age calculations relative to anchor 19 June 2026
    const query = `
      SELECT 
        (CASE 
          WHEN ((strftime('%s', '2026-06-19') - strftime('%s', Dim_Branch.Open_Date)) / 31557600.0) > 5 THEN 'Mature'
          WHEN ((strftime('%s', '2026-06-19') - strftime('%s', Dim_Branch.Open_Date)) / 31557600.0) >= 3 THEN 'Stabil'
          ELSE 'Growth'
        END) AS category,
        Dim_Branch.Branch_ID,
        SUM(Fact_Sales.Total_Amount) as branchSales
      FROM Fact_Sales
      JOIN Dim_Branch ON Fact_Sales.Branch_ID = Dim_Branch.Branch_ID
      WHERE Fact_Sales.Date BETWEEN ? AND ?
        AND Fact_Sales.Branch_ID IN (${placeholders})
      GROUP BY category, Dim_Branch.Branch_ID
    `;

    const rows = await db.all(query, [filters.startDate, filters.endDate, ...branchIds]);

    // Aggregate values
    const groups: Record<string, { category: string; ageRange: string; totalSales: number; branchCount: number; healthBreakdown: any }> = {
      Mature: { category: 'Mature', ageRange: '> 5 Years', totalSales: 0, branchCount: 0, healthBreakdown: { Champion: 0, Healthy: 0, Warning: 0, Critical: 0 } },
      Stabil: { category: 'Stabil', ageRange: '3 - 5 Years', totalSales: 0, branchCount: 0, healthBreakdown: { Champion: 0, Healthy: 0, Warning: 0, Critical: 0 } },
      Growth: { category: 'Growth', ageRange: '< 3 Years', totalSales: 0, branchCount: 0, healthBreakdown: { Champion: 0, Healthy: 0, Warning: 0, Critical: 0 } }
    };

    let totalGlobalSales = 0;
    const countedBranches = new Set<string>();

    rows.forEach(r => {
      const grp = groups[r.category];
      if (grp) {
        grp.totalSales += r.branchSales;
        totalGlobalSales += r.branchSales;

        if (!countedBranches.has(r.Branch_ID)) {
          countedBranches.add(r.Branch_ID);
          grp.branchCount++;
          const status = healthMap.get(r.Branch_ID);
          if (status && grp.healthBreakdown[status] !== undefined) {
            grp.healthBreakdown[status]++;
          }
        }
      }
    });

    const categories = ['Mature', 'Stabil', 'Growth'];
    return categories.map(cat => {
      const g = groups[cat];
      return {
        ...g,
        percentage: totalGlobalSales > 0 ? parseFloat(((g.totalSales / totalGlobalSales) * 100).toFixed(1)) : 0
      };
    });
  }

  // Get Sales Trend: MTD (Weekly W1-W4) or YTD (Monthly)
  static async getSalesTrend(
    filters: { startDate: string; endDate: string; regionalId: string; branchId: string },
    user: DecryptedUser,
    period: 'MTD' | 'YTD'
  ) {
    const db = await getDatabase();
    const branches = await this.getScopedBranches(filters, user);
    if (branches.length === 0) return [];

    const branchIds = branches.map(b => b.Branch_ID);
    const placeholders = branchIds.map(() => '?').join(',');

    const query = `
      SELECT 
        Fact_Sales.Date,
        SUM(Fact_Sales.Total_Amount) as actual,
        SUM(Fact_Target.Target_Amount) as target
      FROM Fact_Sales
      JOIN Dim_Calendar ON Fact_Sales.Date = Dim_Calendar.Date
      JOIN Fact_Target ON Fact_Sales.Branch_ID = Fact_Target.Branch_ID
        AND Fact_Target.Date_Type = (
          CASE 
            WHEN Dim_Calendar.Is_Public_Holiday = 1 THEN 'Holiday'
            WHEN Dim_Calendar.Is_Weekend = 1 THEN 'Weekend'
            ELSE 'Weekday'
          END
        )
      WHERE Fact_Sales.Date BETWEEN ? AND ?
        AND Fact_Sales.Branch_ID IN (${placeholders})
      GROUP BY Fact_Sales.Date
      ORDER BY Fact_Sales.Date
    `;

    const rows = await db.all(query, [filters.startDate, filters.endDate, ...branchIds]);

    if (period === 'MTD') {
      // Group by weeks (W1: 1-7, W2: 8-14, W3: 15-21, W4: 22+)
      const weeks = [
        { label: 'W1', actual: 0, target: 0 },
        { label: 'W2', actual: 0, target: 0 },
        { label: 'W3', actual: 0, target: 0 },
        { label: 'W4', actual: 0, target: 0 }
      ];

      // Filter for June 2026 (Anchor month)
      const anchorMonth = '2026-06';
      rows.forEach(r => {
        if (r.Date.startsWith(anchorMonth)) {
          const day = parseInt(r.Date.substring(8));
          let idx = 0;
          if (day <= 7) idx = 0;
          else if (day <= 14) idx = 1;
          else if (day <= 21) idx = 2;
          else idx = 3;

          weeks[idx].actual += r.actual;
          weeks[idx].target += r.target;
        }
      });

      return weeks;
    } else {
      // YTD: group by month
      const months: Record<string, { actual: number; target: number }> = {};
      rows.forEach(r => {
        const key = r.Date.substring(0, 7); // "YYYY-MM"
        if (!months[key]) {
          months[key] = { actual: 0, target: 0 };
        }
        months[key].actual += r.actual;
        months[key].target += r.target;
      });

      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return Object.entries(months)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([key, val]) => {
          const mIdx = parseInt(key.substring(5)) - 1;
          const yearShort = key.substring(2, 4);
          return {
            label: `${monthNames[mIdx]} '${yearShort}`,
            actual: val.actual,
            target: val.target
          };
        });
    }
  }

  // Get Hourly sales trend for a branch (Branch Tracker)
  static async getHourlySales(
    branchId: string,
    dateStr: string
  ) {
    const db = await getDatabase();
    
    // Find target and actual for this date
    const dayQuery = `
      SELECT 
        Fact_Sales.Total_Amount as actual,
        Fact_Target.Target_Amount as target,
        Dim_Calendar.Is_Weekend,
        Dim_Calendar.Is_Public_Holiday
      FROM Fact_Sales
      JOIN Dim_Calendar ON Fact_Sales.Date = Dim_Calendar.Date
      JOIN Fact_Target ON Fact_Sales.Branch_ID = Fact_Target.Branch_ID
        AND Fact_Target.Date_Type = (
          CASE 
            WHEN Dim_Calendar.Is_Public_Holiday = 1 THEN 'Holiday'
            WHEN Dim_Calendar.Is_Weekend = 1 THEN 'Weekend'
            ELSE 'Weekday'
          END
        )
      WHERE Fact_Sales.Branch_ID = ? AND Fact_Sales.Date = ?
    `;

    const row = await db.get(dayQuery, [branchId, dateStr]);
    const actualTotal = row ? row.actual : 0;
    const targetTotal = row ? row.target : 0;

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

    // Seed hourly weights dynamically with noise, keeping results identical to seeder formula
    return hours.map((h, i) => {
      const seedVal = (branchId.charCodeAt(5) || 0) + i; // simple seed variation
      const noiseVal = ((seedVal * 9301 + 49297) % 233280) / 233280.0; // simple LCG pseudo-random
      const noise = (noiseVal - 0.5) * 0.02;
      const actualWeight = Math.max(0.01, h.weight + noise);

      return {
        Hour: h.hr,
        Actual_Amount: Math.round(actualTotal * actualWeight),
        Target_Amount: Math.round(targetTotal * h.weight)
      };
    });
  }
}
