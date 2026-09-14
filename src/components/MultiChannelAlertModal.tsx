import React, { useState } from 'react';
import { 
  X, 
  Send, 
  Smartphone, 
  Mail, 
  Webhook, 
  Sliders, 
  ShieldAlert, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Volume2, 
  RotateCcw,
  Sparkles,
  Zap,
  CheckCheck
} from 'lucide-react';
import { MultiChannelConfig, DispatchReceipt, RiskLevel } from '../types';

interface MultiChannelAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: MultiChannelConfig;
  onSaveConfig: (newConfig: MultiChannelConfig) => void;
  onTriggerTestBroadcast: () => void;
  dispatchReceipts: DispatchReceipt[];
  currentRiskScore: number;
}

export const MultiChannelAlertModal: React.FC<MultiChannelAlertModalProps> = ({
  isOpen,
  onClose,
  config,
  onSaveConfig,
  onTriggerTestBroadcast,
  dispatchReceipts,
  currentRiskScore
}) => {
  const [localConfig, setLocalConfig] = useState<MultiChannelConfig>({ ...config });
  const [isBroadcasting, setIsBroadcasting] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'endpoints' | 'thresholds' | 'preview' | 'logs'>('endpoints');
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSave = () => {
    onSaveConfig(localConfig);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleTestBroadcast = () => {
    setIsBroadcasting(true);
    onTriggerTestBroadcast();
    setTimeout(() => {
      setIsBroadcasting(false);
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="w-full max-w-3xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        
        {/* Modal Header */}
        <div className="p-3.5 sm:p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-50 border border-blue-200 text-blue-600 shrink-0">
              <Send className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-mono font-bold text-sm text-slate-900 uppercase tracking-wider">
                MULTI-CHANNEL ALERT ENGINE
              </h2>
              <p className="text-[11px] text-slate-500 font-sans line-clamp-1">
                Simultaneous notification escalation across In-App UI, SMS, and Email
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 justify-end">
            <button
              onClick={handleTestBroadcast}
              disabled={isBroadcasting}
              className="min-h-[44px] px-3 py-1.5 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-mono text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all shadow-2xs disabled:opacity-50 active:scale-95"
            >
              <Zap className={`w-4 h-4 ${isBroadcasting ? 'animate-spin' : ''}`} />
              <span>{isBroadcasting ? 'BROADCASTING...' : 'TEST BROADCAST'}</span>
            </button>
            <button
              onClick={onClose}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors active:scale-95"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation (Horizontally scrollable for mobile) */}
        <div className="flex border-b border-slate-200 bg-slate-100/70 px-2 sm:px-4 text-xs font-mono overflow-x-auto no-scrollbar shrink-0">
          <button
            onClick={() => setActiveTab('endpoints')}
            className={`min-h-[44px] py-2 px-3 border-b-2 font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              activeTab === 'endpoints'
                ? 'border-blue-600 text-blue-700 bg-white font-bold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>Endpoints</span>
          </button>

          <button
            onClick={() => setActiveTab('thresholds')}
            className={`min-h-[44px] py-2 px-3 border-b-2 font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              activeTab === 'thresholds'
                ? 'border-blue-600 text-blue-700 bg-white font-bold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Thresholds</span>
          </button>

          <button
            onClick={() => setActiveTab('preview')}
            className={`min-h-[44px] py-2 px-3 border-b-2 font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              activeTab === 'preview'
                ? 'border-blue-600 text-blue-700 bg-white font-bold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Mail className="w-4 h-4" />
            <span>Live Previews</span>
          </button>

          <button
            onClick={() => setActiveTab('logs')}
            className={`min-h-[44px] py-2 px-3 border-b-2 font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              activeTab === 'logs'
                ? 'border-blue-600 text-blue-700 bg-white font-bold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Receipt Logs ({dispatchReceipts.length})</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4 font-sans text-sm">
          
          {/* TAB 1: Designated Endpoints */}
          {activeTab === 'endpoints' && (
            <div className="space-y-4">
              <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                <div className="flex items-center gap-2 mb-1.5">
                  <Smartphone className="w-4 h-4 text-emerald-600" />
                  <label className="font-mono-code font-bold text-xs text-slate-800 uppercase">
                    Designated SMS Emergency Phone Number
                  </label>
                </div>
                <p className="text-xs text-slate-500 mb-2">
                  Immediate cellular SMS dispatch to the on-duty Fraud Incident Commander.
                </p>
                <input
                  type="text"
                  value={localConfig.smsRecipientNumber}
                  onChange={(e) => setLocalConfig({ ...localConfig, smsRecipientNumber: e.target.value })}
                  placeholder="+1 (555) 234-8901"
                  className="w-full bg-white border border-slate-300 rounded p-2 text-slate-900 font-mono-code text-xs focus:outline-hidden focus:border-blue-500 shadow-2xs"
                />
              </div>

              <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                <div className="flex items-center gap-2 mb-1.5">
                  <Mail className="w-4 h-4 text-blue-600" />
                  <label className="font-mono-code font-bold text-xs text-slate-800 uppercase">
                    Designated Email Security Address
                  </label>
                </div>
                <p className="text-xs text-slate-500 mb-2">
                  High-priority forensic report digest sent via encrypted TLS SMTP.
                </p>
                <input
                  type="email"
                  value={localConfig.emailRecipientAddress}
                  onChange={(e) => setLocalConfig({ ...localConfig, emailRecipientAddress: e.target.value })}
                  placeholder="fraud-desk@enterprise-bank.com"
                  className="w-full bg-white border border-slate-300 rounded p-2 text-slate-900 font-mono-code text-xs focus:outline-hidden focus:border-blue-500 shadow-2xs"
                />
              </div>

              <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                <div className="flex items-center gap-2 mb-1.5">
                  <Webhook className="w-4 h-4 text-slate-700" />
                  <label className="font-mono-code font-bold text-xs text-slate-800 uppercase">
                    SecOps SIEM / SOAR Webhook URL
                  </label>
                </div>
                <p className="text-xs text-slate-500 mb-2">
                  Automated webhook payload delivery for Splunk, Sentinel, or PagerDuty.
                </p>
                <input
                  type="text"
                  value={localConfig.webhookUrl}
                  onChange={(e) => setLocalConfig({ ...localConfig, webhookUrl: e.target.value })}
                  placeholder="https://secops.corp.internal/hooks/voice-clone-alert"
                  className="w-full bg-white border border-slate-300 rounded p-2 text-slate-900 font-mono-code text-xs focus:outline-hidden focus:border-blue-500 shadow-2xs"
                />
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap gap-4 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={localConfig.soundAlertEnabled}
                    onChange={(e) => setLocalConfig({ ...localConfig, soundAlertEnabled: e.target.checked })}
                    className="rounded bg-white border-slate-300 text-blue-600 focus:ring-0"
                  />
                  <span>Enable Auditory Klaxon on Critical Intercepts</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={localConfig.autoEscalateOnCritical}
                    onChange={(e) => setLocalConfig({ ...localConfig, autoEscalateOnCritical: e.target.checked })}
                    className="rounded bg-white border-slate-300 text-blue-600 focus:ring-0"
                  />
                  <span>Auto-Lock Wire Gateways When Risk Exceeds 85%</span>
                </label>
              </div>
            </div>
          )}

          {/* TAB 2: Channel Thresholds */}
          {activeTab === 'thresholds' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-500">
                Configure customized risk score trigger levels for each notification channel.
              </p>

              {/* In-App UI Banner Threshold */}
              <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-2">
                <div className="flex justify-between items-center text-xs font-mono-code">
                  <span className="flex items-center gap-1.5 text-slate-800 font-medium">
                    <ShieldAlert className="w-4 h-4 text-amber-600" />
                    In-App UI Banner Threshold
                  </span>
                  <span className="text-amber-700 font-bold">{localConfig.thresholds.uiBanner}% Risk</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="90"
                  value={localConfig.thresholds.uiBanner}
                  onChange={(e) => setLocalConfig({
                    ...localConfig,
                    thresholds: { ...localConfig.thresholds, uiBanner: Number(e.target.value) }
                  })}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                />
                <div className="text-[11px] text-slate-500">
                  Triggers persistent top alert strip in the analyst workspace when score exceeds {localConfig.thresholds.uiBanner}%.
                </div>
              </div>

              {/* SMS Alert Threshold */}
              <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-2">
                <div className="flex justify-between items-center text-xs font-mono-code">
                  <span className="flex items-center gap-1.5 text-slate-800 font-medium">
                    <Smartphone className="w-4 h-4 text-emerald-600" />
                    SMS Cellular Alert Threshold
                  </span>
                  <span className="text-emerald-700 font-bold">{localConfig.thresholds.smsAlert}% Risk</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="95"
                  value={localConfig.thresholds.smsAlert}
                  onChange={(e) => setLocalConfig({
                    ...localConfig,
                    thresholds: { ...localConfig.thresholds, smsAlert: Number(e.target.value) }
                  })}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
                <div className="text-[11px] text-slate-500">
                  Sends urgent SMS notification to designated number when score exceeds {localConfig.thresholds.smsAlert}%.
                </div>
              </div>

              {/* Email Alert Threshold */}
              <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-2">
                <div className="flex justify-between items-center text-xs font-mono-code">
                  <span className="flex items-center gap-1.5 text-slate-800 font-medium">
                    <Mail className="w-4 h-4 text-cyan-600" />
                    Email Security Report Threshold
                  </span>
                  <span className="text-cyan-700 font-bold">{localConfig.thresholds.emailDigest}% Risk</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="95"
                  value={localConfig.thresholds.emailDigest}
                  onChange={(e) => setLocalConfig({
                    ...localConfig,
                    thresholds: { ...localConfig.thresholds, emailDigest: Number(e.target.value) }
                  })}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-cyan-600"
                />
                <div className="text-[11px] text-slate-500">
                  Delivers full cryptographic forensic report to security mailbox when score exceeds {localConfig.thresholds.emailDigest}%.
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Payload Previews */}
          {activeTab === 'preview' && (
            <div className="space-y-4">
              {/* SMS Preview Card */}
              <div className="bg-slate-50 p-3.5 sm:p-4 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between text-xs font-mono-code text-slate-600 mb-2">
                  <span className="flex items-center gap-1.5 text-blue-700 font-bold">
                    <Smartphone className="w-3.5 h-3.5" />
                    SMS PAYLOAD ({localConfig.smsRecipientNumber})
                  </span>
                  <span className="text-[9px] bg-slate-100 text-slate-800 px-1.5 py-0.2 rounded border border-slate-300 font-bold tracking-tight">
                    GSM 7-BIT 160 CHARS
                  </span>
                </div>
                <div className="bg-white p-3 rounded-lg border border-slate-200 font-mono-code text-xs text-slate-800 leading-relaxed shadow-2xs">
                  🚨 <strong className="text-rose-600">CRITICAL VOICE CLONE DETECTED</strong>: High risk call intercept on CID #CALL-2026-8894. Caller impersonating Arthur Sterling (Risk: 94/100). Outbound wire held. Reply #LOCK to freeze account.
                </div>
              </div>

              {/* Email Preview Card */}
              <div className="bg-slate-50 p-3.5 sm:p-4 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between text-xs font-mono-code text-slate-600 mb-2">
                  <span className="flex items-center gap-1.5 text-blue-700 font-bold">
                    <Mail className="w-3.5 h-3.5" />
                    EMAIL REPORT PREVIEW ({localConfig.emailRecipientAddress})
                  </span>
                  <span className="text-[9px] bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded border border-blue-300 font-bold tracking-tight">
                    ENCRYPTED S/MIME
                  </span>
                </div>
                <div className="bg-white p-3.5 rounded-lg border border-slate-200 font-sans text-xs text-slate-700 space-y-2 shadow-2xs">
                  <div className="border-b border-slate-200 pb-2">
                    <div className="font-bold text-slate-900 text-sm">
                      [CRITICAL SECOPS P1] Voice Clone Attack Intercepted - Action Required
                    </div>
                    <div className="text-slate-500 text-[11px] font-mono-code mt-0.5">
                      From: alert-engine@enterprise-auth.bank.com | Priority: High (Urgent)
                    </div>
                  </div>
                  <p>
                    A real-time deepfake audio anomaly was detected on line <strong className="text-slate-900">CALL-2026-8894</strong>. 
                    The synthetic probability score reached <strong className="text-rose-600 font-mono-code">94%</strong>.
                  </p>
                  <div className="bg-slate-50 p-2 rounded border border-slate-200 font-mono-code text-[11px] text-slate-600">
                    • Acoustic Vocoder Glitch: 92% detected (Phase jitter in 3.8-4.2 kHz band)<br/>
                    • Physiological Micro-Tremor: 0.8 Hz (Machine Flatness)<br/>
                    • Cosine Distance to Enrolled Vault: 0.62 (Severe Mismatch)
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Logs & Delivery Receipts */}
          {activeTab === 'logs' && (
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs font-mono-code text-slate-500">
                <span>RECENT MULTI-CHANNEL DISPATCH RECEIPTS</span>
                <span>TOTAL: {dispatchReceipts.length}</span>
              </div>

              {dispatchReceipts.length === 0 ? (
                <div className="text-center py-10 text-slate-400 font-mono-code text-xs">
                  No automated dispatches logged yet. Click "Trigger Test Broadcast" above to test.
                </div>
              ) : (
                <div className="space-y-2">
                  {dispatchReceipts.map((receipt) => (
                    <div
                      key={receipt.id}
                      className="p-2.5 sm:p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs font-mono-code shadow-2xs"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <span className="px-1.5 py-0.2 rounded bg-slate-200 text-slate-800 font-bold text-[9px] tracking-tight">
                            {receipt.channel}
                          </span>
                          <span className="text-slate-800 font-medium text-xs">{receipt.recipient}</span>
                          <span className="text-blue-700 text-[9px] flex items-center gap-1 font-bold">
                            <CheckCircle2 className="w-3 h-3 text-blue-600" />
                            {receipt.status}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-600 font-sans">
                          {receipt.summary}
                        </div>
                      </div>

                      <div className="text-right text-[10px] text-slate-500">
                        <div>{receipt.timestamp}</div>
                        <div className="text-blue-600 font-bold">+{receipt.latencyMs}ms</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-3 sm:p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
          <div className="text-xs text-slate-600 font-mono flex items-center gap-2">
            {saveSuccess && (
              <span className="text-blue-700 flex items-center gap-1 font-semibold text-xs">
                <CheckCheck className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="hidden sm:inline">Settings saved successfully</span>
                <span className="sm:hidden">Saved</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-100 active:bg-slate-200 text-slate-700 bg-white font-mono text-xs font-semibold transition-colors shadow-2xs active:scale-95"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="min-h-[44px] px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-mono text-xs font-bold transition-all shadow-2xs active:scale-95"
            >
              Save Changes
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
