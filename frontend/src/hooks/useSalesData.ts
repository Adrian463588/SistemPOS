import { useEffect, useState } from 'react';
import { useAppState } from '../context/AppStateContext';
import { apiService } from '../services/api';

export const useSalesData = () => {
  const {
    regionals,
    branches,
    filters,
    currentRoleProfile,
    reloadTrigger
  } = useAppState();

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Analytics states
  const [kpis, setKpis] = useState({
    totalSales: 0,
    totalTarget: 0,
    averageSalesPerDay: 0,
    averageSalesPerMonth: 0,
    achievementRate: 0
  });

  const [regionalContributions, setRegionalContributions] = useState<any[]>([]);
  const [branchContributions, setBranchContributions] = useState<any[]>([]);
  const [branchPerformanceMatrix, setBranchPerformanceMatrix] = useState<any[]>([]);
  const [storeMaturityAnalytics, setStoreMaturityAnalytics] = useState<any[]>([]);
  const [salesTrend, setSalesTrend] = useState<any[]>([]);
  const [trendPeriod, setTrendPeriod] = useState<'MTD' | 'YTD'>('MTD');

  // Active branch IDs based on current filters and RBAC locks
  const getActiveBranchIds = (): string[] => {
    let filteredBranches = [...branches];

    // Apply Regional filter
    if (filters.regionalId !== 'all') {
      filteredBranches = filteredBranches.filter(b => b.Regional_ID === filters.regionalId);
    }

    // Apply Branch filter
    if (filters.branchId !== 'all') {
      filteredBranches = filteredBranches.filter(b => b.Branch_ID === filters.branchId);
    }

    return filteredBranches.map(b => b.Branch_ID);
  };

  const activeBranchIds = getActiveBranchIds();

  // Load analytics from API
  useEffect(() => {
    // Only fetch if authenticated (token exists)
    const token = localStorage.getItem('auth_token');
    if (!token) return;

    const fetchAnalytics = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [
          kpiRes,
          regionalRes,
          branchContrRes,
          branchPerfRes,
          maturityRes,
          trendRes
        ] = await Promise.all([
          apiService.getKPIs(filters),
          apiService.getRegionalContributions(filters),
          apiService.getBranchContributions(filters),
          apiService.getBranchPerformance(filters),
          apiService.getStoreMaturity(filters),
          apiService.getSalesTrend(filters)
        ]);

        setKpis(kpiRes);
        setRegionalContributions(regionalRes);
        setBranchContributions(branchContrRes);
        setBranchPerformanceMatrix(branchPerfRes);
        setStoreMaturityAnalytics(maturityRes);
        setSalesTrend(trendRes.trend);
        setTrendPeriod(trendRes.period);
      } catch (err: any) {
        console.error('Failed to load dashboard metrics:', err);
        setError(err.message || 'Failed to retrieve sales data from server.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalytics();
  }, [filters, reloadTrigger]);

  // Selectable options for filters (RBAC enforced)
  const selectableRegionals = currentRoleProfile?.allowedRegionalId
    ? regionals.filter(r => r.Regional_ID === currentRoleProfile.allowedRegionalId)
    : regionals;

  const selectableBranches = (() => {
    let pool = [...branches];
    if (currentRoleProfile?.allowedRegionalId) {
      pool = pool.filter(b => b.Regional_ID === currentRoleProfile.allowedRegionalId);
    }
    if (filters.regionalId !== 'all') {
      pool = pool.filter(b => b.Regional_ID === filters.regionalId);
    }
    if (currentRoleProfile?.allowedBranchId) {
      pool = pool.filter(b => b.Branch_ID === currentRoleProfile.allowedBranchId);
    }
    return pool;
  })();

  return {
    kpis,
    regionalContributions,
    branchContributions,
    branchPerformanceMatrix,
    storeMaturityAnalytics,
    salesTrend,
    trendPeriod,
    selectableRegionals,
    selectableBranches,
    activeBranchIds,
    isLoading,
    error
  };
};

export type UseSalesDataReturn = ReturnType<typeof useSalesData>;
