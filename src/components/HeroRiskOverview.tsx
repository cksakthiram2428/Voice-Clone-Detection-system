import React from 'react';
import { 
  AlertTriangle, 
  CheckCircle2, 
  ShieldX, 
  PhoneCall, 
  KeyRound, 
  Send, 
  UserCheck, 
  DollarSign, 
  Building2, 
  Clock, 
  Zap, 
  Fingerprint
} from 'lucide-react';
import { CallScenario } from '../types';

interface HeroRiskOverviewProps {
  scenario: CallScenario;
  dynamicRiskScore: number;
  isCallTerminated: boolean;
  onOpenStepUpMFA: () => void;
  onTriggerCallBack: () => void;
  onEscalateSecOps: () => void;
  onRequestPhoneticChallenge: () => void;
}

export const HeroRiskOverview: React.FC<HeroRiskOverviewProps> = ({
  scenario,
  dynamicRiskScore,
  isCallTerminated,
  onOpenStepUpMFA,
  onTriggerCallBack,
  onEscalateSecOps,
  onRequestPhoneticChallenge
}) => {
  const isHighRisk = dynamicRiskScore >= 70;
  const isMedRisk = dynamicRiskScore >= 35 && dynamicRiskScore < 70;
  const isLowRisk = dynamicRiskScore < 35;

  // Arc calculation for risk gauge
  const radius = 54;
  const strokeWidth = 10;
  const normalizedRadius = radius - strokeWidth * 0.5;
  const circumference = normalizedRadius * 2 * Math.PI;
  // half-circle or 240 deg arc
  const strokeDashoffset = circumference - (dynamicRiskScore / 100) * (circumference * 0.75);

  const getRiskBadgeColor = () => {
    if (isHighRisk) return 'text-rose-700 bg-rose-100/90 border-rose-300';
    if (isMedRisk) return 'text-slate-800 bg-slate-200 border-slate-300';
    return 'text-blue-800 bg-blue-100/90 border-blue-300';
  };

  return (
    <section className="terminal-card bg-white border border-slate-200 shadow-sm relative overflow-hidden rounded-xl">
      
      {/* Top Banner Alert Strip */}
      <div className={`p-3 -mx-4 -mt-4 mb-4 border-b flex flex-wrap items-center justify-between gap-2 ${
        isCallTerminated
          ? 'bg-slate-100 border-slate-300 text-slate-700'
          : isHighRisk 
            ? 'bg-rose-50 border-rose-200 text-rose-800' 
            : isMedRisk 
              ? 'bg-slate-100 border-slate-200 text-slate-800' 
              : 'bg-blue-50 border-blue-200 text-blue-800'
      }`}>
        <div className="flex items-center gap-2">
          {isCallTerminated ? (
            <ShieldX className="w-4 h-4 text-slate-500 shrink-0" />
          ) : isHighRisk ? (
            <AlertTriangle className="w-4 h-4 text-rose-600 animate-bounce shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
          )}
          
          <div className="min-w-0">
            <div className="font-mono-code font-bold text-xs tracking-wide uppercase truncate">
              {isCallTerminated
                ? 'SESSION TRUNK TERMINATED'
                : isHighRisk 
                  ? 'CRITICAL ALERT: SYNTHETIC VOICE CLONE'
                  : isMedRisk 
                    ? 'ELEVATED RISK: SPECTRAL DRIFT' 
                    : 'BIOMETRIC INTEGRITY VERIFIED'}
            </div>
            <p className="text-[11px] opacity-90 font-sans truncate">
              {isCallTerminated 
                ? 'Call severed by analyst. Gateways locked.' 
                : scenario.summary}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 font-mono-code text-[9px]">
          <span className="px-1.5 py-0.5 rounded bg-white border border-slate-300 text-slate-700 shadow-2xs font-semibold whitespace-nowrap tracking-tight">
            {scenario.id}
          </span>
          <span className="px-1.5 py-0.5 rounded bg-white border border-slate-300 text-slate-700 shadow-2xs flex items-center gap-1 font-semibold whitespace-nowrap tracking-tight">
            <Clock className="w-2.5 h-2.5 text-slate-500" />
            00:38
          </span>
        </div>
      </div>

      {/* Main Mobile Stack: Target Context + Action Protocols */}
      <div className="flex flex-col space-y-3.5">
        
        {/* Target & Transaction Security Metadata */}
        <div className="space-y-3 font-sans">
          
          <div className="flex items-center justify-between gap-1 pb-2 border-b border-slate-200">
            <div>
              <div className="text-[10px] text-slate-500 font-mono-code font-medium">CLAIMED IDENTITY</div>
              <div className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="truncate max-w-[160px]">{scenario.claimedIdentity}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-slate-500 font-mono-code font-medium">MATCH DELTA</div>
              <div className={`text-xs font-mono-code font-bold ${
                scenario.metrics.enrolledDistanceCosine > 0.85 ? 'text-blue-700' : 'text-rose-700'
              }`}>
                {(scenario.metrics.enrolledDistanceCosine * 100).toFixed(1)}%
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
              <div className="text-slate-500 font-mono-code font-medium flex items-center gap-1 text-[10px]">
                <Building2 className="w-3 h-3 text-slate-500 shrink-0" />
                <span className="truncate">TARGET</span>
              </div>
              <div className="font-mono-code text-slate-800 font-semibold mt-0.5 truncate text-[11px]">
                {scenario.targetAccount}
              </div>
            </div>

            <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
              <div className="text-slate-500 font-mono-code font-medium flex items-center gap-1 text-[10px]">
                <DollarSign className="w-3 h-3 text-slate-500 shrink-0" />
                <span className="truncate">STAKES</span>
              </div>
              <div className="font-mono-code text-slate-900 font-semibold mt-0.5 truncate text-[11px]">
                {scenario.transactionAmount || 'Credential Mod'}
              </div>
            </div>
          </div>

          {/* Key Detection Tells list */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-mono-code text-slate-600 uppercase tracking-wider flex items-center gap-1 font-semibold">
              <Zap className="w-3 h-3 text-blue-600" />
              PRIMARY FORENSIC SIGNALS
            </div>
            <ul className="space-y-1 text-xs text-slate-700 font-sans">
              {scenario.keyDetectionTells.slice(0, 2).map((tell, idx) => (
                <li key={idx} className="flex items-start gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-md border border-slate-200">
                  <span className="text-blue-600 font-mono-code font-bold">•</span>
                  <span className="leading-snug text-[11px]">{tell}</span>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* Secondary Verification & Mitigation Actions */}
        <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
          <div className="text-xs font-mono-code text-slate-800 font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <Fingerprint className="w-3.5 h-3.5 text-blue-600" />
            INCIDENT MITIGATION PROTOCOLS
          </div>

          <button
            onClick={onOpenStepUpMFA}
            className="w-full min-h-[40px] py-2 px-2.5 text-xs flex items-center justify-between rounded-lg bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white shadow-2xs active:scale-98 transition-all whitespace-nowrap"
          >
            <span className="flex items-center gap-2">
              <KeyRound className="w-4 h-4" />
              <span className="font-bold">Step-Up MFA Challenge</span>
            </span>
            <span className="text-[9px] bg-black/25 px-1.5 py-0.2 rounded font-mono-code font-bold tracking-tight">P1</span>
          </button>

          <button
            onClick={onTriggerCallBack}
            className="w-full min-h-[40px] py-2 px-2.5 text-xs flex items-center justify-between rounded-lg bg-white hover:bg-slate-100 active:bg-slate-200 border border-slate-300 text-slate-800 shadow-2xs active:scale-98 transition-all whitespace-nowrap"
          >
            <span className="flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-blue-600" />
              <span className="font-semibold text-slate-800">Out-of-Band Call-Back</span>
            </span>
            <span className="text-[9px] bg-slate-100 border border-slate-200 text-slate-600 px-1.5 py-0.2 rounded font-mono-code font-bold tracking-tight">P2</span>
          </button>

          <button
            onClick={onRequestPhoneticChallenge}
            className="w-full min-h-[40px] py-2 px-2.5 text-xs flex items-center justify-between rounded-lg bg-white hover:bg-slate-100 active:bg-slate-200 border border-slate-300 text-slate-800 shadow-2xs active:scale-98 transition-all whitespace-nowrap"
          >
            <span className="flex items-center gap-2">
              <Fingerprint className="w-4 h-4 text-blue-600" />
              <span className="font-semibold text-slate-800">Phonetic Seed Challenge</span>
            </span>
            <span className="text-[9px] bg-slate-100 border border-slate-200 text-slate-600 px-1.5 py-0.2 rounded font-mono-code font-bold tracking-tight">VOCODER</span>
          </button>

          <button
            onClick={onEscalateSecOps}
            className="w-full min-h-[40px] py-2 px-2.5 text-xs flex items-center justify-between rounded-lg bg-rose-50 hover:bg-rose-100 active:bg-rose-200 border border-rose-300 text-rose-800 shadow-2xs active:scale-98 transition-all whitespace-nowrap"
          >
            <span className="flex items-center gap-2">
              <Send className="w-4 h-4 text-rose-600" />
              <span className="font-bold">Escalate to Fraud SecOps</span>
            </span>
            <span className="text-[9px] bg-rose-100 border border-rose-200 text-rose-700 px-1.5 py-0.2 rounded font-mono-code font-bold tracking-tight">QUEUE</span>
          </button>
        </div>

      </div>

    </section>
  );
};
