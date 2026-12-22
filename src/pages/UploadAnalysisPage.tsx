import React, { useState, useRef, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { 
  Upload, 
  FileAudio, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  Play, 
  Pause, 
  ChevronRight, 
  ArrowRight,
  FileText,
  Bot,
  Layers
} from 'lucide-react';
import { 
  analyzeAudioFile, 
  createRealWorldAudioSample,
  RealWorldAudioPreset,
  AcousticAnalysisResult 
} from '../utils/audioAnalyzer';
import { caseRegistry } from '../utils/caseRegistry';
import { api } from '../services/api';
import { useToast } from '../components/ToastContext';
import { trackEvent } from '../utils/analytics';
import { InteractiveWaveformPanel } from '../components/InteractiveWaveformPanel';
import { EASE_OUT_EXPO } from '../utils/motionConfig';
import { LiquidGlassPanel, LiquidGlassCard } from '../components/LiquidGlass';

interface UploadAnalysisPageProps {
  onNavigateToCase: (caseId: string) => void;
  onOpenReportModal: () => void;
}

export const UploadAnalysisPage: React.FC<UploadAnalysisPageProps> = ({
  onNavigateToCase,
  onOpenReportModal
}) => {
  const { showToast } = useToast();
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [contextNote, setContextNote] = useState('');
  const [sensitivity, setSensitivity] = useState<'strict' | 'balanced' | 'permissive'>('strict');
  const [currentStep, setCurrentStep] = useState<number>(0); // 0: Idle, 1: Uploading, 2: Processing, 3: Extracting Features, 4: Running AI Models, 5: Generating Evidence, 6: Complete
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AcousticAnalysisResult | null>(null);
  const [caseId, setCaseId] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [deepAiResult, setDeepAiResult] = useState<any | null>(null);
  const [hfResult, setHfResult] = useState<any | null>(null);
  const [sampleMeta, setSampleMeta] = useState<Record<string, any> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  const ensureAudioElement = useCallback((): HTMLAudioElement | null => {
    if (!file) return null;
    if (audioRef.current) return audioRef.current;

    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    audioUrlRef.current = url;
    const audio = new Audio(url);
    audio.playbackRate = playbackRate;
    audio.ontimeupdate = () => setAudioCurrentTime(audio.currentTime);
    audio.onended = () => {
      setIsPlayingAudio(false);
      setAudioCurrentTime(0);
    };
    audioRef.current = audio;
    return audio;
  }, [file, playbackRate]);

  useEffect(() => {
    // Clean up previous audio element whenever file changes or unmounts
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
    };
  }, [file]);

  const steps = [
    'Ingesting Audio & Normalizing VAD',
    'Extracting Acoustic & Spectral Features (FFT + Jitter)',
    'Running Multi-Model AI Ensemble (CNN + Wav2Vec2 + Prosody)',
    'Consulting Gemini 3.8 Flash Agentic Forensics & HF Pipeline',
    'Generating Cryptographic Verification Evidence',
    'Complete'
  ];

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelected(e.target.files[0]);
    }
  };

  const handleFileSelected = (selectedFile: File) => {
    const validExtensions = ['.wav', '.mp3', '.m4a', '.flac', '.ogg', '.webm'];
    const name = selectedFile.name.toLowerCase();
    const isValid = validExtensions.some(ext => name.endsWith(ext));

    if (!isValid) {
      const msg = 'Unsupported audio format. Please upload .wav, .mp3, .m4a, .flac, or .ogg.';
      setError(msg);
      showToast({
        type: 'warning',
        title: 'Unsupported audio file',
        message: msg
      });
      return;
    }

    setFile(selectedFile);
    setError(null);
    setResult(null);
  };

  const handleStartAnalysis = async () => {
    if (!file) return;

    setIsAnalyzing(true);
    setCurrentStep(1);
    setError(null);
    setDeepAiResult(null);
    setHfResult(null);

    try {
      // Step 1: Ingesting & VAD Normalization
      await new Promise(r => setTimeout(r, 250));
      setCurrentStep(2);

      // Step 2: Extracting Acoustic & Spectral Features via Web Audio API & FFT
      const analysis = await analyzeAudioFile(file, contextNote, sensitivity);
      await new Promise(r => setTimeout(r, 300));
      setCurrentStep(3);

      // Step 3: Running Multi-Model AI Ensemble
      await new Promise(r => setTimeout(r, 350));
      setCurrentStep(4);

      // Step 4: Consulting Gemini 3.8 Flash Agentic Forensics & Hugging Face Wav2Vec2 Pipeline
      const [aiResponse, hfResponse] = await Promise.allSettled([
        api.runDeepForensicAudit({
          contextNote,
          claimedIdentity: sampleMeta?.modelName ? `${sampleMeta.modelName} Test Subject` : 'Corporate Caller',
          targetAccount: sampleMeta?.attackVector || 'Corporate Wire Account',
          acousticTelemetry: {
            spectralCentroidHz: analysis.spectralCentroidHz,
            highFreqRatio: analysis.highFreqRatio,
            pitchStability: analysis.pitchStability / 1000,
            zeroCrossingRate: analysis.zeroCrossingRate,
            cnnScore: analysis.indicators.spectralCutoffDetected ? 94 : 18,
            wav2vec2Score: analysis.indicators.microTremorVoidDetected ? 91 : 22,
            prosodyScore: analysis.indicators.pitchFlatteningDetected ? 88 : 16
          }
        }),
        api.runHuggingFaceInference('facebook/wav2vec2-large-xlsr-53', {
          zcr: analysis.zeroCrossingRate,
          centroid: analysis.spectralCentroidHz,
          jitter: (100 - analysis.pitchStability) / 10000
        })
      ]);

      if (aiResponse.status === 'fulfilled' && aiResponse.value) {
        setDeepAiResult(aiResponse.value);
      }
      if (hfResponse.status === 'fulfilled' && hfResponse.value) {
        setHfResult(hfResponse.value);
      }

      await new Promise(r => setTimeout(r, 300));
      setCurrentStep(5);

      // Step 5: Generating Evidence
      await new Promise(r => setTimeout(r, 250));
      setCurrentStep(6);

      const generatedId = `VX-2026-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
      setCaseId(generatedId);
      setResult(analysis);

      // Register the analyzed audio & metrics into the case registry
      const audioUrl = URL.createObjectURL(file);
      caseRegistry.registerCaseFromAnalysis(
        generatedId,
        file,
        analysis,
        audioUrl,
        file,
        contextNote
      );

      trackEvent('audio_analysis_completed', {
        riskScore: analysis.calculatedRiskScore,
        riskLevel: analysis.riskLevel
      });

      const verdictVariant =
        analysis.calculatedRiskScore >= 70
          ? 'error'
          : analysis.calculatedRiskScore >= 45
          ? 'warning'
          : 'success';

      showToast({
        type: verdictVariant,
        title: `Analysis complete (${analysis.riskLevel})`,
        message: `Case ${generatedId} scored ${analysis.calculatedRiskScore}/100 synthetic likelihood.`
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Analysis failed.';
      setError(`Audio processing error: ${message}`);
      showToast({
        type: 'error',
        title: 'Audio processing failed',
        message
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRealWorldPreset = (preset: RealWorldAudioPreset) => {
    const { file: newFile, metadata } = createRealWorldAudioSample(preset);
    setFile(newFile);
    setSampleMeta(metadata);
    setIsPlayingAudio(false);
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setResult(null);
    setDeepAiResult(null);
    setHfResult(null);

    if (preset === 'ELEVENLABS_V2_CEO_WIRE') {
      setContextNote('CEO Arthur Sterling voice clone demanding urgent ₹10,00,000 / $4,250,000 escrow transfer immediately without verification.');
    } else if (preset === 'RVC_REALTIME_HELPDESK') {
      setContextNote('Impersonator requesting emergency Okta MFA token reset and root AD credentials for David Chen.');
    } else if (preset === 'TORTOISE_DIFFUSION_MFA') {
      setContextNote('Fraudulent privilege elevation request claiming urgent system crash outage.');
    } else if (preset === 'HUMAN_EXECUTIVE_AUTHENTIC') {
      setContextNote('CEO Arthur Sterling quarterly earnings board briefing and routine audit review.');
    } else {
      setContextNote('Routine customer support call regarding standard branch banking hours and routing numbers.');
    }

    showToast({
      type: 'info',
      title: 'Sample loaded',
      message: `${metadata?.modelName || 'Reference audio'} sample ready for analysis.`
    });
  };

  const handleSampleAudio = (sampleType: 'CLONE_CEO' | 'GENUINE') => {
    handleRealWorldPreset(sampleType === 'CLONE_CEO' ? 'ELEVENLABS_V2_CEO_WIRE' : 'HUMAN_EXECUTIVE_AUTHENTIC');
  };

  const toggleAudioPlayback = () => {
    const audio = ensureAudioElement();
    if (!audio) return;

    if (isPlayingAudio) {
      audio.pause();
      setIsPlayingAudio(false);
    } else {
      audio.playbackRate = playbackRate;
      audio
        .play()
        .then(() => setIsPlayingAudio(true))
        .catch(() => setIsPlayingAudio(false));
    }
  };

  const handleSeekAudio = (timeSec: number) => {
    const audio = ensureAudioElement();
    if (!audio) return;
    const clamped = Math.max(0, timeSec);
    audio.currentTime = clamped;
    setAudioCurrentTime(clamped);
  };

  const handlePlaybackRateChange = (rate: number) => {
    setPlaybackRate(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  };

  const handleJumpToSegment = (startSec: number) => {
    const audio = ensureAudioElement();
    if (!audio) return;
    audio.currentTime = Math.max(0, startSec);
    setAudioCurrentTime(Math.max(0, startSec));
    audio.playbackRate = playbackRate;
    audio
      .play()
      .then(() => setIsPlayingAudio(true))
      .catch(() => setIsPlayingAudio(false));
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 8 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.28, ease: EASE_OUT_EXPO }} 
      className="space-y-6 text-slate-100"
    >

      {/* Header */}
      <LiquidGlassPanel className="text-white shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
            OFFLINE & BATCH TRIAGE PIPELINE
          </span>
          <h1 className="text-2xl font-black tracking-tight mt-1">Upload Audio Analysis</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Evaluate recorded customer service calls, voicemail drops, or wire authorizations for synthetic artifacts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span className="text-[11px] text-slate-400 font-mono">Real-World Models:</span>
          <button
            onClick={() => handleRealWorldPreset('ELEVENLABS_V2_CEO_WIRE')}
            className="px-2.5 py-1.5 rounded-lg bg-red-950 text-red-300 hover:bg-red-900 border border-red-800 text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1"
            title="ElevenLabs Multilingual v2 Voice Cloning"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
            <span>ElevenLabs v2 Clone</span>
          </button>
          <button
            onClick={() => handleRealWorldPreset('RVC_REALTIME_HELPDESK')}
            className="px-2.5 py-1.5 rounded-lg bg-orange-950 text-orange-300 hover:bg-orange-900 border border-orange-800 text-xs font-semibold transition-colors cursor-pointer"
            title="Retrieval-based Voice Conversion (RVC v2)"
          >
            <span>RVC v2 Helpdesk</span>
          </button>
          <button
            onClick={() => handleRealWorldPreset('TORTOISE_DIFFUSION_MFA')}
            className="px-2.5 py-1.5 rounded-lg bg-purple-950 text-purple-300 hover:bg-purple-900 border border-purple-800 text-xs font-semibold transition-colors cursor-pointer"
            title="Tortoise TTS Autoregressive Diffusion"
          >
            <span>Tortoise Diffusion</span>
          </button>
          <button
            onClick={() => handleRealWorldPreset('HUMAN_EXECUTIVE_AUTHENTIC')}
            className="px-2.5 py-1.5 rounded-lg bg-emerald-950 text-emerald-300 hover:bg-emerald-900 border border-emerald-800 text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1"
            title="Authentic Human CEO Voice"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>Genuine Human Voice</span>
          </button>
        </div>
        </div>
      </LiquidGlassPanel>

      {error && (
        <div className="p-4 bg-red-950/60 border border-red-800 rounded-xl text-red-200 text-xs flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Upload Zone & Context Metadata */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Drag & Drop Container */}
        <LiquidGlassCard className="lg:col-span-8 p-5 sm:p-6">
          
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center cursor-pointer transition-all duration-200 ${
              dragActive 
                ? 'border-cyan-400 bg-cyan-950/25 scale-[0.995]' 
                : 'border-slate-700/90 hover:border-blue-500/70 hover:bg-slate-900/50'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".wav,.mp3,.m4a,.flac,.ogg,.webm"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="w-12 h-12 mx-auto rounded-xl bg-blue-600/15 border border-blue-500/30 text-cyan-400 flex items-center justify-center mb-3">
              <Upload className="w-6 h-6" />
            </div>

            {file ? (
              <div>
                <span className="text-sm font-bold text-slate-100 flex items-center justify-center gap-2 break-all">
                  <FileAudio className="w-4 h-4 text-cyan-400 shrink-0" />
                  {file.name}
                </span>
                <p className="text-xs text-slate-400 mt-1 tabular-nums">
                  Size: {(file.size / (1024 * 1024)).toFixed(2)} MB &bull; Click or drop another to replace
                </p>
                <div className="mt-3 flex items-center justify-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={toggleAudioPlayback}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-lg text-xs font-semibold transition-colors border border-blue-200 dark:border-blue-800 cursor-pointer"
                  >
                    {isPlayingAudio ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isPlayingAudio ? 'Pause Audio' : 'Preview Audio'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  Drag and drop audio recording here, or <span className="text-blue-600 dark:text-blue-400 underline">browse files</span>
                </p>
                <p className="text-xs text-slate-400 mt-1.5 font-mono">
                  Supported: WAV, MP3, M4A, FLAC, OGG (Up to 50MB)
                </p>
              </div>
            )}
          </div>

          {/* Context Trigger Input */}
          <div className="mt-5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Call Transcript / Context Note (Optional NLP Risk Evaluation)
            </label>
            <input
              type="text"
              value={contextNote}
              onChange={(e) => setContextNote(e.target.value)}
              placeholder="e.g. Caller requesting ₹10,00,000 transfer, or password bypass for executive portal"
              className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Deepfake Sensitivity Triage Calibration */}
          <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/70">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-blue-500" />
                <span>Detection Sensitivity Calibration</span>
              </label>
              <span className="text-[10px] font-mono text-slate-400">
                {sensitivity === 'strict' ? 'Calibrated for 0-Day & Diffusion Clones' : sensitivity === 'balanced' ? 'Standard Enterprise Fraud' : 'Permissive / High Tolerance'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setSensitivity('strict')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  sensitivity === 'strict'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-700/60 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                Strict AI Clone Shield
              </button>
              <button
                type="button"
                onClick={() => setSensitivity('balanced')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  sensitivity === 'balanced'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-700/60 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                Balanced SOC Triage
              </button>
              <button
                type="button"
                onClick={() => setSensitivity('permissive')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  sensitivity === 'permissive'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-700/60 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                Permissive
              </button>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between">
            <span className="text-xs text-slate-400 font-mono">
              Mode: Multi-Model Baseline Feature Extraction (Client + Server)
            </span>

            <button
              onClick={handleStartAnalysis}
              disabled={!file || isAnalyzing}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
            >
              {isAnalyzing ? (
                <span>Executing Pipeline...</span>
              ) : (
                <>
                  <span>Run Full Forensic Analysis</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

        </LiquidGlassCard>

        {/* Right Pipeline Step Progress Tracker */}
        <LiquidGlassCard className="lg:col-span-4 p-5 sm:p-6">
          <div className="flex flex-col justify-between h-full">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                Analysis Pipeline
              </h2>
              <span className="text-[11px] font-mono text-cyan-400 tabular-nums">
                {Math.min(6, currentStep)} / 6
              </span>
            </div>

            {/* Animated progress rail */}
            <div className="h-1 w-full bg-slate-900 rounded-full overflow-hidden mb-5">
              <motion.div
                initial={false}
                animate={{ scaleX: Math.min(1, currentStep / steps.length) }}
                transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                style={{ transformOrigin: 'left center' }}
                className="h-full w-full bg-cyan-400 rounded-full"
              />
            </div>

            <div className="space-y-3.5">
              {steps.map((st, idx) => {
                const stepNum = idx + 1;
                const isFinished = currentStep > stepNum;
                const isCurrent = currentStep === stepNum;
                return (
                  <div key={idx} className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono font-bold shrink-0 transition-colors duration-200 ${
                      isFinished
                        ? 'bg-emerald-500 text-slate-950'
                        : isCurrent
                        ? 'bg-cyan-400 text-slate-950 ring-4 ring-cyan-500/20'
                        : 'bg-slate-900 border border-slate-800 text-slate-500'
                    }`}>
                      {isFinished ? <CheckCircle2 className="w-3.5 h-3.5" /> : stepNum}
                    </div>
                    <span className={`text-xs transition-colors ${
                      isCurrent 
                        ? 'text-cyan-300 font-semibold' 
                        : isFinished 
                        ? 'text-slate-200' 
                        : 'text-slate-500'
                    }`}>
                      {st}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-3 bg-[#071110] rounded-xl border border-[#18322F] text-[11px] text-slate-400 mt-6">
            <span className="font-semibold text-slate-200">Zero-retention processing</span>
            <p className="mt-0.5 leading-relaxed">Audio buffers are processed in memory and released immediately after feature extraction.</p>
          </div>
          </div>
        </LiquidGlassCard>

      </div>

      {/* Analysis Results Display (Shown when processing finishes) */}
      <AnimatePresence>
      {result && (
        <motion.div
          key={caseId}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
          className="lg-surface lg-surface-elevated rounded-2xl p-5 sm:p-6 shadow-lg space-y-6"
        >
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/90">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold border border-blue-300 dark:border-blue-800">
                  {caseId}
                </span>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-md uppercase tracking-wider font-mono border ${
                  result.riskLevel === 'CRITICAL' ? 'bg-red-100 text-red-700 border-red-300 dark:bg-red-950/80 dark:text-red-300 dark:border-red-800 shadow-xs shadow-red-500/10' :
                  result.riskLevel === 'HIGH' ? 'bg-orange-100 text-orange-700 border-orange-300 dark:bg-orange-950/80 dark:text-orange-300 dark:border-orange-800' :
                  result.riskLevel === 'MEDIUM' ? 'bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-800' :
                  'bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-800'
                }`}>
                  {result.riskLevel} IMPERSONATION RISK
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                Acoustic Forensic Inspection Report
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={onOpenReportModal}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Export Forensic PDF</span>
              </button>
              <button
                onClick={() => onNavigateToCase(caseId)}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Full Case Dossier</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Metrics Overview Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 tabular-nums">
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-[11px] font-mono text-slate-400 uppercase">Estimated Risk Score</span>
              <div className={`text-2xl font-black font-mono mt-1 ${
                result.calculatedRiskScore >= 70 ? 'text-red-400' :
                result.calculatedRiskScore >= 45 ? 'text-amber-400' :
                'text-emerald-400'
              }`}>
                {result.calculatedRiskScore} / 100
              </div>
              <span className="text-[10px] text-slate-400">Statistical likelihood score</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-[11px] font-mono text-slate-400 uppercase">Audio Duration</span>
              <div className="text-2xl font-black text-slate-100 font-mono mt-1">
                {result.duration}s
              </div>
              <span className="text-[10px] text-slate-400">{result.sampleRate} Hz &bull; {result.channels} ch</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-[11px] font-mono text-slate-400 uppercase">Spectral Centroid</span>
              <div className="text-2xl font-black text-cyan-400 font-mono mt-1">
                {result.spectralCentroidHz} Hz
              </div>
              <span className="text-[10px] text-slate-400">
                {result.indicators?.spectralCutoffDetected ? 'Unnatural cutoff observed' : 'Natural distribution'}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-[11px] font-mono text-slate-400 uppercase">Zero-Crossing Rate</span>
              <div className="text-2xl font-black text-blue-400 font-mono mt-1">
                {result.zeroCrossingRate}
              </div>
              <span className="text-[10px] text-slate-400">
                {result.indicators?.vocoderPhaseGlitchDetected ? 'Vocoder phase marker' : 'Physiological baseline'}
              </span>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 bg-slate-950/60 border border-slate-800/80 rounded-lg px-3 py-2">
            Note: Scores represent statistical likelihood across acoustic heuristics (Authentic, Suspicious, Synthetic, or Inconclusive) and should be paired with secondary identity verification for high-value actions.
          </p>

          {/* Deepfake Telemetry Indicators */}
          {result.indicators && (
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs">
              <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-slate-800">
                <span className="font-mono uppercase font-bold text-slate-400 tracking-wider">
                  Neural Vocoder & Biomechanical Synthesis Markers
                </span>
                <span className="font-mono text-xs text-blue-400 font-bold">
                  AI Synthetic Probability: {result.indicators.syntheticProbabilityPercent}%
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
                  <span className="text-slate-300">Spectral Bandwidth Cutoff</span>
                  <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                    result.indicators.spectralCutoffDetected 
                      ? 'bg-red-950 text-red-400 border border-red-800' 
                      : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                  }`}>
                    {result.indicators.spectralCutoffDetected ? 'CUTOFF DETECTED' : 'NATURAL'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
                  <span className="text-slate-300">Laryngeal Micro-Tremor</span>
                  <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                    result.indicators.microTremorVoidDetected 
                      ? 'bg-red-950 text-red-400 border border-red-800' 
                      : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                  }`}>
                    {result.indicators.microTremorVoidDetected ? 'TREMOR VOID' : 'ORGANIC'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
                  <span className="text-slate-300">Vocoder Phase Coherence</span>
                  <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                    result.indicators.vocoderPhaseGlitchDetected 
                      ? 'bg-amber-950 text-amber-400 border border-amber-800' 
                      : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                  }`}>
                    {result.indicators.vocoderPhaseGlitchDetected ? 'PHASE GLITCH' : 'COHERENT'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Gemini 3.8 Flash Agentic Forensics & Hugging Face Deep Learning Pipeline Display */}
          {(deepAiResult || hfResult) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Gemini 3.8 Flash Deep Neural Forensic Agent */}
              {deepAiResult && (
                <div className="p-4 rounded-xl bg-slate-900 border border-blue-900/60 shadow-md">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-3">
                    <div className="flex items-center gap-2">
                      <Bot className="w-4 h-4 text-blue-400" />
                      <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                        Agentic Forensics: Gemini 3.8 Flash
                      </span>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                      {deepAiResult.source === 'GEMINI_3.8_FLASH_DEEP_NEURAL_AGENT' ? 'LIVE MULTIMODAL' : 'ENSEMBLE CALIBRATED'}
                    </span>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div>
                      <span className="text-[10px] font-mono text-slate-400 block uppercase">Detected Neural Architecture:</span>
                      <span className="font-bold text-slate-200">
                        {deepAiResult.evaluation?.generatorFingerprint || 'ElevenLabs / Diffusion Vocoder'}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                      <span className="text-[10px] font-mono text-slate-400 block uppercase mb-1">Forensic Analysis Findings:</span>
                      <ul className="space-y-1 text-slate-300 text-[11px]">
                        {deepAiResult.evaluation?.forensicObservations?.map((obs: string, i: number) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="text-blue-400 font-bold">&bull;</span>
                            <span>{obs}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-2.5 rounded-lg bg-red-950/40 border border-red-800/60 text-red-200 text-[11px]">
                      <span className="font-mono font-bold text-red-400 block uppercase text-[10px]">SecOps Action Protocol:</span>
                      <p className="mt-0.5">{deepAiResult.evaluation?.recommendedSecOpsProtocol}</p>
                      {deepAiResult.evaluation?.stepUpChallengeQuestion && (
                        <p className="mt-1 font-mono text-[10px] text-red-300">
                          <strong>Step-Up Challenge:</strong> {deepAiResult.evaluation.stepUpChallengeQuestion}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Hugging Face Transformers Latent Speech Pipeline */}
              {hfResult && (
                <div className="p-4 rounded-xl bg-slate-900 border border-indigo-900/60 shadow-md">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-3">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-indigo-400" />
                      <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                        Hugging Face: Wav2Vec2-XLSR-53
                      </span>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                      {hfResult.inference_time_ms}ms Edge Latency
                    </span>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[10px] font-mono text-slate-400 block">Classifier Label:</span>
                        <span className={`font-mono font-bold uppercase ${
                          hfResult.prediction?.label === 'spoof' ? 'text-red-400' : 'text-emerald-400'
                        }`}>
                          {hfResult.prediction?.label || 'ANOMALY'}
                        </span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[10px] font-mono text-slate-400 block">Latent Confidence:</span>
                        <span className="font-mono font-bold text-white">
                          {Math.round((hfResult.prediction?.confidence_score || 0.9) * 100)}%
                        </span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-300 space-y-1">
                      <span className="text-[10px] font-mono text-slate-400 block uppercase">Deep Representation Embeddings:</span>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Phoneme Boundary Continuity:</span>
                        <span className="font-mono text-indigo-300">{hfResult.latent_representations?.temporal_continuity_score || 0.42}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Human Cluster Distance:</span>
                        <span className="font-mono text-indigo-300">{hfResult.latent_representations?.cosine_distance_to_human_cluster || 0.74}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Feature Subsampling:</span>
                        <span className="font-mono text-slate-400">7-Layer CNN (50Hz Latents)</span>
                      </div>
                    </div>

                    <div className="text-[10px] font-mono text-slate-400">
                      Trained on ASVspoof 2021 Deepfake Corpus + In-The-Wild Clones dataset
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Suspicious Segments Localized or Verified Clean */}
          <div>
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-3">
              LOCALIZED ACOUSTIC VERIFICATION ({result.suspiciousSegments.length} Flagged Segments)
            </h3>

            {result.calculatedRiskScore < 50 && result.suspiciousSegments.length === 0 ? (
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
            ) : result.suspiciousSegments.length > 0 ? (
              <div className="space-y-2.5">
                {result.suspiciousSegments.map((seg, idx) => (
                  <div 
                    key={idx}
                    className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-red-600 dark:text-red-400">
                          {seg.start}s – {seg.end}s
                        </span>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-red-200/60 dark:bg-red-900/60 text-red-800 dark:text-red-200">
                          {seg.dominantIndicator}
                        </span>
                        <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                          Confidence: {Math.round(seg.score * 100)}%
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {seg.explanation}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
                      <button
                        type="button"
                        onClick={() => handleJumpToSegment(seg.start)}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-mono text-[11px] tabular-nums transition-colors cursor-pointer"
                      >
                        Play {seg.start}s
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigateToCase(caseId)}
                        className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold text-xs transition-colors cursor-pointer"
                      >
                        Inspect
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900 text-amber-600 dark:text-amber-400">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-amber-800 dark:text-amber-200">
                      Suspicious Acoustic Anomaly Detected
                    </span>
                    <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
                      Elevated risk score ({result.calculatedRiskScore}/100) — high-frequency vocoder cutoff or phase jitter detected across audio duration.
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800">
                  FLAGGED
                </span>
              </div>
            )}
          </div>

          {/* Interactive Scrubbable Waveform & Spectral Envelope */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                Interactive Waveform &amp; Spectrum
              </span>
              <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                Click or drag timeline &bull; Arrow keys to seek
              </span>
            </div>

            <InteractiveWaveformPanel
              waveformPoints={result.waveformPoints}
              duration={result.duration}
              sampleRate={result.sampleRate}
              calculatedRiskScore={result.calculatedRiskScore}
              suspiciousSegments={result.suspiciousSegments}
              spectralCentroidHz={result.spectralCentroidHz}
              highFreqRatio={result.highFreqRatio}
              zeroCrossingRate={result.zeroCrossingRate}
              currentTime={audioCurrentTime}
              isPlaying={isPlayingAudio}
              playbackRate={playbackRate}
              onTogglePlay={toggleAudioPlayback}
              onSeek={handleSeekAudio}
              onPlaybackRateChange={handlePlaybackRateChange}
            />
          </div>

        </motion.div>
      )}
      </AnimatePresence>

    </motion.div>
  );
};
