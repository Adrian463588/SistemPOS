import React from 'react';

interface SideNavBarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const SideNavBar: React.FC<SideNavBarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'overview', label: 'Executive Overview', icon: 'dashboard' },
    { id: 'regional', label: 'Regional Matrix', icon: 'map' },
    { id: 'branch', label: 'Branch Tracker', icon: 'storefront' },
    { id: 'admin', label: 'Admin Panel', icon: 'admin_panel_settings' }
  ];

  return (
    <nav className="hidden md:flex flex-col bg-surface-container-low border-r border-outline-variant fixed left-0 top-0 h-full w-64 pt-16 z-40">
      <div className="px-6 mb-8 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-surface-variant flex items-center justify-center overflow-hidden">
            <span className="material-symbols-outlined text-primary fill">analytics</span>
          </div>
          <h2 className="text-headline-md font-headline-md text-on-surface">F&amp;B Operations</h2>
        </div>
        <p className="text-label-sm font-label-sm text-on-surface-variant">Enterprise Analytics</p>
      </div>
      
      <ul className="flex flex-col flex-1">
        {menuItems.map(item => {
          const isActive = activeTab === item.id;
          return (
            <li
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-stack-md p-4 w-full cursor-pointer transition-all ${
                isActive
                  ? 'text-performance-champion font-bold border-r-4 border-performance-champion bg-primary-container'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest'
              }`}
            >
              <span className={`material-symbols-outlined ${isActive ? 'fill' : ''}`}>{item.icon}</span>
              <span className="text-label-lg font-label-lg">{item.label}</span>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto border-t border-outline-variant pt-4 pb-4">
        <ul className="flex flex-col">
          <li className="flex items-center gap-stack-md p-4 w-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest transition-all cursor-pointer">
            <span className="material-symbols-outlined">help</span>
            <span className="text-label-lg font-label-lg">Support</span>
          </li>
          <li className="flex items-center gap-stack-md p-4 w-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest transition-all cursor-pointer">
            <span className="material-symbols-outlined">settings</span>
            <span className="text-label-lg font-label-lg">Settings</span>
          </li>
        </ul>
      </div>
    </nav>
  );
};
