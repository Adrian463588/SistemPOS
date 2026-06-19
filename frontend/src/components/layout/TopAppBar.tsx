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
  const [showMobileFilters, setShowMobileFilters] = useState(false);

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
      <div className="fixed top-[44px] right-0 left-0 md:left-64 z-40 flex items-center justify-between bg-surface-container border-b border-outline-variant shadow-sm px-4 md:px-margin-edge py-2 select-none h-12">
        {/* Desktop inline filter layout */}
        <div className="hidden md:flex items-center gap-gutter text-label-sm font-label-sm w-full justify-between">
          <div className="flex items-center gap-gutter">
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
              className="h-9 px-4 text-label-sm font-label-sm text-on-surface-variant border border-outline-variant rounded hover:bg-surface-variant transition-colors"
            >
              Clear
            </button>
            <button 
              onClick={handleApplyFilters}
              className="h-9 px-4 text-label-sm font-label-sm bg-secondary text-on-secondary rounded hover:bg-secondary-fixed transition-colors"
            >
              Apply Filters
            </button>
          </div>
        </div>

        {/* Mobile compact filter header */}
        <div className="flex md:hidden items-center justify-between w-full h-full">
          <span className="text-label-sm font-bold text-on-surface flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[16px] text-secondary fill">filter_list</span>
            Active Filters
          </span>
          <button 
            onClick={() => setShowMobileFilters(true)}
            className="h-8 px-3 bg-secondary-container text-on-secondary-container rounded-lg text-label-sm font-label-sm flex items-center gap-1 hover:opacity-90 transition-opacity"
          >
            <span className="material-symbols-outlined text-[14px]">tune</span>
            Adjust Filters
          </button>
        </div>
      </div>

      {/* Mobile Filter Modal */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-surface-card border border-outline-variant rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-scaleUp">
            {/* Header */}
            <div className="px-6 py-4 bg-surface-container border-b border-outline-variant flex justify-between items-center">
              <h3 className="text-headline-md font-headline-md text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined">filter_alt</span>
                Filter Engine
              </h3>
              <button 
                onClick={() => setShowMobileFilters(false)}
                className="text-on-surface-variant hover:text-on-surface p-1"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            {/* Body */}
            <div className="p-6 flex flex-col gap-4">
              {/* Date Range Selection */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-on-surface">Start Date</label>
                <input 
                  type="date" 
                  value={localStartDate} 
                  onChange={e => setLocalStartDate(e.target.value)}
                  max={localEndDate}
                  className="bg-surface-dim border border-outline-variant rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-secondary w-full" 
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-on-surface">End Date</label>
                <input 
                  type="date" 
                  value={localEndDate} 
                  onChange={e => setLocalEndDate(e.target.value)}
                  min={localStartDate}
                  max={ANCHOR_DATE}
                  className="bg-surface-dim border border-outline-variant rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-secondary w-full" 
                />
              </div>

              {/* Region Selection */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-on-surface">Region</label>
                <select 
                  value={localRegionalId} 
                  disabled={!!currentRoleProfile.allowedRegionalId}
                  onChange={e => handleRegionalChange(e.target.value)}
                  className="bg-surface-dim border border-outline-variant rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-secondary w-full disabled:opacity-50"
                >
                  <option value="all">All Regions</option>
                  {selectableRegionals.map(reg => (
                    <option key={reg.Regional_ID} value={reg.Regional_ID}>
                      {reg.Regional_Name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Branch Selection */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-on-surface">Branch</label>
                <select 
                  value={localBranchId} 
                  disabled={!!currentRoleProfile.allowedBranchId}
                  onChange={e => setLocalBranchId(e.target.value)}
                  className="bg-surface-dim border border-outline-variant rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-secondary w-full disabled:opacity-50"
                >
                  <option value="all">All Branches</option>
                  {selectableBranches.map(br => (
                    <option key={br.Branch_ID} value={br.Branch_ID}>
                      {br.Branch_Name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="px-6 py-4 bg-surface-container border-t border-outline-variant flex justify-end gap-3">
              <button 
                onClick={() => {
                  handleClearFilters();
                  setShowMobileFilters(false);
                }}
                className="px-4 py-2 border border-outline-variant rounded-lg text-sm text-on-surface hover:bg-surface-variant transition-colors"
              >
                Clear
              </button>
              <button 
                onClick={() => {
                  handleApplyFilters();
                  setShowMobileFilters(false);
                }}
                className="px-4 py-2 bg-secondary text-on-secondary rounded-lg text-sm font-bold hover:bg-secondary-fixed transition-colors"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
export default TopAppBar;
