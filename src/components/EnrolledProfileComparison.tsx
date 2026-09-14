import React from 'react';
import { 
  UserCheck, 
  ShieldCheck, 
  ShieldAlert, 
  FileCode, 
  Calendar, 
  Clock, 
  Activity, 
  Check, 
  X,
  Layers
} from 'lucide-react';
import { EnrolledVoiceprint, BiometricMetrics } from '../types';

interface EnrolledProfileComparisonProps {
  profile: EnrolledVoiceprint;
  metrics: BiometricMetrics;
}

export const EnrolledProfileComparison: React.FC<EnrolledProfileComparisonProps> = ({
  profile,
  metrics
}) => {
  const isMatch = metrics.enrolledDistanceCosine >= 0.85;

  return (
    <div className="terminal-card bg-white border border-slate-200 space-y-4 shadow-sm">
      
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-blue-600" />
          <span className="font-mono-code text-xs font-bold text-slate-800 tracking-wider">
            ENROLLED BIOMETRIC VAULT VS. LIVE CALLER DELTA
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono-code">
          <span className="text-slate-500">VAULT ID:</span>
          <span className="text-slate-800 font-semibold">{profile.id}</span>
        </div>
      </div>

      {/* Main A/B Comparison Container (Single-column mobile view) */}
      <div className="grid grid-cols-1 gap-3.5">
        
        {/* Left Box: Enrolled Official Baseline Record */}
        <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-3 shadow-2xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span className="text-xs font-mono-code font-bold text-slate-800 uppercase whitespace-nowrap">
                ENROLLED VAULT BASELINE
              </span>
            </div>
            <span className="text-[9px] font-mono-code px-1.5 py-0.2 rounded bg-blue-50 border border-blue-300 text-blue-800 font-bold whitespace-nowrap tracking-tight">
              OFFICIAL RECORD
            </span>
          </div>

          <div className="space-y-1.5 text-xs font-mono-code">
            <div className="flex justify-between">
              <span className="text-slate-500">Identity:</span>
              <span className="text-slate-800 font-semibold">{profile.personName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Department:</span>
              <span className="text-slate-700">{profile.department}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Enrolled Date:</span>
              <span className="text-slate-700">{profile.enrolledDate} ({profile.sampleCount} samples)</span>
            </div>
            <div className="flex justify-between pt-1 border-t border-slate-200">
              <span className="text-slate-500">Baseline Pitch (F0):</span>
              <span className="text-slate-800">{profile.baselinePitchHz} Hz</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Formants (F1/F2/F3):</span>
              <span className="text-slate-800">
                {profile.baselineFormants[0]} / {profile.baselineFormants[1]} / {profile.baselineFormants[2]} Hz
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Baseline Jitter / Shimmer:</span>
              <span className="text-slate-800">{profile.baselineJitter}% / {profile.baselineShimmer}%</span>
            </div>
            <div className="flex justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-200 truncate">
              <span>Fingerprint Hash:</span>
              <span className="font-mono-code text-slate-600">{profile.voiceprintHash}</span>
            </div>
          </div>
        </div>

        {/* Right Box: Live Intercepted Audio Stream Data */}
        <div className={`p-3.5 rounded-lg border space-y-3 shadow-2xs ${
          isMatch 
            ? 'bg-slate-50 border-slate-200' 
            : 'bg-rose-50/70 border-rose-200'
        }`}>
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <div className="flex items-center gap-2">
              {isMatch ? (
                <ShieldCheck className="w-4 h-4 text-blue-600" />
              ) : (
                <ShieldAlert className="w-4 h-4 text-rose-600 animate-pulse" />
              )}
              <span className="text-xs font-mono-code font-bold text-slate-800 uppercase whitespace-nowrap">
                LIVE INTERCEPTED STREAM
              </span>
            </div>
            <span className={`text-[9px] font-mono-code px-1.5 py-0.2 rounded border whitespace-nowrap tracking-tight ${
              isMatch 
                ? 'bg-blue-50 border-blue-300 text-blue-800 font-bold' 
                : 'bg-rose-100 border-rose-300 text-rose-800 font-bold'
            }`}>
              {isMatch ? 'PASSED MATCH' : 'BIOMETRIC ANOMALY'}
            </span>
          </div>

          <div className="space-y-1.5 text-xs font-mono-code">
            <div className="flex justify-between">
              <span className="text-slate-500">Live Cosine Match:</span>
              <span className={`font-bold ${isMatch ? 'text-blue-700' : 'text-rose-700'}`}>
                {(metrics.enrolledDistanceCosine * 100).toFixed(1)}% Similarity
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Live Pitch (F0):</span>
              <span className="text-slate-800">
                {isMatch ? `${profile.baselinePitchHz + 4} Hz (Nominal)` : '118 Hz (Flat Machine Lock)'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Live Formants:</span>
              <span className={isMatch ? 'text-slate-800' : 'text-rose-700 font-semibold'}>
                {metrics.formantMatchF1} / {metrics.formantMatchF2} / {metrics.formantMatchF3} Hz
              </span>
            </div>
            <div className="flex justify-between pt-1 border-t border-slate-200">
              <span className="text-slate-500">Live Jitter / Shimmer:</span>
              <span className={metrics.jitterPercent < 0.3 ? 'text-rose-700 font-bold' : 'text-slate-800'}>
                {metrics.jitterPercent}% / {metrics.shimmerPercent}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Physiological Tremor:</span>
              <span className={metrics.microTremorHz < 4 ? 'text-rose-700 font-bold' : 'text-blue-700 font-semibold'}>
                {metrics.microTremorHz} Hz ({metrics.microTremorHz < 4 ? 'Missing 8-12Hz tremor' : 'Natural'})
              </span>
            </div>
            <div className="flex justify-between text-[11px] pt-1 border-t border-slate-200">
              <span className="text-slate-500">Verdict:</span>
              <span className={`font-bold ${isMatch ? 'text-blue-700' : 'text-rose-700'}`}>
                {isMatch ? 'Identity Confirmed' : 'Synthesized Impersonation'}
              </span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
