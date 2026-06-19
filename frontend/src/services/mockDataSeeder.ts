import type { Regional, Branch, Calendar, Target, Sale } from '../models/types';

// Anchor date: 19 June 2026
export const ANCHOR_DATE = '2026-06-19';

export const mockRegionals: Regional[] = [
  { Regional_ID: 'REG-01', Regional_Name: 'Jabodetabek' },
  { Regional_ID: 'REG-02', Regional_Name: 'Jawa Barat' },
  { Regional_ID: 'REG-03', Regional_Name: 'Jawa Timur' }
];

export const mockBranches: Branch[] = [
  // Jabodetabek
  { Branch_ID: 'BR-001', Branch_Name: 'JKT-Sudirman Central', Regional_ID: 'REG-01', Open_Date: '2020-03-15', Status: 'Active' },
  { Branch_ID: 'BR-002', Branch_Name: 'JKT-Kuningan City', Regional_ID: 'REG-01', Open_Date: '2022-08-10', Status: 'Active' },
  { Branch_ID: 'BR-003', Branch_Name: 'JKT-Pondok Indah', Regional_ID: 'REG-01', Open_Date: '2023-01-20', Status: 'Active' },
  { Branch_ID: 'BR-004', Branch_Name: 'JKT-Kelapa Gading', Regional_ID: 'REG-01', Open_Date: '2024-11-01', Status: 'Active' },
  // Jawa Barat
  { Branch_ID: 'BR-005', Branch_Name: 'BDG-Dago Boulevard', Regional_ID: 'REG-02', Open_Date: '2019-05-12', Status: 'Active' },
  { Branch_ID: 'BR-006', Branch_Name: 'BDG-Cihampelas Walk', Regional_ID: 'REG-02', Open_Date: '2024-02-15', Status: 'Active' },
  // Jawa Timur
  { Branch_ID: 'BR-007', Branch_Name: 'SBY-Tunjungan Plaza', Regional_ID: 'REG-03', Open_Date: '2018-07-01', Status: 'Active' },
  { Branch_ID: 'BR-008', Branch_Name: 'SBY-Dharmahusada', Regional_ID: 'REG-03', Open_Date: '2025-09-10', Status: 'Active' }
];

// Helper to determine if a date is weekend
export function getDayInfo(dateString: string): { dayOfWeek: string; isWeekend: boolean; isHoliday: boolean } {
  const date = new Date(dateString);
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayOfWeek = days[date.getDay()];
  const isWeekend = date.getDay() === 0 || date.getDay() === 6; // Sunday or Saturday

  // Static holiday dates (MM-DD)
  const monthDay = dateString.substring(5); // "MM-DD"
  const holidays = [
    '01-01', // New Year
    '05-01', // Labor Day
    '08-17', // Independence Day
    '12-25', // Christmas
    '03-25', // Nyepi mock
    '04-10', // Eid mock
  ];
  const isHoliday = holidays.includes(monthDay);

  return { dayOfWeek, isWeekend, isHoliday };
}

// Generate calendar table for a date range
export function generateCalendarData(startDateStr: string, endDateStr: string): Calendar[] {
  const calendar: Calendar[] = [];
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;

    const { dayOfWeek, isWeekend, isHoliday } = getDayInfo(dateStr);
    calendar.push({
      Date: dateStr,
      Day_of_Week: dayOfWeek,
      Is_Weekend: isWeekend,
      Is_Public_Holiday: isHoliday
    });
  }
  return calendar;
}

// Default Target Templates
export const defaultTargetTemplates: Record<string, { Weekday: number; Weekend: number; Holiday: number }> = {
  'BR-001': { Weekday: 25000000, Weekend: 35000000, Holiday: 40000000 },
  'BR-002': { Weekday: 20000000, Weekend: 28000000, Holiday: 30000000 },
  'BR-003': { Weekday: 18500000, Weekend: 25000000, Holiday: 28000000 },
  'BR-004': { Weekday: 22000000, Weekend: 30000000, Holiday: 32000000 },
  'BR-005': { Weekday: 15000000, Weekend: 20000000, Holiday: 22000000 },
  'BR-006': { Weekday: 12000000, Weekend: 16000000, Holiday: 18000000 },
  'BR-007': { Weekday: 24000000, Weekend: 32000000, Holiday: 35000000 },
  'BR-008': { Weekday: 10000000, Weekend: 14000000, Holiday: 15000000 }
};

// Seeder class
export class MockDataSeeder {
  private static STORAGE_PREFIX = 'pos_analytics_';

  static getRegionals(): Regional[] {
    return mockRegionals;
  }

  static getBranches(): Branch[] {
    return mockBranches;
  }

  static getTargets(): Target[] {
    const key = `${this.STORAGE_PREFIX}targets`;
    const stored = localStorage.getItem(key);
    if (stored) {
      return JSON.parse(stored);
    }

    // Seed default targets
    const targets: Target[] = [];
    mockBranches.forEach(branch => {
      const template = defaultTargetTemplates[branch.Branch_ID] || { Weekday: 10000000, Weekend: 15000000, Holiday: 18000000 };
      targets.push({ Branch_ID: branch.Branch_ID, Date_Type: 'Weekday', Target_Amount: template.Weekday });
      targets.push({ Branch_ID: branch.Branch_ID, Date_Type: 'Weekend', Target_Amount: template.Weekend });
      targets.push({ Branch_ID: branch.Branch_ID, Date_Type: 'Holiday', Target_Amount: template.Holiday });
    });

    localStorage.setItem(key, JSON.stringify(targets));
    return targets;
  }

  static saveTargets(targets: Target[]) {
    const key = `${this.STORAGE_PREFIX}targets`;
    localStorage.setItem(key, JSON.stringify(targets));
  }

  static getCalendar(): Calendar[] {
    // Generate calendar from 1 year before anchor date to anchor date
    const startDate = '2025-06-20';
    return generateCalendarData(startDate, ANCHOR_DATE);
  }

  static getSales(): Sale[] {
    const key = `${this.STORAGE_PREFIX}sales`;
    const stored = localStorage.getItem(key);
    if (stored) {
      return JSON.parse(stored);
    }

    const sales: Sale[] = [];
    const calendar = this.getCalendar();
    const targets = this.getTargets();

    // Map targets for quick lookup
    const targetMap = new Map<string, Record<string, number>>();
    targets.forEach(t => {
      if (!targetMap.has(t.Branch_ID)) {
        targetMap.set(t.Branch_ID, {});
      }
      targetMap.get(t.Branch_ID)![t.Date_Type] = t.Target_Amount;
    });

    // Control branch-specific achievement factors to match Stitch mockups on the anchor date (19 June 2026)
    // 19 June 2026 is a Friday (Weekday)
    // - BR-001 (Sudirman Central): 114% (Champion)
    // - BR-002 (Kuningan City): 96% (Healthy)
    // - BR-003 (Pondok Indah): 85% (Warning)
    // - BR-004 (Kelapa Gading): 75% (Critical)
    // Other branches can be random but reasonable
    const branchPerformanceProfiles: Record<string, { mean: number; variance: number }> = {
      'BR-001': { mean: 1.12, variance: 0.05 }, // Champion profile
      'BR-002': { mean: 0.96, variance: 0.04 }, // Healthy profile
      'BR-003': { mean: 0.85, variance: 0.04 }, // Warning profile
      'BR-004': { mean: 0.75, variance: 0.06 }, // Critical profile
      'BR-005': { mean: 1.05, variance: 0.05 }, // Healthy/Champion profile
      'BR-006': { mean: 0.88, variance: 0.07 }, // Warning profile
      'BR-007': { mean: 0.98, variance: 0.04 }, // Healthy profile
      'BR-008': { mean: 0.82, variance: 0.08 }  // Warning/Critical profile
    };

    let transactionCounter = 100000;

    calendar.forEach(cal => {
      const isAnchorDate = cal.Date === ANCHOR_DATE;
      const dateType = cal.Is_Public_Holiday ? 'Holiday' : cal.Is_Weekend ? 'Weekend' : 'Weekday';

      mockBranches.forEach(branch => {
        const branchTargets = targetMap.get(branch.Branch_ID) || { Weekday: 10000000, Weekend: 15000000, Holiday: 18000000 };
        const targetAmount = branchTargets[dateType];

        let achievementFactor = 1.0;
        if (isAnchorDate) {
          // Hardcode to match the Stitch layout exactly on 19 June 2026
          if (branch.Branch_ID === 'BR-001') achievementFactor = 1.14;
          else if (branch.Branch_ID === 'BR-002') achievementFactor = 0.96;
          else if (branch.Branch_ID === 'BR-003') achievementFactor = 0.85;
          else if (branch.Branch_ID === 'BR-004') achievementFactor = 0.75;
          else if (branch.Branch_ID === 'BR-005') achievementFactor = 1.08;
          else if (branch.Branch_ID === 'BR-006') achievementFactor = 0.89;
          else if (branch.Branch_ID === 'BR-007') achievementFactor = 0.97;
          else if (branch.Branch_ID === 'BR-008') achievementFactor = 0.79;
        } else {
          // Generate realistic trended values
          const profile = branchPerformanceProfiles[branch.Branch_ID] || { mean: 0.95, variance: 0.05 };
          // Box-Muller transform for normal distribution
          const u1 = Math.random() || 0.0001;
          const u2 = Math.random() || 0.0001;
          const randStdNormal = Math.sqrt(-2.0 * Math.log(u1)) * Math.sin(2.0 * Math.PI * u2);
          achievementFactor = profile.mean + profile.variance * randStdNormal;
          
          // Ensure within logical boundaries [0.3, 1.5]
          achievementFactor = Math.max(0.3, Math.min(1.5, achievementFactor));
        }

        const salesAmount = Math.round(targetAmount * achievementFactor);
        sales.push({
          Transaction_ID: `TX-${transactionCounter++}`,
          Branch_ID: branch.Branch_ID,
          Date: cal.Date,
          Total_Amount: salesAmount
        });
      });
    });

    localStorage.setItem(key, JSON.stringify(sales));
    return sales;
  }

  // Support resetting the seeder
  static resetSeeder() {
    localStorage.removeItem(`${this.STORAGE_PREFIX}targets`);
    localStorage.removeItem(`${this.STORAGE_PREFIX}sales`);
  }
}
