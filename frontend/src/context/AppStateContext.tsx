import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Regional, Branch, Target, RoleType, UserRole, GlobalFilters } from '../models/types';
import { apiService } from '../services/api';

interface AppStateContextType {
  role: RoleType;
  rolesList: UserRole[];
  currentRoleProfile: UserRole;
  setRole: (role: RoleType) => Promise<void>;
  regionals: Regional[];
  branches: Branch[];
  targets: Target[];
  filters: GlobalFilters;
  setFilters: React.Dispatch<React.SetStateAction<GlobalFilters>>;
  updateBranchTargets: (branchId: string, weekday: number, weekend: number, holiday: number) => Promise<void>;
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

  const [regionals, setRegionals] = useState<Regional[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [targets, setTargets] = useState<Target[]>([]);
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

  // Authenticate and fetch metadata & targets
  const authenticateAndFetchMeta = async (selectedRole: RoleType) => {
    setIsLoadingMeta(true);
    setMetaError(null);
    try {
      const usernameMap: Record<RoleType, string> = {
        Budi: 'budi',
        Siti: 'siti',
        Andi: 'andi'
      };

      const loginRes = await apiService.login(usernameMap[selectedRole]);
      localStorage.setItem('auth_token', loginRes.token);
      localStorage.setItem('user_profile', JSON.stringify(loginRes.user));
      localStorage.setItem('app_role', selectedRole);

      // Now fetch metadata regionals, branches, and targets with the new auth headers active
      const [regs, brs, tgts] = await Promise.all([
        apiService.getMetaRegionals(),
        apiService.getMetaBranches(),
        apiService.getTargets()
      ]);

      setRegionals(regs);
      setBranches(brs);
      setTargets(tgts);
      setIsAuthenticated(true);
    } catch (err: any) {
      console.error('Authentication or metadata load failed:', err);
      setMetaError(err.message || 'Failed to authenticate with backend.');
      setIsAuthenticated(false);
    } finally {
      setIsLoadingMeta(false);
    }
  };

  // Switch role action
  const setRole = async (newRole: RoleType) => {
    setRoleState(newRole);
    await authenticateAndFetchMeta(newRole);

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

  // Real credentials login function
  const login = async (username: string) => {
    setIsLoadingMeta(true);
    setMetaError(null);
    try {
      const loginRes = await apiService.login(username); // Wait, apiService.login already passes 'password123' if using default seeder.
      localStorage.setItem('auth_token', loginRes.token);
      localStorage.setItem('user_profile', JSON.stringify(loginRes.user));
      localStorage.setItem('app_role', loginRes.user.role);

      setRoleState(loginRes.user.role);

      // Now fetch metadata regionals, branches, and targets with the new auth headers active
      const [regs, brs, tgts] = await Promise.all([
        apiService.getMetaRegionals(),
        apiService.getMetaBranches(),
        apiService.getTargets()
      ]);

      setRegionals(regs);
      setBranches(brs);
      setTargets(tgts);

      // Set filters based on role
      const profile = rolesList.find(r => r.role === loginRes.user.role)!;
      setFilters({
        startDate: '2026-06-01',
        endDate: '2026-06-19',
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
    setTargets([]);
    setIsAuthenticated(false);
  };

  // Perform initial load if token exists on mount
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const savedRole = localStorage.getItem('app_role') as RoleType;
    if (token && savedRole) {
      setRoleState(savedRole);
      authenticateAndFetchMeta(savedRole);
    } else {
      setIsAuthenticated(false);
      setIsLoadingMeta(false);
    }
  }, []);

  // Reload targets list when reloadTrigger shifts
  useEffect(() => {
    const fetchTargetsOnly = async () => {
      try {
        const tgts = await apiService.getTargets();
        setTargets(tgts);
      } catch (err) {
        console.error('Failed to reload targets:', err);
      }
    };
    if (isAuthenticated) {
      fetchTargetsOnly();
    }
  }, [reloadTrigger, isAuthenticated]);

  // Update target config
  const updateBranchTargets = async (branchId: string, weekday: number, weekend: number, holiday: number) => {
    try {
      await apiService.updateBranchTargets(branchId, weekday, weekend, holiday);
      triggerReload();
    } catch (err) {
      console.error('Failed to update targets on backend:', err);
      throw err;
    }
  };

  const resetToDefaults = () => {
    setFilters({
      startDate: '2026-06-01',
      endDate: '2026-06-19',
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
      targets,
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
