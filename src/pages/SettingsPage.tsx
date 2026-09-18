import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Sliders, 
  Shield, 
  Lock, 
  Bell, 
  Database, 
  Globe, 
  Save, 
  CheckCircle2, 
  AlertCircle,
  Key,
  Cpu
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const [riskThreshold, setRiskThreshold] = useState<number>(80);
  const [slidingWindow, setSlidingWindow] = useState<number>(3);
  const [zeroRetention, setZeroRetention] = useState<boolean>(true);
  const [webhookUrl, setWebhookUrl] = useState<string>('https://soc.bank-security.com/api/v1/alerts');
  const [cnnWeight, setCnnWeight] = useState<number>(30);
  const [wavWeight, setWavWeight] = useState<number>(25);
  const [prosodyWeight, setProsodyWeight] = useState<number>(20);
  const [speakerWeight, setSpeakerWeight] = useState<number>(15);
  const [contextWeight, setContextWeight] = useState<number>(10);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  const handleSave = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 12 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} 
      className="space-y-6 text-slate-100 animate-in fade-in duration-700 slide-in-from-bottom-2"
    >

      {/* Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
            SYSTEM CALIBRATION & ENGINE CONFIGURATION
          </span>
          <h1 className="text-2xl font-black tracking-tight mt-1">Platform Settings</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Fine-tune multi-model ensemble weights, sliding window granularity, and compliance retention policies.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-blue-600/30 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Save className="w-4 h-4" />
          <span>Save Configuration</span>
        </button>
      </div>

      {savedSuccess && (
        <div className="p-3 bg-emerald-950/60 border border-emerald-800 rounded-xl text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Settings successfully synchronized across edge triage nodes and Redis cache.</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        
        {/* Detection Sensitivity & Thresholds */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Detection Sensitivity & Alerting
            </h2>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Critical Alert Threshold (Trigger MFA / Terminate Call)
              </span>
              <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{riskThreshold} / 100</span>
            </div>
            <input
              type="range"
              min="50"
              max="95"
              value={riskThreshold}
              onChange={(e) => setRiskThreshold(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <span className="text-[11px] text-slate-400">Calls scoring &ge; {riskThreshold} will immediately trigger automated step-up challenges.</span>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Audio Sliding Window Duration (Seconds)
              </span>
              <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{slidingWindow}s (Hop: {slidingWindow / 2}s)</span>
            </div>
            <input
              type="range"
              min="1"
              max="5"
              step="0.5"
              value={slidingWindow}
              onChange={(e) => setSlidingWindow(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <span className="text-[11px] text-slate-400">Lower durations decrease detection latency; higher durations increase acoustic context precision.</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              SecOps Webhook Notification Endpoint
            </label>
            <input
              type="url"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Ensemble Model Weights */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Ensemble Model Weighting
              </h2>
            </div>
            <span className="text-xs font-mono font-bold text-slate-500">
              Total: {cnnWeight + wavWeight + prosodyWeight + speakerWeight + contextWeight}%
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-slate-700 dark:text-slate-300 font-medium">Spectrogram CNN (Vocoder & Spectral)</span>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{cnnWeight}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="50"
                value={cnnWeight}
                onChange={(e) => setCnnWeight(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-slate-700 dark:text-slate-300 font-medium">Wav2Vec2 Deep Speech Latents</span>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{wavWeight}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="50"
                value={wavWeight}
                onChange={(e) => setWavWeight(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-slate-700 dark:text-slate-300 font-medium">Prosody & Pitch Modulation Model</span>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{prosodyWeight}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="50"
                value={prosodyWeight}
                onChange={(e) => setProsodyWeight(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-slate-700 dark:text-slate-300 font-medium">Speaker Baseline Consistency</span>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{speakerWeight}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="30"
                value={speakerWeight}
                onChange={(e) => setSpeakerWeight(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-slate-700 dark:text-slate-300 font-medium">Context & Trigger NLP Intent</span>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{contextWeight}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="30"
                value={contextWeight}
                onChange={(e) => setContextWeight(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded appearance-none cursor-pointer accent-blue-600"
              />
            </div>
          </div>
        </div>

        {/* Privacy & Zero-Retention Standard */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Zero Audio Retention Standard (GDPR / Banking Compliance)
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              When enabled, incoming raw audio is processed exclusively in transient RAM buffers and wiped immediately after feature vector extraction. Only cryptographic hashes and numeric scores are persisted.
            </p>
          </div>

          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={zeroRetention}
              onChange={(e) => setZeroRetention(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-emerald-600"></div>
          </label>
        </div>

      </div>

    </motion.div>
  );
};
