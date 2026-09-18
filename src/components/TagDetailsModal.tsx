import React, { useState, useEffect } from 'react';
import { 
  X, 
  Cpu, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  Activity, 
  Sliders, 
  Sparkles, 
  Copy, 
  Check, 
  ExternalLink, 
  Info,
  Waves,
  Lock,
  Layers,
  FileText
} from 'lucide-react';
import { TagDetailInfo } from '../data/tagDetails';

interface TagDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  tagInfo: TagDetailInfo | null;
  onNavigateToCopilot?: () => void;
  onNavigateToSpectrogram?: () => void;
}

export const TagDetailsModal: React.FC<TagDetailsModalProps> = ({
  isOpen,
  onClose,
  tagInfo,
  onNavigateToCopilot,
  onNavigateToSpectrogram
}) => {
  const [activeTab, setActiveTab] = useState<'PHYSICS' | 'HARMONICS' | 'METRICS' | 'MITIGATION'>('PHYSICS');
  const [copied, setCopied] = useState(false);
  const [selectedHarmonicIndex, setSelectedHarmonicIndex] = useState<number | null>(null);
  const [interactiveFreqBoost, setInteractiveFreqBoost] = useState<number>(0);

  // Close on ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !tagInfo) return null;

  const isCritical = tagInfo.severity === 'CRITICAL';
  const isHigh = tagInfo.severity === 'HIGH';
  const isSafe = tagInfo.severity === 'SAFE';

  const severityColor = isCritical 
    ? 'text-red-400 bg-red-950/80 border-red-800/80 shadow-red-900/30' 
    : isHigh 
    ? 'text-amber-400 bg-amber-950/80 border-amber-800/80 shadow-amber-900/30' 
    : isSafe 
    ? 'text-emerald-400 bg-emerald-950/80 border-emerald-800/80 shadow-emerald-900/30' 
    : 'text-blue-400 bg-blue-950/80 border-blue-800/80 shadow-blue-900/30';

  const glowClass = isCritical 
    ? 'shadow-[0_0_50px_rgba(239,68,68,0.18)]' 
    : isHigh 
    ? 'shadow-[0_0_50px_rgba(245,158,11,0.18)]' 
    : isSafe 
    ? 'shadow-[0_0_50px_rgba(16,185,129,0.18)]' 
    : 'shadow-[0_0_50px_rgba(59,130,246,0.18)]';

  const handleCopyTelemetry = () => {
    const json = JSON.stringify(tagInfo, null, 2);
    navigator.clipboard.writeText(json).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
      
      {/* Click outside backdrop */}
      <div 
        className="fixed inset-0" 
        onClick={onClose} 
      />

      {/* Main Glassy Modal Card */}
      <div 
        className={`relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-[#090d16]/95 backdrop-blur-2xl border border-slate-700/80 rounded-2xl ${glowClass} text-slate-100 overflow-hidden z-10 animate-in zoom-in-95 duration-250`}
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Modal Top Header Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-800/80 flex items-start justify-between gap-4 bg-slate-900/70 backdrop-blur-md">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-blue-400" />
                {tagInfo.modelName}
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800/80 text-slate-400 border border-slate-700/60">
                Weight: {tagInfo.weight || '25%'}
              </span>
              {tagInfo.score !== undefined && (
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                  tagInfo.score >= 70 ? 'bg-red-950/80 text-red-400 border border-red-800/60' :
                  tagInfo.score >= 40 ? 'bg-amber-950/80 text-amber-400 border border-amber-800/60' :
                  'bg-emerald-950/80 text-emerald-400 border border-emerald-800/60'
                }`}>
                  Anomaly Score: {tagInfo.score}%
                </span>
              )}
            </div>

            {/* Tag Badge & Headline */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-mono font-bold border backdrop-blur-md shadow-sm ${severityColor}`}>
                <span className={`w-2 h-2 rounded-full ${isCritical ? 'bg-red-400 animate-ping' : isHigh ? 'bg-amber-400 animate-pulse' : isSafe ? 'bg-emerald-400' : 'bg-blue-400'}`} />
                <span>{tagInfo.tag}</span>
              </div>
              <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">
                {tagInfo.headline}
              </h2>
            </div>
          </div>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 text-slate-400 hover:text-white transition-colors cursor-pointer shrink-0"
            title="Close Pop-up"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation Pill Bar */}
        <div className="px-4 sm:px-5 pt-3 pb-2 border-b border-slate-800/80 bg-slate-950/60 flex items-center gap-1.5 overflow-x-auto">
          <button
            onClick={() => setActiveTab('PHYSICS')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'PHYSICS'
                ? 'bg-blue-600/80 backdrop-blur-md text-white border border-blue-400/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            Acoustic Physics & Root Cause
          </button>

          <button
            onClick={() => setActiveTab('HARMONICS')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'HARMONICS'
                ? 'bg-blue-600/80 backdrop-blur-md text-white border border-blue-400/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Waves className="w-3.5 h-3.5" />
            Harmonic Spectrum Sandbox
          </button>

          <button
            onClick={() => setActiveTab('METRICS')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'METRICS'
                ? 'bg-blue-600/80 backdrop-blur-md text-white border border-blue-400/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Telemetry Matrix
          </button>

          <button
            onClick={() => setActiveTab('MITIGATION')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'MITIGATION'
                ? 'bg-blue-600/80 backdrop-blur-md text-white border border-blue-400/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            SecOps & NIST
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 max-h-[60vh] text-xs">

          {/* TAB 1: ACOUSTIC PHYSICS & ROOT CAUSE */}
          {activeTab === 'PHYSICS' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              
              {/* Overview Box */}
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800/90 space-y-2">
                <div className="flex items-center justify-between text-slate-400 font-mono text-[11px]">
                  <span>ACOUSTIC DOMAIN:</span>
                  <span className="text-blue-400 font-bold">{tagInfo.acousticDomain}</span>
                </div>
                <p className="text-slate-200 text-xs sm:text-sm leading-relaxed">
                  {tagInfo.physicsExplanation}
                </p>
              </div>

              {/* Mathematical & Frequency Parameters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1.5">
                  <span className="text-[10px] font-mono uppercase text-slate-400 block">Frequency Range Affected</span>
                  <div className="text-sm font-bold font-mono text-amber-300">
                    {tagInfo.frequencyRange}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Acoustic bandwidth where neural phase errors concentrate.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1.5">
                  <span className="text-[10px] font-mono uppercase text-slate-400 block">Mathematical Formula & Metric</span>
                  <div className="text-sm font-bold font-mono text-blue-300">
                    {tagInfo.mathematicalMetric}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Calculated quantitative deviation from natural mucosal wave baseline.
                  </p>
                </div>
              </div>

              {/* Architecture & Confidence Banner */}
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase block">Underlying Model Architecture</span>
                  <span className="font-semibold text-slate-200">{tagInfo.modelArchitecture || tagInfo.modelType}</span>
                </div>
                <div className="sm:text-right">
                  <span className="text-[10px] font-mono text-slate-400 uppercase block">Forensic Precision Tier</span>
                  <span className="font-mono font-bold text-emerald-400">{tagInfo.confidence}</span>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: HARMONICS & FORMANT VISUALIZER SANDBOX */}
          {activeTab === 'HARMONICS' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                    Spectral Harmonics: Natural Baseline vs Detected Waveform
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Click any frequency band below to inspect acoustic dispersion.
                  </p>
                </div>

                <div className="flex items-center gap-3 text-[11px] font-mono">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded bg-blue-500" />
                    <span className="text-slate-300">Human Baseline</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2.5 h-2.5 rounded ${isCritical ? 'bg-red-500' : isHigh ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                    <span className="text-slate-300">Current Sample</span>
                  </div>
                </div>
              </div>

              {/* Interactive Bar Comparison Chart */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
                <div className="space-y-3">
                  {tagInfo.spectralHarmonicsData.map((item, idx) => {
                    const sampleAdjusted = Math.min(100, Math.max(0, item.sampleEnergy + interactiveFreqBoost));
                    const isSelected = selectedHarmonicIndex === idx;

                    return (
                      <div 
                        key={idx}
                        onClick={() => setSelectedHarmonicIndex(isSelected ? null : idx)}
                        className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                          isSelected 
                            ? 'bg-slate-900 border-blue-500/80 shadow-md' 
                            : 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-900/80 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex justify-between items-center text-[11px] font-mono mb-1.5">
                          <span className="font-bold text-slate-200">{item.freq}</span>
                          <div className="flex items-center gap-3">
                            <span className="text-blue-400">Ref: {item.baselineEnergy}%</span>
                            <span className={isCritical ? 'text-red-400 font-bold' : isHigh ? 'text-amber-400 font-bold' : 'text-emerald-400'}>
                              Sample: {sampleAdjusted}%
                            </span>
                          </div>
                        </div>

                        {/* Dual Energy Bars */}
                        <div className="space-y-1">
                          {/* Baseline Energy */}
                          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-blue-500/80 rounded-full" 
                              style={{ width: `${item.baselineEnergy}%` }}
                            />
                          </div>
                          {/* Current Sample Energy */}
                          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all ${
                                isCritical ? 'bg-red-500' : isHigh ? 'bg-amber-500' : 'bg-emerald-500'
                              }`} 
                              style={{ width: `${sampleAdjusted}%` }}
                            />
                          </div>
                        </div>

                        {isSelected && (
                          <div className="mt-2.5 pt-2 border-t border-slate-800 text-[11px] text-slate-300 flex items-center justify-between">
                            <span>{item.description}</span>
                            <span className="font-mono font-bold text-blue-400">
                              Delta: {sampleAdjusted - item.baselineEnergy > 0 ? `+${sampleAdjusted - item.baselineEnergy}%` : `${sampleAdjusted - item.baselineEnergy}%`}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Interactive Slider for Sensitivity Simulation */}
                <div className="pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px]">
                  <div className="flex items-center gap-2 text-slate-400">
                    <Sliders className="w-3.5 h-3.5 text-blue-400" />
                    <span>Live Anomaly Threshold Stress Test:</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input 
                      type="range" 
                      min="-20" 
                      max="20" 
                      value={interactiveFreqBoost}
                      onChange={(e) => setInteractiveFreqBoost(Number(e.target.value))}
                      className="w-32 accent-blue-500 cursor-pointer"
                    />
                    <span className="font-mono text-slate-300 w-12 text-right">
                      {interactiveFreqBoost > 0 ? `+${interactiveFreqBoost}%` : `${interactiveFreqBoost}%`}
                    </span>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: TELEMETRY MATRIX & KEY INDICATORS */}
          {activeTab === 'METRICS' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {tagInfo.keyIndicators.map((ind, i) => (
                  <div 
                    key={i}
                    className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800/90 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono text-slate-400">{ind.label}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        ind.status === 'bad' ? 'bg-red-950 text-red-400 border border-red-800/80' :
                        ind.status === 'warn' ? 'bg-amber-950 text-amber-400 border border-amber-800/80' :
                        'bg-emerald-950 text-emerald-400 border border-emerald-800/80'
                      }`}>
                        {ind.value}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      {ind.description}
                    </p>
                  </div>
                ))}
              </div>

              {/* Benchmark Summary Card */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                <span className="text-[10px] font-mono uppercase text-slate-400 block tracking-wider">
                  Baseline Benchmark Variance:
                </span>
                <div className="grid grid-cols-3 gap-2 text-center pt-1 font-mono">
                  <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                    <span className="text-[10px] text-slate-500 block">Natural Baseline</span>
                    <span className="text-xs font-bold text-slate-300">{tagInfo.benchmarkComparison.naturalBaseline}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                    <span className="text-[10px] text-slate-500 block">Observed Sample</span>
                    <span className="text-xs font-bold text-amber-300">{tagInfo.benchmarkComparison.detectedSample}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                    <span className="text-[10px] text-slate-500 block">Net Deviation</span>
                    <span className="text-xs font-bold text-blue-400">{tagInfo.benchmarkComparison.delta}</span>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 4: SECOPS & NIST COMPLIANCE */}
          {activeTab === 'MITIGATION' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              
              {/* NIST Compliance Standard */}
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-blue-400 font-mono text-xs font-bold">
                  <ShieldAlert className="w-4 h-4" />
                  <span>NIST SP 800-63B PROTOCOL</span>
                </div>
                <p className="text-slate-200 text-xs leading-relaxed">
                  {tagInfo.nistCompliance}
                </p>
              </div>

              {/* Recommended Operational Action */}
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-amber-400 font-mono text-xs font-bold">
                  <AlertTriangle className="w-4 h-4" />
                  <span>MANDATED SECOPS PROTOCOL</span>
                </div>
                <p className="text-slate-200 text-xs leading-relaxed">
                  {tagInfo.recommendedAction}
                </p>
              </div>

              {/* Action checklist */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-[11px]">
                <div className="font-mono text-slate-400 font-bold uppercase">Automated Countermeasure Checklist:</div>
                <div className="space-y-1.5 text-slate-300">
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Telemetry logged in zero-disk memory audit vault with SHA256 integrity hash</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Step-Up challenge channel verified available (SMS, Push, FIDO2)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Caller voiceprint embedding isolated for post-incident threat intelligence</span>
                  </div>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Modal Bottom Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-slate-800/80 bg-slate-900/70 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyTelemetry}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied Telemetry JSON' : 'Export JSON'}</span>
            </button>

            {onNavigateToSpectrogram && (
              <button
                onClick={() => {
                  onClose();
                  onNavigateToSpectrogram();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <Waves className="w-3.5 h-3.5 text-blue-400" />
                <span className="hidden sm:inline">Spectrogram Window</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {onNavigateToCopilot && (
              <button
                onClick={() => {
                  onClose();
                  onNavigateToCopilot();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600/80 hover:bg-blue-500/80 border border-blue-400/40 text-white font-semibold shadow-sm transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ask AI Copilot</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
