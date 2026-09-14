import React from 'react';
import { 
  Menu, 
  Bell, 
  ShieldCheck, 
  Mic, 
  MicOff, 
  FileText, 
  Globe2, 
  Activity, 
  ChevronDown,
  Sparkles,
  Bot,
  LogOut
} from 'lucide-react';

interface TopHeaderProps {
  onToggleSidebar: () => void;
  unreadAlertsCount: number;
  onOpenAlerts: () => void;
  onOpenReportModal: () => void;
  onNavigateToCopilot?: () => void;
  onNavigateToLanding?: () => void;
  onLogout?: () => void;
  user: { email: string; role: string; name: string } | null;
  currentPage: string;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  onToggleSidebar,
  unreadAlertsCount,
  onOpenAlerts,
  onOpenReportModal,
  onNavigateToCopilot,
  onNavigateToLanding,
  onLogout,
  user,
  currentPage
}) => {
  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 px-4 sm:px-6 flex items-center justify-between shadow-xs">
      
      {/* Left: Mobile Hamburger & Current Page breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
            SYSTEM STATUS:
          </span>
          <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
            LIVE TRIAGE OPERATIONAL
          </span>
        </div>
      </div>

      {/* Right: Quick Actions, Alerts, User Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        
        {/* 3D Defense Landing Quick Action */}
        {onNavigateToLanding && (
          <button
            onClick={onNavigateToLanding}
            className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Globe2 className="w-3.5 h-3.5 text-emerald-500" />
            <span>3D Presentation</span>
          </button>
        )}

        {/* AI Copilot Quick Action */}
        {onNavigateToCopilot && (
          <button
            onClick={onNavigateToCopilot}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-900/60 to-indigo-900/60 hover:from-blue-800/80 hover:to-indigo-800/80 border border-blue-700/60 text-blue-200 text-xs font-semibold transition-all cursor-pointer shadow-xs"
          >
            <Bot className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden sm:inline">AI Copilot</span>
            <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-blue-500 text-white font-bold">
              AI
            </span>
          </button>
        )}

        {/* Forensic Report Quick Action */}
        <button
          onClick={onOpenReportModal}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
        >
          <FileText className="w-3.5 h-3.5 text-blue-600" />
          <span>Forensic PDF</span>
        </button>

        {/* Notifications / Alerts Button */}
        <button
          onClick={onOpenAlerts}
          className="relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <Bell className="w-4 h-4" />
          {unreadAlertsCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-600 text-white font-mono text-[9px] font-bold flex items-center justify-center">
              {unreadAlertsCount}
            </span>
          )}
        </button>

        {/* User Avatar & Logout */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
          <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-xs shadow-xs">
            {user ? user.name.charAt(0) : 'A'}
          </div>
          <div className="hidden md:block text-left">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-none">
              {user?.name || 'Security Analyst'}
            </div>
            <div className="text-[10px] text-slate-400 font-mono mt-0.5">
              {user?.role || 'ANALYST'} &bull; Level 3 SOC
            </div>
          </div>
          {onLogout && (
            <button
              onClick={onLogout}
              className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-950/40 border border-transparent hover:border-red-900/40 transition-colors cursor-pointer ml-1"
              title="Terminate SOC Session / Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>

    </header>
  );
};
