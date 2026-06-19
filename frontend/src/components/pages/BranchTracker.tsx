import React, { useState, useEffect } from 'react';
import { useSalesData } from '../../hooks/useSalesData';
import { useAppState } from '../../context/AppStateContext';
import { SalesCalculator } from '../../services/salesCalculator';
import { ResponsiveContainer, BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const ANCHOR_DATE = '2026-06-19';

interface HourlyData {
  Hour: string;
  Actual_Amount: number;
  Target_Amount: number;
}

export const BranchTracker: React.FC = () => {
  const { activeBranchIds } = useSalesData();
  const { branches, targets, calendar, sales, reloadTrigger } = useAppState();
  
  const [syncing, setSyncing] = useState(false);
  const [syncedMsg, setSyncedMsg] = useState(false);

  // Hourly Data State
  const [hourlyData, setHourlyData] = useState<HourlyData[]>([]);
  const [isLoadingHourly, setIsLoadingHourly] = useState(true);
  const [hourlyError, setHourlyError] = useState<string | null>(null);

  // If multiple branches are selected, default to the first one in the list
  const activeBranchId = activeBranchIds.length === 1 
    ? activeBranchIds[0] 
    : (activeBranchIds.includes('BR-001') ? 'BR-001' : activeBranchIds[0] || 'BR-001');

  const branchObj = branches.find(b => b.Branch_ID === activeBranchId);

  // Generate hourly sales synchronously
  useEffect(() => {
    setIsLoadingHourly(true);
    setHourlyError(null);
    try {
      if (activeBranchId && sales.length > 0) {
        const data = SalesCalculator.generateHourlySales(
          activeBranchId,
          sales,
          targets,
          calendar,
          ANCHOR_DATE
        );
        setHourlyData(data);
      } else {
        setHourlyData([]);
      }
    } catch (err: any) {
      console.error('Failed to generate hourly sales:', err);
      setHourlyError(err.message || 'Failed to generate hourly performance data.');
    } finally {
      setIsLoadingHourly(false);
    }
  }, [activeBranchId, sales, targets, calendar, reloadTrigger]);

  // Find manager name mock based on branch
  const managers: Record<string, string> = {
    'BR-001': 'Andi',
    'BR-002': 'Iwan',
    'BR-003': 'Rina',
    'BR-004': 'Bambang',
    'BR-005': 'Sari',
    'BR-006': 'Reza',
    'BR-007': 'Dedi',
    'BR-008': 'Maya'
  };

  const managerName = branchObj ? (managers[branchObj.Branch_ID] || 'Staff') : 'Staff';

  // Calculate actual daily sales and target by summing hourly data
  const actualSalesVal = hourlyData.reduce((sum, h) => sum + h.Actual_Amount, 0);
  const targetVal = hourlyData.reduce((sum, h) => sum + h.Target_Amount, 0);
  const achievementRate = targetVal > 0 ? (actualSalesVal / targetVal) * 100 : 0;

  // Determine active day classification style based on anchor date info (Friday = Weekday)
  const dayType = 'Weekday' as 'Weekday' | 'Weekend' | 'Holiday';

  // Health Pill styling
  let healthPillClass = 'bg-performance-healthy/10 text-performance-healthy border-performance-healthy/20';
  let healthLabel = 'Healthy Status';
  let progressColor = 'bg-performance-healthy';

  if (achievementRate >= 100) {
    healthPillClass = 'bg-performance-champion/10 text-performance-champion border-performance-champion/20';
    healthLabel = 'Champion Status';
    progressColor = 'bg-performance-champion';
  } else if (achievementRate >= 90) {
    healthPillClass = 'bg-performance-healthy/10 text-performance-healthy border-performance-healthy/20';
    healthLabel = 'Healthy Status';
    progressColor = 'bg-performance-healthy';
  } else if (achievementRate >= 80) {
    healthPillClass = 'bg-performance-warning/10 text-performance-warning border-performance-warning/20';
    healthLabel = 'Warning Status';
    progressColor = 'bg-performance-warning';
  } else {
    healthPillClass = 'bg-performance-critical/10 text-performance-critical border-performance-critical/20';
    healthLabel = 'Critical Status';
    progressColor = 'bg-performance-critical';
  }

  // Target Breakdown amounts (loaded from local state targets)
  const getBranchTargetBreakdown = () => {
    const branchT = targets.filter(t => t.Branch_ID === activeBranchId);
    return {
      Weekday: branchT.find(t => t.Date_Type === 'Weekday')?.Target_Amount || 0,
      Weekend: branchT.find(t => t.Date_Type === 'Weekend')?.Target_Amount || 0,
      Holiday: branchT.find(t => t.Date_Type === 'Holiday')?.Target_Amount || 0
    };
  };

  const breakdown = getBranchTargetBreakdown();

  // Simulated POS Syncer
  const handleSyncPOS = () => {
    setSyncing(true);
    setSyncedMsg(false);
    setTimeout(() => {
      setSyncing(false);
      setSyncedMsg(true);
      setTimeout(() => setSyncedMsg(false), 3000);
    }, 1500);
  };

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

  const getWeekStatusText = (actual: number, target: number) => {
    if (target === 0) return 'N/A Today';
    const rate = (actual / target) * 100;
    return `${rate.toFixed(0)}% vs Target`;
  };

  if (!branchObj) {
    return (
      <div className="p-12 text-center text-on-surface-variant font-medium">
        Please select a valid branch in the filter.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-widget-gap animate-fadeIn select-none">
      {/* Toast Notification for POS Sync */}
      {syncedMsg && (
        <div className="fixed bottom-20 right-8 z-50 bg-primary-container border border-performance-healthy rounded-xl p-4 shadow-xl flex items-start gap-3 max-w-sm animate-bounce">
          <span className="material-symbols-outlined text-performance-healthy fill">check_circle</span>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-on-surface">POS Synced</span>
            <span className="text-xs text-on-surface-variant">Pulled latest transactions from POS gateway.</span>
          </div>
        </div>
      )}

      {/* Context Header & Status */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 bg-surface-card p-6 rounded-xl border border-surface-overlay">
        <div>
          <h2 className="text-xl sm:text-headline-lg md:text-display-sm font-bold text-on-surface mb-1">{branchObj.Branch_Name}</h2>
          <p className="text-body-md font-body-md text-on-surface-variant flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px]">person</span> Manager: {managerName}
            <span className="mx-2 text-outline-variant">|</span>
            <span className="material-symbols-outlined text-[16px]">calendar_today</span> 19 June 2026
          </p>
        </div>
        <div className={`flex items-center gap-3 px-4 py-2 rounded-full border ${healthPillClass}`}>
          <span className="material-symbols-outlined text-sm fill">verified</span>
          <span className="text-label-lg font-label-lg">{healthLabel}</span>
        </div>
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-widget-gap">
        {/* Main Progress Tracker */}
        <div className="md:col-span-8 bg-surface-card rounded-xl border border-surface-overlay p-6 flex flex-col gap-6">
          <div>
            <h3 className="text-headline-md font-headline-md text-on-surface mb-4">Daily Sales vs Target</h3>
            <div className="flex items-wrap items-end gap-2 mb-2">
              <span className="text-2xl sm:text-display-sm md:text-display-lg font-bold text-on-surface font-data-mono">
                {formatIDR(actualSalesVal)}
              </span>
              <span className="text-body-md sm:text-body-lg font-body-lg text-on-surface-variant mb-1 sm:mb-2 font-data-mono">
                / {formatIDR(targetVal)}
              </span>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full bg-surface-dim rounded-full h-4 mb-2 overflow-hidden border border-surface-overlay">
              <div className={`${progressColor} h-4 rounded-full transition-all duration-1000`} style={{ width: `${Math.min(100, achievementRate)}%` }}></div>
            </div>
            <div className="flex justify-between text-label-sm font-label-sm text-on-surface-variant">
              <span>0%</span>
              <span className="font-bold text-on-surface">{achievementRate.toFixed(1)}% Achieved</span>
              <span>100%</span>
            </div>
          </div>

          {/* Hourly Trend Chart Area */}
          <div className="flex-1 bg-surface-dim rounded-lg border border-surface-overlay flex flex-col p-4 min-h-[260px] justify-center">
            {isLoadingHourly ? (
              <div className="flex flex-col items-center justify-center py-12 gap-2 text-on-surface-variant">
                <span className="material-symbols-outlined animate-spin text-[32px]">sync</span>
                <span className="text-sm font-medium">Loading hourly trends...</span>
              </div>
            ) : hourlyError ? (
              <div className="text-center text-performance-critical p-4">{hourlyError}</div>
            ) : (
              <>
                <h4 className="text-label-lg font-label-lg text-on-surface-variant mb-4">Hourly Sales Trend</h4>
                <div className="flex-1 w-full min-h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={hourlyData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#45464d" opacity={0.2} />
                      <XAxis dataKey="Hour" stroke="#909097" fontSize={11} tickLine={false} />
                      <YAxis 
                        stroke="#909097" 
                        fontSize={11} 
                        tickLine={false} 
                        tickFormatter={(val) => `${(val / 1000000).toFixed(1)}M`}
                      />
                      <Tooltip
                        formatter={(value: any) => [formatIDR(Number(value)), '']}
                        contentStyle={{ backgroundColor: '#1E293B', borderColor: '#45464d', borderRadius: '8px' }}
                        itemStyle={{ color: '#d4e4fa' }}
                      />
                      <Bar dataKey="Actual_Amount" name="Actual Sales" fill="#7bd0ff" radius={[2, 2, 0, 0]}>
                        {hourlyData.map((entry, index) => {
                          const isPeak = entry.Hour === '12:00' || entry.Hour === '13:00' || entry.Hour === '18:00' || entry.Hour === '19:00';
                          return <Cell key={`cell-${index}`} fill={isPeak ? '#00a6e0' : '#7bd0ff'} opacity={0.85} />;
                        })}
                      </Bar>
                      <Bar dataKey="Target_Amount" name="Target Amount" fill="#909097" radius={[2, 2, 0, 0]} opacity={0.4} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Target Breakdown Sidebar */}
        <div className="md:col-span-4 flex flex-col gap-widget-gap">
          {/* Target Matrix */}
          <div className="bg-surface-card rounded-xl border border-surface-overlay p-6">
            <h3 className="text-headline-md font-headline-md text-on-surface mb-6">Target Breakdown</h3>
            <div className="flex flex-col gap-5">
              {/* Weekday */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-label-lg font-label-lg text-on-surface">Weekday Target</span>
                  <span className="text-data-mono font-data-mono text-on-surface">{formatIDR(breakdown.Weekday)}</span>
                </div>
                <div className="w-full bg-surface-dim rounded-full h-2">
                  <div className="bg-performance-champion h-2 rounded-full" style={{ width: dayType === 'Weekday' ? '100%' : '100%', opacity: dayType === 'Weekday' ? 1 : 0.4 }}></div>
                </div>
                <p className="text-label-sm font-label-sm text-performance-champion mt-1 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">
                    {dayType === 'Weekday' ? 'arrow_upward' : 'info'}
                  </span> 
                  {dayType === 'Weekday' ? getWeekStatusText(actualSalesVal, breakdown.Weekday) : 'Configured'}
                </p>
              </div>

              {/* Weekend */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-label-lg font-label-lg text-on-surface">Weekend Target</span>
                  <span className="text-data-mono font-data-mono text-on-surface">{formatIDR(breakdown.Weekend)}</span>
                </div>
                <div className="w-full bg-surface-dim rounded-full h-2">
                  <div className="bg-performance-warning h-2 rounded-full" style={{ width: dayType === 'Weekend' ? '100%' : '100%', opacity: dayType === 'Weekend' ? 1 : 0.4 }}></div>
                </div>
                <p className="text-label-sm font-label-sm text-performance-warning mt-1 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">
                    {dayType === 'Weekend' ? 'arrow_upward' : 'info'}
                  </span>
                  {dayType === 'Weekend' ? getWeekStatusText(actualSalesVal, breakdown.Weekend) : 'Configured'}
                </p>
              </div>

              {/* Public Holiday */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-label-lg font-label-lg text-on-surface">Holiday Target</span>
                  <span className="text-data-mono font-data-mono text-on-surface">{formatIDR(breakdown.Holiday)}</span>
                </div>
                <div className="w-full bg-surface-dim rounded-full h-2">
                  <div className="bg-outline h-2 rounded-full" style={{ width: dayType === 'Holiday' ? '100%' : '100%', opacity: dayType === 'Holiday' ? 1 : 0.4 }}></div>
                </div>
                <p className="text-label-sm font-label-sm text-on-surface-variant mt-1 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">info</span>
                  {dayType === 'Holiday' ? getWeekStatusText(actualSalesVal, breakdown.Holiday) : 'N/A Today'}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-surface-card rounded-xl border border-surface-overlay p-6 flex-1 flex flex-col justify-center gap-4 min-h-[160px]">
            <button className="w-full h-touch-target bg-secondary-container text-on-secondary-container rounded-lg text-label-lg font-label-lg flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
              <span className="material-symbols-outlined">download</span> Download Report
            </button>
            <button 
              onClick={handleSyncPOS}
              disabled={syncing}
              className="w-full h-touch-target bg-transparent border border-outline-variant text-on-surface rounded-lg text-label-lg font-label-lg flex items-center justify-center gap-2 hover:bg-surface-variant transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className={`material-symbols-outlined ${syncing ? 'animate-spin' : ''}`}>sync</span> 
              {syncing ? 'Syncing POS...' : 'Sync POS Data'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BranchTracker;
