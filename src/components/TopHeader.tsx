import React from 'react';
import { Menu, Bell, FileText, Globe2, Bot, LogOut, ChevronRight } from 'lucide-react';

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

const PAGE_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  'live-analysis': 'Live Analysis',
  'upload-analysis': 'Upload Audio',
  copilot: 'Forensic Chat',
  training: 'Model Training',
  history: 'Detection History',
  case: 'Case Dossier',
  'forensic-report': 'Forensic Reports',
  settings: 'Settings',
  admin: 'Admin & Models',
  privacy: 'Privacy Policy',
  terms: 'Terms of Service',
  '404': 'Not Found'
};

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
  const pageTitle = PAGE_LABELS[currentPage] || 'Workspace';

  return (
    <header className="h-16 lg-surface lg-surface-elevated border-b border-[#18322F] sticky top-0 z-30 px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Open navigation menu"
          className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 lg:hidden cursor-pointer transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs min-w-0">
          <span className="text-slate-400 hidden sm:inline">VoxShield</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600 hidden sm:inline shrink-0" />
          <span className="text-slate-100 font-semibold truncate">{pageTitle}</span>
        </nav>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {onNavigateToLanding && (
          <button
            type="button"
            onClick={onNavigateToLanding}
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0D1F1D] hover:bg-[#142C29] border border-[#284743] text-slate-200 hover:text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Globe2 className="w-3.5 h-3.5 text-teal-400" />
            <span>Overview</span>
          </button>
        )}

        {onNavigateToCopilot && (
          <button
            type="button"
            onClick={onNavigateToCopilot}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B7A6B]/22 hover:bg-[#0B7A6B]/36 border border-teal-400/35 text-teal-100 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Bot className="w-3.5 h-3.5 text-teal-300" />
            <span className="hidden sm:inline">Forensic Chat</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenReportModal}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0D1F1D] hover:bg-[#142C29] border border-[#284743] text-slate-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <FileText className="w-3.5 h-3.5 text-teal-400" />
          <span>Export PDF</span>
        </button>

        <button
          type="button"
          onClick={onOpenAlerts}
          aria-label={`Open alerts (${unreadAlertsCount} unread)`}
          className="relative p-2 rounded-xl text-slate-200 bg-[#0D1F1D] hover:bg-[#142C29] border border-[#284743] transition-colors cursor-pointer shrink-0"
        >
          <Bell className="w-4 h-4" />
          {unreadAlertsCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#9F1239] text-white font-mono text-[10px] font-bold flex items-center justify-center tabular-nums">
              {unreadAlertsCount}
            </span>
          )}
        </button>

        <div className="flex items-center gap-2 pl-2 ml-1 border-l border-[#18322F]">
          <div className="w-8 h-8 rounded-lg bg-[#142C29] border border-[#284743] flex items-center justify-center text-teal-300 font-bold text-xs shrink-0">
            {user ? user.name.charAt(0).toUpperCase() : 'A'}
          </div>
          <div className="hidden lg:block text-left">
            <div className="text-xs font-semibold text-slate-100 leading-tight max-w-[140px] truncate">
              {user?.name || 'Security Analyst'}
            </div>
            <div className="text-[11px] text-slate-400 leading-tight">
              {user?.role || 'Analyst'}
            </div>
          </div>
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              aria-label="Sign out"
              title="Sign out"
              className="p-2 rounded-xl text-slate-400 hover:text-rose-300 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
