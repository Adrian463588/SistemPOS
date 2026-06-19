import React from 'react';
import { useSalesData } from '../../hooks/useSalesData';
import { useAppState } from '../../context/AppStateContext';
import { ResponsiveContainer, PieChart, Pie, Cell, AreaChart, XAxis, YAxis, CartesianGrid, Area, Tooltip } from 'recharts';

export const ExecutiveOverview: React.FC = () => {
  const { kpis, regionalContributions, salesTrend, storeMaturityAnalytics, trendPeriod } = useSalesData();
  const { filters } = useAppState();

  // Helper to format IDR in a readable way (e.g. 42.5B, 145M)
  const formatIDR = (num: number): string => {
    if (num >= 1_000_000_000) {
      return `Rp ${(num / 1_000_000_000).toFixed(1)}B`;
    }
    if (num >= 1_000_000) {
      return `Rp ${(num / 1_000_000).toFixed(0)}M`;
    }
    return `Rp ${num.toLocaleString('id-ID')}`;
  };

  return (
    <div className="flex flex-col gap-widget-gap animate-fadeIn select-none">
      {/* Page Header */}
      <div className="flex justify-between items-end mb-2">
        <div>
          <h1 className="text-2xl sm:text-display-sm font-bold text-on-surface">Executive Overview</h1>
          <p className="text-body-md font-body-md text-on-surface-variant mt-1">
            Single Source of Truth for Global Sales Performance ({filters.startDate} to {filters.endDate})
          </p>
        </div>
      </div>

      {/* Global Scorecards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-widget-gap">
        {/* Total Sales Card */}
        <div className="bg-surface-card rounded-xl p-6 border border-outline-variant relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-10 -mt-10 blur-2xl"></div>
          <div className="flex flex-col gap-2 relative z-10">
            <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">
              Total Sales ({trendPeriod})
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-display-sm font-display-sm text-on-surface font-data-mono">
                {formatIDR(kpis.totalSales)}
              </span>
            </div>
            <div className="flex items-center gap-1 mt-2">
              <span className="text-label-sm font-label-sm text-performance-champion flex items-center bg-performance-champion/10 px-2 py-1 rounded">
                <span className="material-symbols-outlined text-[14px]">trending_up</span> +12.4% vs LY
              </span>
              <span className="text-label-sm font-label-sm text-on-surface-variant ml-2">
                Target: {formatIDR(kpis.totalTarget)}
              </span>
            </div>
          </div>
        </div>

        {/* Avg Sales per Day Card */}
        <div className="bg-surface-card rounded-xl p-6 border border-outline-variant relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/5 rounded-full -mr-10 -mt-10 blur-2xl"></div>
          <div className="flex flex-col gap-2 relative z-10">
            <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">
              Avg Sales / Day
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-display-sm font-display-sm text-on-surface font-data-mono">
                {formatIDR(kpis.averageSalesPerDay)}
              </span>
            </div>
            <div className="flex items-center gap-1 mt-2">
              <span className="text-label-sm font-label-sm text-performance-healthy flex items-center bg-performance-healthy/10 px-2 py-1 rounded">
                <span className="material-symbols-outlined text-[14px]">trending_up</span> +5.2% vs MTD
              </span>
            </div>
          </div>
        </div>

        {/* Target Achievement Card */}
        <div className="bg-surface-card rounded-xl p-6 border border-outline-variant relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-performance-warning/5 rounded-full -mr-10 -mt-10 blur-2xl"></div>
          <div className="flex flex-col gap-2 relative z-10">
            <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">
              Target Achievement
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-display-sm font-display-sm text-on-surface font-data-mono">
                {kpis.achievementRate.toFixed(1)}%
              </span>
            </div>
            <div className="flex items-center gap-1 mt-2">
              <span className={`text-label-sm font-label-sm flex items-center px-2 py-1 rounded ${
                kpis.achievementRate >= 100 
                  ? 'bg-performance-champion/10 text-performance-champion' 
                  : kpis.achievementRate >= 90
                  ? 'bg-performance-healthy/10 text-performance-healthy'
                  : kpis.achievementRate >= 80
                  ? 'bg-performance-warning/10 text-performance-warning'
                  : 'bg-performance-critical/10 text-performance-critical'
              }`}>
                <span className="material-symbols-outlined text-[14px]">
                  {kpis.achievementRate >= 90 ? 'trending_up' : 'trending_down'}
                </span>
                {(kpis.achievementRate - 100).toFixed(1)}% vs Target
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bento Grid Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-widget-gap">
        {/* Pie/Donut Chart: Regional Contribution */}
        <div className="bg-surface-card rounded-xl border border-outline-variant p-6 flex flex-col justify-between min-h-[360px]">
          <h3 className="text-headline-md font-headline-md mb-2">Sales by Region</h3>
          
          <div className="flex-1 flex items-center justify-center relative min-h-[180px]">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={regionalContributions}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {regionalContributions.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any) => [formatIDR(Number(value)), 'Sales']}
                  contentStyle={{ backgroundColor: '#1E293B', borderColor: '#45464d', borderRadius: '8px' }}
                  itemStyle={{ color: '#d4e4fa' }}
                />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Donut Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-headline-md font-headline-md text-on-surface font-data-mono">100%</span>
              <span className="text-label-sm font-label-sm text-on-surface-variant">Total sales</span>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2">
            {regionalContributions.map((entry, index) => (
              <div key={index} className="flex justify-between items-center text-label-sm font-label-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: entry.color }}></div>
                  <span>{entry.name}</span>
                </div>
                <span className="font-data-mono">{entry.percentage}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Line/Area Chart: Sales Trend */}
        <div className="bg-surface-card rounded-xl border border-outline-variant p-6 flex flex-col lg:col-span-2 justify-between min-h-[360px]">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-headline-md font-headline-md">Sales Trend ({trendPeriod})</h3>
            <div className="flex gap-2 select-none">
              <span className="text-label-sm font-label-sm flex items-center gap-1">
                <div className="w-2.5 h-2.5 bg-secondary rounded-full"></div> Actual
              </span>
              <span className="text-label-sm font-label-sm flex items-center gap-1 text-on-surface-variant">
                <div className="w-2.5 h-2.5 bg-outline rounded-full"></div> Target
              </span>
            </div>
          </div>

          <div className="flex-1 w-full min-h-[220px] chart-bg rounded-lg border border-outline-variant/30 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7bd0ff" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#7bd0ff" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#45464d" opacity={0.2} />
                <XAxis dataKey="label" stroke="#909097" fontSize={11} tickLine={false} />
                <YAxis 
                  stroke="#909097" 
                  fontSize={11} 
                  tickLine={false} 
                  tickFormatter={(val) => `${(val / 1000000).toFixed(0)}M`}
                />
                <Tooltip
                  formatter={(value: any) => [formatIDR(Number(value)), '']}
                  contentStyle={{ backgroundColor: '#1E293B', borderColor: '#45464d', borderRadius: '8px' }}
                  itemStyle={{ color: '#d4e4fa' }}
                />
                <Area type="monotone" dataKey="actual" name="Actual Sales" stroke="#7bd0ff" strokeWidth={2} fillOpacity={1} fill="url(#colorActual)" />
                <Area type="monotone" dataKey="target" name="Target Amount" stroke="#909097" strokeWidth={1} strokeDasharray="5 5" fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Store Maturity Analytics Section */}
      <div className="bg-surface-card rounded-xl border border-outline-variant p-6">
        <h3 className="text-headline-md font-headline-md mb-2">Store Maturity Analytics</h3>
        <p className="text-body-md font-body-md text-on-surface-variant mb-6">
          Compare sales volume contribution grouped by branch operational age (Growth: &lt;3 yrs, Stabil: 3-5 yrs, Mature: &gt;5 yrs).
        </p>

        <div className="flex flex-col gap-5">
          {storeMaturityAnalytics.map((group, index) => {
            const championCount = group.healthBreakdown.Champion;
            const healthyCount = group.healthBreakdown.Healthy;
            const warningCount = group.healthBreakdown.Warning;
            const criticalCount = group.healthBreakdown.Critical;
            const totalCount = group.branchCount || 1;

            const champPct = (championCount / totalCount) * 100;
            const healthyPct = (healthyCount / totalCount) * 100;
            const warningPct = (warningCount / totalCount) * 100;
            const criticalPct = (criticalCount / totalCount) * 100;

            return (
              <div key={index} className="flex flex-col md:flex-row items-start md:items-center gap-4">
                {/* Group Metadata */}
                <div className="w-40 flex flex-col">
                  <span className="text-label-lg font-label-lg text-on-surface">{group.category} ({group.ageRange})</span>
                  <span className="text-xs text-on-surface-variant font-data-mono mt-0.5">
                    {group.branchCount} branches • {group.percentage}% sales
                  </span>
                </div>

                {/* Stacked Health Progress Bar */}
                <div className="flex-1 w-full h-8 bg-surface-container flex rounded-lg overflow-hidden border border-outline-variant/20">
                  {championCount > 0 && (
                    <div 
                      className="h-full bg-performance-champion flex items-center justify-center text-[11px] font-bold text-white font-data-mono transition-all hover:brightness-110"
                      style={{ width: `${champPct}%` }}
                      title={`Champion: ${championCount} branches (${champPct.toFixed(0)}%)`}
                    >
                      {champPct > 15 && `${champPct.toFixed(0)}%`}
                    </div>
                  )}
                  {healthyCount > 0 && (
                    <div 
                      className="h-full bg-performance-healthy flex items-center justify-center text-[11px] font-bold text-on-primary font-data-mono transition-all hover:brightness-110"
                      style={{ width: `${healthyPct}%` }}
                      title={`Healthy: ${healthyCount} branches (${healthyPct.toFixed(0)}%)`}
                    >
                      {healthyPct > 15 && `${healthyPct.toFixed(0)}%`}
                    </div>
                  )}
                  {warningCount > 0 && (
                    <div 
                      className="h-full bg-performance-warning flex items-center justify-center text-[11px] font-bold text-on-primary font-data-mono transition-all hover:brightness-110"
                      style={{ width: `${warningPct}%` }}
                      title={`Warning: ${warningCount} branches (${warningPct.toFixed(0)}%)`}
                    >
                      {warningPct > 15 && `${warningPct.toFixed(0)}%`}
                    </div>
                  )}
                  {criticalCount > 0 && (
                    <div 
                      className="h-full bg-performance-critical flex items-center justify-center text-[11px] font-bold text-white font-data-mono transition-all hover:brightness-110"
                      style={{ width: `${criticalPct}%` }}
                      title={`Critical: ${criticalCount} branches (${criticalPct.toFixed(0)}%)`}
                    >
                      {criticalPct > 15 && `${criticalPct.toFixed(0)}%`}
                    </div>
                  )}
                  {totalCount === 0 && (
                    <div className="w-full h-full flex items-center justify-center text-xs text-on-surface-variant font-medium">
                      No branches in this filter
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap justify-center gap-6 mt-6 border-t border-outline-variant/20 pt-4">
          <span className="text-label-sm font-label-sm flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-performance-champion"></div> Champion (&gt;100%)
          </span>
          <span className="text-label-sm font-label-sm flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-performance-healthy"></div> Healthy (90-100%)
          </span>
          <span className="text-label-sm font-label-sm flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-performance-warning"></div> Warning (80-90%)
          </span>
          <span className="text-label-sm font-label-sm flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-performance-critical"></div> Critical (&lt;80%)
          </span>
        </div>
      </div>
    </div>
  );
};
export default ExecutiveOverview;
