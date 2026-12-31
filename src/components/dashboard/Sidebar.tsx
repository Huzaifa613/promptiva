import React from 'react';
import {
  Sparkles,
  LayoutDashboard,
  PlusCircle,
  FileText,
  Star,
  History,
  BookTemplate,
  FolderKanban,
  Settings,
  LogOut,
  ChevronRight,
  ShieldCheck,
  Zap,
  Home,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { AdsterraBanner } from '../ads/AdsterraBanner';
import { AdsterraSmartlink } from '../ads/AdsterraSmartlink';

interface SidebarProps {
  currentView?: string;
  activeView?: string;
  onNavigate: (view: string) => void;
  isOpenMobile?: boolean;
  isMobileOpen?: boolean;
  onCloseMobile: () => void;
  onBackToLanding?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  activeView,
  onNavigate,
  isOpenMobile,
  isMobileOpen,
  onCloseMobile,
  onBackToLanding,
}) => {
  
  const effectiveView = activeView || currentView || 'overview';
  const isMobileVisible = isMobileOpen ?? isOpenMobile ?? false;

  const navItems = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'workspace', label: 'Create Prompt', icon: PlusCircle, badge: 'AI Engine' },
    { id: 'prompts', label: 'My Prompts', icon: FileText },
    { id: 'favorites', label: 'Favorites', icon: Star },
    { id: 'history', label: 'History', icon: History },
    { id: 'templates', label: 'Templates', icon: BookTemplate },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleSelect = (viewId: string) => {
    if (viewId === 'landing' && onBackToLanding) {
      onBackToLanding();
    } else {
      onNavigate(viewId);
    }
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileVisible && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        id="app-sidebar"
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-white dark:bg-neutral-900 border-r border-neutral-200 dark:border-neutral-800 flex flex-col justify-between overflow-y-auto transition-transform duration-200 lg:translate-x-0 ${
          isMobileVisible ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div>
          <div className="h-16 px-5 flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800/80">
            <button
              type="button"
              id="sidebar-brand-btn"
              onClick={() => handleSelect('landing')}
              className="flex items-center gap-2.5 text-left group cursor-pointer focus:outline-none"
              title="Return to Landing Page"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-lg tracking-tight text-neutral-900 dark:text-neutral-100 font-display">
                  Promptiva
                </span>
                <span className="text-[9px] font-semibold text-blue-600 dark:text-blue-400 uppercase -mt-1 tracking-wider">
                  Universal AI
                </span>
              </div>
            </button>
          </div>
          
          <div className="px-3 pt-3">
          </div>

          {/* Quick Create Button */}
          <div className="p-3">
            <button
              type="button"
              id="sidebar-create-btn"
              onClick={() => handleSelect('workspace')}
              className="w-full py-2.5 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-xs shadow-md shadow-blue-500/20 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <PlusCircle className="w-4 h-4" />
              <span>New Prompt</span>
            </button>
          </div>

          {/* Nav List */}
          <nav className="px-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = effectiveView === item.id || (item.id === 'overview' && effectiveView === 'dashboard');
              return (
                <button
                  key={item.id}
                  type="button"
                  id={`nav-${item.id}`}
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 font-semibold'
                      : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800/60 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-neutral-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Back to Landing Page link */}
            <button
              type="button"
              id="nav-back-to-landing"
              onClick={() => handleSelect('landing')}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800/60 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer mt-2"
            >
              <Home className="w-4 h-4 text-neutral-400" />
              <span>Landing Page</span>
            </button>
          </nav>
        </div>

        {/* Sponsored Sidebar Area */}
        <div className="p-3 pt-4 mt-2 border-t border-neutral-100 dark:border-neutral-800/80 space-y-3">
          <AdsterraSmartlink variant="compact" />
          <div className="hidden lg:flex justify-center">
            <AdsterraBanner size="160x300" />
          </div>
        </div>
      </aside>
    </>
  );
};
