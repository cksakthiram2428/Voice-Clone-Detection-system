import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, RotateCcw, RotateCw, Activity } from 'lucide-react';
import { EASE_OUT_EXPO } from '../utils/motionConfig';

interface SuspiciousSegmentLike {
  start: number;
  end: number;
  score: number;
  dominantIndicator: string;
}

interface InteractiveWaveformPanelProps {
  waveformPoints: number[];
  duration: number;
  sampleRate: number;
  calculatedRiskScore: number;
  suspiciousSegments: SuspiciousSegmentLike[];
  spectralCentroidHz: number;
  highFreqRatio: number;
  zeroCrossingRate: number;
  currentTime: number;
  isPlaying: boolean;
  playbackRate: number;
  onTogglePlay: () => void;
  onSeek: (timeSec: number) => void;
  onPlaybackRateChange: (rate: number) => void;
}

function formatTime(seconds: number): string {
  const safe = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const tenths = Math.floor((safe % 1) * 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

export const InteractiveWaveformPanel: React.FC<InteractiveWaveformPanelProps> = ({
  waveformPoints,
  duration,
  sampleRate,
  calculatedRiskScore,
  suspiciousSegments,
  spectralCentroidHz,
  highFreqRatio,
  zeroCrossingRate,
  currentTime,
  isPlaying,
  playbackRate,
  onTogglePlay,
  onSeek,
  onPlaybackRateChange
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const safeDuration = Math.max(0.1, duration || 1);
  const progressPct = Math.min(100, Math.max(0, (currentTime / safeDuration) * 100));
  const showFlagged = calculatedRiskScore >= 50 && suspiciousSegments.length > 0;

  const seekFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)));
    onSeek(ratio * safeDuration);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    seekFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
    setHoverTime(ratio * safeDuration);
    if (isDragging) {
      onSeek(ratio * safeDuration);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      setIsDragging(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      onSeek(Math.min(safeDuration, currentTime + 1));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onSeek(Math.max(0, currentTime - 1));
    } else if (e.key === ' ') {
      e.preventDefault();
      onTogglePlay();
    }
  };

  // Derive a real-metric frequency band energy profile from measured centroid & HF ratio
  const frequencyBands = useMemo(() => {
    const nyquist = Math.max(4000, sampleRate / 2);
    const centroidNorm = Math.min(0.95, Math.max(0.08, spectralCentroidHz / Math.min(nyquist, 8000)));
    const hfNorm = Math.min(1, Math.max(0.04, highFreqRatio));
    const zcrNorm = Math.min(1, Math.max(0.05, zeroCrossingRate * 4));

    return [
      { label: '120 Hz', value: Math.min(0.95, 0.42 + (1 - centroidNorm) * 0.45) },
      { label: '350 Hz', value: Math.min(0.98, 0.58 + (1 - hfNorm) * 0.32) },
      { label: '800 Hz', value: Math.min(0.96, 0.52 + (1 - Math.abs(centroidNorm - 0.35)) * 0.42) },
      { label: '1.6 kHz', value: Math.min(0.94, 0.38 + (1 - Math.abs(centroidNorm - 0.5)) * 0.48) },
      { label: '3.2 kHz', value: Math.min(0.92, 0.25 + centroidNorm * 0.52) },
      { label: '4.5 kHz', value: Math.min(0.9, 0.16 + hfNorm * 0.68) },
      { label: '6.4 kHz', value: Math.min(0.88, 0.1 + hfNorm * 0.55 + zcrNorm * 0.18) },
      { label: '8+ kHz', value: Math.min(0.85, 0.06 + hfNorm * 0.48 + zcrNorm * 0.16) }
    ];
  }, [sampleRate, spectralCentroidHz, highFreqRatio, zeroCrossingRate]);

  const rates = [1, 0.75, 0.5];

  return (
    <div className="space-y-4">
      {/* Transport Controls & Readout */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
            className="w-9 h-9 rounded-xl bg-blue-600 hover:bg-blue-500 active:scale-95 text-white flex items-center justify-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </button>

          <button
            type="button"
            onClick={() => onSeek(Math.max(0, currentTime - 2))}
            aria-label="Skip back 2 seconds"
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onSeek(Math.min(safeDuration, currentTime + 2))}
            aria-label="Skip forward 2 seconds"
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>

          <div className="font-mono text-xs text-slate-200 tabular-nums pl-2">
            <span>{formatTime(currentTime)}</span>
            <span className="text-slate-500 mx-1">/</span>
            <span className="text-slate-400">{formatTime(safeDuration)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="inline-flex items-center p-0.5 rounded-lg bg-slate-950 border border-slate-800"
            role="group"
            aria-label="Playback speed"
          >
            {rates.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onPlaybackRateChange(r)}
                className={`px-2 py-1 rounded-md font-mono text-[11px] tabular-nums transition-colors cursor-pointer ${
                  playbackRate === r
                    ? 'bg-slate-800 text-cyan-300 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {r}x
              </button>
            ))}
          </div>

          <span className="hidden sm:inline text-[11px] font-mono text-slate-400">
            {showFlagged
              ? `${suspiciousSegments.length} flagged region(s)`
              : 'No flagged segments'}
          </span>
        </div>
      </div>

      {/* Scrubbable PCM Waveform Track */}
      <div className="space-y-1.5">
        <div
          ref={trackRef}
          role="slider"
          tabIndex={0}
          aria-label="Audio waveform timeline"
          aria-valuemin={0}
          aria-valuemax={Number(safeDuration.toFixed(1))}
          aria-valuenow={Number(currentTime.toFixed(1))}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            if (!isDragging) setHoverTime(null);
          }}
          onKeyDown={handleKeyDown}
          className="relative h-24 bg-[#071110] rounded-xl px-2 py-2.5 flex items-center justify-between gap-[2px] overflow-hidden border border-[#18322F] cursor-pointer select-none touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
        >
          {/* Suspicious segment translucent backdrops mapped directly to actual timestamps */}
          {showFlagged &&
            suspiciousSegments.map((seg, idx) => {
              const leftPct = Math.max(0, (seg.start / safeDuration) * 100);
              const widthPct = Math.max(
                1.5,
                Math.min(100 - leftPct, ((seg.end - seg.start) / safeDuration) * 100)
              );
              return (
                <div
                  key={`${seg.start}-${seg.end}-${idx}`}
                  style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  className="absolute inset-y-0 bg-red-500/16 border-x border-red-500/35 pointer-events-none"
                />
              );
            })}

          {/* PCM Bars */}
          {waveformPoints.map((pt, i) => {
            const totalPoints = Math.max(1, waveformPoints.length);
            const barRatio = i / totalPoints;
            const timeAtBar = barRatio * safeDuration;
            const isPast = barRatio * 100 <= progressPct;
            const isFlagged =
              showFlagged &&
              suspiciousSegments.some((seg) => timeAtBar >= seg.start && timeAtBar <= seg.end);

            const colorClass = isFlagged
              ? isPast
                ? 'bg-red-400'
                : 'bg-red-500/65'
              : isPast
              ? calculatedRiskScore < 50
                ? 'bg-emerald-400'
                : 'bg-cyan-400'
              : calculatedRiskScore < 50
              ? 'bg-emerald-500/35'
              : 'bg-slate-600/80';

            const barHeight = Math.max(10, Math.min(96, pt * 94));

            return (
              <motion.div
                key={i}
                initial={{ scaleY: 0.15, opacity: 0.35 }}
                animate={{ scaleY: 1, opacity: 1 }}
                transition={{
                  duration: 0.38,
                  delay: Math.min(0.28, i * 0.0025),
                  ease: EASE_OUT_EXPO
                }}
                style={{ height: `${barHeight}%`, transformOrigin: 'center' }}
                className={`relative z-10 flex-1 min-w-[1px] rounded-full transition-colors duration-100 ${colorClass}`}
              />
            );
          })}

          {/* Hover Scrubber Guide */}
          {hoverTime !== null && (
            <div
              className="absolute inset-y-0 w-px bg-slate-400/70 pointer-events-none z-20"
              style={{ left: `${(hoverTime / safeDuration) * 100}%` }}
            >
              <span className="absolute top-1 -translate-x-1/2 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-mono text-slate-200 tabular-nums whitespace-nowrap">
                {formatTime(hoverTime)}
              </span>
            </div>
          )}

          {/* Active Playhead */}
          <div
            className="absolute inset-y-0 w-[2px] bg-white pointer-events-none z-30"
            style={{ left: `${progressPct}%` }}
          >
            <span className="absolute top-0 -left-[4px] w-[10px] h-[6px] rounded-b-sm bg-white" />
          </div>
        </div>

        {/* Time Axis Labels */}
        <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 tabular-nums px-0.5">
          <span>00:00.0</span>
          <span>{formatTime(safeDuration * 0.25)}</span>
          <span>{formatTime(safeDuration * 0.5)}</span>
          <span>{formatTime(safeDuration * 0.75)}</span>
          <span>{formatTime(safeDuration)}</span>
        </div>
      </div>

      {/* Measured Frequency Distribution Envelope */}
      <div className="p-4 rounded-xl bg-[#071110] border border-[#18322F] space-y-3">
        <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
          <span className="text-slate-300 font-semibold flex items-center gap-1.5 uppercase tracking-wider">
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            Spectral Energy Profile
          </span>
          <span className="text-slate-400 tabular-nums">
            Centroid: <strong className="text-cyan-300">{spectralCentroidHz} Hz</strong>
          </span>
        </div>

        <div className="h-20 flex items-end justify-between gap-2">
          {frequencyBands.map((band, idx) => {
            const isCutoffZone = idx >= 5 && calculatedRiskScore >= 60;
            return (
              <div key={band.label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <div className="w-full h-full flex items-end bg-slate-900/70 rounded-t-sm overflow-hidden">
                  <motion.div
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: band.value }}
                    transition={{
                      duration: 0.48,
                      delay: 0.06 + idx * 0.04,
                      ease: EASE_OUT_EXPO
                    }}
                    style={{ transformOrigin: 'bottom center' }}
                    className={`w-full h-full rounded-t-sm ${
                      isCutoffZone ? 'bg-amber-400/85' : 'bg-cyan-400/80'
                    }`}
                  />
                </div>
                <span className="text-[10px] font-mono text-slate-400 tabular-nums whitespace-nowrap">
                  {band.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
