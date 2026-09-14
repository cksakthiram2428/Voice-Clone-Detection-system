import React, { useState, useEffect } from 'react';
import { ShieldCheck, Cookie, Settings, Check, X } from 'lucide-react';

export const CookieConsentBanner: React.FC = () => {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [showDetails, setShowDetails] = useState<boolean>(false);
  const [preferences, setPreferences] = useState({
    essential: true, // always required
    telemetry: true,
    securityAuditing: true
  });

  useEffect(() => {
    const saved = localStorage.getItem('vxs_cookie_consent_v2');
    if (!saved) {
      // Delay slightly for smooth entering animation
      const timer = setTimeout(() => setIsVisible(true), 800);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAcceptAll = () => {
    const consent = { essential: true, telemetry: true, securityAuditing: true, timestamp: new Date().toISOString() };
    localStorage.setItem('vxs_cookie_consent_v2', JSON.stringify(consent));
    setIsVisible(false);
  };

  const handleSavePreferences = () => {
    const consent = { ...preferences, essential: true, timestamp: new Date().toISOString() };
    localStorage.setItem('vxs_cookie_consent_v2', JSON.stringify(consent));
    setIsVisible(false);
  };

  const handleRejectNonEssential = () => {
    const consent = { essential: true, telemetry: false, securityAuditing: false, timestamp: new Date().toISOString() };
    localStorage.setItem('vxs_cookie_consent_v2', JSON.stringify(consent));
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-md z-50 animate-in fade-in slide-in-from-bottom-5 duration-300">
      <div className="bg-slate-900 border border-slate-700/90 rounded-2xl p-4 sm:p-5 shadow-2xl space-y-3.5 text-slate-200 text-xs">
        
        {/* Top Header */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
              <Cookie className="w-4 h-4" />
            </div>
            <span className="font-bold text-white text-sm">Privacy &amp; Security Cookies</span>
          </div>
          <button
            onClick={handleRejectNonEssential}
            className="text-slate-400 hover:text-white p-1 rounded transition-colors cursor-pointer"
            title="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Description */}
        <p className="text-slate-300 leading-relaxed text-[11px] sm:text-xs">
          VoxShield uses essential session cookies and local telemetry cache to authenticate SOC analysts and calculate real-time acoustic FFT metrics with <strong>Zero-Audio Retention</strong>.
        </p>

        {/* Detailed Options Drawer */}
        {showDetails && (
          <div className="space-y-2 py-2 border-y border-slate-800/80 text-[11px]">
            <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950/70 border border-slate-800">
              <div>
                <div className="font-semibold text-white">Strictly Necessary</div>
                <div className="text-slate-400 text-[10px]">Session security, CSRF protection, and rate limiting.</div>
              </div>
              <span className="font-mono text-emerald-400 font-bold text-[10px]">ALWAYS ON</span>
            </div>

            <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950/70 border border-slate-800">
              <div>
                <div className="font-semibold text-white">Acoustic Telemetry Cache</div>
                <div className="text-slate-400 text-[10px]">Local browser FFT waveform rendering acceleration.</div>
              </div>
              <input
                type="checkbox"
                checked={preferences.telemetry}
                onChange={(e) => setPreferences(p => ({ ...p, telemetry: e.target.checked }))}
                className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950/70 border border-slate-800">
              <div>
                <div className="font-semibold text-white">Security Audit Log</div>
                <div className="text-slate-400 text-[10px]">Local incident history &amp; compliance signature receipts.</div>
              </div>
              <input
                type="checkbox"
                checked={preferences.securityAuditing}
                onChange={(e) => setPreferences(p => ({ ...p, securityAuditing: e.target.checked }))}
                className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
              />
            </div>
          </div>
        )}

        {/* Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            onClick={handleAcceptAll}
            className="flex-1 py-1.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-md shadow-blue-600/20 transition-all cursor-pointer"
          >
            Accept All
          </button>
          {showDetails ? (
            <button
              onClick={handleSavePreferences}
              className="py-1.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors cursor-pointer"
            >
              Save Preferences
            </button>
          ) : (
            <button
              onClick={() => setShowDetails(true)}
              className="py-1.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-semibold text-xs transition-colors cursor-pointer flex items-center gap-1"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Customize</span>
            </button>
          )}
          <button
            onClick={handleRejectNonEssential}
            className="py-1.5 px-2.5 rounded-xl text-slate-400 hover:text-slate-200 text-xs transition-colors cursor-pointer"
          >
            Reject Non-Essential
          </button>
        </div>

      </div>
    </div>
  );
};
