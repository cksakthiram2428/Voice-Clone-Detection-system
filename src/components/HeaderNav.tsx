import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Cpu, 
  Globe2, 
  Mic, 
  MicOff, 
  PhoneOff, 
  History, 
  Bell, 
  Layers, 
  ChevronDown, 
  Send, 
  Smartphone, 
  Mail,
  Menu,
  X,
  Settings,
  Lock,
  CheckCircle2,
  AlertTriangle,
  FileText
} from 'lucide-react';
import { CallScenario, InferenceMode } from '../types';

interface HeaderNavProps {
  scenarios: CallScenario[];
  selectedScenario: CallScenario;
  onSelectScenario: (scenario: CallScenario) => void;
  inferenceMode: InferenceMode;
  onToggleInferenceMode: () => void;
  isMicActive: boolean;
  onToggleMic: () => void;
  onOpenAuditLogs: () => void;
  onOpenAlerts: () => void;
  onOpenMultiChannelAlerts: () => void;
  unreadAlertsCount: number;
  onTerminateCall: () => void;
  isCallTerminated: boolean;
  selectedLanguage: string;
  onSelectLanguage: (lang: string) => void;
  activePrimaryView?: 'features' | 'console';
  onTogglePrimaryView?: (view: 'features' | 'console') => void;
  onOpenReportModal?: () => void;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  scenarios,
  selectedScenario,
  onSelectScenario,
  inferenceMode,
  onToggleInferenceMode,
  isMicActive,
  onToggleMic,
  onOpenAuditLogs,
  onOpenAlerts,
  onOpenMultiChannelAlerts,
  unreadAlertsCount,
  onTerminateCall,
  isCallTerminated,
  selectedLanguage,
  onSelectLanguage,
  activePrimaryView = 'features',
  onTogglePrimaryView,
  onOpenReportModal
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  return (
    <>
      <header className="border-b border-slate-200 bg-white sticky top-0 z-40 px-3 sm:px-4 lg:px-6 py-2 sm:py-2.5 shadow-xs">
        <div className="max-w-[1720px] mx-auto flex items-center justify-between gap-2">
          
          {/* Brand and System Status */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 bg-blue-600 flex items-center justify-center rounded-lg shadow-xs shrink-0">
              <div className="w-4 h-4 border-2 border-white rounded-full flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-white rounded-full animate-ping"></div>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs sm:text-sm font-bold tracking-wider uppercase text-slate-900 font-sans">
                  VocalGuard AI
                </span>
                <span className="hidden sm:inline-block text-[8px] font-mono px-1 py-0.2 rounded bg-blue-50 text-blue-700 border border-blue-200 font-semibold tracking-tight">
                  v4.2
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></span>
                <span className="truncate max-w-[120px] sm:max-w-none font-medium">
                  Live 48kHz Stream
                </span>
              </div>
            </div>
          </div>

          {/* Center Navigation Switcher: Unique Features vs Live Console */}
          {onTogglePrimaryView && (
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => onTogglePrimaryView('features')}
                className={`min-h-[38px] px-2.5 sm:px-3.5 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                  activePrimaryView === 'features'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Unique Features (9)</span>
              </button>
              <button
                onClick={() => onTogglePrimaryView('console')}
                className={`min-h-[38px] px-2.5 sm:px-3.5 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                  activePrimaryView === 'console'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Live Console</span>
                <span className="sm:hidden">Console</span>
              </button>
            </div>
          )}

          {/* MOBILE DIRECT ACTION BUTTONS (Strictly mobile header controls) */}
          <div className="flex items-center gap-1.5">
            
            {/* Quick Mic Button (44px target) */}
            <button
              onClick={onToggleMic}
              aria-label={isMicActive ? "Mute live microphone" : "Enable live microphone"}
              className={`min-h-[44px] min-w-[44px] px-2.5 rounded-lg flex items-center justify-center transition-all active:scale-95 ${
                isMicActive 
                  ? 'bg-rose-600 text-white shadow-sm ring-2 ring-rose-300 animate-pulse' 
                  : 'bg-slate-100 text-slate-700 active:bg-slate-200 border border-slate-200'
              }`}
            >
              {isMicActive ? <Mic className="w-5 h-5 text-white" /> : <MicOff className="w-5 h-5 text-slate-600" />}
            </button>

            {/* Quick Emergency Kill Button (44px target) */}
            <button
              onClick={onTerminateCall}
              disabled={isCallTerminated}
              aria-label="Sever VoIP call trunk"
              className={`min-h-[44px] px-3 rounded-lg font-mono text-xs font-bold flex items-center gap-1.5 transition-transform active:scale-95 ${
                isCallTerminated 
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                  : 'bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white shadow-sm'
              }`}
            >
              <PhoneOff className="w-4 h-4" />
              <span>{isCallTerminated ? 'CUT' : 'KILL'}</span>
            </button>

            {/* Quick Alerts Button with Badge (44px target) */}
            <button
              onClick={onOpenAlerts}
              aria-label="Open alerts drawer"
              className="min-h-[44px] min-w-[44px] rounded-lg bg-slate-100 text-slate-700 active:bg-slate-200 border border-slate-200 relative flex items-center justify-center active:scale-95"
            >
              <Bell className="w-5 h-5 text-slate-700" />
              {unreadAlertsCount > 0 && (
                <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white animate-pulse">
                  {unreadAlertsCount}
                </span>
              )}
            </button>

            {/* Hamburger / System Menu Toggle (44px target) */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open mobile navigation drawer"
              className="min-h-[44px] min-w-[44px] rounded-lg bg-blue-50 text-blue-700 active:bg-blue-100 border border-blue-200 flex items-center justify-center shadow-2xs active:scale-95"
            >
              <Menu className="w-5 h-5 text-blue-700" />
            </button>

          </div>

        </div>
      </header>

      {/* MOBILE FULL-SCREEN SLIDE-OVER DRAWER */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-xs sm:max-w-sm bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto">
            
            {/* Drawer Header */}
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-blue-600 rounded flex items-center justify-center text-white">
                  <Settings className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold font-mono text-slate-900 uppercase">
                    Security Workbench
                  </h3>
                  <p className="text-[11px] text-slate-500 font-mono">
                    Mobile Control Console
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-slate-200 text-slate-500 active:scale-95"
                aria-label="Close menu"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="p-4 space-y-5 flex-1">
              
              {/* Call Scenario Selector for Mobile */}
              <div className="space-y-2">
                <label className="text-xs font-mono font-bold text-slate-700 uppercase flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-blue-600" />
                  Select Audio Scenario:
                </label>
                <div className="space-y-2">
                  {scenarios.map((s) => {
                    const isSelected = s.id === selectedScenario.id;
                    const isHigh = s.initialRiskScore >= 70;
                    return (
                      <button
                        key={s.id}
                        onClick={() => {
                          onSelectScenario(s);
                          setIsMobileMenuOpen(false);
                        }}
                        className={`w-full text-left p-3 rounded-lg border transition-all text-xs font-mono ${
                          isSelected
                            ? 'bg-blue-50/90 border-blue-500 ring-2 ring-blue-500/20 shadow-xs'
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100 active:bg-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-slate-900 flex items-center gap-1.5">
                            {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />}
                            {s.callerName}
                          </span>
                          <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold tracking-tight ${
                            isHigh ? 'bg-rose-100 text-rose-800 border border-rose-300' : 'bg-blue-100 text-blue-800 border border-blue-300'
                          }`}>
                            {s.riskLevel}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 line-clamp-2 font-sans">
                          {s.title}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Accent / Language Calibration */}
              <div className="space-y-2 pt-3 border-t border-slate-200">
                <label className="text-xs font-mono font-bold text-slate-700 uppercase flex items-center gap-1.5">
                  <Globe2 className="w-3.5 h-3.5 text-blue-600" />
                  Multilingual & Accent Calibration:
                </label>
                <select
                  value={selectedLanguage}
                  onChange={(e) => onSelectLanguage(e.target.value)}
                  className="w-full min-h-[44px] bg-slate-50 text-slate-800 border border-slate-300 rounded-lg px-3 text-xs font-mono font-medium focus:outline-none focus:border-blue-500 shadow-2xs"
                >
                  <option value="ta-IN">Tamil - வணக்கம் (South Indian Dravidian)</option>
                  <option value="hi-IN">Hindi - नमस्ते (North Indian Indo-Aryan)</option>
                  <option value="ml-IN">Malayalam - ഹലോ (Kerala Dialect)</option>
                  <option value="en-IN">English (Pan-Indian Corporate Accent)</option>
                  <option value="en-US">English (US Corporate Standard)</option>
                  <option value="en-UK">English (UK Slavic Accent)</option>
                  <option value="es-ES">Spanish (Iberian Dialect)</option>
                  <option value="zh-CN">Chinese (Mandarin Dialect)</option>
                  <option value="de-DE">German (Standard Dialect)</option>
                </select>
              </div>

              {/* Inference Engine Mode */}
              <div className="space-y-2 pt-3 border-t border-slate-200">
                <label className="text-xs font-mono font-bold text-slate-700 uppercase flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-blue-600" />
                  Inference Architecture:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      if (inferenceMode !== 'edge') onToggleInferenceMode();
                    }}
                    className={`min-h-[44px] p-2 rounded-lg border text-xs font-mono text-center flex flex-col items-center justify-center ${
                      inferenceMode === 'edge'
                        ? 'bg-blue-50 border-blue-500 text-blue-800 font-bold ring-1 ring-blue-500'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <span>EDGE (12ms)</span>
                    <span className="text-[9px] text-slate-500">Zero Retention</span>
                  </button>
                  <button
                    onClick={() => {
                      if (inferenceMode !== 'cloud') onToggleInferenceMode();
                    }}
                    className={`min-h-[44px] p-2 rounded-lg border text-xs font-mono text-center flex flex-col items-center justify-center ${
                      inferenceMode === 'cloud'
                        ? 'bg-blue-50 border-blue-500 text-blue-800 font-bold ring-1 ring-blue-500'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <span>CLOUD (84ms)</span>
                    <span className="text-[9px] text-slate-500">Deep Neural</span>
                  </button>
                </div>
              </div>

              {/* Quick Navigation Triggers */}
              <div className="space-y-2 pt-3 border-t border-slate-200">
                <label className="text-xs font-mono font-bold text-slate-700 uppercase">
                  Management Panels:
                </label>

                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    if (onTogglePrimaryView) onTogglePrimaryView('features');
                  }}
                  className="w-full min-h-[44px] p-2.5 rounded-lg border border-blue-300 bg-blue-50/80 hover:bg-blue-100 flex items-center justify-between text-xs font-mono font-semibold text-blue-900 active:scale-98"
                >
                  <span className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-blue-600" />
                    <span>Unique Features (9 Architecture)</span>
                  </span>
                  <span className="text-[9px] text-white bg-blue-600 font-bold px-2 py-0.5 rounded tracking-tight">SHOWCASE</span>
                </button>

                {onOpenReportModal && (
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      onOpenReportModal();
                    }}
                    className="w-full min-h-[44px] p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-xs font-mono font-semibold text-slate-800 active:scale-98"
                  >
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-blue-600" />
                      <span>Generate Forensic Report</span>
                    </span>
                    <span className="text-[9px] text-blue-600 font-bold px-1.5 py-0.2 rounded bg-blue-50 border border-blue-200 tracking-tight">OFFICIAL</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenMultiChannelAlerts();
                  }}
                  className="w-full min-h-[44px] p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-xs font-mono font-semibold text-slate-800 active:scale-98"
                >
                  <span className="flex items-center gap-2">
                    <Send className="w-4 h-4 text-blue-600" />
                    <span>Multi-Channel SMS & Email</span>
                  </span>
                  <span className="text-[9px] text-blue-600 font-bold px-1.5 py-0.2 rounded bg-blue-50 border border-blue-200 tracking-tight">CONFIGURE</span>
                </button>

                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenAuditLogs();
                  }}
                  className="w-full min-h-[44px] p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-xs font-mono font-semibold text-slate-800 active:scale-98"
                >
                  <span className="flex items-center gap-2">
                    <History className="w-4 h-4 text-blue-600" />
                    <span>Compliance Audit Logs</span>
                  </span>
                  <span className="text-[9px] text-slate-600 font-mono px-1.5 py-0.2 rounded bg-slate-100 border border-slate-200 tracking-tight">SOC2 HASH</span>
                </button>
              </div>

            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-2">
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                <span className="flex items-center gap-1">
                  <Lock className="w-3 h-3 text-emerald-600" />
                  <span>FIPS 140-3 COMPLIANT</span>
                </span>
                <span>BUILD 4.2.0-MOBILE</span>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full min-h-[44px] rounded-lg bg-slate-800 text-white font-mono text-xs font-bold active:bg-slate-900 transition-colors"
              >
                CLOSE MENU
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
};

