import React, { useEffect, useRef, useState } from 'react';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Mic, 
  MicOff, 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle, 
  Activity, 
  Radio, 
  Sliders, 
  Sparkles, 
  Zap, 
  RotateCcw,
  Layers,
  BarChart2,
  Info
} from 'lucide-react';
import { CallScenario } from '../types';
import { voiceEngine } from '../audio/audioEngine';

interface LiveSpectrogramWaveformProps {
  scenario: CallScenario;
  riskScore: number;
  isMicActive: boolean;
  onToggleMic: () => void;
  onInjectAnomaly: (anomalyType: string) => void;
  onScrubTimestamp: (seconds: number) => void;
  currentPlaybackTime: number;
}

export const LiveSpectrogramWaveform: React.FC<LiveSpectrogramWaveformProps> = ({
  scenario,
  riskScore,
  isMicActive,
  onToggleMic,
  onInjectAnomaly,
  onScrubTimestamp,
  currentPlaybackTime
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [visualMode, setVisualMode] = useState<'overlay_waveform' | 'split_view' | 'spectral_fft'>('overlay_waveform');
  const [activeBandFilter, setActiveBandFilter] = useState<'voip' | 'wideband'>('voip');
  const [showHUDOverlay, setShowHUDOverlay] = useState<boolean>(true);
  
  // Audio metrics states updated in animation loop
  const [rmsLevelDb, setRmsLevelDb] = useState<number>(-24);
  const [peakFrequencyHz, setPeakFrequencyHz] = useState<number>(1850);

  const isSynthetic = scenario.scenarioType !== 'GENUINE_CUSTOMER_WIRE' || riskScore >= 70;
  const isLowRisk = riskScore < 35;
  const isMediumRisk = riskScore >= 35 && riskScore < 70;
  const isHighRisk = riskScore >= 70;

  // Status mapping for visual authenticity analysis overlay
  const getStatusBadge = () => {
    if (isLowRisk) {
      return {
        label: 'AUTHENTIC',
        fullLabel: 'VOICE VERIFIED',
        confidencePercent: Math.max(92, 100 - riskScore),
        color: 'text-blue-700',
        bg: 'bg-white/95',
        border: 'border-blue-300',
        glow: 'rgba(37, 99, 235, 0.2)',
        dotColor: 'bg-blue-600',
        subtext: 'Organic harmonic resonance · Natural micro-tremor active (9.2 Hz)'
      };
    }
    if (isMediumRisk) {
      return {
        label: 'SUSPICIOUS',
        fullLabel: 'ANOMALY DETECTED',
        confidencePercent: Math.round(100 - riskScore),
        color: 'text-slate-800',
        bg: 'bg-white/95',
        border: 'border-slate-300',
        glow: 'rgba(51, 65, 85, 0.2)',
        dotColor: 'bg-slate-700',
        subtext: 'Elevated pitch flatness · Formant F2 variance (+120 Hz)'
      };
    }
    return {
      label: 'CLONE RISK',
      fullLabel: 'SYNTHETIC VOICE',
      confidencePercent: Math.min(99, riskScore + 2),
      color: 'text-rose-700',
      bg: 'bg-white/95',
      border: 'border-rose-300',
      glow: 'rgba(220, 38, 38, 0.25)',
      dotColor: 'bg-rose-600',
      subtext: 'Diffusion vocoder phase jitter · Respiration void'
    };
  };

  const statusBadge = getStatusBadge();

  // Play audio playback toggle
  const handleTogglePlay = () => {
    if (isPlaying) {
      voiceEngine.stopSyntheticAudio();
      setIsPlaying(false);
    } else {
      voiceEngine.playAcousticSimulation(isSynthetic, 16, () => {
        setIsPlaying(false);
      });
      setIsPlaying(true);
    }
  };

  // Canvas render animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let phaseOffset = 0;
    let frameTicker = 0;

    const render = () => {
      phaseOffset += 0.05;
      frameTicker++;
      const width = canvas.width;
      const height = canvas.height;

      // Get real-time audio time domain and frequency data
      const timeData = voiceEngine.getTimeDomainData();
      const freqData = voiceEngine.getFrequencyData();

      // Calculate approximate RMS dB & peak frequency for telemetry (throttled to avoid 60 re-renders/sec)
      if (frameTicker % 15 === 0) {
        let sumSquares = 0;
        let maxFreqVal = 0;
        let maxFreqIdx = 0;

        for (let i = 0; i < timeData.length; i++) {
          const norm = (timeData[i] - 128) / 128;
          sumSquares += norm * norm;
        }
        const calculatedRms = Math.sqrt(sumSquares / timeData.length);
        const db = Math.round(20 * Math.log10(Math.max(calculatedRms, 0.0001)));
        setRmsLevelDb(Math.max(-60, Math.min(0, db)));

        for (let i = 0; i < freqData.length; i++) {
          if (freqData[i] > maxFreqVal) {
            maxFreqVal = freqData[i];
            maxFreqIdx = i;
          }
        }
        setPeakFrequencyHz(Math.round((maxFreqIdx / freqData.length) * 4000) + 120);
      }

      // Background clear with light canvas tone
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, width, height);

      // 1. Draw subtle background oscilloscope grid lines
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      const numGridLines = 6;
      for (let i = 1; i < numGridLines; i++) {
        const y = (height / numGridLines) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      for (let x = 0; x < width; x += width / 8) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      // Center baseline
      ctx.strokeStyle = '#cbd5e1';
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const activeSignal = isPlaying || isMicActive;

      // 2. Draw Spectral Heatmap Background if in Split / Spectral mode
      if (visualMode === 'split_view' || visualMode === 'spectral_fft') {
        const binCount = activeBandFilter === 'voip' ? Math.floor(freqData.length * 0.6) : freqData.length;
        const barWidth = width / binCount;

        for (let i = 0; i < binCount; i++) {
          const val = activeSignal ? freqData[i] : Math.max(12, Math.sin(i * 0.15 + phaseOffset) * 24 + 30);
          const barHeight = (val / 255) * (height * 0.45);
          const y = height - barHeight;

          if (isSynthetic && val > 160 && i > 25) {
            ctx.fillStyle = 'rgba(225, 29, 72, 0.7)'; // Deepfake glitch peak
          } else if (val > 140) {
            ctx.fillStyle = 'rgba(244, 63, 94, 0.45)';
          } else if (val > 80) {
            ctx.fillStyle = 'rgba(99, 102, 241, 0.35)';
          } else {
            ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
          }
          ctx.fillRect(i * barWidth, y, barWidth - 1, barHeight);
        }
      }

      // 3. Draw Animated Primary Waveform
      const waveHeight = visualMode === 'spectral_fft' ? height * 0.4 : height * 0.75;
      const centerY = height / 2;

      // Draw secondary glowing shadow path
      ctx.lineWidth = 4;
      ctx.strokeStyle = isHighRisk 
        ? 'rgba(220, 38, 38, 0.2)' 
        : isMediumRisk 
          ? 'rgba(51, 65, 85, 0.2)' 
          : 'rgba(37, 99, 235, 0.2)';
      ctx.beginPath();

      const sliceWidth = width / timeData.length;
      let x = 0;

      for (let i = 0; i < timeData.length; i++) {
        let sample = 128;
        if (activeSignal) {
          sample = timeData[i];
        } else {
          // Ambient organic baseline wave simulation
          const carrier = Math.sin(i * 0.08 + phaseOffset * 1.5) * 16;
          const harmonic = Math.sin(i * 0.24 - phaseOffset) * 8;
          sample = 128 + carrier + harmonic;
        }

        const normalized = (sample - 128) / 128.0;
        const y = centerY + normalized * (waveHeight / 2);

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
        x += sliceWidth;
      }
      ctx.stroke();

      // Draw crisp foreground primary waveform line
      ctx.lineWidth = 2;
      ctx.strokeStyle = isHighRisk 
        ? '#DC2626' 
        : isMediumRisk 
          ? '#475569' 
          : '#2563EB';
      ctx.beginPath();

      x = 0;
      for (let i = 0; i < timeData.length; i++) {
        let sample = 128;
        if (activeSignal) {
          sample = timeData[i];
        } else {
          const carrier = Math.sin(i * 0.08 + phaseOffset * 1.5) * 16;
          const harmonic = Math.sin(i * 0.24 - phaseOffset) * 8;
          sample = 128 + carrier + harmonic;
        }

        const normalized = (sample - 128) / 128.0;
        const y = centerY + normalized * (waveHeight / 2);

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
        x += sliceWidth;
      }
      ctx.stroke();

      // 4. Anomaly Highlight Zones on Waveform (if clone detected)
      if (isSynthetic) {
        const glitchStart = width * 0.38;
        const glitchWidth = width * 0.22;
        
        // Highlight band
        ctx.fillStyle = 'rgba(220, 38, 38, 0.08)';
        ctx.fillRect(glitchStart, 0, glitchWidth, height);
        
        // Dashed bounding lines
        ctx.strokeStyle = 'rgba(220, 38, 38, 0.5)';
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(glitchStart, 4, glitchWidth, height - 8);
        ctx.setLineDash([]);

        // Anomaly Label Tag on canvas
        ctx.fillStyle = '#DC2626';
        ctx.font = 'bold 10px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('⚠ VOCODER PHASE DISCONTINUITY (3.8-4.2 kHz)', glitchStart + 6, 20);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, isMicActive, visualMode, activeBandFilter, isSynthetic, isHighRisk, isMediumRisk, isLowRisk]);

  return (
    <div id="live-audio-waveform-container" className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between">
      
      {/* Top Header Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-700">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-mono font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <span>REAL-TIME AUDIO WAVEFORM & AUTHENTICITY OVERLAY</span>
              {isMicActive && (
                <span className="bg-rose-600 text-white text-[9px] px-1.5 py-0.2 rounded font-bold animate-pulse">
                  LIVE MIC
                </span>
              )}
            </h3>
            <span className="text-[10px] text-slate-500 font-sans">
              Dynamic Time-Domain Oscilloscope & Spectral Integrity Analysis
            </span>
          </div>
        </div>

        {/* View mode buttons & audio controls (Mobile Touch Bar) */}
        <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap w-full justify-between">
          {/* Mode Switcher */}
          <div className="bg-slate-100 p-0.5 rounded-lg border border-slate-200 flex items-center text-[10px] sm:text-[11px] font-mono">
            <button
              onClick={() => setVisualMode('overlay_waveform')}
              className={`min-h-[34px] sm:min-h-[38px] px-2 sm:px-2.5 py-0.5 sm:py-1 rounded transition-colors whitespace-nowrap ${
                visualMode === 'overlay_waveform'
                  ? 'bg-blue-600 text-white font-bold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Wave
            </button>
            <button
              onClick={() => setVisualMode('split_view')}
              className={`min-h-[34px] sm:min-h-[38px] px-2 sm:px-2.5 py-0.5 sm:py-1 rounded transition-colors whitespace-nowrap ${
                visualMode === 'split_view'
                  ? 'bg-blue-600 text-white font-bold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              FFT
            </button>
          </div>

          {/* VoIP Bandwidth Filter */}
          <button
            onClick={() => setActiveBandFilter(activeBandFilter === 'voip' ? 'wideband' : 'voip')}
            title="Toggle VoIP G.711 Bandpass"
            className="min-h-[34px] sm:min-h-[38px] px-2 sm:px-2.5 py-0.5 sm:py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[10px] sm:text-[11px] font-mono rounded-lg border border-slate-200 transition-colors shadow-2xs font-semibold whitespace-nowrap"
          >
            {activeBandFilter === 'voip' ? '4kHz VoIP' : 'Full Band'}
          </button>

          {/* Toggle Live Microphone Stream */}
          <button
            onClick={onToggleMic}
            id="waveform-mic-toggle-btn"
            title={isMicActive ? 'Stop Live Microphone Stream' : 'Ingest Real Microphone Audio Stream'}
            className={`min-h-[36px] sm:min-h-[40px] px-2.5 sm:px-3 rounded-lg text-[11px] sm:text-xs font-mono font-bold flex items-center gap-1 transition-colors shadow-2xs active:scale-95 whitespace-nowrap ${
              isMicActive 
                ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse' 
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'
            }`}
          >
            {isMicActive ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-blue-600" />}
            <span>{isMicActive ? 'Stop' : 'Mic'}</span>
          </button>

          {/* Play/Pause Synthetic Scenario Audio */}
          <button
            onClick={handleTogglePlay}
            id="waveform-audio-play-btn"
            className={`min-h-[36px] sm:min-h-[40px] px-3 sm:px-3.5 py-1 rounded-lg text-[11px] sm:text-xs font-mono font-bold flex items-center gap-1 transition-colors shadow-sm active:scale-95 whitespace-nowrap ${
              isPlaying
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
        </div>
      </div>

      {/* Main Real-Time Canvas Area with Prominent Overlay */}
      <div className="my-3 relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
        
        {/* Canvas Display */}
        <canvas
          ref={canvasRef}
          width={800}
          height={240}
          className="w-full h-60 sm:h-64 block"
        />

        {/* PROMINENT VISUAL INDICATOR OVERLAY (HUD) */}
        {showHUDOverlay && (
          <div 
            id="waveform-authenticity-overlay"
            className="absolute top-2 left-2 right-2 flex flex-row items-start justify-between gap-1.5 pointer-events-none"
          >
            {/* Top Left: Main Authenticity Verdict Badge with Pulse (Compressed for display) */}
            <div className={`p-1 sm:p-1.5 rounded-lg border backdrop-blur-md shadow-md pointer-events-auto transition-all duration-300 max-w-[170px] sm:max-w-[210px] ${statusBadge.bg} ${statusBadge.border}`}>
              <div className="flex items-center gap-1">
                <span className={`w-1.5 h-1.5 rounded-full ${statusBadge.dotColor} animate-ping shrink-0`} />
                <span className={`font-mono font-bold text-[9px] sm:text-[10px] uppercase tracking-tight whitespace-nowrap ${statusBadge.color}`}>
                  {statusBadge.label} · {statusBadge.fullLabel}
                </span>
              </div>
              <div className="text-[8px] sm:text-[9px] text-slate-600 font-sans mt-0.5 truncate">
                {statusBadge.subtext}
              </div>
            </div>

            {/* Top Right: Confidence Percentage & Real-Time Telemetry HUD (Compressed) */}
            <div className="bg-white/95 border border-slate-200 p-1 sm:p-1.5 rounded-lg backdrop-blur-md shadow-md pointer-events-auto flex items-center gap-1.5 font-mono text-[8px] sm:text-[9px]">
              <div>
                <span className="text-slate-500 block text-[7px] sm:text-[8px] font-medium tracking-tight">CONF</span>
                <span className={`font-bold text-[10px] sm:text-xs ${statusBadge.color}`}>
                  {statusBadge.confidencePercent}%
                </span>
              </div>

              <div className="h-4 w-px bg-slate-200" />

              <div>
                <span className="text-slate-500 block text-[7px] sm:text-[8px] font-medium tracking-tight">RMS</span>
                <span className="text-slate-800 font-bold text-[9px] sm:text-[10px]">{rmsLevelDb}dB</span>
              </div>

              <div className="h-4 w-px bg-slate-200" />

              <div>
                <span className="text-slate-500 block text-[7px] sm:text-[8px] font-medium tracking-tight">PEAK</span>
                <span className="text-blue-600 font-bold text-[9px] sm:text-[10px]">{peakFrequencyHz}Hz</span>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Floating Anomaly Injection Bar */}
        <div className="absolute bottom-2 left-2 right-2 flex flex-col gap-1 text-[9px] font-mono bg-white/95 backdrop-blur-xs p-1.5 sm:p-2 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-800 font-bold">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-blue-600 shrink-0" />
              <span className="text-[9px] sm:text-[10px] uppercase whitespace-nowrap tracking-tight">Probe Ingest:</span>
            </span>
            <span className="text-[8px] sm:text-[9px] text-slate-500 font-mono">Deepfake Simulation</span>
          </div>

          <div className="grid grid-cols-3 gap-1">
            <button
              onClick={() => onInjectAnomaly('phase_discontinuity')}
              className="min-h-[32px] sm:min-h-[36px] px-1.5 py-1 rounded-md bg-rose-50 hover:bg-rose-100 active:bg-rose-200 border border-rose-300 text-rose-800 text-[10px] sm:text-[11px] transition-colors font-bold shadow-2xs text-center flex items-center justify-center active:scale-95 whitespace-nowrap tracking-tight"
            >
              + Glitch
            </button>
            <button
              onClick={() => onInjectAnomaly('pitch_flattening')}
              className="min-h-[32px] sm:min-h-[36px] px-1.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 active:bg-slate-300 border border-slate-300 text-slate-800 text-[10px] sm:text-[11px] transition-colors font-bold shadow-2xs text-center flex items-center justify-center active:scale-95 whitespace-nowrap tracking-tight"
            >
              + Robotic
            </button>
            <button
              onClick={() => onInjectAnomaly('breath_void')}
              className="min-h-[32px] sm:min-h-[36px] px-1.5 py-1 rounded-md bg-blue-50 hover:bg-blue-100 active:bg-blue-200 border border-blue-300 text-blue-800 text-[10px] sm:text-[11px] transition-colors font-bold shadow-2xs text-center flex items-center justify-center active:scale-95 whitespace-nowrap tracking-tight"
            >
              + Void
            </button>
          </div>
        </div>

      </div>

      {/* Footer Diagnostic Bar */}
      <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-500">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
            <span>Sample Rate: {scenario.sampleRateKhz || 48} kHz / 24-bit</span>
          </span>
          <span className="text-slate-300">|</span>
          <span>Buffer: 512 FFT bins</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-slate-500">
            Spectral Centroid: <strong className="text-slate-800">{scenario.metrics.spectralCentroidHz} Hz</strong>
          </span>
          <span className="text-slate-500">
            HNR: <strong className="text-slate-800">{scenario.metrics.harmonicToNoiseRatioDb} dB</strong>
          </span>
        </div>
      </div>

    </div>
  );
};
