import React, { useState } from 'react';
import { Play, Pause, AlertTriangle, CheckCircle2, Cpu, Activity, Volume2, ShieldAlert, Sparkles, RefreshCw } from 'lucide-react';
import { ThreatMode } from './AcousticCanvas3D';

interface ThreatSimulator3DProps {
  onModeChange: (mode: ThreatMode) => void;
  onSetAudioActivity: (level: number) => void;
}

export const ThreatSimulator3D: React.FC<ThreatSimulator3DProps> = ({
  onModeChange,
  onSetAudioActivity,
}) => {
  const [selectedSample, setSelectedSample] = useState<'GENUINE' | 'DEEPFAKE'>('GENUINE');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const handleSelect = (sample: 'GENUINE' | 'DEEPFAKE') => {
    setSelectedSample(sample);
    if (sample === 'GENUINE') {
      onModeChange('genuine');
      onSetAudioActivity(0.7);
    } else {
      onModeChange('deepfake');
      onSetAudioActivity(0.95);
    }
  };

  const togglePlay = () => {
    const nextState = !isPlaying;
    setIsPlaying(nextState);
    onSetAudioActivity(nextState ? (selectedSample === 'GENUINE' ? 0.75 : 1.0) : 0.2);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden">
      {/* Background Tech Watermark */}
      <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none font-mono text-8xl font-black text-white">
        FFT-3D
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800 relative z-10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-blue-950 text-blue-400 border border-blue-800 font-bold">
              Interactive Acoustic Workbench
            </span>
            <span className="text-[10px] font-mono text-slate-500">
              Live Spectrogram Morph
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Dual-Stream Deepfake Dissection Engine
          </h3>
        </div>

        {/* Toggle Switch */}
        <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-950 border border-slate-800 self-start sm:self-auto">
          <button
            onClick={() => handleSelect('GENUINE')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              selectedSample === 'GENUINE'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
            <span>Genuine Voice</span>
          </button>

          <button
            onClick={() => handleSelect('DEEPFAKE')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              selectedSample === 'DEEPFAKE'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-amber-200" />
            <span>RVC / ElevenLabs Clone</span>
          </button>
        </div>
      </div>

      {/* Comparison Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 relative z-10">
        {/* Left Side: Audio Player Simulation & Waveform Indicator */}
        <div className="lg:col-span-7 space-y-4">
          <div className={`p-4 rounded-2xl border transition-all ${
            selectedSample === 'GENUINE'
              ? 'bg-blue-950/20 border-blue-900/50 text-blue-100'
              : 'bg-red-950/20 border-red-900/50 text-red-100'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <button
                  onClick={togglePlay}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center text-white transition-transform active:scale-95 cursor-pointer ${
                    selectedSample === 'GENUINE'
                      ? 'bg-blue-600 hover:bg-blue-500 shadow-md shadow-blue-600/30'
                      : 'bg-red-600 hover:bg-red-500 shadow-md shadow-red-600/30'
                  }`}
                  aria-label={isPlaying ? 'Pause sample' : 'Play sample'}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <div>
                  <div className="text-xs font-bold text-white">
                    {selectedSample === 'GENUINE' ? 'Executive Authorization Stream (Authentic)' : 'Targeted Impersonation (HiFi-GAN & RVC v2)'}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono">
                    {selectedSample === 'GENUINE' ? '24-bit 48kHz &bull; Organic Glottal Phonation' : '16-bit 24kHz &bull; Diffusion Vocoder Resynthesis'}
                  </div>
                </div>
              </div>
              <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded border ${
                selectedSample === 'GENUINE'
                  ? 'bg-emerald-950/80 text-emerald-400 border-emerald-800'
                  : 'bg-red-950/80 text-red-400 border-red-800'
              }`}>
                {selectedSample === 'GENUINE' ? 'HUMAN: 99.4%' : 'CLONE: 98.7% RISK'}
              </span>
            </div>

            {/* Simulated Live EQ / Band Visualizer */}
            <div className="h-16 bg-slate-950 rounded-xl p-2.5 border border-slate-800/80 flex items-end gap-1.5 justify-between">
              {Array.from({ length: 24 }).map((_, i) => {
                const isVocoderBand = i >= 11 && i <= 15;
                let heightPct = selectedSample === 'GENUINE'
                  ? Math.sin((i / 24) * Math.PI) * (isPlaying ? 85 : 40) + Math.random() * (isPlaying ? 15 : 5)
                  : isVocoderBand
                  ? (isPlaying ? 98 : 80) // Clamped vocoder spike
                  : Math.sin((i / 24) * Math.PI) * (isPlaying ? 45 : 25);
                
                heightPct = Math.max(10, Math.min(100, heightPct));

                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                    <div
                      className={`w-full rounded-t-sm transition-all duration-75 ${
                        selectedSample === 'GENUINE'
                          ? 'bg-blue-500'
                          : isVocoderBand
                          ? 'bg-red-500 animate-pulse'
                          : 'bg-purple-500/70'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between text-[10px] font-mono text-slate-500 pt-1 px-1">
              <span>0 Hz (Sub-Bass)</span>
              <span className={selectedSample === 'DEEPFAKE' ? 'text-red-400 font-bold' : ''}>
                {selectedSample === 'DEEPFAKE' ? '⚠️ 3.8 - 4.4 kHz Glitch Zone' : '3.8 kHz Formant'}
              </span>
              <span>8000 Hz (Nyquist)</span>
            </div>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            {selectedSample === 'GENUINE'
              ? 'Authentic biological speech contains organic 8–12 Hz micro-tremor jitter and natural vocal tract harmonic resonance across all spectral octaves.'
              : 'Synthetic neural vocoders generate phase discontinuities and unnatural spectral cutoffs at 3.8–4.4 kHz, exposing instantaneous voice conversion artifacts.'}
          </p>
        </div>

        {/* Right Side: Acoustic Telemetry Breakdown Cards */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-3">
          <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-2xl space-y-1">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Laryngeal Tremor</span>
            <div className={`text-base font-bold font-mono ${
              selectedSample === 'GENUINE' ? 'text-emerald-400' : 'text-red-400'
            }`}>
              {selectedSample === 'GENUINE' ? '10.4 Hz (ORGANIC)' : '0.4 Hz (ROBOTIC FLAT)'}
            </div>
            <p className="text-[10px] text-slate-500">Involuntary vocal fold oscillation</p>
          </div>

          <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-2xl space-y-1">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Phase Discontinuity</span>
            <div className={`text-base font-bold font-mono ${
              selectedSample === 'GENUINE' ? 'text-emerald-400' : 'text-red-400'
            }`}>
              {selectedSample === 'GENUINE' ? '0.04 rad (CLEAN)' : '1.82 rad (CLIPPED)'}
            </div>
            <p className="text-[10px] text-slate-500">Neural vocoder stitching delta</p>
          </div>

          <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-2xl space-y-1">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Formant Drift (F2)</span>
            <div className={`text-base font-bold font-mono ${
              selectedSample === 'GENUINE' ? 'text-emerald-400' : 'text-amber-400'
            }`}>
              {selectedSample === 'GENUINE' ? '+4 Hz baseline' : '+142 Hz drift'}
            </div>
            <p className="text-[10px] text-slate-500">Phonetic biometric variance</p>
          </div>

          <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-2xl space-y-1">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Inference Response</span>
            <div className="text-base font-bold font-mono text-blue-400">
              142 ms
            </div>
            <p className="text-[10px] text-slate-500">Zero-Trust edge latency</p>
          </div>
        </div>
      </div>
    </div>
  );
};
