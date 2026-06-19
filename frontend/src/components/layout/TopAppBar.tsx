import React, { useState, useEffect } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useSalesData } from '../../hooks/useSalesData';
import { ANCHOR_DATE } from '../../services/mockDataSeeder';

export const TopAppBar: React.FC = () => {
  const {
    role,
    rolesList,
    currentRoleProfile,
    setRole,
    filters,
    setFilters,
    resetToDefaults
  } = useAppState();

  const { selectableRegionals, selectableBranches } = useSalesData();

  // Local filter states before user clicks 'Apply Filters'
  const [localStartDate, setLocalStartDate] = useState(filters.startDate);
  const [localEndDate, setLocalEndDate] = useState(filters.endDate);
  const [localRegionalId, setLocalRegionalId] = useState(filters.regionalId);
  const [localBranchId, setLocalBranchId] = useState(filters.branchId);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showFilterDropdown, setShowFilterDropdown] = useState<string | null>(null);

  // Synchronise local states when global filters change (e.g. on role switch)
  useEffect(() => {
    setLocalStartDate(filters.startDate);
    setLocalEndDate(filters.endDate);
    setLocalRegionalId(filters.regionalId);
    setLocalBranchId(filters.branchId);
  }, [filters]);

  // Adjust branch filter if the selected regional changes
  const handleRegionalChange = (newRegId: string) => {
    setLocalRegionalId(newRegId);
    setLocalBranchId('all'); // Reset branch when region changes
  };

  const handleApplyFilters = () => {
    setFilters({
      startDate: localStartDate,
      endDate: localEndDate,
      regionalId: localRegionalId,
      branchId: localBranchId
    });
    setShowFilterDropdown(null);
  };

  const handleClearFilters = () => {
    resetToDefaults();
  };

  return (
    <>
      {/* TopAppBar Main */}
      <header className="fixed top-0 right-0 left-0 md:left-64 z-50 flex justify-between items-center px-margin-edge h-touch-target bg-surface-dim border-b border-outline-variant">
        <div className="flex items-center gap-4">
          <span className="text-headline-lg font-headline-lg text-primary tracking-tight">Analytics Engine</span>
        </div>
        
        <div className="flex items-center gap-4 text-on-surface-variant relative">
          <span className="material-symbols-outlined cursor-pointer hover:bg-surface-variant p-2 rounded transition-colors active:opacity-80">notifications</span>
          <span className="material-symbols-outlined cursor-pointer hover:bg-surface-variant p-2 rounded transition-colors active:opacity-80" onClick={handleClearFilters}>sync</span>
          
          {/* Active Role Badge & Switcher */}
          <div 
            onClick={() => setShowRoleDropdown(!showRoleDropdown)}
            className="flex items-center gap-2 bg-surface-card border border-outline-variant px-3 py-1.5 rounded-lg cursor-pointer hover:bg-surface-container-highest transition-colors"
          >
            <div className="w-6 h-6 rounded-full overflow-hidden border border-outline-variant bg-surface-variant">
              <img src={currentRoleProfile.avatar} alt={currentRoleProfile.name} className="w-full h-full object-cover" />
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-semibold text-on-surface line-clamp-1 leading-none">{currentRoleProfile.name}</p>
              <p className="text-[10px] text-on-surface-variant leading-none mt-0.5">{currentRoleProfile.title}</p>
            </div>
            <span className="material-symbols-outlined text-[16px] text-on-surface-variant">arrow_drop_down</span>
          </div>

          {/* Role Dropdown Menu */}
          {showRoleDropdown && (
            <div className="absolute right-0 top-12 w-64 bg-surface-card border border-outline-variant rounded-xl shadow-xl z-50 overflow-hidden py-1">
              <div className="px-4 py-2 border-b border-outline-variant bg-surface-container">
                <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Switch User Persona (RBAC)</span>
              </div>
              {rolesList.map(r => (
                <div
                  key={r.role}
                  onClick={() => {
                    setRole(r.role);
                    setShowRoleDropdown(false);
                  }}
                  className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-surface-container-highest transition-colors ${
                    role === r.role ? 'bg-primary-container border-l-4 border-performance-champion' : ''
                  }`}
                >
                  <img src={r.avatar} alt={r.name} className="w-8 h-8 rounded-full object-cover border border-outline-variant" />
                  <div className="text-left">
                    <p className={`text-sm ${role === r.role ? 'font-bold text-performance-champion' : 'text-on-surface'}`}>{r.name}</p>
                    <p className="text-xs text-on-surface-variant">{r.title}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* TopAppBar Filter Engine - Sticky sub-header */}
      <div className="fixed top-[44px] right-0 left-0 md:left-64 z-40 flex items-center justify-between bg-surface-container border-b border-outline-variant shadow-sm px-margin-edge py-2 flex-wrap gap-4 select-none">
        <div className="flex items-center gap-gutter text-label-sm font-label-sm">
          <span className="text-on-surface font-bold">Filter Engine</span>
          
          <nav className="flex gap-4 relative">
            {/* Date Range Dropdown Trigger */}
            <div className="relative">
              <button 
                onClick={() => setShowFilterDropdown(showFilterDropdown === 'date' ? null : 'date')}
                className={`flex items-center gap-1 pb-1 px-1 transition-colors ${
                  showFilterDropdown === 'date' ? 'text-secondary font-bold border-b-2 border-secondary' : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                Date Range
                <span className="material-symbols-outlined text-[14px]">calendar_today</span>
              </button>
              {showFilterDropdown === 'date' && (
                <div className="absolute left-0 top-8 bg-surface-card border border-outline-variant p-4 rounded-xl shadow-xl z-50 w-72 flex flex-col gap-3">
                  <span className="text-xs font-bold text-on-surface-variant">Select Date Boundaries</span>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs text-on-surface-variant">Start Date</label>
                    <input 
                      type="date" 
                      value={localStartDate} 
                      onChange={e => setLocalStartDate(e.target.value)}
                      max={localEndDate}
                      className="bg-surface-dim border border-outline-variant rounded p-1.5 text-sm text-on-surface outline-none focus:border-secondary" 
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs text-on-surface-variant">End Date</label>
                    <input 
                      type="date" 
                      value={localEndDate} 
                      onChange={e => setLocalEndDate(e.target.value)}
                      min={localStartDate}
                      max={ANCHOR_DATE}
                      className="bg-surface-dim border border-outline-variant rounded p-1.5 text-sm text-on-surface outline-none focus:border-secondary" 
                    />
                  </div>
                  <button 
                    onClick={() => setShowFilterDropdown(null)}
                    className="mt-2 bg-secondary text-on-secondary py-1.5 rounded text-xs font-bold hover:opacity-90"
                  >
                    Confirm Date
                  </button>
                </div>
              )}
            </div>

            {/* Region Dropdown Trigger */}
            <div className="relative">
              <button 
                onClick={() => setShowFilterDropdown(showFilterDropdown === 'region' ? null : 'region')}
                className={`flex items-center gap-1 pb-1 px-1 transition-colors ${
                  showFilterDropdown === 'region' ? 'text-secondary font-bold border-b-2 border-secondary' : 'text-on-surface-variant hover:text-primary'
                } ${currentRoleProfile.allowedRegionalId ? 'opacity-50 pointer-events-none' : ''}`}
              >
                Region: {selectableRegionals.find(r => r.Regional_ID === localRegionalId)?.Regional_Name || 'All'}
                <span className="material-symbols-outlined text-[14px]">map</span>
              </button>
              {showFilterDropdown === 'region' && (
                <div className="absolute left-0 top-8 bg-surface-card border border-outline-variant rounded-xl shadow-xl z-50 w-56 py-1 overflow-hidden">
                  <div 
                    onClick={() => handleRegionalChange('all')}
                    className={`px-4 py-2 text-sm cursor-pointer hover:bg-surface-container-highest ${localRegionalId === 'all' ? 'bg-primary-container text-performance-champion font-bold' : 'text-on-surface'}`}
                  >
                    All Regions
                  </div>
                  {selectableRegionals.map(reg => (
                    <div
                      key={reg.Regional_ID}
                      onClick={() => handleRegionalChange(reg.Regional_ID)}
                      className={`px-4 py-2 text-sm cursor-pointer hover:bg-surface-container-highest ${localRegionalId === reg.Regional_ID ? 'bg-primary-container text-performance-champion font-bold' : 'text-on-surface'}`}
                    >
                      {reg.Regional_Name}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Branch Dropdown Trigger */}
            <div className="relative">
              <button 
                onClick={() => setShowFilterDropdown(showFilterDropdown === 'branch' ? null : 'branch')}
                className={`flex items-center gap-1 pb-1 px-1 transition-colors ${
                  showFilterDropdown === 'branch' ? 'text-secondary font-bold border-b-2 border-secondary' : 'text-on-surface-variant hover:text-primary'
                } ${currentRoleProfile.allowedBranchId ? 'opacity-50 pointer-events-none' : ''}`}
              >
                Branch: {selectableBranches.find(b => b.Branch_ID === localBranchId)?.Branch_Name || 'All'}
                <span className="material-symbols-outlined text-[14px]">storefront</span>
              </button>
              {showFilterDropdown === 'branch' && (
                <div className="absolute left-0 top-8 bg-surface-card border border-outline-variant rounded-xl shadow-xl z-50 w-64 py-1 max-h-60 overflow-y-auto">
                  <div 
                    onClick={() => setLocalBranchId('all')}
                    className={`px-4 py-2 text-sm cursor-pointer hover:bg-surface-container-highest ${localBranchId === 'all' ? 'bg-primary-container text-performance-champion font-bold' : 'text-on-surface'}`}
                  >
                    All Branches
                  </div>
                  {selectableBranches.map(br => (
                    <div
                      key={br.Branch_ID}
                      onClick={() => setLocalBranchId(br.Branch_ID)}
                      className={`px-4 py-2 text-sm cursor-pointer hover:bg-surface-container-highest ${localBranchId === br.Branch_ID ? 'bg-primary-container text-performance-champion font-bold' : 'text-on-surface'}`}
                    >
                      {br.Branch_Name}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={handleClearFilters}
            className="h-touch-target px-4 text-label-sm font-label-sm text-on-surface-variant border border-outline-variant rounded hover:bg-surface-variant transition-colors"
          >
            Clear
          </button>
          <button 
            onClick={handleApplyFilters}
            className="h-touch-target px-4 text-label-sm font-label-sm bg-secondary text-on-secondary rounded hover:bg-secondary-fixed transition-colors"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </>
  );
};
export default TopAppBar;
