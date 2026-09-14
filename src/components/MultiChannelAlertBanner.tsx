import React, { useState, useEffect } from 'react';
import { 
  AlertOctagon, 
  PhoneOff, 
  Lock, 
  Smartphone, 
  Mail, 
  Webhook, 
  Volume2, 
  VolumeX, 
  X, 
  CheckCircle2, 
  Send,
  ShieldAlert,
  ArrowRight,
  ExternalLink
} from 'lucide-react';
import { CallScenario, MultiChannelConfig, DispatchReceipt } from '../types';

interface MultiChannelAlertBannerProps {
  scenario: CallScenario;
  riskScore: number;
  config: MultiChannelConfig;
  onOpenAlertSettings: () => void;
  onTerminateCall: () => void;
  onLockWire: () => void;
  onDispatchTestAlert: () => void;
  dispatchReceipts: DispatchReceipt[];
}

export const MultiChannelAlertBanner: React.FC<MultiChannelAlertBannerProps> = ({
  scenario,
  riskScore,
  config,
  onOpenAlertSettings,
  onTerminateCall,
  onLockWire,
  onDispatchTestAlert,
  dispatchReceipts
}) => {
  const [isDismissed, setIsDismissed] = useState<boolean>(false);
  const [audioAlertActive, setAudioAlertActive] = useState<boolean>(config.soundAlertEnabled);

  // Trigger banner when riskScore >= config.thresholds.uiBanner
  const shouldShow = !isDismissed && riskScore >= config.thresholds.uiBanner;

  // Check which channels have been activated
  const isSmsTriggered = riskScore >= config.thresholds.smsAlert;
  const isEmailTriggered = riskScore >= config.thresholds.emailDigest;
  const isWebhookTriggered = riskScore >= config.thresholds.secopsWebhook;

  // Reset dismissal if risk escalates above 85
  useEffect(() => {
    if (riskScore >= 85) {
      setIsDismissed(false);
    }
  }, [riskScore]);

  if (!shouldShow) return null;

  const isCritical = riskScore >= 70;

  return (
    <div 
      id="multi-channel-critical-banner"
      className={`w-full transition-all duration-300 border-b relative z-30 shadow-md ${
        isCritical 
          ? 'bg-rose-50 border-rose-300 text-rose-900' 
          : 'bg-amber-50 border-amber-300 text-amber-900'
      }`}
    >
      <div className="w-full px-3 py-2.5 flex flex-col items-stretch gap-2.5">
        
        {/* Top: Critical Incident Indicator & Summary */}
        <div className="flex items-start gap-2.5">
          <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
            isCritical ? 'bg-rose-100 text-rose-700 border border-rose-300 animate-pulse' : 'bg-amber-100 text-amber-700 border border-amber-300'
          }`}>
            <AlertOctagon className="w-4 h-4" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1 mb-0.5">
              <span className={`text-[9px] font-mono font-bold uppercase tracking-tight px-1.5 py-0.2 rounded border shadow-2xs ${
                isCritical 
                  ? 'bg-rose-600 border-rose-700 text-white' 
                  : 'bg-amber-600 border-amber-700 text-white'
              }`}>
                {isCritical ? 'CRITICAL CLONE' : 'ELEVATED RISK'}
              </span>
              <span className="text-[9px] font-mono font-bold text-rose-700 px-1 py-0.2 rounded bg-white/80 border border-rose-200">
                {riskScore}/100
              </span>
            </div>

            <p className="text-[11px] text-slate-700 font-sans leading-tight">
              Caller impersonating <strong className="text-slate-900">{scenario.claimedIdentity}</strong> flagged for vocoder glitching.
            </p>
          </div>
        </div>

        {/* Center: Multi-Channel Dispatch Status Pills (Mobile Touch Row) */}
        <div className="flex items-center gap-1 text-[8px] sm:text-[9px] font-mono overflow-x-auto no-scrollbar py-0.5">
          {/* UI Banner */}
          <div className="flex items-center gap-1 px-1.5 py-0.2 rounded bg-white border border-rose-300 text-rose-800 shrink-0 font-bold whitespace-nowrap tracking-tight">
            <ShieldAlert className="w-2.5 h-2.5 text-rose-600" />
            <span>UI: ON</span>
          </div>

          {/* SMS Notification Pill */}
          <div className={`flex items-center gap-1 px-1.5 py-0.2 rounded border shrink-0 whitespace-nowrap tracking-tight ${
            isSmsTriggered 
              ? 'bg-blue-50 border-blue-300 text-blue-800 font-bold' 
              : 'bg-slate-100 border-slate-200 text-slate-500'
          }`}>
            <Smartphone className="w-2.5 h-2.5" />
            <span>SMS {isSmsTriggered ? 'SENT' : 'IDLE'}</span>
          </div>

          {/* Email Digest Pill */}
          <div className={`flex items-center gap-1 px-1.5 py-0.2 rounded border shrink-0 whitespace-nowrap tracking-tight ${
            isEmailTriggered 
              ? 'bg-blue-50 border-blue-300 text-blue-800 font-bold' 
              : 'bg-slate-100 border-slate-200 text-slate-500'
          }`}>
            <Mail className="w-2.5 h-2.5" />
            <span>EMAIL {isEmailTriggered ? 'SENT' : 'IDLE'}</span>
          </div>

          {/* Webhook */}
          <div className={`flex items-center gap-1 px-1.5 py-0.2 rounded border shrink-0 whitespace-nowrap tracking-tight ${
            isWebhookTriggered 
              ? 'bg-blue-50 border-blue-300 text-blue-800 font-bold' 
              : 'bg-slate-100 border-slate-200 text-slate-500'
          }`}>
            <Webhook className="w-2.5 h-2.5" />
            <span>HOOK {isWebhookTriggered ? 'ACTIVE' : 'IDLE'}</span>
          </div>
        </div>

        {/* Bottom: Mobile Urgent Action Controls */}
        <div className="grid grid-cols-4 gap-1.5 pt-1 border-t border-rose-200/60">
          <button
            onClick={onLockWire}
            id="banner-lock-wire-btn"
            className="col-span-2 min-h-[44px] px-2 py-1.5 bg-slate-800 hover:bg-slate-900 active:bg-slate-950 text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-2xs active:scale-95 whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Lock Wire</span>
          </button>

          <button
            onClick={onTerminateCall}
            id="banner-sever-trunk-btn"
            className="min-h-[44px] px-2 py-1.5 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1 shadow-sm active:scale-95 whitespace-nowrap"
          >
            <PhoneOff className="w-3.5 h-3.5" />
            <span>Sever</span>
          </button>

          <div className="flex gap-1">
            <button
              onClick={onOpenAlertSettings}
              id="banner-manage-alerts-btn"
              title="Alert Channels"
              className="flex-1 min-h-[44px] bg-white text-slate-700 active:bg-slate-100 rounded-lg border border-slate-300 flex items-center justify-center active:scale-95"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setIsDismissed(true)}
              title="Dismiss"
              className="flex-1 min-h-[44px] bg-white text-slate-500 active:bg-slate-100 rounded-lg border border-slate-300 flex items-center justify-center active:scale-95"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
