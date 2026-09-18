import React from 'react';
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
  Bot
} from 'lucide-react';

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
    { id: 'live-analysis', label: 'Live Analysis', icon: Radio, badge: 'LIVE', badgeStyle: 'glass-tag-live' },
    { id: 'upload-analysis', label: 'Upload Audio', icon: Upload },
    { id: 'copilot', label: 'AI Forensic Chat', icon: Bot, badge: 'GEMINI', badgeStyle: 'glass-tag-gemini' },
    { id: 'training', label: 'Model Training', icon: Cpu, badge: 'TRAIN', badgeStyle: 'glass-tag-train' },
    { id: 'history', label: 'Detection History', icon: History },
    { id: 'forensic-report', label: 'Forensic Reports', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'admin', label: 'Admin & Models', icon: Server, adminOnly: true },
  ];

  const handleItemClick = (id: string) => {
    onNavigate(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      <aside className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#0a0f1d] text-slate-300 border-r border-slate-800/80 flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        
        {/* Logo and App Identity */}
        <div>
          <div className="h-16 flex items-center px-5 border-b border-slate-800/80 gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-600/30">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="tracking-tight text-white text-base font-bold">VOXSHIELD</span>
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-950/80 text-blue-400 border border-blue-800/80 glass-tag">
                  v2.4
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium">Voice Clone Defense</p>
            </div>
          </div>

          {/* Navigation Links matching the exact screenshot */}
          <nav className="p-3 space-y-1.5 mt-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id || (currentPage === 'case' && item.id === 'history');
              return (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 font-bold border border-blue-400/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850/60 hover:bg-slate-800/40 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span className="text-left leading-none">{item.label}</span>
                  </div>

                  {item.badge && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded tracking-wider ${item.badgeStyle}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Quick Alert Drawer Trigger with Red Circular Badge as in Screenshot */}
            <button
              onClick={onOpenAlerts}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Bell className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Active Alerts</span>
              </div>
              <span className="w-5 h-5 rounded-full glass-tag-alert flex items-center justify-center font-bold text-[11px] shadow-md shadow-red-600/40">
                {unreadAlertsCount > 0 ? unreadAlertsCount : 2}
              </span>
            </button>

            {/* Privacy Policy & Terms Link as in Screenshot */}
            <div className="pt-3 mt-3 border-t border-slate-800/60 space-y-1">
              <button
                onClick={() => handleItemClick('privacy')}
                className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  currentPage === 'privacy'
                    ? 'bg-slate-800/80 text-blue-400 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <Shield className="w-4 h-4 text-slate-400" />
                <span>Privacy Policy</span>
              </button>
              <button
                onClick={() => handleItemClick('terms')}
                className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  currentPage === 'terms'
                    ? 'bg-slate-800/80 text-blue-400 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <FileText className="w-4 h-4 text-slate-400" />
                <span>Terms of Service</span>
              </button>
            </div>
          </nav>
        </div>

        {/* User Profile & Footer */}
        <div className="p-4 border-t border-slate-800/80 bg-[#070b16]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-blue-700/60 border border-blue-500/40 flex items-center justify-center text-xs font-bold text-white shrink-0">
                {user ? user.name.charAt(0) : 'A'}
              </div>
              <div className="truncate text-left">
                <div className="text-xs font-bold text-slate-200 truncate">{user?.name || 'Security Analyst'}</div>
                <div className="text-[10px] text-slate-400 truncate">{user?.email || 'analyst@voxshield.io'}</div>
              </div>
            </div>

            <button
              onClick={onLogout}
              title="Sign Out"
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

      </aside>
    </>
  );
};
