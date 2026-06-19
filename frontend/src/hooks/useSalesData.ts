import { useMemo } from 'react';
import { useAppState } from '../context/AppStateContext';
import { SalesCalculator } from '../services/salesCalculator';

export const useSalesData = () => {
  const {
    regionals,
    branches,
    calendar,
    targets,
    sales,
    filters,
    currentRoleProfile,
    isLoadingMeta
  } = useAppState();

  // Active branch IDs based on current filters and RBAC locks
  const activeBranchIds = useMemo(() => {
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
  }, [branches, filters.regionalId, filters.branchId]);

  // Active branches array
  const activeBranches = useMemo(() => {
    return branches.filter(b => activeBranchIds.includes(b.Branch_ID));
  }, [branches, activeBranchIds]);

  // Filtered sales based on date range and branch ownership
  const filteredSales = useMemo(() => {
    return sales.filter(s => {
      const isWithinDate = s.Date >= filters.startDate && s.Date <= filters.endDate;
      const isWithinBranch = activeBranchIds.includes(s.Branch_ID);
      return isWithinDate && isWithinBranch;
    });
  }, [sales, filters.startDate, filters.endDate, activeBranchIds]);

  // Filtered calendar based on date range
  const filteredCalendar = useMemo(() => {
    return calendar.filter(c => c.Date >= filters.startDate && c.Date <= filters.endDate);
  }, [calendar, filters.startDate, filters.endDate]);

  // Compute KPIs
  const kpis = useMemo(() => {
    return SalesCalculator.calculateDashboardKPIs(
      filteredSales,
      targets,
      filteredCalendar,
      activeBranchIds
    );
  }, [filteredSales, targets, filteredCalendar, activeBranchIds]);

  // Compute Regional Contributions
  const regionalContributions = useMemo(() => {
    return SalesCalculator.calculateRegionalContributions(
      filteredSales,
      regionals,
      activeBranches
    );
  }, [filteredSales, regionals, activeBranches]);

  // Compute Branch Contributions
  const branchContributions = useMemo(() => {
    return SalesCalculator.calculateBranchContributions(
      filteredSales,
      activeBranches
    );
  }, [filteredSales, activeBranches]);

  // Compute Branch Performance Matrix
  const branchPerformanceMatrix = useMemo(() => {
    return SalesCalculator.calculateBranchPerformanceMatrix(
      filteredSales,
      targets,
      filteredCalendar,
      activeBranches,
      regionals
    );
  }, [filteredSales, targets, filteredCalendar, activeBranches, regionals]);

  // Compute Store Maturity Analytics
  const storeMaturityAnalytics = useMemo(() => {
    return SalesCalculator.calculateStoreMaturityAnalytics(
      filteredSales,
      targets,
      filteredCalendar,
      activeBranches,
      regionals
    );
  }, [filteredSales, targets, filteredCalendar, activeBranches, regionals]);

  // Determine trend period
  const trendPeriod = useMemo(() => {
    const dateDiffMs = new Date(filters.endDate).getTime() - new Date(filters.startDate).getTime();
    const dateDiffDays = dateDiffMs / (1000 * 60 * 60 * 24);
    return dateDiffDays <= 60 ? 'MTD' : 'YTD';
  }, [filters.startDate, filters.endDate]);

  // Compute Sales Trend
  const salesTrend = useMemo(() => {
    return SalesCalculator.calculateSalesTrend(
      filteredSales,
      targets,
      filteredCalendar,
      activeBranchIds,
      trendPeriod
    );
  }, [filteredSales, targets, filteredCalendar, activeBranchIds, trendPeriod]);

  // Selectable options for filters (RBAC enforced)
  const selectableRegionals = useMemo(() => {
    return currentRoleProfile?.allowedRegionalId
      ? regionals.filter(r => r.Regional_ID === currentRoleProfile.allowedRegionalId)
      : regionals;
  }, [regionals, currentRoleProfile]);

  const selectableBranches = useMemo(() => {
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
  }, [branches, currentRoleProfile, filters.regionalId]);

  const isLoading = isLoadingMeta || sales.length === 0;
  const error = null;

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
