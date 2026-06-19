import React from 'react';
import { useAppState } from '../../context/AppStateContext';

interface SideNavBarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const SideNavBar: React.FC<SideNavBarProps> = ({ activeTab, setActiveTab }) => {
  const { role, logout } = useAppState();

  const allMenuItems = [
    { id: 'overview', label: 'Executive Overview', icon: 'dashboard', allowedRoles: ['Budi', 'Siti'] },
    { id: 'regional', label: 'Regional Matrix', icon: 'map', allowedRoles: ['Budi', 'Siti'] },
    { id: 'branch', label: 'Branch Tracker', icon: 'storefront', allowedRoles: ['Budi', 'Siti', 'Andi'] },
    { id: 'admin', label: 'Admin Panel', icon: 'admin_panel_settings', allowedRoles: ['Budi', 'Siti', 'Andi'] }
  ];

  // Filter menu items by user role RBAC permissions
  const menuItems = allMenuItems.filter(item => item.allowedRoles.includes(role));

  return (
    <nav className="hidden md:flex flex-col bg-surface-container-low border-r border-outline-variant fixed left-0 top-0 h-full w-64 pt-16 z-40">
      <div className="px-6 mb-8 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-surface-variant flex items-center justify-center overflow-hidden">
            <span className="material-symbols-outlined text-secondary fill">analytics</span>
          </div>
          <h2 className="text-headline-md font-headline-md text-on-surface">F&amp;B Operations</h2>
        </div>
        <p className="text-label-sm font-label-sm text-on-surface-variant">Enterprise Analytics</p>
      </div>
      
      <ul className="flex flex-col">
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
            <span className="material-symbols-outlined">settings</span>
            <span className="text-label-lg font-label-lg">Settings</span>
          </li>
          <li 
            onClick={logout}
            className="flex items-center gap-stack-md p-4 w-full text-performance-critical hover:bg-error-container/5 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-performance-critical">logout</span>
            <span className="text-label-lg font-label-lg">Sign Out</span>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default SideNavBar;
