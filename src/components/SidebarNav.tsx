import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import {
  LayoutGrid,
  Radio,
  Upload,
  History,
  FileText,
  Bell,
  Settings,
  Shield,
  Server,
  Cpu,
  LogOut,
  Bot,
  X
} from 'lucide-react';
import { VoxShieldMark } from './landing/VoxShieldMark';

interface SidebarNavProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  onOpenAlerts: () => void;
  unreadAlertsCount: number;
  user: { email: string; role: string; name: string } | null;
  onLogout: () => void;
  isOpen: boolean;
  onCloseMobile?: () => void;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  currentPage,
  onNavigate,
  onOpenAlerts,
  unreadAlertsCount,
  user,
  onLogout,
  isOpen,
  onCloseMobile
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
    { id: 'live-analysis', label: 'Live Analysis', icon: Radio, live: true },
    { id: 'upload-analysis', label: 'Upload Audio', icon: Upload },
    { id: 'copilot', label: 'Forensic Chat', icon: Bot },
    { id: 'training', label: 'Model Training', icon: Cpu },
    { id: 'history', label: 'Detection History', icon: History },
    { id: 'forensic-report', label: 'Forensic Reports', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'admin', label: 'Admin & Models', icon: Server }
  ];

  useEffect(() => {
    if (!isOpen || !onCloseMobile) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onCloseMobile]);

  const handleItemClick = (id: string) => {
    onNavigate(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {isOpen && (
        <div
          onClick={onCloseMobile}
          aria-hidden="true"
          className="fixed inset-0 bg-[#050C0B]/80 backdrop-blur-xs z-40 lg:hidden transition-opacity"
        />
      )}

      <aside
        aria-label="Primary workspace navigation"
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 lg-surface lg-surface-elevated text-slate-300 border-r border-[#18322F] flex flex-col justify-between transition-transform duration-300 ease-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          <div className="h-16 flex items-center justify-between px-5 border-b border-[#18322F] shrink-0">
            <button
              type="button"
              onClick={() => handleItemClick('dashboard')}
              className="flex items-center gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-lg"
            >
              <VoxShieldMark tone="light" className="w-7 h-7 shrink-0" />
              <span
                className="tracking-[-0.01em] text-slate-100 text-lg font-medium whitespace-nowrap"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                VoxShield
              </span>
            </button>

            {onCloseMobile && (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <nav className="p-3 space-y-1 mt-1 overflow-y-auto flex-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                currentPage === item.id || (currentPage === 'case' && item.id === 'history');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleItemClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer group ${
                    isActive
                      ? 'text-white font-semibold'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-bg"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-xl bg-[#0B7A6B] border border-teal-300/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_8px_18px_-8px_rgba(11,122,107,0.65)]"
                    />
                  )}
                  <div className="relative z-10 flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                        isActive ? 'text-white' : 'text-slate-400 group-hover:text-teal-300'
                      }`}
                    />
                    <span className="truncate whitespace-nowrap">{item.label}</span>
                  </div>

                  {item.live && (
                    <span
                      className={`relative z-10 text-[10px] font-mono font-medium whitespace-nowrap ${
                        isActive ? 'text-teal-100' : 'text-rose-300'
                      }`}
                    >
                      Live
                    </span>
                  )}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                onOpenAlerts();
                if (onCloseMobile) onCloseMobile();
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Bell className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="whitespace-nowrap">Active Alerts</span>
              </div>
              {unreadAlertsCount > 0 && (
                <span className="min-w-5 h-5 px-1.5 rounded-full bg-[#9F1239] text-white flex items-center justify-center font-mono font-bold text-[10px] tabular-nums">
                  {unreadAlertsCount}
                </span>
              )}
            </button>

            <div className="pt-3 mt-3 border-t border-[#18322F] space-y-1">
              <button
                type="button"
                onClick={() => handleItemClick('privacy')}
                aria-current={currentPage === 'privacy' ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  currentPage === 'privacy'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
                }`}
              >
                <Shield className="w-4 h-4 text-slate-500" />
                <span className="whitespace-nowrap">Privacy Policy</span>
              </button>
              <button
                type="button"
                onClick={() => handleItemClick('terms')}
                aria-current={currentPage === 'terms' ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  currentPage === 'terms'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
                }`}
              >
                <FileText className="w-4 h-4 text-slate-500" />
                <span className="whitespace-nowrap">Terms of Service</span>
              </button>
            </div>
          </nav>
        </div>

        <div className="p-4 border-t border-[#18322F] bg-[#060E0D] shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-[#142C29] border border-[#284743] flex items-center justify-center text-xs font-bold text-teal-300 shrink-0">
                {user ? user.name.charAt(0).toUpperCase() : 'A'}
              </div>
              <div className="truncate text-left">
                <div className="text-xs font-semibold text-slate-100 truncate">
                  {user?.name || 'Security Analyst'}
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {user?.email || 'analyst@voxshield.io'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onLogout}
              title="Sign out"
              aria-label="Sign out"
              className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-slate-800/80 transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
