import React, { useState, useEffect, useRef } from 'react';
import { 
  Activity, 
  Cpu, 
  Layers, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  Globe2, 
  Lock, 
  FileText, 
  Share2, 
  Radio, 
  CheckCircle2, 
  Mic, 
  Play, 
  Pause, 
  Sliders, 
  Sparkles, 
  Send, 
  Code2, 
  Terminal, 
  ChevronRight, 
  Info,
  Check,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { CallScenario } from '../types';

interface UniqueFeaturesShowcaseProps {
  scenario: CallScenario;
  onOpenReportModal: () => void;
  onSelectScenarioById?: (id: string) => void;
  currentRiskScore?: number;
}

export const UniqueFeaturesShowcase: React.FC<UniqueFeaturesShowcaseProps> = ({
  scenario,
  onOpenReportModal,
  onSelectScenarioById,
  currentRiskScore = 91
}) => {
  // Feature 1: Real-Time Sliding Window state
  const [slidingWindowSec, setSlidingWindowSec] = useState<number>(3);
  const [isLiveSimRunning, setIsLiveSimRunning] = useState<boolean>(true);
  const [liveLatencyMs, setLiveLatencyMs] = useState<number>(14);

  // Feature 2: Multi-Model Ensemble weights
  const [cnnWeight, setCnnWeight] = useState<number>(35);
  const [wav2vecWeight, setWav2vecWeight] = useState<number>(40);
  const [prosodyWeight, setProsodyWeight] = useState<number>(25);

  // Feature 3: Suspicious Segment Localization active segment
  const [activeSegmentInterval, setActiveSegmentInterval] = useState<string>('00:15 - 00:30');

  // Feature 5: Context-Aware semantic test input
  const [contextInputText, setContextInputText] = useState<string>('Please transfer ₹10,00,000 immediately.');
  const [detectedContextThreat, setDetectedContextThreat] = useState<{ isThreat: boolean; label: string; confidence: number }>({
    isThreat: true,
    label: 'HIGH RISK DETECTED: Verify caller before approving this transaction.',
    confidence: 96
  });

  // Feature 6: Multilingual active language
  const [activeIndianLang, setActiveIndianLang] = useState<'tamil' | 'hindi' | 'malayalam' | 'english'>('tamil');
  const [channelNoiseType, setChannelNoiseType] = useState<'clean' | 'voip' | 'gsm' | 'street'>('gsm');

  // Feature 7: Privacy Preserving mode
  const [isZeroRetentionActive, setIsZeroRetentionActive] = useState<boolean>(true);

  // Feature 9: Easy Integration Active tab
  const [integrationTab, setIntegrationTab] = useState<'rest' | 'websocket' | 'webhook'>('rest');
  const [webhookSent, setWebhookSent] = useState<boolean>(false);

  // Recompute context alert when contextInputText changes
  const evaluateContextText = (text: string) => {
    setContextInputText(text);
    const lower = text.toLowerCase();
    const sensitiveKeywords = ['transfer', 'wire', '₹', 'rupees', 'dollar', '$', 'mfa', 'otp', 'bypass', 'immediately', 'urgent', 'account', 'password'];
    const matches = sensitiveKeywords.filter(k => lower.includes(k));
    
    if (matches.length >= 2 || lower.includes('10,00,000') || lower.includes('wire') || lower.includes('transfer')) {
      setDetectedContextThreat({
        isThreat: true,
        label: 'HIGH RISK DETECTED: Verify caller before approving this transaction.',
        confidence: Math.min(99, 82 + matches.length * 4)
      });
    } else {
      setDetectedContextThreat({
        isThreat: false,
        label: 'LOW CONTEXTUAL RISK: Routine conversational request.',
        confidence: 18
      });
    }
  };

  // Compute multi-model ensemble fusion score
  const computedFusionScore = Math.round((94 * cnnWeight + 88 * wav2vecWeight + 92 * prosodyWeight) / (cnnWeight + wav2vecWeight + prosodyWeight));

  return (
    <div className="w-full space-y-6 animate-fade-in text-slate-900">
      
      {/* Header Banner matching poster */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-5 sm:p-6 rounded-2xl shadow-lg border border-blue-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-mono font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>AI VOCAL SENTINEL ARCHITECTURE</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight uppercase font-sans text-white">
            UNIQUE FEATURES
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl font-sans">
            Comprehensive real-time acoustic, deep neural speech, and contextual defense stack against generative AI voice clones.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onOpenReportModal}
            className="min-h-[44px] px-4 py-2 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-mono text-xs font-bold rounded-xl flex items-center gap-2 shadow-md transition-all active:scale-95"
          >
            <FileText className="w-4 h-4" />
            <span>Generate Forensic Report</span>
          </button>
        </div>
      </div>

      {/* 9 Unique Features 3x3 Grid (Responsive 1 col mobile, 2 cols tablet, 3 cols desktop) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        
        {/* ========================================================= */}
        {/* FEATURE 1: Real-Time Voice Clone Detection */}
        {/* ========================================================= */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-6 h-6 rounded-md bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                1
              </span>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 font-sans">
                Real-Time Voice Clone Detection
              </h2>
            </div>

            {/* Visual Graphic: Live Audio wave -> 91 HIGH RISK */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 my-3 flex items-center justify-around gap-2">
              <div className="flex flex-col items-center">
                {/* Simulated Green Waveform */}
                <div className="flex items-center gap-0.5 h-10 px-2">
                  {[12, 28, 40, 22, 34, 16, 38, 44, 26, 18, 32, 42, 24, 14, 30].map((h, idx) => (
                    <div
                      key={idx}
                      className="w-1 bg-emerald-500 rounded-full transition-all duration-300"
                      style={{ 
                        height: isLiveSimRunning ? `${Math.max(6, (h * (idx % 2 === 0 ? 1 : 0.8)))}%` : '20%',
                        opacity: 0.85
                      }}
                    />
                  ))}
                </div>
                <span className="text-[10px] font-mono font-bold text-slate-600 mt-1">Live Audio</span>
              </div>

              <div className="text-slate-400 font-mono text-base font-bold">➔</div>

              {/* Red Ring Score: 91 HIGH RISK */}
              <div className="flex flex-col items-center">
                <div className="w-14 h-14 rounded-full border-4 border-rose-500 flex flex-col items-center justify-center bg-rose-50/50 shadow-xs">
                  <span className="text-lg font-extrabold text-rose-600 font-mono leading-none">91</span>
                </div>
                <span className="text-[9px] font-mono font-extrabold text-rose-600 mt-1 tracking-wider">HIGH RISK</span>
              </div>
            </div>

            {/* Interactive Control */}
            <div className="p-2.5 rounded-lg bg-blue-50/70 border border-blue-100 text-xs font-mono space-y-2 mb-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-600 font-medium">Sliding Window:</span>
                <span className="font-bold text-blue-700">{slidingWindowSec} seconds ({liveLatencyMs}ms latency)</span>
              </div>
              <div className="flex gap-1">
                {[2, 3, 4, 5].map(s => (
                  <button
                    key={s}
                    onClick={() => {
                      setSlidingWindowSec(s);
                      setLiveLatencyMs(s === 2 ? 11 : s === 3 ? 14 : s === 4 ? 18 : 22);
                    }}
                    className={`flex-1 py-1 rounded text-[10px] font-bold transition-all ${
                      slidingWindowSec === s 
                        ? 'bg-blue-600 text-white shadow-2xs' 
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {s}s
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-600 font-sans mt-2 pt-2 border-t border-slate-100 leading-relaxed">
            Analyzes live voice in 2–5 sec windows and provides instant risk score with minimal latency.
          </p>
        </div>

        {/* ========================================================= */}
        {/* FEATURE 2: Multi-Model AI Ensemble */}
        {/* ========================================================= */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-6 h-6 rounded-md bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                2
              </span>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 font-sans">
                Multi-Model AI Ensemble
              </h2>
            </div>

            {/* Visual Graphic: 3 Model boxes -> Fusion Layer */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 my-3 space-y-2">
              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="p-1.5 rounded-lg border border-purple-300 bg-purple-50 text-purple-900 text-[10px] font-mono font-bold flex flex-col justify-center">
                  <span>Spectrogram</span>
                  <span>CNN</span>
                  <span className="text-[9px] text-purple-700 mt-0.5">94% Synt</span>
                </div>
                <div className="p-1.5 rounded-lg border border-blue-300 bg-blue-50 text-blue-900 text-[10px] font-mono font-bold flex flex-col justify-center">
                  <span>Wav2Vec2</span>
                  <span>Model</span>
                  <span className="text-[9px] text-blue-700 mt-0.5">88% Diff</span>
                </div>
                <div className="p-1.5 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-900 text-[10px] font-mono font-bold flex flex-col justify-center">
                  <span>Prosody</span>
                  <span>Model</span>
                  <span className="text-[9px] text-emerald-700 mt-0.5">92% Flat</span>
                </div>
              </div>

              <div className="flex justify-center text-slate-400 font-mono text-xs font-bold">
                ↓ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ↓ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ↓
              </div>

              {/* Fusion Layer */}
              <div className="p-2 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-center font-mono text-xs font-bold flex items-center justify-between px-3">
                <span>Fusion Layer</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-200 text-amber-900">
                  {computedFusionScore}% Confidence
                </span>
              </div>
            </div>

            {/* Interactive Weight Slider */}
            <div className="p-2.5 rounded-lg bg-slate-100 text-[11px] font-mono space-y-1.5">
              <div className="flex justify-between text-slate-600">
                <span>Ensemble Ensemble Weights:</span>
                <span className="font-bold text-slate-800">CNN {cnnWeight}% · W2V {wav2vecWeight}% · Pros {prosodyWeight}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="60"
                value={cnnWeight}
                onChange={(e) => setCnnWeight(Number(e.target.value))}
                className="w-full accent-blue-600 h-1.5 bg-slate-300 rounded cursor-pointer"
              />
            </div>
          </div>

          <p className="text-xs text-slate-600 font-sans mt-2 pt-2 border-t border-slate-100 leading-relaxed">
            Combines spectral, deep speech and prosodic evidence for highly accurate detection.
          </p>
        </div>

        {/* ========================================================= */}
        {/* FEATURE 3: Suspicious Segment Localization */}
        {/* ========================================================= */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-6 h-6 rounded-md bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                3
              </span>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 font-sans">
                Suspicious Segment Localization
              </h2>
            </div>

            {/* Visual Graphic: Waveform with 00:00, 00:15, 00:30, 00:45 and red highlighted box */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 my-3">
              <div className="relative h-12 flex items-center">
                {/* Waveform line */}
                <div className="w-full h-8 flex items-center gap-0.5 justify-between px-1">
                  {[10, 16, 22, 14, 28, 38, 48, 42, 50, 46, 36, 24, 18, 22, 30, 12, 18, 26, 14].map((h, i) => {
                    const isInHighlight = i >= 4 && i <= 10;
                    return (
                      <div
                        key={i}
                        className={`w-1 rounded-full transition-colors ${
                          isInHighlight ? 'bg-rose-500' : 'bg-blue-400'
                        }`}
                        style={{ height: `${h}%` }}
                      />
                    );
                  })}
                </div>

                {/* Red highlight overlay box (00:15 - 00:30) */}
                <div className="absolute left-[24%] right-[44%] inset-y-0 border-2 border-rose-400 bg-rose-500/15 rounded-md pointer-events-none flex items-center justify-center">
                  <span className="text-[8px] font-mono font-bold text-rose-700 bg-white/90 px-1 rounded shadow-2xs">
                    FLAGGED
                  </span>
                </div>
              </div>

              {/* Time axis */}
              <div className="flex justify-between text-[9px] font-mono text-slate-500 pt-1 border-t border-slate-200 mt-1">
                <span>00:00</span>
                <span className="font-bold text-rose-600">00:15</span>
                <span className="font-bold text-rose-600">00:30</span>
                <span>00:45</span>
              </div>
            </div>

            {/* Interactive Selector */}
            <div className="flex gap-1.5">
              {['00:15 - 00:30', '00:17 - 00:24', '00:41 - 00:48'].map((intv) => (
                <button
                  key={intv}
                  onClick={() => setActiveSegmentInterval(intv)}
                  className={`flex-1 py-1 px-1.5 rounded-lg text-[10px] font-mono font-bold border transition-all ${
                    activeSegmentInterval === intv
                      ? 'bg-rose-50 border-rose-400 text-rose-700 ring-1 ring-rose-300'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {intv}
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs text-slate-600 font-sans mt-2 pt-2 border-t border-slate-100 leading-relaxed">
            Highlights exact time intervals where synthetic patterns are detected for easy investigation.
          </p>
        </div>

        {/* ========================================================= */}
        {/* FEATURE 4: Impersonation Risk Scoring */}
        {/* ========================================================= */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-6 h-6 rounded-md bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                4
              </span>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 font-sans">
                Impersonation Risk Scoring
              </h2>
            </div>

            {/* Visual Graphic: Arc Gauge with 87/100 + 5 Factors */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 my-3 flex flex-col sm:flex-row items-center gap-3">
              {/* Gauge Graphic */}
              <div className="flex flex-col items-center justify-center shrink-0">
                <div className="relative w-24 h-14 flex items-end justify-center">
                  <svg className="w-24 h-14 overflow-visible" viewBox="0 0 100 55">
                    <path
                      d="M 10 50 A 40 40 0 0 1 90 50"
                      fill="none"
                      stroke="#e2e8f0"
                      strokeWidth="9"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 10 50 A 40 40 0 0 1 90 50"
                      fill="none"
                      stroke="url(#rainbow-grad)"
                      strokeWidth="9"
                      strokeDasharray="126"
                      strokeDashoffset="24"
                      strokeLinecap="round"
                    />
                    <defs>
                      <linearGradient id="rainbow-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="40%" stopColor="#f59e0b" />
                        <stop offset="80%" stopColor="#f97316" />
                        <stop offset="100%" stopColor="#ef4444" />
                      </linearGradient>
                    </defs>
                    {/* Gauge needle pointing towards 87 */}
                    <line x1="50" y1="50" x2="78" y2="24" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
                    <circle cx="50" cy="50" r="4" fill="#0f172a" />
                  </svg>
                </div>
                <div className="text-center mt-1">
                  <span className="text-base font-extrabold text-slate-900 font-mono">87</span>
                  <span className="text-xs text-slate-500 font-mono"> / 100</span>
                  <div className="text-[9px] font-mono font-bold text-slate-700 tracking-wider">RISK SCORE</div>
                </div>
              </div>

              {/* 5 Factors */}
              <div className="space-y-1 text-[10px] font-mono flex-1 w-full">
                <div className="flex items-center justify-between p-1 rounded bg-white border border-slate-200">
                  <span className="flex items-center gap-1.5 text-slate-700">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    Synthetic Probability
                  </span>
                  <span className="font-bold text-rose-600">94%</span>
                </div>
                <div className="flex items-center justify-between p-1 rounded bg-white border border-slate-200">
                  <span className="flex items-center gap-1.5 text-slate-700">
                    <span className="w-2 h-2 rounded-full bg-amber-600" />
                    Speaker Inconsistency
                  </span>
                  <span className="font-bold text-amber-600">88%</span>
                </div>
                <div className="flex items-center justify-between p-1 rounded bg-white border border-slate-200">
                  <span className="flex items-center gap-1.5 text-slate-700">
                    <span className="w-2 h-2 rounded-full bg-slate-500" />
                    Audio Anomalies
                  </span>
                  <span className="font-bold text-slate-800">91%</span>
                </div>
                <div className="flex items-center justify-between p-1 rounded bg-white border border-slate-200">
                  <span className="flex items-center gap-1.5 text-slate-700">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Temporal Evidence
                  </span>
                  <span className="font-bold text-emerald-600">82%</span>
                </div>
                <div className="flex items-center justify-between p-1 rounded bg-white border border-slate-200">
                  <span className="flex items-center gap-1.5 text-slate-700">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    Contextual Risk
                  </span>
                  <span className="font-bold text-blue-600">80%</span>
                </div>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-600 font-sans mt-2 pt-2 border-t border-slate-100 leading-relaxed">
            Generates an actionable risk score using multiple factors and conversation context.
          </p>
        </div>

        {/* ========================================================= */}
        {/* FEATURE 5: Context-Aware Alerts */}
        {/* ========================================================= */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-6 h-6 rounded-md bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                5
              </span>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 font-sans">
                Context-Aware Alerts
              </h2>
            </div>

            {/* Visual Graphic: User speech bubble + Alert banner */}
            <div className="space-y-2.5 my-3">
              {/* User Dialogue Bubble */}
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-100 border border-slate-200">
                <div className="w-7 h-7 rounded-full bg-slate-400 text-white flex items-center justify-center font-mono text-xs font-bold shrink-0">
                  👤
                </div>
                <p className="text-xs font-medium text-slate-800 font-sans">
                  "{contextInputText}"
                </p>
              </div>

              {/* High Risk Alert Banner */}
              <div className={`p-2.5 rounded-xl border flex items-start gap-2 ${
                detectedContextThreat.isThreat 
                  ? 'bg-rose-50 border-rose-200 text-rose-900' 
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}>
                <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${detectedContextThreat.isThreat ? 'text-rose-600' : 'text-emerald-600'}`} />
                <div className="text-xs font-sans">
                  <div className="font-bold uppercase font-mono text-[11px]">
                    {detectedContextThreat.isThreat ? 'HIGH RISK DETECTED' : 'STANDARD CONVERSATION'}
                  </div>
                  <div className="text-[11px] text-slate-700 mt-0.5">
                    {detectedContextThreat.label}
                  </div>
                </div>
              </div>
            </div>

            {/* Preset Test Prompts */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[10px] font-mono text-slate-500 block">Test Sensitive Triggers:</span>
              <div className="flex flex-wrap gap-1">
                <button
                  onClick={() => evaluateContextText('Please transfer ₹10,00,000 immediately.')}
                  className="text-[10px] font-mono px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200"
                >
                  ₹10,00,000 Transfer
                </button>
                <button
                  onClick={() => evaluateContextText('Wire $4.25M to offshore account immediately without delay.')}
                  className="text-[10px] font-mono px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200"
                >
                  $4.25M Wire
                </button>
                <button
                  onClick={() => evaluateContextText('Just checking our routine meeting time for tomorrow.')}
                  className="text-[10px] font-mono px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200"
                >
                  Routine Meeting
                </button>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-600 font-sans mt-2 pt-2 border-t border-slate-100 leading-relaxed">
            Understands sensitive actions in the conversation and raises intelligent security alerts.
          </p>
        </div>

        {/* ========================================================= */}
        {/* FEATURE 6: Multilingual & Accent Robust */}
        {/* ========================================================= */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-6 h-6 rounded-md bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                6
              </span>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 font-sans">
                Multilingual & Accent Robust
              </h2>
            </div>

            {/* Visual Graphic: Globe with Indian Language Bubbles */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 my-3 relative flex items-center justify-center min-h-[120px]">
              {/* Central wireframe globe */}
              <div className="w-16 h-16 rounded-full border-2 border-blue-400/50 bg-blue-50/50 flex items-center justify-center shadow-inner relative">
                <Globe2 className="w-10 h-10 text-blue-600 animate-spin-slow opacity-85" />
              </div>

              {/* Language Pills surrounding globe matching poster */}
              <div className="absolute top-2 left-3 px-2 py-0.5 rounded-lg bg-white border border-slate-300 shadow-2xs text-[11px] font-bold text-slate-800">
                Hello
              </div>

              <div className="absolute top-2 right-3 px-2 py-0.5 rounded-lg bg-white border border-slate-300 shadow-2xs text-[11px] font-bold text-slate-800">
                नमस्ते
              </div>

              <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-lg bg-white border border-slate-300 shadow-2xs text-[11px] font-bold text-slate-800">
                வணக்கம்
              </div>

              <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-lg bg-white border border-slate-300 shadow-2xs text-[11px] font-bold text-slate-800">
                ഹലോ
              </div>

              <div className="absolute bottom-1 px-2 py-0.2 rounded-lg bg-white border border-slate-300 shadow-2xs text-[10px] font-bold text-slate-800">
                Hi
              </div>
            </div>

            {/* Interactive Channel Noise Simulator */}
            <div className="p-2 rounded-lg bg-slate-100 text-[10px] font-mono space-y-1">
              <div className="flex justify-between text-slate-600">
                <span>Channel Noise Robustness:</span>
                <span className="font-bold text-blue-700 uppercase">{channelNoiseType} FILTER</span>
              </div>
              <div className="grid grid-cols-4 gap-1">
                {(['clean', 'voip', 'gsm', 'street'] as const).map(n => (
                  <button
                    key={n}
                    onClick={() => setChannelNoiseType(n)}
                    className={`py-1 rounded uppercase font-bold text-[9px] transition-all ${
                      channelNoiseType === n 
                        ? 'bg-blue-600 text-white shadow-2xs' 
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-600 font-sans mt-2 pt-2 border-t border-slate-100 leading-relaxed">
            Works across multiple Indian languages, accents, and noisy communication channels.
          </p>
        </div>

        {/* ========================================================= */}
        {/* FEATURE 7: Privacy-Preserving Architecture */}
        {/* ========================================================= */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-6 h-6 rounded-md bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                7
              </span>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 font-sans">
                Privacy-Preserving Architecture
              </h2>
            </div>

            {/* Visual Graphic: Pipeline flow matching poster */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 my-3">
              <div className="flex items-center justify-between text-center font-mono">
                {/* Step 1: Audio In */}
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center mb-1">
                    <Mic className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-700">Audio In</span>
                </div>

                <div className="text-slate-400 text-xs">➔</div>

                {/* Step 2: Encrypted */}
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-lg bg-slate-800 text-white flex items-center justify-center mb-1">
                    <Lock className="w-4 h-4 text-emerald-400" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-700">Encrypted</span>
                </div>

                <div className="text-slate-400 text-xs">➔</div>

                {/* Step 3: Local/Secure AI */}
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center mb-1">
                    <Cpu className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-700 leading-tight">Local /<br/>Secure AI</span>
                </div>

                <div className="text-slate-400 text-xs">➔</div>

                {/* Step 4: Results Only */}
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center mb-1">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-700 leading-tight">Results<br/>Only</span>
                </div>
              </div>
            </div>

            {/* Zero Retention Mode Indicator */}
            <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-mono flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-bold">
                <Lock className="w-3.5 h-3.5 text-emerald-600" />
                <span>Zero Audio Retention:</span>
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold">
                ACTIVE
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-600 font-sans mt-2 pt-2 border-t border-slate-100 leading-relaxed">
            Processes audio securely, stores only metadata and evidence, ensuring user privacy.
          </p>
        </div>

        {/* ========================================================= */}
        {/* FEATURE 8: Forensic Evidence & Explainability */}
        {/* ========================================================= */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-6 h-6 rounded-md bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                8
              </span>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 font-sans">
                Forensic Evidence & Explainability
              </h2>
            </div>

            {/* Visual Graphic: Spectrogram Heatmap + Evidence Table */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 my-3 flex items-center gap-3">
              {/* Heatmap Thumbnail */}
              <div className="w-20 h-24 rounded-lg bg-gradient-to-b from-purple-900 via-rose-700 to-amber-500 overflow-hidden relative border border-slate-300 shrink-0 shadow-inner flex flex-col justify-between p-1">
                <div className="flex justify-between text-[7px] text-white/80 font-mono">
                  <span>8kHz</span>
                  <span></span>
                </div>
                {/* Spectral energy bars */}
                <div className="space-y-1">
                  <div className="h-1 bg-yellow-300/80 rounded w-full blur-[0.5px]" />
                  <div className="h-2 bg-rose-400/90 rounded w-3/4 blur-[0.5px]" />
                  <div className="h-1 bg-purple-300/70 rounded w-5/6 blur-[0.5px]" />
                </div>
                <div className="flex justify-between text-[7px] text-white/80 font-mono">
                  <span>0Hz</span>
                  <span>FFT</span>
                </div>
              </div>

              {/* Indicator Ratings Table matching poster */}
              <div className="space-y-1 text-[10px] font-mono flex-1">
                <div className="flex items-center justify-between pb-1 border-b border-slate-200">
                  <span className="text-slate-600">Spectral Anomaly</span>
                  <span className="font-bold text-rose-600 uppercase">HIGH</span>
                </div>
                <div className="flex items-center justify-between pb-1 border-b border-slate-200">
                  <span className="text-slate-600">Prosodic Inconsistency</span>
                  <span className="font-bold text-amber-600 uppercase">MEDIUM</span>
                </div>
                <div className="flex items-center justify-between pb-1 border-b border-slate-200">
                  <span className="text-slate-600">Phase Anomaly</span>
                  <span className="font-bold text-rose-600 uppercase">HIGH</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Synthetic Pattern</span>
                  <span className="font-bold text-rose-600 uppercase">HIGH</span>
                </div>
              </div>
            </div>

            <div className="p-2 rounded-lg bg-slate-100 text-[10px] font-mono text-slate-600 flex justify-between">
              <span>Explainability SLA:</span>
              <span className="font-bold text-slate-900">Deterministic Mathematical Proof</span>
            </div>
          </div>

          <p className="text-xs text-slate-600 font-sans mt-2 pt-2 border-t border-slate-100 leading-relaxed">
            Provides visual and numerical evidence behind every decision for transparency.
          </p>
        </div>

        {/* ========================================================= */}
        {/* FEATURE 9: Easy Integration */}
        {/* ========================================================= */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-6 h-6 rounded-md bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                9
              </span>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 font-sans">
                Easy Integration
              </h2>
            </div>

            {/* Visual Graphic: Branching Node Diagram */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 my-3">
              <div className="flex flex-col items-center">
                {/* Central Root */}
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
                  <Share2 className="w-4 h-4" />
                </div>
                <div className="w-0.5 h-3 bg-slate-300" />
                
                {/* Horizontal branch line */}
                <div className="w-3/4 h-0.5 bg-slate-300 relative">
                  <div className="absolute left-0 top-0 w-0.5 h-2 bg-slate-300" />
                  <div className="absolute left-1/2 -translate-x-1/2 top-0 w-0.5 h-2 bg-slate-300" />
                  <div className="absolute right-0 top-0 w-0.5 h-2 bg-slate-300" />
                </div>

                {/* 3 Leaves matching poster */}
                <div className="grid grid-cols-3 gap-1.5 w-full mt-2 font-mono text-center">
                  <button
                    onClick={() => setIntegrationTab('rest')}
                    className={`p-1.5 rounded-lg border text-[10px] font-bold transition-all ${
                      integrationTab === 'rest' 
                        ? 'bg-blue-50 border-blue-400 text-blue-700' 
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    REST API
                  </button>
                  <button
                    onClick={() => setIntegrationTab('websocket')}
                    className={`p-1.5 rounded-lg border text-[10px] font-bold transition-all ${
                      integrationTab === 'websocket' 
                        ? 'bg-blue-50 border-blue-400 text-blue-700' 
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    WebSocket
                  </button>
                  <button
                    onClick={() => setIntegrationTab('webhook')}
                    className={`p-1.5 rounded-lg border text-[10px] font-bold transition-all ${
                      integrationTab === 'webhook' 
                        ? 'bg-blue-50 border-blue-400 text-blue-700' 
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    Webhook
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Live Code Snippet */}
            <div className="p-2 rounded-lg bg-slate-900 text-slate-200 text-[10px] font-mono overflow-x-auto">
              {integrationTab === 'rest' && (
                <code>POST /v1/voice-detect (Audio buffer 48kHz)</code>
              )}
              {integrationTab === 'websocket' && (
                <code>wss://sentinel.bank/v1/stream (20ms frames)</code>
              )}
              {integrationTab === 'webhook' && (
                <div className="flex items-center justify-between">
                  <code>secops-soar.internal/alert</code>
                  <button
                    onClick={() => {
                      setWebhookSent(true);
                      setTimeout(() => setWebhookSent(false), 2000);
                    }}
                    className="px-1.5 py-0.5 rounded bg-blue-600 text-white text-[9px] font-bold active:scale-95"
                  >
                    {webhookSent ? 'SENT!' : 'TEST'}
                  </button>
                </div>
              )}
            </div>
          </div>

          <p className="text-xs text-slate-600 font-sans mt-2 pt-2 border-t border-slate-100 leading-relaxed">
            Plug-and-play APIs for banks, telecom, enterprises, and call centers.
          </p>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* SAMPLE OUTPUT DASHBOARD (SNAPSHOT) - High-contrast Dark Section */}
      {/* ========================================================================= */}
      <div className="bg-slate-950 text-white rounded-2xl border-2 border-indigo-900/80 shadow-2xl overflow-hidden">
        
        {/* Purple Accent Title Banner */}
        <div className="bg-gradient-to-r from-indigo-700 via-blue-700 to-purple-800 text-white px-4 py-2 text-center text-xs sm:text-sm font-extrabold uppercase tracking-wider font-mono shadow-inner flex items-center justify-center gap-2">
          <Activity className="w-4 h-4 text-blue-200" />
          <span>SAMPLE OUTPUT DASHBOARD (SNAPSHOT)</span>
        </div>

        {/* Dashboard 4-Column Layout */}
        <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 divide-y md:divide-y-0 md:divide-x divide-slate-800/80">
          
          {/* Col 1: Live Analysis */}
          <div className="pt-2 md:pt-0 md:pr-4 flex flex-col justify-between">
            <div>
              <div className="text-slate-400 font-mono text-xs font-bold flex items-center gap-1.5 mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                <span>Live Analysis</span>
              </div>

              <div className="text-[11px] font-mono text-slate-400">Risk Score</div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-3xl sm:text-4xl font-extrabold font-mono text-white">91</span>
                <span className="text-sm font-mono text-slate-500">/ 100</span>
              </div>

              <div className="mt-2">
                <span className="px-2.5 py-1 rounded bg-rose-600 text-white text-[10px] font-mono font-extrabold tracking-wider uppercase inline-block shadow-sm">
                  HIGH RISK
                </span>
              </div>
            </div>

            {/* Arc Meter graphic */}
            <div className="mt-3 flex justify-start">
              <svg className="w-24 h-12" viewBox="0 0 100 50">
                <path
                  d="M 10 45 A 35 35 0 0 1 90 45"
                  fill="none"
                  stroke="#1e293b"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                <path
                  d="M 10 45 A 35 35 0 0 1 90 45"
                  fill="none"
                  stroke="url(#dash-rainbow)"
                  strokeWidth="8"
                  strokeDasharray="110"
                  strokeDashoffset="18"
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="dash-rainbow" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="45%" stopColor="#f59e0b" />
                    <stop offset="85%" stopColor="#ef4444" />
                  </linearGradient>
                </defs>
                <line x1="50" y1="45" x2="76" y2="20" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="50" cy="45" r="3" fill="#ffffff" />
              </svg>
            </div>
          </div>

          {/* Col 2: Waveform with Suspicious Segments */}
          <div className="pt-4 md:pt-0 md:px-4 space-y-3">
            {/* Waveform timeline */}
            <div>
              <div className="h-10 bg-slate-900/90 rounded-lg p-1 relative flex items-center overflow-hidden border border-slate-800">
                <div className="w-full flex items-center justify-between gap-0.5 px-1">
                  {[8, 14, 20, 12, 18, 32, 44, 52, 40, 48, 34, 18, 14, 22, 28, 12, 16, 24, 10].map((val, idx) => {
                    const isFlagged = idx >= 6 && idx <= 11;
                    return (
                      <div
                        key={idx}
                        className={`w-1 rounded-full ${isFlagged ? 'bg-rose-500' : 'bg-slate-400'}`}
                        style={{ height: `${val}%` }}
                      />
                    );
                  })}
                </div>

                {/* Red rectangle highlight box on 00:17 - 00:24 */}
                <div className="absolute left-[34%] right-[38%] inset-y-0 border border-rose-500 bg-rose-500/25 rounded" />
              </div>

              {/* Time stamps matching poster: 00:00, 00:10, 00:20, 00:30, 00:40 */}
              <div className="flex justify-between text-[9px] font-mono text-slate-500 mt-1">
                <span>00:00</span>
                <span>00:10</span>
                <span className="text-rose-400 font-bold">00:20</span>
                <span>00:30</span>
                <span>00:40</span>
              </div>
            </div>

            {/* Suspicious Segments List */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                Suspicious Segments
              </div>
              
              <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 space-y-1 text-xs font-mono">
                <div className="flex items-center justify-between">
                  <span className="text-rose-400 font-bold text-[11px]">00:17 - 00:24</span>
                  <span className="text-[11px] text-slate-300">Score: <strong className="text-rose-400">0.92</strong></span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-rose-500 rounded-full" style={{ width: '92%' }} />
                </div>
              </div>

              <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 space-y-1 text-xs font-mono">
                <div className="flex items-center justify-between">
                  <span className="text-rose-400 font-bold text-[11px]">00:41 - 00:48</span>
                  <span className="text-[11px] text-slate-300">Score: <strong className="text-rose-400">0.87</strong></span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-rose-500 rounded-full" style={{ width: '87%' }} />
                </div>
              </div>
            </div>
          </div>

          {/* Col 3: Detected Indicators */}
          <div className="pt-4 md:pt-0 md:px-4 space-y-2">
            <div className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-2">
              Detected Indicators
            </div>

            <div className="space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-slate-300 text-[11px]">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Spectral Anomaly</span>
                </div>
                <span className="text-rose-400 font-bold text-[11px]">High</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-slate-300 text-[11px]">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Prosodic Inconsistency</span>
                </div>
                <span className="text-amber-400 font-bold text-[11px]">Medium</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-slate-300 text-[11px]">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Synthetic Pattern</span>
                </div>
                <span className="text-rose-400 font-bold text-[11px]">High</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-slate-300 text-[11px]">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Temporal Inconsistency</span>
                </div>
                <span className="text-amber-400 font-bold text-[11px]">Medium</span>
              </div>
            </div>
          </div>

          {/* Col 4: Recommendation & Report Button */}
          <div className="pt-4 md:pt-0 md:pl-4 flex flex-col justify-between space-y-3">
            <div>
              <div className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-2">
                Recommendation
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-start gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-200 font-sans leading-relaxed">
                  Verify the caller before performing any sensitive action.
                </p>
              </div>
            </div>

            {/* Functional Generate Report Button */}
            <button
              onClick={onOpenReportModal}
              className="w-full min-h-[44px] py-2.5 px-3 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-mono text-xs font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all"
            >
              <FileText className="w-4 h-4" />
              <span>Generate Report</span>
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
