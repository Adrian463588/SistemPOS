import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Regional, Branch, Calendar, Target, Sale, RoleType, UserRole, GlobalFilters } from '../models/types';
import { MockDataSeeder, ANCHOR_DATE } from '../services/mockDataSeeder';

interface AppStateContextType {
  role: RoleType;
  rolesList: UserRole[];
  currentRoleProfile: UserRole;
  setRole: (role: RoleType) => void;
  regionals: Regional[];
  branches: Branch[];
  calendar: Calendar[];
  targets: Target[];
  sales: Sale[];
  filters: GlobalFilters;
  setFilters: React.Dispatch<React.SetStateAction<GlobalFilters>>;
  updateBranchTargets: (branchId: string, weekday: number, weekend: number, holiday: number) => void;
  resetToDefaults: () => void;
  isLoadingMeta: boolean;
  metaError: string | null;
  reloadTrigger: number;
  triggerReload: () => void;
  isAuthenticated: boolean;
  login: (username: string) => Promise<void>;
  logout: () => void;
}

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

export const rolesList: UserRole[] = [
  {
    name: 'Bapak Budi',
    title: 'C-Level / Direktur',
    role: 'Budi',
    allowedRegionalId: null,
    allowedBranchId: null,
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD6IQ0PHv6ymdPOzlisLDYMVVn6pNp8K3KH7uheqxVKa-Va8fRFag1fCyQ-pQNYPpkN9bXtDmXLcbO8QTNo9cvHePIGApuuF33CtChY3Ru7xHZOtXy2bWTIraGqTKXsQKVqqT62P2GeJ6xh8KhUeCKN6Droq1WHZVebEhbnP-mFAt39cMWXCWTc3VHm8La76wUxjGMT2hqkPimE2XVvCKBRjoqDusmq0B7r-s8BtJbYPgl7djDzTNa8rTUCtp3cHoAMoV8tC48pUVn-'
  },
  {
    name: 'Ibu Siti',
    title: 'Regional Manager',
    role: 'Siti',
    allowedRegionalId: 'REG-01', // Jabodetabek
    allowedBranchId: null,
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCH1NSZnpLyDteSv2rb4PP4C--agTZjQW88gQlefLguEKDbczg8LgChDjgs-zCsvtOdleCVI0qDlKauw324jTvMQnG3xD4hrz7IOycNfmsvLGrKf6WmVEfBkSAOmOXHnZ1LeKRpoA9i47BKRHRAoyWwx2WIVjfrYwBhImbUsVKwxr1ppIgvM2u78Hb4SRHvV-97X5zRdt1KtQa5eAlfH_nyywj0dMnBctKRywdXQd4nM34LinkH8s7dELwMSfniU8fUh7LFAflZNda4'
  },
  {
    name: 'Andi',
    title: 'Branch Manager',
    role: 'Andi',
    allowedRegionalId: 'REG-01',
    allowedBranchId: 'BR-001', // JKT-Sudirman Central
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBpV6NPEdpxxciyEdhyiXGc_QB3Do0tppxdVk_PVs5WoXVuo-UVnyWQCgr-X2FFYI2g3-bK9EFJiLrjOo4nEC4Hu5T1JJpLgaRK95i0f-1O0VU-4WAby9KJfaJDXFoh6dBXMOTRwLYGU0EqpyqsfFts4bIr4N65WzNFxOF3cKnEGxbwtJCnG4Y4edmfAiQE_L_-nIGJeCkm8nZbs-S3DIpzr15jrgr38TDkw0Qm-Cg7xaid7y8zILf7-tTCjKy7R8tP6m4zpL8ys-2S'
  }
];

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRoleState] = useState<RoleType>(() => {
    const saved = localStorage.getItem('app_role');
    return (saved as RoleType) || 'Budi';
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return !!localStorage.getItem('auth_token');
  });

  // Client side data states loaded via local seeder
  const [regionals, setRegionals] = useState<Regional[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [calendar, setCalendar] = useState<Calendar[]>([]);
  const [targets, setTargets] = useState<Target[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);

  const [isLoadingMeta, setIsLoadingMeta] = useState(true);
  const [metaError, setMetaError] = useState<string | null>(null);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  const currentRoleProfile = rolesList.find(r => r.role === role)!;

  // Default date filter range is current month-to-date (2026-06-01 to 2026-06-19)
  const [filters, setFilters] = useState<GlobalFilters>({
    startDate: '2026-06-01',
    endDate: '2026-06-19',
    regionalId: 'all',
    branchId: 'all'
  });

  const triggerReload = () => setReloadTrigger(prev => prev + 1);

  // Switch role action
  const setRole = (newRole: RoleType) => {
    setRoleState(newRole);
    const profile = rolesList.find(r => r.role === newRole)!;
    
    setFilters(prev => {
      let regionalId = prev.regionalId;
      let branchId = prev.branchId;

      if (profile.allowedRegionalId) {
        regionalId = profile.allowedRegionalId;
      } else {
        regionalId = 'all';
      }

      if (profile.allowedBranchId) {
        branchId = profile.allowedBranchId;
      } else {
        branchId = 'all';
      }

      return {
        ...prev,
        regionalId,
        branchId
      };
    });
    triggerReload();
  };

  // Client-side mock login credentials check
  const login = async (username: string) => {
    setIsLoadingMeta(true);
    setMetaError(null);
    
    // Artificial small delay for premium UX loader
    await new Promise(resolve => setTimeout(resolve, 600));

    try {
      const lowerUser = username.trim().toLowerCase();
      const profile = rolesList.find(r => r.role.toLowerCase() === lowerUser || r.name.toLowerCase().includes(lowerUser));
      
      if (!profile) {
        throw new Error('Invalid username or password.');
      }

      localStorage.setItem('auth_token', 'mock_token_for_demo_' + profile.role);
      localStorage.setItem('user_profile', JSON.stringify({
        username: profile.role.toLowerCase(),
        name: profile.name,
        role: profile.role,
        title: profile.title
      }));
      localStorage.setItem('app_role', profile.role);

      setRoleState(profile.role);

      // Load static data from seeder
      setRegionals(MockDataSeeder.getRegionals());
      setBranches(MockDataSeeder.getBranches());
      setCalendar(MockDataSeeder.getCalendar());
      setTargets(MockDataSeeder.getTargets());
      setSales(MockDataSeeder.getSales());

      // Set filters based on role
      setFilters({
        startDate: '2026-06-01',
        endDate: ANCHOR_DATE,
        regionalId: profile.allowedRegionalId || 'all',
        branchId: profile.allowedBranchId || 'all'
      });

      setIsAuthenticated(true);
      triggerReload();
    } catch (err: any) {
      console.error('Login failed:', err);
      setMetaError(err.message || 'Invalid username or password.');
      setIsAuthenticated(false);
      throw err;
    } finally {
      setIsLoadingMeta(false);
    }
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_profile');
    localStorage.removeItem('app_role');
    setRegionals([]);
    setBranches([]);
    setCalendar([]);
    setTargets([]);
    setSales([]);
    setIsAuthenticated(false);
  };

  // Perform initial load if token exists on mount
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const savedRole = localStorage.getItem('app_role') as RoleType;
    if (token && savedRole) {
      setRoleState(savedRole);
      
      // Load static data from seeder
      setRegionals(MockDataSeeder.getRegionals());
      setBranches(MockDataSeeder.getBranches());
      setCalendar(MockDataSeeder.getCalendar());
      setTargets(MockDataSeeder.getTargets());
      setSales(MockDataSeeder.getSales());

      const profile = rolesList.find(r => r.role === savedRole)!;
      // Setup filters
      setFilters({
        startDate: '2026-06-01',
        endDate: ANCHOR_DATE,
        regionalId: profile.allowedRegionalId || 'all',
        branchId: profile.allowedBranchId || 'all'
      });

      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
    }
    setIsLoadingMeta(false);
  }, []);

  // Update target config locally
  const updateBranchTargets = (branchId: string, weekday: number, weekend: number, holiday: number) => {
    const updated = targets.map(t => {
      if (t.Branch_ID === branchId) {
        if (t.Date_Type === 'Weekday') return { ...t, Target_Amount: weekday };
        if (t.Date_Type === 'Weekend') return { ...t, Target_Amount: weekend };
        if (t.Date_Type === 'Holiday') return { ...t, Target_Amount: holiday };
      }
      return t;
    });

    setTargets(updated);
    MockDataSeeder.saveTargets(updated);

    // Re-seed sales records using MockDataSeeder to reflect new target calculations
    MockDataSeeder.resetSeeder();
    MockDataSeeder.saveTargets(updated);
    const freshSales = MockDataSeeder.getSales();
    setSales(freshSales);
    triggerReload();
  };

  const resetToDefaults = () => {
    MockDataSeeder.resetSeeder();
    setTargets(MockDataSeeder.getTargets());
    setSales(MockDataSeeder.getSales());
    setFilters({
      startDate: '2026-06-01',
      endDate: ANCHOR_DATE,
      regionalId: role === 'Budi' ? 'all' : 'REG-01',
      branchId: role === 'Andi' ? 'BR-001' : 'all'
    });
    triggerReload();
  };

  return (
    <AppStateContext.Provider value={{
      role,
      rolesList,
      currentRoleProfile,
      setRole,
      regionals,
      branches,
      calendar,
      targets,
      sales,
      filters,
      setFilters,
      updateBranchTargets,
      resetToDefaults,
      isLoadingMeta,
      metaError,
      reloadTrigger,
      triggerReload,
      isAuthenticated,
      login,
      logout
    }}>
      {children}
    </AppStateContext.Provider>
  );
};

export const useAppState = () => {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return context;
};
