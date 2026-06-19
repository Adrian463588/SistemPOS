import React from 'react';
import { useSalesData } from '../../hooks/useSalesData';
import { useAppState } from '../../context/AppStateContext';

export const RegionalMatrix: React.FC = () => {
  const { branchPerformanceMatrix, kpis } = useSalesData();
  const { filters, regionals } = useAppState();

  const activeRegionName = filters.regionalId === 'all'
    ? 'All Regions'
    : regionals.find(r => r.Regional_ID === filters.regionalId)?.Regional_Name || 'Selected Region';

  // Helper to format IDR in a readable way
  const formatIDR = (num: number): string => {
    if (num >= 1_000_000_000) {
      return `Rp ${(num / 1_000_000_000).toFixed(2)}B`;
    }
    if (num >= 1_000_000) {
      return `Rp ${(num / 1_000_000).toFixed(1)}M`;
    }
    return `Rp ${num.toLocaleString('id-ID')}`;
  };

  // Calculate branch status counts
  const totalBranches = branchPerformanceMatrix.length;
  const statusCounts = {
    Champion: branchPerformanceMatrix.filter(b => b.Health_Status === 'Champion').length,
    Healthy: branchPerformanceMatrix.filter(b => b.Health_Status === 'Healthy').length,
    Warning: branchPerformanceMatrix.filter(b => b.Health_Status === 'Warning').length,
    Critical: branchPerformanceMatrix.filter(b => b.Health_Status === 'Critical').length
  };

  const branchesAtTarget = statusCounts.Champion + statusCounts.Healthy;

  const champPct = totalBranches > 0 ? (statusCounts.Champion / totalBranches) * 100 : 0;
  const healthyPct = totalBranches > 0 ? (statusCounts.Healthy / totalBranches) * 100 : 0;
  const warningPct = totalBranches > 0 ? (statusCounts.Warning / totalBranches) * 100 : 0;
  const criticalPct = totalBranches > 0 ? (statusCounts.Critical / totalBranches) * 100 : 0;

  return (
    <div className="flex flex-col gap-widget-gap animate-fadeIn select-none">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-2">
        <div>
          <h1 className="text-2xl sm:text-display-sm font-bold text-on-surface">{activeRegionName} Overview</h1>
          <p className="text-body-md font-body-md text-on-surface-variant mt-1">
            Real-time performance matrix for {totalBranches} active branches in this scope.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 bg-surface-card p-2 rounded border border-outline-variant select-none">
          <span className="w-3 h-3 rounded-full bg-performance-champion"></span>
          <span className="text-label-sm font-label-sm text-on-surface mr-2">Champion</span>
          <span className="w-3 h-3 rounded-full bg-performance-healthy"></span>
          <span className="text-label-sm font-label-sm text-on-surface mr-2">Healthy</span>
          <span className="w-3 h-3 rounded-full bg-performance-warning"></span>
          <span className="text-label-sm font-label-sm text-on-surface mr-2">Warning</span>
          <span className="w-3 h-3 rounded-full bg-performance-critical"></span>
          <span className="text-label-sm font-label-sm text-on-surface">Critical</span>
        </div>
      </div>

      {/* Bento Grid Layout - Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-widget-gap">
        {/* Total daily sales */}
        <div className="col-span-1 md:col-span-3 glass-panel rounded-xl p-6 flex flex-col justify-center relative overflow-hidden">
          <span className="text-label-sm font-label-sm text-on-surface-variant mb-1 flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">payments</span> Total Scope Sales
          </span>
          <div className="text-display-sm font-display-sm text-on-surface mb-2 tracking-tight font-data-mono">
            {formatIDR(kpis.totalSales)}
          </div>
          <div className={`flex items-center text-label-sm font-label-sm ${
            kpis.achievementRate >= 90 ? 'text-performance-healthy' : 'text-performance-warning'
          }`}>
            <span className="material-symbols-outlined text-[16px] mr-1">
              {kpis.achievementRate >= 90 ? 'trending_up' : 'trending_down'}
            </span> 
            {kpis.achievementRate.toFixed(1)}% target achievement
          </div>
        </div>

        {/* Branches at Target */}
        <div className="col-span-1 md:col-span-3 glass-panel rounded-xl p-6 flex flex-col justify-center">
          <span className="text-label-sm font-label-sm text-on-surface-variant mb-1 flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">storefront</span> Branches at Target
          </span>
          <div className="text-display-sm font-display-sm text-on-surface mb-2 tracking-tight font-data-mono">
            {branchesAtTarget} / {totalBranches}
          </div>
          
          {/* Progress bar split */}
          <div className="w-full bg-surface-container h-2 rounded-full mt-2 overflow-hidden flex">
            <div className="bg-performance-champion h-full" style={{ width: `${champPct}%` }}></div>
            <div className="bg-performance-healthy h-full" style={{ width: `${healthyPct}%` }}></div>
            <div className="bg-performance-warning h-full" style={{ width: `${warningPct}%` }}></div>
            <div className="bg-performance-critical h-full" style={{ width: `${criticalPct}%` }}></div>
          </div>
        </div>

        {/* Visual Focus Area */}
        <div className="col-span-1 md:col-span-6 glass-panel rounded-xl p-6 relative overflow-hidden min-h-[140px] flex flex-col justify-between">
          <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at right, #3B82F6 0%, transparent 60%)' }}></div>
          <h3 className="text-headline-md font-headline-md text-on-surface">Regional Distribution</h3>
          
          <div className="flex h-8 w-full rounded-lg overflow-hidden border border-outline-variant/30 mt-3 select-none">
            <div className="bg-performance-champion flex items-center justify-center text-white font-data-mono text-xs" style={{ width: `${champPct}%` }}>
              {statusCounts.Champion > 0 && statusCounts.Champion}
            </div>
            <div className="bg-performance-healthy flex items-center justify-center text-on-primary font-data-mono text-xs border-l border-surface-card" style={{ width: `${healthyPct}%` }}>
              {statusCounts.Healthy > 0 && statusCounts.Healthy}
            </div>
            <div className="bg-performance-warning flex items-center justify-center text-on-primary font-data-mono text-xs border-l border-surface-card" style={{ width: `${warningPct}%` }}>
              {statusCounts.Warning > 0 && statusCounts.Warning}
            </div>
            <div className="bg-performance-critical flex items-center justify-center text-white font-data-mono text-xs border-l border-surface-card" style={{ width: `${criticalPct}%` }}>
              {statusCounts.Critical > 0 && statusCounts.Critical}
            </div>
          </div>

          <div className="text-label-sm font-label-sm text-on-surface-variant flex justify-between mt-2">
            <span>High Performers ({statusCounts.Champion} Champion)</span>
            <span>Attention Required ({statusCounts.Warning + statusCounts.Critical} Underperforming)</span>
          </div>
        </div>

        {/* Main Matrix Table */}
        <div className="col-span-1 md:col-span-12 glass-panel rounded-xl overflow-hidden flex flex-col">
          <div className="p-4 border-b border-outline-variant flex justify-between items-center bg-surface-card/50">
            <h3 className="text-headline-md font-headline-md text-on-surface">Branch Performance Matrix</h3>
            <button className="text-label-sm font-label-sm text-secondary hover:text-primary flex items-center gap-1 transition-colors">
              <span className="material-symbols-outlined text-[16px]">download</span> Export CSV
            </button>
          </div>
          
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[650px]">
              <thead>
                <tr className="bg-surface-container-high border-b border-outline-variant">
                  <th className="p-4 text-label-sm font-label-sm text-on-surface-variant font-medium min-w-[200px]">Branch Name</th>
                  <th className="p-4 text-label-sm font-label-sm text-on-surface-variant font-medium text-right">Target Amount</th>
                  <th className="p-4 text-label-sm font-label-sm text-on-surface-variant font-medium text-right">Actual Sales</th>
                  <th className="p-4 text-label-sm font-label-sm text-on-surface-variant font-medium text-right">% Achievement</th>
                  <th className="p-4 text-label-sm font-label-sm text-on-surface-variant font-medium text-center">Status</th>
                </tr>
              </thead>
              <tbody className="text-body-md font-body-md divide-y divide-outline-variant/20">
                {branchPerformanceMatrix.map((branch) => {
                  let badgeColorClass = '';
                  let textColorClass = '';

                  switch (branch.Health_Status) {
                    case 'Champion':
                      badgeColorClass = 'bg-performance-champion/10 text-performance-champion border border-performance-champion/20';
                      textColorClass = 'text-performance-champion';
                      break;
                    case 'Healthy':
                      badgeColorClass = 'bg-performance-healthy/10 text-performance-healthy border border-performance-healthy/20';
                      textColorClass = 'text-performance-healthy';
                      break;
                    case 'Warning':
                      badgeColorClass = 'bg-performance-warning/10 text-performance-warning border border-performance-warning/20';
                      textColorClass = 'text-performance-warning';
                      break;
                    case 'Critical':
                      badgeColorClass = 'bg-performance-critical/10 text-performance-critical border border-performance-critical/20';
                      textColorClass = 'text-performance-critical';
                      break;
                  }

                  const isCritical = branch.Health_Status === 'Critical';

                  return (
                    <tr 
                      key={branch.Branch_ID} 
                      className={`hover:bg-surface-overlay/20 transition-colors h-touch-target ${
                        isCritical ? 'bg-error-container/5 border-l-2 border-l-performance-critical' : ''
                      }`}
                    >
                      <td className="p-4 font-medium text-on-surface flex items-center gap-2">
                        {isCritical && (
                          <span className="material-symbols-outlined text-performance-critical text-[16px] animate-pulse">warning</span>
                        )}
                        {branch.Branch_Name}
                      </td>
                      <td className="p-4 text-right font-data-mono text-on-surface-variant">
                        {branch.Target_Amount.toLocaleString('id-ID')}
                      </td>
                      <td className="p-4 text-right font-data-mono text-on-surface">
                        {branch.Actual_Sales.toLocaleString('id-ID')}
                      </td>
                      <td className={`p-4 text-right font-data-mono font-bold ${textColorClass}`}>
                        {branch.Achievement_Rate.toFixed(0)}%
                      </td>
                      <td className="p-4 text-center">
                        <span className={`inline-block px-3 py-1 rounded text-label-sm font-label-sm ${badgeColorClass}`}>
                          {branch.Health_Status}
                        </span>
                      </td>
                    </tr>
                  );
                })}

                {branchPerformanceMatrix.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-on-surface-variant font-medium">
                      No branches found for the active regional filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
export default RegionalMatrix;
