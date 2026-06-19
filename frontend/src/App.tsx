import React, { useState } from 'react';
import { AppStateProvider } from './context/AppStateContext';
import { SideNavBar } from './components/layout/SideNavBar';
import { TopAppBar } from './components/layout/TopAppBar';
import { ExecutiveOverview } from './components/pages/ExecutiveOverview';
import { RegionalMatrix } from './components/pages/RegionalMatrix';
import { BranchTracker } from './components/pages/BranchTracker';
import { AdminPanel } from './components/pages/AdminPanel';

export const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('overview');

  const renderActivePage = () => {
    switch (activeTab) {
      case 'overview':
        return <ExecutiveOverview />;
      case 'regional':
        return <RegionalMatrix />;
      case 'branch':
        return <BranchTracker />;
      case 'admin':
        return <AdminPanel />;
      default:
        return <ExecutiveOverview />;
    }
  };

  return (
    <div className="bg-background text-on-surface antialiased min-h-screen flex flex-col md:flex-row relative">
      {/* Ambient Glows for premium aesthetics */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-secondary-container rounded-full blur-[120px] opacity-[0.03] pointer-events-none -z-10"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-primary-container rounded-full blur-[100px] opacity-[0.03] pointer-events-none -z-10"></div>

      {/* SideNavBar (Desktop Layout) */}
      <SideNavBar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Container */}
      <div className="flex-1 flex flex-col md:ml-64 min-h-screen">
        
        {/* Top AppBar & Global Filter Engine */}
        <TopAppBar />

        {/* Main Content Area */}
        <main className="flex-1 p-gutter md:p-margin-edge pt-[116px] md:pt-[106px] pb-24 md:pb-margin-edge w-full">
          {renderActivePage()}
        </main>
      </div>

      {/* Bottom NavBar (Mobile Layout) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-surface-container-low border-t border-outline-variant flex justify-around items-center h-16 z-50 select-none">
        <div 
          onClick={() => setActiveTab('overview')}
          className={`flex flex-col items-center justify-center w-full h-full cursor-pointer transition-colors ${
            activeTab === 'overview' ? 'text-performance-champion border-t-2 border-performance-champion bg-primary-container' : 'text-on-surface-variant'
          }`}
        >
          <span className={`material-symbols-outlined ${activeTab === 'overview' ? 'fill' : ''}`}>dashboard</span>
        </div>
        
        <div 
          onClick={() => setActiveTab('regional')}
          className={`flex flex-col items-center justify-center w-full h-full cursor-pointer transition-colors ${
            activeTab === 'regional' ? 'text-performance-champion border-t-2 border-performance-champion bg-primary-container' : 'text-on-surface-variant'
          }`}
        >
          <span className={`material-symbols-outlined ${activeTab === 'regional' ? 'fill' : ''}`}>map</span>
        </div>
        
        <div 
          onClick={() => setActiveTab('branch')}
          className={`flex flex-col items-center justify-center w-full h-full cursor-pointer transition-colors ${
            activeTab === 'branch' ? 'text-performance-champion border-t-2 border-performance-champion bg-primary-container' : 'text-on-surface-variant'
          }`}
        >
          <span className={`material-symbols-outlined ${activeTab === 'branch' ? 'fill' : ''}`}>storefront</span>
        </div>
        
        <div 
          onClick={() => setActiveTab('admin')}
          className={`flex flex-col items-center justify-center w-full h-full cursor-pointer transition-colors ${
            activeTab === 'admin' ? 'text-performance-champion border-t-2 border-performance-champion bg-primary-container' : 'text-on-surface-variant'
          }`}
        >
          <span className={`material-symbols-outlined ${activeTab === 'admin' ? 'fill' : ''}`}>admin_panel_settings</span>
        </div>
      </nav>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AppStateProvider>
      <AppContent />
    </AppStateProvider>
  );
};

export default App;
