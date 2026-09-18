import React, { useState } from 'react';
import { 
  Waves, 
  Wind, 
  ActivitySquare, 
  Cpu, 
  Check, 
  X, 
  HelpCircle,
  TrendingDown,
  TrendingUp,
  Fingerprint,
  Sparkles,
  Info
} from 'lucide-react';
import { BiometricMetrics, EnrolledVoiceprint } from '../types';
import { TagDetailsModal } from './TagDetailsModal';
import { TagDetailInfo, getTagDetailInfo } from '../data/tagDetails';

interface BiometricBreakdownPanelProps {
  metrics: BiometricMetrics;
  enrolledProfile: EnrolledVoiceprint;
  isSynthetic: boolean;
}

export const BiometricBreakdownPanel: React.FC<BiometricBreakdownPanelProps> = ({
  metrics,
  enrolledProfile,
  isSynthetic
}) => {
  const [selectedTagInfo, setSelectedTagInfo] = useState<TagDetailInfo | null>(null);

  return (
    <div className="terminal-card bg-white border border-slate-200 shadow-sm space-y-4 rounded-xl">
      
      {/* Title */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <Fingerprint className="w-4 h-4 text-blue-600" />
          <span className="font-mono-code text-xs font-bold text-slate-800 tracking-wider">
            FORENSIC BIOMETRIC & ACOUSTIC DECOMPOSITION
          </span>
        </div>
        <span className="text-[9px] font-mono-code px-1.5 py-0.2 rounded bg-slate-100 border border-slate-200 text-slate-600 font-semibold whitespace-nowrap tracking-tight">
          4-PILLAR AUDIT
        </span>
      </div>

      {/* 4 Forensic Pillars (Single-column mobile cards) */}
      <div className="grid grid-cols-1 gap-3">
        
        {/* Layer 1: Acoustic Vocoder Artifacts */}
        <div 
          onClick={() => {
            const isAnom = metrics.vocoderArtifactScore > 60;
            setSelectedTagInfo(getTagDetailInfo(
              isAnom ? 'HIGH ANOMALY' : 'CLEAN NATURAL', 
              'Acoustic Vocoder Sensor', 
              metrics.vocoderArtifactScore, 
              '30%'
            ));
          }}
          className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2.5 hover:border-blue-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono-code text-[11px] text-slate-800 font-bold uppercase flex items-center gap-1.5 whitespace-nowrap">
              <Cpu className="w-3.5 h-3.5 text-rose-600" />
              VOCODER ARTIFACTS
            </span>
            <span className={`text-[9px] font-mono-code px-1.5 py-0.5 rounded border font-bold shadow-2xs whitespace-nowrap tracking-tight transition-transform group-hover:scale-105 ${
              metrics.vocoderArtifactScore > 60 
                ? 'bg-rose-100 border-rose-300 text-rose-800' 
                : 'bg-blue-50 border-blue-300 text-blue-800'
            }`}>
              {metrics.vocoderArtifactScore > 60 ? 'DETECTED ↗' : 'CLEAN ↗'}
            </span>
          </div>

          <div className="space-y-1.5 text-xs font-mono-code">
            <div>
              <div className="flex justify-between text-slate-500 text-[11px] font-medium">
                <span>Phase Discontinuity</span>
                <span className={metrics.phaseDiscontinuity > 50 ? 'text-rose-700 font-bold' : 'text-slate-800'}>
                  {metrics.phaseDiscontinuity}%
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mt-0.5">
                <div 
                  className={`h-full ${metrics.phaseDiscontinuity > 50 ? 'bg-rose-600' : 'bg-blue-600'}`} 
                  style={{ width: `${metrics.phaseDiscontinuity}%` }}
                />
              </div>
            </div>

            <div className="flex justify-between text-[11px] pt-1 border-t border-slate-200">
              <span className="text-slate-500">Spectral Centroid:</span>
              <span className="text-slate-800 font-medium">{metrics.spectralCentroidHz} Hz</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-500">Harmonic/Noise (HNR):</span>
              <span className={metrics.harmonicToNoiseRatioDb > 22 ? 'text-rose-700 font-bold' : 'text-slate-800'}>
                {metrics.harmonicToNoiseRatioDb} dB
              </span>
            </div>
          </div>
        </div>

        {/* Layer 2: Prosodic & Laryngeal Micro-Tremor */}
        <div 
          onClick={() => {
            const isFlat = metrics.microTremorHz < 4;
            setSelectedTagInfo(getTagDetailInfo(
              isFlat ? 'ROBOTIC MONOTONE' : 'ORGANIC CADENCE', 
              'Laryngeal Prosody & Tremor', 
              isFlat ? 88 : 18, 
              '25%'
            ));
          }}
          className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2.5 hover:border-blue-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono-code text-[11px] text-slate-800 font-bold uppercase flex items-center gap-1.5 whitespace-nowrap">
              <ActivitySquare className="w-3.5 h-3.5 text-slate-700" />
              LARYNGEAL PROSODY
            </span>
            <span className={`text-[9px] font-mono-code px-1.5 py-0.5 rounded border font-bold shadow-2xs whitespace-nowrap tracking-tight transition-transform group-hover:scale-105 ${
              metrics.microTremorHz < 4 
                ? 'bg-rose-100 border-rose-300 text-rose-800' 
                : 'bg-blue-50 border-blue-300 text-blue-800'
            }`}>
              {metrics.microTremorHz < 4 ? 'MACHINE FLAT ↗' : 'ORGANIC ↗'}
            </span>
          </div>

          <div className="space-y-1.5 text-xs font-mono-code">
            <div>
              <div className="flex justify-between text-slate-500 text-[11px] font-medium">
                <span>Physiological Tremor (8-12Hz)</span>
                <span className={metrics.microTremorHz < 4 ? 'text-rose-700 font-bold' : 'text-blue-700 font-bold'}>
                  {metrics.microTremorHz} Hz
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mt-0.5">
                <div 
                  className={`h-full ${metrics.microTremorHz < 4 ? 'bg-rose-600' : 'bg-blue-600'}`} 
                  style={{ width: `${Math.min(100, (metrics.microTremorHz / 12) * 100)}%` }}
                />
              </div>
            </div>

            <div className="flex justify-between text-[11px] pt-1 border-t border-slate-200">
              <span className="text-slate-500">Jitter (Cycle-to-cycle):</span>
              <span className="text-slate-800 font-medium">{metrics.jitterPercent}%</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-500">Shimmer (Amplitude Var):</span>
              <span className="text-slate-800 font-medium">{metrics.shimmerPercent}%</span>
            </div>
          </div>
        </div>

        {/* Layer 3: Respiratory & Respiration Voids */}
        <div 
          onClick={() => {
            const isVoid = metrics.naturalBreathRatePerMin === 0;
            setSelectedTagInfo(getTagDetailInfo(
              isVoid ? 'SYNTHETIC PHONEMES' : 'CLEAN NATURAL', 
              'Glottal Respiration Sensor', 
              isVoid ? 92 : 12, 
              '20%'
            ));
          }}
          className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2.5 hover:border-blue-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono-code text-[11px] text-slate-800 font-bold uppercase flex items-center gap-1.5 whitespace-nowrap">
              <Wind className="w-3.5 h-3.5 text-blue-600" />
              RESPIRATORY GLOTTAL
            </span>
            <span className={`text-[9px] font-mono-code px-1.5 py-0.5 rounded border font-bold shadow-2xs whitespace-nowrap tracking-tight transition-transform group-hover:scale-105 ${
              metrics.naturalBreathRatePerMin === 0 
                ? 'bg-rose-100 border-rose-300 text-rose-800' 
                : 'bg-blue-50 border-blue-300 text-blue-800'
            }`}>
              {metrics.naturalBreathRatePerMin === 0 ? 'SYNTHETIC VOID ↗' : 'NATURAL AIR ↗'}
            </span>
          </div>

          <div className="space-y-1.5 text-xs font-mono-code">
            <div>
              <div className="flex justify-between text-slate-500 text-[11px] font-medium">
                <span>Breath Cycles Detected</span>
                <span className={metrics.naturalBreathRatePerMin === 0 ? 'text-rose-700 font-bold' : 'text-blue-700 font-bold'}>
                  {metrics.naturalBreathRatePerMin} / min
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mt-0.5">
                <div 
                  className={`h-full ${metrics.naturalBreathRatePerMin === 0 ? 'bg-rose-600' : 'bg-blue-600'}`} 
                  style={{ width: `${Math.min(100, (metrics.naturalBreathRatePerMin / 18) * 100)}%` }}
                />
              </div>
            </div>

            <div className="flex justify-between text-[11px] pt-1 border-t border-slate-200">
              <span className="text-slate-500">Glottal Closure Pulse:</span>
              <span className="text-slate-800 font-medium">{metrics.glottalPulseRegularity}%</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-500">Speaking Cadence:</span>
              <span className="text-slate-800 font-medium">{metrics.speechPaceWpm} WPM</span>
            </div>
          </div>
        </div>

        {/* Layer 4: Formant Fingerprint & Baseline Delta */}
        <div 
          onClick={() => {
            const isDivergent = metrics.enrolledDistanceCosine < 0.85;
            setSelectedTagInfo(getTagDetailInfo(
              isDivergent ? 'DIVERGENT EMBEDDING' : 'MATCH ENROLLED', 
              'Speaker Consistency', 
              isDivergent ? 84 : 14, 
              '25%'
            ));
          }}
          className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2.5 hover:border-blue-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono-code text-[11px] text-slate-800 font-bold uppercase flex items-center gap-1.5 whitespace-nowrap">
              <Fingerprint className="w-3.5 h-3.5 text-blue-600" />
              ENROLLED MATCH DELTA
            </span>
            <span className={`text-[9px] font-mono-code px-1.5 py-0.5 rounded border font-bold shadow-2xs whitespace-nowrap tracking-tight transition-transform group-hover:scale-105 ${
              metrics.enrolledDistanceCosine < 0.85 
                ? 'bg-rose-100 border-rose-300 text-rose-800' 
                : 'bg-blue-50 border-blue-300 text-blue-800'
            }`}>
              {(metrics.enrolledDistanceCosine * 100).toFixed(0)}% MATCH ↗
            </span>
          </div>

          <div className="space-y-1.5 text-xs font-mono-code">
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-500">Formant F1 (Vowel Height):</span>
              <span className={Math.abs(metrics.formantMatchF1 - enrolledProfile.baselineFormants[0]) > 40 ? 'text-rose-700 font-semibold' : 'text-slate-800'}>
                {metrics.formantMatchF1} Hz ({enrolledProfile.baselineFormants[0]} Hz)
              </span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-500">Formant F2 (Vocal Tract):</span>
              <span className={Math.abs(metrics.formantMatchF2 - enrolledProfile.baselineFormants[1]) > 80 ? 'text-rose-700 font-semibold' : 'text-slate-800'}>
                {metrics.formantMatchF2} Hz ({enrolledProfile.baselineFormants[1]} Hz)
              </span>
            </div>
            <div className="flex justify-between text-[11px] pt-1 border-t border-slate-200">
              <span className="text-slate-500">Formant F3 (Cavity):</span>
              <span className={Math.abs(metrics.formantMatchF3 - enrolledProfile.baselineFormants[2]) > 100 ? 'text-rose-700 font-semibold' : 'text-slate-800'}>
                {metrics.formantMatchF3} Hz ({enrolledProfile.baselineFormants[2]} Hz)
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Pop-up modal */}
      <TagDetailsModal
        isOpen={!!selectedTagInfo}
        onClose={() => setSelectedTagInfo(null)}
        tagInfo={selectedTagInfo}
      />

    </div>
  );
};
