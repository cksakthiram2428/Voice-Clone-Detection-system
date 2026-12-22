import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  FileText, 
  Flag, 
  Play, 
  Pause, 
  Volume2, 
  Cpu, 
  Activity, 
  Clock, 
  Radio, 
  FileAudio, 
  Lock,
  ChevronRight,
  Sparkles,
  Info,
  Layers,
  Sliders,
  ExternalLink
} from 'lucide-react';
import { caseRegistry, RegisteredCase } from '../utils/caseRegistry';
import { TagDetailsModal } from '../components/TagDetailsModal';
import { InteractiveModelTag } from '../components/InteractiveModelTag';
import { TagDetailInfo, getTagDetailInfo } from '../data/tagDetails';
import { motion } from 'motion/react';
import { CaseProfileSkeleton } from '../components/LoadingSkeletons';
import { useToast } from '../components/ToastContext';

interface CaseDetailsPageProps {
  caseId: string;
  onBack: () => void;
  onOpenReportModal: () => void;
  onNavigateToCopilot?: () => void;
  onNavigateToSpectrogram?: () => void;
}

export const CaseDetailsPage: React.FC<CaseDetailsPageProps> = ({ 
  caseId, 
  onBack,
  onOpenReportModal,
  onNavigateToCopilot,
  onNavigateToSpectrogram
}) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'MODELS' | 'EVIDENCE' | 'SPECTROGRAM'>('OVERVIEW');
  const [flaggedAsFalsePositive, setFlaggedAsFalsePositive] = useState(false);
  const [selectedTagInfo, setSelectedTagInfo] = useState<TagDetailInfo | null>(null);
  const [isLoadingCase, setIsLoadingCase] = useState(true);
  const { showToast } = useToast();

  // Dynamic Case Record from Central Registry
  const [caseData, setCaseData] = useState<RegisteredCase>(() => caseRegistry.getCase(caseId));

  // Audio Playback & Progress State
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setIsLoadingCase(true);
    const freshData = caseRegistry.getCase(caseId);
    setCaseData(freshData);
    setIsPlaying(false);
    setCurrentTime(0);
    const loadTimer = window.setTimeout(() => setIsLoadingCase(false), 260);

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    if (freshData.audioUrl) {
      const audio = new Audio(freshData.audioUrl);
      audio.ontimeupdate = () => {
        setCurrentTime(audio.currentTime);
      };
      audio.onended = () => {
        setIsPlaying(false);
        setCurrentTime(0);
      };
      audioRef.current = audio;
    } else {
      audioRef.current = null;
    }

    return () => {
      window.clearTimeout(loadTimer);
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [caseId]);

  // Audio Playback Handler
  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch(() => {
          setIsPlaying(false);
        });
      }
    } else {
      // Synthetic playback timer simulation if no raw audio file exists
      if (isPlaying) {
        setIsPlaying(false);
      } else {
        setIsPlaying(true);
      }
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && !audioRef.current) {
      interval = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= caseData.durationSeconds) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 0.5;
        });
      }, 500);
    }
    return () => clearInterval(interval);
  }, [isPlaying, caseData.durationSeconds]);

  const isSafe = caseData.overallRiskScore < 50 || caseData.riskLevel === 'SAFE';
  const isCritical = caseData.overallRiskScore >= 80 || caseData.riskLevel === 'CRITICAL';
  const isHigh = caseData.overallRiskScore >= 60 || caseData.riskLevel === 'HIGH';

  const formatSecs = (sec: number) => {
    const mins = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${mins}:${s}`;
  };

  if (isLoadingCase) {
    return <CaseProfileSkeleton />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >

      {/* Navigation & Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to History & Dashboard</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              const next = !flaggedAsFalsePositive;
              setFlaggedAsFalsePositive(next);
              showToast({
                type: next ? 'warning' : 'info',
                title: next ? 'Flagged as false positive' : 'False-positive flag removed',
                message: next
                  ? `Case ${caseData.id} queued for secondary model review.`
                  : `Case ${caseData.id} restored to standard status.`
              });
            }}
            className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-1.5 ${
              flaggedAsFalsePositive
                ? 'bg-amber-950/70 text-amber-300 border-amber-700'
                : 'bg-slate-900 text-slate-200 border-slate-700 hover:bg-slate-800'
            }`}
          >
            <Flag className="w-3.5 h-3.5" />
            <span>{flaggedAsFalsePositive ? 'Flagged for Review' : 'Report False Positive'}</span>
          </button>

          <button
            onClick={onOpenReportModal}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-blue-600/20 transition-all cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Generate Official Forensic Dossier</span>
          </button>
        </div>
      </div>

      {/* Real Case Hero Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30 font-bold">
                CASE #{caseData.id}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded font-mono font-bold uppercase border ${
                isCritical ? 'bg-red-500/20 text-red-400 border-red-500/40' :
                isHigh ? 'bg-orange-500/20 text-orange-400 border-orange-500/40' :
                isSafe ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' :
                'bg-amber-500/20 text-amber-400 border-amber-500/40'
              }`}>
                {caseData.riskLevel} {isSafe ? 'SPEECH PROFILE VERIFIED' : 'VOICE CLONE DETECTED'}
              </span>
              <span className="text-xs text-slate-400">{caseData.timestamp}</span>
            </div>

            <h1 className="text-2xl font-black tracking-tight text-white">
              {caseData.claimedIdentity}
            </h1>
            <p className="text-xs text-slate-300 mt-1 max-w-xl">
              Target Channel: <span className="text-blue-300 font-medium">{caseData.targetAccount}</span> &bull; Sample Rate: <span className="text-slate-200">{caseData.sampleRate}</span>
            </p>
          </div>

          <div className="flex items-center gap-5 shrink-0 bg-slate-800/80 p-4 rounded-xl border border-slate-700/80">
            <div className="text-center">
              <span className="text-[10px] font-mono uppercase text-slate-400">Ensemble Fusion</span>
              <div className={`text-3xl font-black font-mono ${
                isSafe ? 'text-emerald-400' : isCritical ? 'text-red-500' : 'text-amber-400'
              }`}>
                {caseData.overallRiskScore}
                <span className="text-xs text-slate-400 font-normal"> / 100</span>
              </div>
              <span className={`text-[10px] font-bold ${
                isSafe ? 'text-emerald-400' : 'text-red-400'
              }`}>
                {isSafe ? 'CLEAN HUMAN SPEECH' : 'HIGH CONFIDENCE'}
              </span>
            </div>

            <div className="h-10 w-px bg-slate-700" />

            <div className="text-left text-xs space-y-1">
              <div className="text-slate-400">Audio Duration: <span className="text-slate-200 font-mono">{caseData.duration}</span></div>
              <div className="text-slate-400">SecOps Status: <span className={`font-medium ${isSafe ? 'text-emerald-400' : 'text-red-400'}`}>{caseData.status}</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Forensic Navigation Tabs with smooth layoutId indicator */}
      <div className="flex items-center gap-1 border-b border-slate-800 pb-2 text-xs font-semibold overflow-x-auto" role="tablist" aria-label="Case detail sections">
        {[
          { id: 'OVERVIEW', label: 'Case Overview & Forensic Timeline' },
          { id: 'MODELS', label: 'Multi-Model Neural Breakdown' },
          { id: 'SPECTROGRAM', label: 'Spectrogram & Acoustic Formants' },
          { id: 'EVIDENCE', label: 'Evidentiary Explainability' }
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`relative px-3.5 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="case-tab-active-bg"
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-blue-600 shadow-xs"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-5">
          
          {/* Audio Player Card with Live Progress & Playback */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-blue-600" />
                <h3 className="text-xs font-mono font-bold uppercase text-slate-800 dark:text-slate-200">
                  Forensic Audio Reconstruction Player
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-500">Duration: {caseData.duration}</span>
            </div>

            {/* Visual Waveform Track with Dynamic Playback Progress */}
            <div className="h-24 bg-slate-950 rounded-xl p-3 flex items-end justify-between gap-1 relative overflow-hidden border border-slate-800">
              {Array.from({ length: 70 }, (_, i) => {
                const ratio = i / 70;
                const isPlayed = ratio <= (currentTime / Math.max(1, caseData.durationSeconds));
                const isFlaggedZone = !isSafe && ((i >= 20 && i <= 40) || (i >= 52 && i <= 60));
                const height = Math.floor(15 + Math.sin(i * 0.3) * 35 + (isFlaggedZone ? 25 : 10));
                
                return (
                  <div
                    key={i}
                    style={{ height: `${height}%` }}
                    className={`flex-1 rounded-2xs transition-all ${
                      isFlaggedZone 
                        ? 'bg-red-500 shadow-xs shadow-red-500/50' 
                        : isPlayed 
                        ? 'bg-blue-400' 
                        : 'bg-blue-900/60'
                    }`}
                  />
                );
              })}
            </div>

            {/* Play controls */}
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={togglePlay}
                  className="w-9 h-9 rounded-xl bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center transition-colors cursor-pointer shadow-xs"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
                  {formatSecs(currentTime)} / {formatSecs(caseData.durationSeconds)} {isPlaying && !isSafe ? '(Playing flagged anomaly section)' : ''}
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs font-mono text-slate-500">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-blue-500" /> Natural Voice</span>
                {!isSafe && (
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-red-500" /> Flagged Synthetic Clone</span>
                )}
              </div>
            </div>
          </div>

          {/* Suspicious Segments Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-4">
              SUSPICIOUS ACOUSTIC SEGMENTS LOCALIZATION ({caseData.suspiciousSegments.length} Flagged)
            </h3>

            {caseData.suspiciousSegments.length === 0 ? (
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-emerald-800 dark:text-emerald-200">
                      Clean Human Speech Profile Verified
                    </span>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">
                      No synthetic vocoder phase discontinuities, pitch flattening, or neural diffusion artifacts detected.
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800">
                  PASS
                </span>
              </div>
            ) : (
              <div className="space-y-3">
                {caseData.suspiciousSegments.map((seg, idx) => (
                  <div 
                    key={idx}
                    className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-red-600 dark:text-red-400 px-2 py-0.5 rounded bg-red-100 dark:bg-red-900/60">
                          {seg.start} &rarr; {seg.end} ({seg.duration})
                        </span>
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          {seg.anomalyType}
                        </span>
                        <span className="text-xs font-mono font-bold text-red-600 dark:text-red-400">
                          Risk Score: {Math.round(seg.score * 100)} / 100
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                        {seg.technicalDescription}
                      </p>
                    </div>

                    <button
                      onClick={() => setActiveTab('SPECTROGRAM')}
                      className="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold text-xs transition-colors cursor-pointer shrink-0"
                    >
                      View Spectrogram Window
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: MULTI-MODEL BREAKDOWN */}
      {activeTab === 'MODELS' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-xl bg-slate-900/40 border border-slate-800 text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <Info className="w-4 h-4 text-blue-400" />
              <span>Click any model tag badge or card button to open the forensic acoustic pop-up window & harmonic sandbox.</span>
            </div>
            <span className="text-[11px] font-mono text-blue-400 font-semibold">
              5 FUSED NEURAL LAYERS
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(Object.entries(caseData.models) as [string, { name: string; score: number; weight: string; status: string }][]).map(([key, model]) => {
              const tagInfo = getTagDetailInfo(model.status, model.name, model.score, model.weight);
              
              return (
                <div 
                  key={key} 
                  className="bg-white dark:bg-slate-900/90 p-5 rounded-2xl border border-slate-200 dark:border-slate-800/90 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between group"
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                          <Cpu className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          {model.name}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 block">
                          {tagInfo.acousticDomain}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700/60 font-semibold">
                        Weight: {model.weight}
                      </span>
                    </div>

                    {/* Score and Tag Badge */}
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-mono uppercase text-slate-400 block">Anomaly Intensity</span>
                        <div className="text-2xl font-black font-mono text-slate-900 dark:text-slate-100">
                          {model.score}%
                        </div>
                      </div>

                      {/* Interactive Tag with Glassmorphic Pill */}
                      <InteractiveModelTag 
                        tag={model.status}
                        modelName={model.name}
                        score={model.score}
                        weight={model.weight}
                        onTagClick={(info) => setSelectedTagInfo(info)}
                        size="md"
                      />
                    </div>

                    {/* Progress Bar */}
                    <div className="mt-3 w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all ${
                          model.score >= 80 ? 'bg-red-500' : model.score >= 60 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${model.score}%` }}
                      />
                    </div>

                    {/* Forensic Details Snippet */}
                    <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5 text-[11px]">
                      <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 font-mono">
                        <span>Frequency Band:</span>
                        <span className="text-slate-700 dark:text-slate-300 font-semibold">{tagInfo.frequencyRange}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 font-mono">
                        <span>Confidence:</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">{tagInfo.confidence}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Bottom Action */}
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setSelectedTagInfo(tagInfo)}
                      className="text-[11px] font-mono text-blue-600 dark:text-blue-400 hover:text-blue-500 font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Open Forensic Pop-up Window</span>
                    </button>
                    <span className="text-[10px] font-mono text-slate-400">
                      NIST SP 800-63B
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: SPECTROGRAM & ACOUSTIC FORMANTS */}
      {activeTab === 'SPECTROGRAM' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Acoustic Spectrogram: Mel-Frequency Filterbank Energy
              </h3>
              <p className="text-xs text-slate-500">
                Time (horizontal, 00:00 to {formatSecs(caseData.durationSeconds)}) vs. Frequency (vertical, 0 Hz to 8,000 Hz)
              </p>
            </div>
            <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded border ${
              isSafe 
                ? 'bg-emerald-950/70 text-emerald-300 border-emerald-800'
                : 'bg-red-950/70 text-red-300 border-red-800'
            }`}>
              {isSafe ? 'Continuous Natural Formant Dispersion' : 'Neural Vocoder Discontinuity Detected'}
            </span>
          </div>

          {/* Synthetic Spectrogram Visual Canvas */}
          <div className="h-56 w-full rounded-xl bg-slate-950 p-4 flex flex-col justify-between relative overflow-hidden border border-slate-800">
            {/* Frequency Markers */}
            <div className="absolute left-2 top-2 bottom-2 flex flex-col justify-between text-[9px] font-mono text-slate-500 pointer-events-none z-10">
              <span>8000 Hz</span>
              <span>6000 Hz</span>
              <span className={isSafe ? 'text-slate-500' : 'text-red-400 font-bold'}>
                {isSafe ? '4000 Hz' : '4000 Hz (CUTOFF)'}
              </span>
              <span>2000 Hz</span>
              <span>0 Hz</span>
            </div>

            {/* Heatmap Matrix Simulation */}
            <div className="ml-16 h-full grid grid-cols-24 gap-0.5">
              {Array.from({ length: 24 }, (_, col) => {
                const isFlaggedZone = !isSafe && (col >= 8 && col <= 16);
                return (
                  <div key={col} className="flex flex-col justify-between gap-0.5 h-full">
                    {Array.from({ length: 8 }, (_, row) => {
                      const intensity = isFlaggedZone && row < 3 ? 'bg-red-500/80' : 
                                       isFlaggedZone ? 'bg-amber-500/60' : 
                                       row > 5 ? 'bg-indigo-600/70' : 'bg-slate-800/40';
                      return (
                        <div 
                          key={row} 
                          className={`flex-1 rounded-2xs ${intensity} hover:opacity-80 transition-opacity`}
                        />
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Bounding box marker for anomaly */}
            {!isSafe && (
              <div 
                className="absolute border-2 border-red-500 bg-red-500/10 rounded-lg pointer-events-none"
                style={{ left: '42%', top: '15%', width: '30%', height: '50%' }}
              >
                <div className="text-[9px] font-mono font-bold text-red-300 bg-red-950 px-1.5 py-0.5 rounded absolute -top-5 left-1 border border-red-700">
                  UNNATURAL SPECTRAL HARMONICS
                </div>
              </div>
            )}
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <span className="font-bold text-slate-900 dark:text-slate-100">Forensic Analyst Interpretation: </span>
            {isSafe 
              ? 'Continuous biological vocal tract resonances detected with natural micro-tremor flutter and unconstrained high-frequency harmonic decay.' 
              : 'Natural human vocal tracts generate gradual formant roll-offs. In this recording, frequencies exhibit sharp quantization artifacts and phase jitter characteristic of a synthetic neural vocoder.'}
          </div>
        </div>
      )}

      {/* TAB 4: EVIDENCE & EXPLAINABILITY */}
      {activeTab === 'EVIDENCE' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Why this call was evaluated (Explainable AI Dossier)
            </h3>
          </div>

          <div className="space-y-3">
            {caseData.whyFlagged.map((item, idx) => (
              <div 
                key={idx} 
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex items-start gap-3"
              >
                <div className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 ${
                  isSafe 
                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400' 
                    : 'bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400'
                }`}>
                  {idx + 1}
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {item}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-mono text-slate-500">
            <span>Cryptographic Audio SHA-256: {caseData.audioHash.substring(0, 24)}...</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">Immutable Ledger Verified</span>
          </div>
        </div>
      )}

      {/* Forensic Tag Detail & Acoustic Harmonics Pop-up Modal Window */}
      <TagDetailsModal
        isOpen={!!selectedTagInfo}
        onClose={() => setSelectedTagInfo(null)}
        tagInfo={selectedTagInfo}
        onNavigateToCopilot={onNavigateToCopilot}
        onNavigateToSpectrogram={() => setActiveTab('SPECTROGRAM')}
      />

    </motion.div>
  );
};
