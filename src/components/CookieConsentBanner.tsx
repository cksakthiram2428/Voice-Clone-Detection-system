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
      <div className="bg-[#0B1A18]/95 backdrop-blur-xl border border-[#284743] rounded-2xl p-4 sm:p-5 shadow-2xl space-y-3.5 text-slate-200 text-xs">
        
        <div className="flex items-center justify-between pb-2 border-b border-[#18322F]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#0B7A6B]/25 border border-teal-400/35 flex items-center justify-center text-teal-300">
              <Cookie className="w-4 h-4" />
            </div>
            <span className="font-semibold text-white text-sm">Privacy &amp; Security Cookies</span>
          </div>
          <button
            type="button"
            onClick={handleRejectNonEssential}
            aria-label="Dismiss cookie banner"
            className="text-slate-400 hover:text-white p-1 rounded transition-colors cursor-pointer"
            title="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-slate-300 leading-relaxed text-[12px]">
          VoxShield uses essential session cookies and local telemetry cache to authenticate analysts and compute acoustic FFT metrics with <strong>Zero-Audio Retention</strong>.
        </p>

        {showDetails && (
          <div className="space-y-2 py-2 border-y border-[#18322F] text-[11px]">
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#071110] border border-[#18322F]">
              <div>
                <div className="font-semibold text-white">Strictly Necessary</div>
                <div className="text-slate-400 text-[10px]">Session security, CSRF protection, and rate limiting.</div>
              </div>
              <span className="font-mono text-teal-300 font-semibold text-[10px]">Required</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#071110] border border-[#18322F]">
              <div>
                <div className="font-semibold text-white">Acoustic Telemetry Cache</div>
                <div className="text-slate-400 text-[10px]">Local browser FFT waveform rendering acceleration.</div>
              </div>
              <input
                type="checkbox"
                checked={preferences.telemetry}
                onChange={(e) => setPreferences(p => ({ ...p, telemetry: e.target.checked }))}
                className="w-4 h-4 accent-[#0B7A6B] rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#071110] border border-[#18322F]">
              <div>
                <div className="font-semibold text-white">Security Audit Log</div>
                <div className="text-slate-400 text-[10px]">Local incident history &amp; compliance signature receipts.</div>
              </div>
              <input
                type="checkbox"
                checked={preferences.securityAuditing}
                onChange={(e) => setPreferences(p => ({ ...p, securityAuditing: e.target.checked }))}
                className="w-4 h-4 accent-[#0B7A6B] rounded cursor-pointer"
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleAcceptAll}
            className="flex-1 py-2 px-3.5 rounded-full bg-[#0B7A6B] hover:bg-[#086055] text-white font-medium text-xs transition-colors cursor-pointer"
          >
            Accept All
          </button>
          {showDetails ? (
            <button
              type="button"
              onClick={handleSavePreferences}
              className="py-2 px-3.5 rounded-full bg-[#142C29] hover:bg-[#1C3C38] border border-[#284743] text-slate-100 font-medium text-xs transition-colors cursor-pointer"
            >
              Save
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowDetails(true)}
              className="py-2 px-3.5 rounded-full bg-[#142C29] hover:bg-[#1C3C38] border border-[#284743] text-slate-200 font-medium text-xs transition-colors cursor-pointer flex items-center gap-1"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Customize</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleRejectNonEssential}
            className="py-2 px-2.5 rounded-full text-slate-400 hover:text-slate-100 text-xs transition-colors cursor-pointer"
          >
            Decline
          </button>
        </div>

      </div>
    </div>
  );
};
