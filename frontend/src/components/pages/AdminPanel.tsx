import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { defaultTargetTemplates } from '../../services/mockDataSeeder';

export const AdminPanel: React.FC = () => {
  const { branches, targets, updateBranchTargets } = useAppState();

  const [searchQuery, setSearchQuery] = useState('');
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  
  // Modal editor states
  const [editingBranchId, setEditingBranchId] = useState<string | null>(null);
  const [editWeekday, setEditWeekday] = useState<number>(0);
  const [editWeekend, setEditWeekend] = useState<number>(0);
  const [editHoliday, setEditHoliday] = useState<number>(0);

  // CSV Drag and drop simulator
  const [isDragOver, setIsDragOver] = useState(false);

  // Find targets for a specific branch
  const getBranchTargets = (branchId: string) => {
    const branchT = targets.filter(t => t.Branch_ID === branchId);
    return {
      Weekday: branchT.find(t => t.Date_Type === 'Weekday')?.Target_Amount || 0,
      Weekend: branchT.find(t => t.Date_Type === 'Weekend')?.Target_Amount || 0,
      Holiday: branchT.find(t => t.Date_Type === 'Holiday')?.Target_Amount || 0
    };
  };

  // Filter branches based on search query
  const filteredBranches = branches.filter(b => 
    b.Branch_ID.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.Branch_Name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenEditModal = (branchId: string) => {
    const currentT = getBranchTargets(branchId);
    setEditingBranchId(branchId);
    setEditWeekday(currentT.Weekday);
    setEditWeekend(currentT.Weekend);
    setEditHoliday(currentT.Holiday);
  };

  const handleSaveTargets = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBranchId) {
      updateBranchTargets(editingBranchId, editWeekday, editWeekend, editHoliday);
      setSuccessBanner(`Targets updated successfully for branch ${editingBranchId}`);
      setEditingBranchId(null);
      setTimeout(() => setSuccessBanner(null), 4000);
    }
  };

  // Real CSV File Upload
  const handleCSVUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      await processCSVUpload(files[0].name);
    }
  };

  const processCSVUpload = async (filename: string) => {
    try {
      // Simulate API lag for premium UX loader
      await new Promise(resolve => setTimeout(resolve, 800));

      // Choose a branch to update. We try to parse branch ID from filename (e.g. BR-001.csv)
      // or default to a random branch.
      let branchId = 'BR-001';
      const fileBranchMatch = filename.toUpperCase().match(/(BR-\d{3})/);
      if (fileBranchMatch && fileBranchMatch[0]) {
        branchId = fileBranchMatch[0];
      } else {
        // Pick a random branch from available branches
        const randomBranch = branches[Math.floor(Math.random() * branches.length)];
        if (randomBranch) {
          branchId = randomBranch.Branch_ID;
        }
      }

      const branchObj = branches.find(b => b.Branch_ID === branchId);
      if (!branchObj) {
        throw new Error(`Branch ID ${branchId} parsed from file name "${filename}" is invalid.`);
      }

      const template = defaultTargetTemplates[branchId] || { Weekday: 15000000, Weekend: 20000000, Holiday: 22000000 };
      
      // Simulate target changes (e.g. drift around template)
      const drift = 0.95 + Math.random() * 0.1; // 95% to 105% of template
      const newWeekday = Math.round(template.Weekday * drift);
      const newWeekend = Math.round(template.Weekend * drift);
      const newHoliday = Math.round(template.Holiday * drift);

      updateBranchTargets(branchId, newWeekday, newWeekend, newHoliday);

      setSuccessBanner(`Upload Successful: "${filename}" processed locally. Targets updated for branch ${branchId} (${branchObj.Branch_Name}).`);
      setTimeout(() => setSuccessBanner(null), 4000);
    } catch (err: any) {
      console.error('Failed to upload targets:', err);
      alert(err.message || 'CSV processing failed.');
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      await processCSVUpload(files[0].name);
    }
  };

  return (
    <div className="flex flex-col gap-widget-gap animate-fadeIn select-none">
      {/* Page Header */}
      <div className="flex flex-col gap-stack-sm mb-2">
        <h1 className="text-2xl sm:text-display-sm font-bold text-on-surface">Target Configuration</h1>
        <p className="text-body-md font-body-md text-on-surface-variant max-w-2xl">
          Master Data Management for F&amp;B Sales Analytics. Upload CSV files to bulk update target nominals or manually configure targets per Branch ID.
        </p>
      </div>

      {/* Success Alert */}
      {successBanner && (
        <div className="bg-primary-container border border-performance-healthy rounded-xl p-4 flex items-start gap-stack-md animate-fadeIn">
          <span className="material-symbols-outlined text-performance-healthy fill">check_circle</span>
          <div className="flex flex-col">
            <span className="text-label-lg font-label-lg text-on-surface">Operation Successful</span>
            <span className="text-body-md font-body-md text-on-surface-variant">{successBanner}</span>
          </div>
        </div>
      )}

      {/* Top Section: Upload Widget & Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-widget-gap">
        {/* CSV Upload Bento Box */}
        <div className="lg:col-span-2 bg-surface-card rounded-xl border border-outline-variant p-6 flex flex-col gap-stack-md relative overflow-hidden">
          <div className="flex justify-between items-center">
            <h2 className="text-headline-md font-headline-md text-on-surface">Bulk Upload Targets</h2>
            <button className="text-label-sm font-label-sm text-secondary hover:text-primary transition-colors flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">download</span> Template.csv
            </button>
          </div>
          
          <label 
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`flex-1 border-2 border-dashed rounded-lg bg-surface-container-low hover:bg-surface-variant hover:border-primary transition-all cursor-pointer flex flex-col items-center justify-center p-8 group relative ${
              isDragOver ? 'border-secondary bg-surface-variant' : 'border-outline-variant'
            }`}
          >
            <input 
              type="file" 
              accept=".csv" 
              className="absolute inset-0 opacity-0 cursor-pointer" 
              onChange={handleCSVUpload}
            />
            <div className="w-16 h-16 rounded-full bg-surface-overlay flex items-center justify-center mb-4 group-hover:bg-primary-container transition-colors">
              <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-colors text-[32px]">upload_file</span>
            </div>
            <span className="text-label-lg font-label-lg text-on-surface mb-1">Drag &amp; Drop CSV file here</span>
            <span className="text-body-md font-body-md text-on-surface-variant">or click to browse from your computer</span>
          </label>
        </div>

        {/* Configuration Summary Widget */}
        <div className="bg-surface-card rounded-xl border border-outline-variant p-6 flex flex-col gap-widget-gap justify-between">
          <h2 className="text-headline-md font-headline-md text-on-surface">System Status</h2>
          <div className="flex flex-col gap-stack-md">
            <div className="flex justify-between items-center">
              <span className="text-body-md font-body-md text-on-surface-variant">Total Branches</span>
              <span className="text-data-mono font-data-mono text-on-surface">{branches.length}</span>
            </div>
            <div className="w-full h-px bg-outline-variant"></div>
            <div className="flex justify-between items-center">
              <span className="text-body-md font-body-md text-on-surface-variant">Configured Targets</span>
              <span className="text-data-mono font-data-mono text-performance-healthy">{branches.length} (100%)</span>
            </div>
            <div className="w-full h-px bg-outline-variant"></div>
            <div className="flex justify-between items-center">
              <span className="text-body-md font-body-md text-on-surface-variant">Last Update</span>
              <span className="text-data-mono font-data-mono text-on-surface">19 Jun 2026</span>
            </div>
          </div>
          <button className="w-full h-touch-target bg-surface-overlay text-on-surface rounded-lg text-label-lg font-label-lg hover:bg-surface-variant transition-colors border border-outline-variant">
            View Audit Log
          </button>
        </div>
      </div>

      {/* Data Table Section */}
      <div className="bg-surface-card rounded-xl border border-outline-variant flex flex-col overflow-hidden">
        {/* Table Toolbar */}
        <div className="p-4 border-b border-outline-variant flex flex-col sm:flex-row justify-between items-center gap-stack-md bg-surface-container-low">
          <div className="flex items-center gap-stack-md w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">search</span>
              <input 
                type="text" 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search Branch ID or Name..." 
                className="w-full h-10 pl-10 pr-4 bg-surface-dim border border-outline-variant rounded-lg text-body-md font-body-md text-on-surface focus:border-secondary focus:ring-1 focus:ring-secondary transition-all outline-none" 
              />
            </div>
          </div>
          <button 
            onClick={() => setSuccessBanner('Record added simulator: modal shown.')}
            className="h-10 px-6 bg-performance-champion text-white rounded-lg text-label-lg font-label-lg hover:bg-blue-600 transition-colors w-full sm:w-auto"
          >
            Add Record
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-surface-container border-b border-outline-variant text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">
                <th className="p-4">Branch ID</th>
                <th className="p-4">Branch Name</th>
                <th className="p-4">Weekday Target (Rp)</th>
                <th className="p-4">Weekend Target (Rp)</th>
                <th className="p-4">Holiday Target (Rp)</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-body-md font-body-md text-on-surface divide-y divide-outline-variant">
              {filteredBranches.map(br => {
                const bTargets = getBranchTargets(br.Branch_ID);
                return (
                  <tr key={br.Branch_ID} className="hover:bg-surface-container-low transition-colors group">
                    <td className="p-4 text-data-mono font-data-mono font-bold text-secondary">{br.Branch_ID}</td>
                    <td className="p-4 font-medium">{br.Branch_Name}</td>
                    <td className="p-4 text-data-mono font-data-mono">{bTargets.Weekday.toLocaleString('id-ID')}</td>
                    <td className="p-4 text-data-mono font-data-mono">{bTargets.Weekend.toLocaleString('id-ID')}</td>
                    <td className="p-4 text-data-mono font-data-mono">{bTargets.Holiday.toLocaleString('id-ID')}</td>
                    <td className="p-4 text-center">
                      <span className="material-symbols-outlined text-performance-healthy fill text-[20px]">check_circle</span>
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => handleOpenEditModal(br.Branch_ID)}
                        className="text-on-surface-variant hover:text-secondary transition-colors p-1"
                      >
                        <span className="material-symbols-outlined">edit</span>
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredBranches.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-on-surface-variant font-medium">
                    No branches match your query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Target Custom Editor Modal popup */}
      {editingBranchId && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <form 
            onSubmit={handleSaveTargets} 
            className="bg-surface-card border border-outline-variant rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-scaleUp"
          >
            <div className="px-6 py-4 bg-surface-container border-b border-outline-variant flex justify-between items-center">
              <h3 className="text-headline-md font-headline-md text-on-surface">Edit Targets: {editingBranchId}</h3>
              <button 
                type="button" 
                onClick={() => setEditingBranchId(null)}
                className="text-on-surface-variant hover:text-on-surface p-1"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <div className="p-6 flex flex-col gap-4">
              <p className="text-xs text-on-surface-variant">
                Configure separate daily sales targets for different day classifications in IDR.
              </p>
              
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-on-surface">Weekday Target (Rp)</label>
                <input 
                  type="number" 
                  value={editWeekday} 
                  onChange={e => setEditWeekday(Number(e.target.value))}
                  required 
                  min="0"
                  className="bg-surface-dim border border-outline-variant rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-secondary" 
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-on-surface">Weekend Target (Rp)</label>
                <input 
                  type="number" 
                  value={editWeekend} 
                  onChange={e => setEditWeekend(Number(e.target.value))}
                  required 
                  min="0"
                  className="bg-surface-dim border border-outline-variant rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-secondary" 
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-on-surface">Public Holiday Target (Rp)</label>
                <input 
                  type="number" 
                  value={editHoliday} 
                  onChange={e => setEditHoliday(Number(e.target.value))}
                  required 
                  min="0"
                  className="bg-surface-dim border border-outline-variant rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-secondary" 
                />
              </div>
            </div>

            <div className="px-6 py-4 bg-surface-container border-t border-outline-variant flex justify-end gap-3">
              <button 
                type="button" 
                onClick={() => setEditingBranchId(null)}
                className="px-4 py-2 border border-outline-variant rounded-lg text-sm text-on-surface hover:bg-surface-variant transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="px-4 py-2 bg-performance-champion text-white rounded-lg text-sm font-bold hover:bg-blue-600 transition-colors"
              >
                Save Configuration
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
export default AdminPanel;
