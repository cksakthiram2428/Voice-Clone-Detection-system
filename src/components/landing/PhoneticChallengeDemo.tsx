import React, { useState } from 'react';
import { ShieldAlert, Zap, Timer, Check, AlertCircle, RefreshCw, Radio, Sparkles } from 'lucide-react';

export const PhoneticChallengeDemo: React.FC = () => {
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [simulating, setSimulating] = useState(false);
  const [result, setResult] = useState<'HUMAN_PASS' | 'BOT_INTERCEPT' | null>(null);

  const challenges = [
    {
      phrase: "Authorize wire delta 9-bravo without pausing before seven.",
      expectedPhonetics: "Rapid fricatives + zero pipeline buffer delay",
      humanLatency: "165 ms",
      botLatency: "482 ms (FAILED - TTS Pipeline Lag)",
      trap: "Forced unscripted phonetic combination"
    },
    {
      phrase: "State your corporate employee ID backwards starting from 8.",
      expectedPhonetics: "Cognitive spontaneous speech hesitations",
      humanLatency: "210 ms",
      botLatency: "620 ms (FAILED - Prompt Injection Lag)",
      trap: "LLM agent reasoning latency tripwire"
    },
    {
      phrase: "Whisper your branch code three times with rising intonation.",
      expectedPhonetics: "Turbulent unvoiced glottal acoustics",
      humanLatency: "140 ms",
      botLatency: "510 ms (FAILED - Vocoder Unvoiced Breakdown)",
      trap: "Whisper vocoder phase artifact"
    }
  ];

  const handleRunSimulation = (type: 'HUMAN' | 'BOT') => {
    setSimulating(true);
    setResult(null);
    setTimeout(() => {
      setSimulating(false);
      setResult(type === 'HUMAN' ? 'HUMAN_PASS' : 'BOT_INTERCEPT');
    }, 700);
  };

  const nextChallenge = () => {
    setChallengeIndex((prev) => (prev + 1) % challenges.length);
    setResult(null);
  };

  const activeChallenge = challenges[challengeIndex];

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-blue-400 font-bold">
            Dynamic Step-Up Challenge Engine
          </span>
          <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            The 350ms Real-Time Voice Bot Tripwire
          </h3>
        </div>
        <button
          onClick={nextChallenge}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-blue-400" />
          <span>Rotate Challenge Phrase</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        
        {/* Left Side: Challenge Terminal */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span className="flex items-center gap-1.5 text-amber-400 font-bold">
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                ACTIVE PHONETIC PROMPT
              </span>
              <span>Trap: {activeChallenge.trap}</span>
            </div>
            <p className="text-base sm:text-lg font-bold text-white font-mono bg-slate-900 p-3 rounded-xl border border-slate-800 text-blue-300">
              "{activeChallenge.phrase}"
            </p>
            <div className="text-[11px] text-slate-400">
              Expected Acoustic Signature: <strong className="text-slate-200">{activeChallenge.expectedPhonetics}</strong>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => handleRunSimulation('HUMAN')}
              disabled={simulating}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-all shadow-md shadow-blue-600/20 cursor-pointer disabled:opacity-50 flex items-center gap-2"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Simulate Natural Human Speaker</span>
            </button>
            <button
              onClick={() => handleRunSimulation('BOT')}
              disabled={simulating}
              className="px-4 py-2 rounded-xl bg-red-950 hover:bg-red-900 border border-red-800 text-red-200 font-semibold text-xs transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
              <span>Simulate Voice Conversion Bot</span>
            </button>
          </div>
        </div>

        {/* Right Side: Latency Meter & Result */}
        <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-slate-400 uppercase flex items-center gap-1">
              <Timer className="w-4 h-4 text-blue-400" />
              Processing Latency Budget
            </span>
            <span className="font-mono font-bold text-red-400 text-xs">350ms MAX THRESHOLD</span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Human Baseline:</span>
              <span className="text-emerald-400 font-bold">{activeChallenge.humanLatency}</span>
            </div>
            <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 w-[45%]" />
            </div>

            <div className="flex justify-between text-xs font-mono pt-2">
              <span className="text-slate-400">AI Clone Pipeline:</span>
              <span className="text-red-400 font-bold">{activeChallenge.botLatency.split(' ')[0]} ms</span>
            </div>
            <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
              <div className="h-full bg-red-500 w-[95%]" />
            </div>
          </div>

          {result && (
            <div className={`p-3 rounded-xl border text-xs flex items-center gap-2.5 animate-in fade-in duration-200 ${
              result === 'HUMAN_PASS'
                ? 'bg-emerald-950/80 border-emerald-800 text-emerald-200'
                : 'bg-red-950/80 border-red-800 text-red-200'
            }`}>
              {result === 'HUMAN_PASS' ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span><strong>VERIFIED HUMAN:</strong> Sub-200ms latency with organic glottal envelope.</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span><strong>INTERCEPTED DEEPFAKE:</strong> Voice conversion exceeded 350ms threshold. Telephony step-up initiated.</span>
                </>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
