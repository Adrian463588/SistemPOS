export interface Regional {
  Regional_ID: string;
  Regional_Name: string;
}

export interface Branch {
  Branch_ID: string;
  Branch_Name: string;
  Regional_ID: string;
  Open_Date: string; // ISO string YYYY-MM-DD
  Status: 'Active' | 'Inactive';
}

export interface Calendar {
  Date: string; // YYYY-MM-DD
  Day_of_Week: string; // Monday - Sunday
  Is_Weekend: boolean;
  Is_Public_Holiday: boolean;
}

export interface Target {
  Branch_ID: string;
  Date_Type: 'Weekday' | 'Weekend' | 'Holiday';
  Target_Amount: number;
}

export interface Sale {
  Transaction_ID: string;
  Branch_ID: string;
  Date: string; // YYYY-MM-DD
  Total_Amount: number;
}

export type RoleType = 'Budi' | 'Siti' | 'Andi';

export interface UserRole {
  name: string;
  title: string;
  role: RoleType;
  allowedRegionalId: string | null; // null means global (Bapak Budi)
  allowedBranchId: string | null;   // null means global/regional
  avatar: string;
}

export interface GlobalFilters {
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  regionalId: string; // 'all' or specific
  branchId: string;   // 'all' or specific
}

export interface BranchPerformance {
  Branch_ID: string;
  Branch_Name: string;
  Regional_Name: string;
  Target_Amount: number;
  Actual_Sales: number;
  Achievement_Rate: number; // percentage (e.g., 94.5)
  Health_Status: 'Champion' | 'Healthy' | 'Warning' | 'Critical';
}

export type StoreMaturityCategory = 'Mature' | 'Stabil' | 'Growth';

export interface MaturityGroupInfo {
  category: StoreMaturityCategory;
  ageRange: string;
  totalSales: number;
  percentage: number;
  branchCount: number;
  // Breakdown of branch performance health inside this category
  healthBreakdown: {
    Champion: number; // count
    Healthy: number;
    Warning: number;
    Critical: number;
  };
}

export interface HourlySale {
  Hour: string; // "10:00", etc.
  Actual_Amount: number;
  Target_Amount: number;
}
