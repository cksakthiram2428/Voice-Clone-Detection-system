import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ArrowRight,
  LogOut,
  Mic,
  MicOff,
  Upload,
  ShieldCheck,
  ShieldAlert,
  Loader2,
  RotateCcw
} from 'lucide-react';
import {
  AcousticBiometricHead3D,
  BiometricVisualState,
  LiveAudioLevels
} from '../components/landing/AcousticBiometricHead3D';
import { VoxShieldMark } from '../components/landing/VoxShieldMark';
import { LandingPreloader } from '../components/landing/LandingPreloader';
import { caseRegistry } from '../utils/caseRegistry';
import {
  HeroMlDetectionResult,
  ensureHeroModelsLoaded,
  detectAudioFileForHero,
  runHeroPresetScan,
  detectLiveMicFrameForHero
} from '../utils/heroMlDetector';

import studioMicImg from '../assets/images/plate_studio_mic_1797930007165.jpg';
import acousticLensImg from '../assets/images/plate_acoustic_lens_1797930005456.jpg';

interface LandingPageProps {
  onNavigateToLive: () => void;
  onNavigateToUpload: () => void;
  onNavigateToDashboard: () => void;
  onNavigateToLogin: () => void;
  onNavigateToPrivacy: () => void;
  onNavigateToTerms: () => void;
  user: { email: string; role: string; name: string } | null;
  onLogout: () => void;
}

const STUDIO_MIC_SRC = studioMicImg;
const ACOUSTIC_LENS_SRC = acousticLensImg;

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigateToLive,
  onNavigateToUpload,
  onNavigateToDashboard,
  onNavigateToLogin,
  onNavigateToPrivacy,
  onNavigateToTerms,
  user,
  onLogout,
}) => {
  const [revealReady, setRevealReady] = useState<boolean>(false);
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [visualState, setVisualState] = useState<BiometricVisualState>('idle');
  const [heroLayerView, setHeroLayerView] = useState<'all' | 'spindle'>('all');
  const [audioActivity, setAudioActivity] = useState<number>(0.55);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  const [micActive, setMicActive] = useState<boolean>(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [modelsReady, setModelsReady] = useState<boolean>(false);
  const [detection, setDetection] = useState<HeroMlDetectionResult | null>(null);

  const liveAudioRef = useRef<LiveAudioLevels | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const micRafRef = useRef<number>(0);
  const lastMlCheckRef = useRef<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const applyDetection = useCallback((result: HeroMlDetectionResult) => {
    setDetection(result);
    setVisualState(result.visualState);
    setAudioActivity(
      result.verdict === 'flagged' ? 0.96 : result.verdict === 'suspicious' ? 0.8 : 0.48
    );
  }, []);

  // Preload trained ONNX models and sync with live caseRegistry detections
  useEffect(() => {
    let active = true;

    ensureHeroModelsLoaded().then(() => {
      if (active) setModelsReady(true);
    });

    const unsub = caseRegistry.subscribeToLiveFusion((frame) => {
      if (!active) return;
      const score = frame.fusionScore;
      const verdict = score >= 70 ? 'flagged' : score >= 45 ? 'suspicious' : 'authentic';
      applyDetection({
        verdict,
        visualState: verdict === 'authentic' ? 'authentic' : 'suspicious',
        label:
          verdict === 'flagged'
            ? 'Cloned voice flagged'
            : verdict === 'suspicious'
            ? 'Suspicious anomaly'
            : 'Genuine voice verified',
        syntheticProbability: score,
        realProbability: 100 - score,
        cnnScore: frame.cnnScore,
        wav2vec2Score: frame.wav2vec2Score,
        latencyMs: 18.2,
        runtimeMode: 'CALIBRATED',
        modelsLoaded: ['spectrogram_cnn.onnx', 'wav2vec2_clonedetect.onnx'],
        dominantTell: frame.dominantTell,
        sourceLabel: frame.sourceName,
        timestamp: Date.now()
      });
    });

    return () => {
      active = false;
      unsub();
    };
  }, [applyDetection]);

  const stopLiveMic = useCallback(() => {
    if (micRafRef.current) {
      cancelAnimationFrame(micRafRef.current);
      micRafRef.current = 0;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    liveAudioRef.current = null;
    setMicActive(false);
  }, []);

  const toggleLiveMic = useCallback(async () => {
    if (micActive) {
      stopLiveMic();
      return;
    }
    setMicError(null);
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMicError('Mic unavailable in this browser');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.78;
      source.connect(analyser);

      const freqData = new Uint8Array(analyser.frequencyBinCount);
      micStreamRef.current = stream;
      audioCtxRef.current = ctx;
      lastMlCheckRef.current = 0;
      setMicActive(true);
      setVisualState('analyzing');

      const sample = () => {
        analyser.getByteFrequencyData(freqData);
        let bass = 0;
        let mid = 0;
        let treble = 0;
        for (let i = 0; i < 10; i++) bass += freqData[i];
        for (let i = 10; i < 42; i++) mid += freqData[i];
        for (let i = 42; i < 96; i++) treble += freqData[i];
        const b = Math.min(1, bass / (10 * 210));
        const m = Math.min(1, mid / (32 * 185));
        const t = Math.min(1, treble / (54 * 150));
        const energy = (b + m + t) / 3;
        liveAudioRef.current = { bass: b, mid: m, treble: t, energy };

        // Run trained ONNX ensemble on live FFT bins roughly once per second
        const now = performance.now();
        if (now - lastMlCheckRef.current > 1100) {
          lastMlCheckRef.current = now;
          const snapshot = freqData.slice();
          detectLiveMicFrameForHero(snapshot, ctx.sampleRate, energy)
            .then((res) => {
              if (res && micStreamRef.current) {
                applyDetection(res);
              }
            })
            .catch(() => {});
        }

        micRafRef.current = requestAnimationFrame(sample);
      };
      micRafRef.current = requestAnimationFrame(sample);
    } catch {
      setMicError('Mic permission denied');
      stopLiveMic();
    }
  }, [micActive, stopLiveMic, applyDetection]);

  const handleScanFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopLiveMic();
    setMicError(null);
    setIsScanning(true);
    setVisualState('analyzing');
    try {
      const result = await detectAudioFileForHero(file);
      applyDetection(result);
    } catch {
      setMicError('Could not decode audio file');
      setVisualState('idle');
    } finally {
      setIsScanning(false);
      e.target.value = '';
    }
  };

  const handlePresetTest = async (type: 'clone' | 'human') => {
    stopLiveMic();
    setMicError(null);
    setIsScanning(true);
    setVisualState('analyzing');
    try {
      const preset =
        type === 'clone' ? 'ELEVENLABS_V2_CEO_WIRE' : 'HUMAN_EXECUTIVE_AUTHENTIC';
      const result = await runHeroPresetScan(preset);
      applyDetection(result);
    } catch {
      setMicError('Model inference error');
      setVisualState('idle');
    } finally {
      setIsScanning(false);
    }
  };

  const handleResetHero = () => {
    stopLiveMic();
    setDetection(null);
    setVisualState('idle');
    setAudioActivity(0.55);
    setMicError(null);
  };

  useEffect(() => {
    return () => {
      stopLiveMic();
    };
  }, [stopLiveMic]);

  const handleRevealStart = useCallback(() => {
    setRevealReady(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const markImageError = (key: string) => {
    setImageErrors((prev) => ({ ...prev, [key]: true }));
  };

  const resolvedLayer = heroLayerView === 'spindle' ? 1 : 0;
  const isFlagged = detection?.verdict === 'flagged' || detection?.verdict === 'suspicious';
  const isAuthentic = detection?.verdict === 'authentic';

  return (
    <div
      className={`relative min-h-screen bg-[#F3F5F4] text-[#0D211F] overflow-x-clip selection:bg-[#0B7A6B] selection:text-white ${
        revealReady ? 'light-up-ready' : ''
      }`}
    >
      {/* Hidden file input for direct hero audio scan */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleScanFileChange}
        className="hidden"
        aria-label="Scan audio file with trained voice clone detector"
      />

      {/* Short editorial preloader */}
      <LandingPreloader onRevealStart={handleRevealStart} />

      {/* Clean minimal header — dead section anchor links removed */}
      <header
        className={`sticky top-0 z-40 transition-colors duration-200 ${
          scrolled
            ? 'editorial-glass border-b border-[#0D211F]/12'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-10 lg:px-14 h-[4.5rem] flex items-center justify-between gap-8">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-[#0D211F] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0B7A6B]"
          >
            <VoxShieldMark className="w-7 h-7" />
            <span
              className="text-xl tracking-[-0.015em] font-medium"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              VoxShield
            </span>
          </a>

          <nav
            className="hidden md:flex items-center gap-8 text-[14px] font-medium text-[#344C49]"
            aria-label="Primary navigation"
          >
            <button
              type="button"
              onClick={onNavigateToUpload}
              className="hover:text-[#0D211F] underline-offset-8 hover:underline decoration-[#0B7A6B] decoration-[1.5px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Upload Audio
            </button>
            <button
              type="button"
              onClick={onNavigateToLive}
              className="hover:text-[#0D211F] underline-offset-8 hover:underline decoration-[#0B7A6B] decoration-[1.5px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Live Analysis
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {user ? (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onNavigateToDashboard}
                  className="px-4 py-2 rounded-full text-[13px] font-medium bg-[#0D211F] text-[#F3F5F4] hover:bg-[#163633] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Console
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  className="p-2 rounded-full text-[#344C49] hover:text-[#9F1239] hover:bg-[#0D211F]/6 transition-colors cursor-pointer"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onNavigateToLogin}
                className="px-4 py-2 rounded-full text-[13px] font-medium bg-[#0D211F] text-[#F3F5F4] hover:bg-[#163633] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* HERO: Full-bleed 3D acoustic waveform directly linked to trained ONNX ML models */}
      <section
        id="top"
        className="relative w-full min-h-[calc(100svh-4.5rem)] overflow-hidden bg-[#F3F5F4] flex flex-col justify-between"
      >
        {/* Background Layer (z-0): Transparent full-bleed 3D Acoustic Synthesizer Waveform */}
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          aria-hidden="true"
        >
          <AcousticBiometricHead3D
            visualState={visualState}
            activeLayer={resolvedLayer}
            audioActivity={audioActivity}
            detectionScore={detection?.syntheticProbability}
            liveAudioRef={liveAudioRef}
            className="w-full h-full"
          />
        </div>

        {/* Soft directional feather scrim ensuring >= 7:1 text contrast over waveform */}
        <div
          className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-r from-[#F3F5F4] via-[#F3F5F4]/80 to-transparent lg:w-[62%]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-32 z-[1] pointer-events-none bg-gradient-to-t from-[#F3F5F4] to-transparent"
          aria-hidden="true"
        />

        {/* Foreground Layer (z-10) */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-6 md:px-10 lg:px-14 pt-12 pb-10 lg:pt-20 lg:pb-12 flex-1 flex flex-col justify-between gap-14">
          <div className="max-w-2xl space-y-8">
            <h1
              className="text-[clamp(3rem,6.2vw,5.5rem)] font-medium tracking-[-0.015em] leading-[1.12] text-[#0D211F]"
              style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
            >
              <span className="light-up-mask">
                <span
                  className="light-up-layer light-up-ink"
                  style={{ '--reveal-delay': '40ms' } as React.CSSProperties}
                >
                  Catch every
                </span>
              </span>
              <span className="light-up-mask">
                <span
                  className="light-up-layer light-up-accent italic pr-3"
                  style={{ '--reveal-delay': '170ms' } as React.CSSProperties}
                >
                  synthetic
                </span>
              </span>
              <span className="light-up-mask">
                <span
                  className="light-up-layer light-up-ink"
                  style={{ '--reveal-delay': '300ms' } as React.CSSProperties}
                >
                  voice live.
                </span>
              </span>
            </h1>

            <p
              className="text-[18px] leading-[1.65] text-[#344C49] max-w-xl hero-settle"
              style={{ '--reveal-delay': '320ms' } as React.CSSProperties}
            >
              Acoustic verification for live calls. The hero waveform runs directly off VoxShield&rsquo;s trained CNN and Wav2Vec2 models to flag neural voice clones in volatile memory before a transfer clears.
            </p>

            <div
              className="flex flex-wrap items-center gap-6 pt-1 hero-settle"
              style={{ '--reveal-delay': '420ms' } as React.CSSProperties}
            >
              <button
                type="button"
                onClick={onNavigateToLive}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#0B7A6B] hover:bg-[#086055] text-white text-[15px] font-medium shadow-[0_12px_28px_-10px_rgba(11,122,107,0.45)] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Launch live triage</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-[15px] font-medium text-[#0D211F] underline underline-offset-8 decoration-[#0D211F]/30 hover:decoration-[#0B7A6B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Scan audio file
              </button>
            </div>
          </div>

          {/* Bottom anchor row: unboxed metrics left + live ML controls & readout right */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pt-4">
            <div className="w-full lg:w-auto max-w-xl border-t border-[#0D211F]/14 pt-6 grid grid-cols-3 gap-6 sm:gap-12 tabular-nums">
              <div className="space-y-1">
                <div
                  className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0D211F]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  &lt; 3.8%
                </div>
                <div className="text-[12px] sm:text-[13px] text-[#566E6A]">
                  Equal error rate
                </div>
              </div>

              <div className="space-y-1">
                <div
                  className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0D211F]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  0%
                </div>
                <div className="text-[12px] sm:text-[13px] text-[#566E6A]">
                  Audio retained
                </div>
              </div>

              <div className="space-y-1">
                <div
                  className={`text-2xl sm:text-3xl font-semibold tracking-tight ${
                    isFlagged ? 'text-[#9F1239]' : 'text-[#0B7A6B]'
                  }`}
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {detection ? `${detection.syntheticProbability}%` : '< 180ms'}
                </div>
                <div className="text-[12px] sm:text-[13px] text-[#566E6A]">
                  {detection ? 'Clone probability' : 'Edge latency'}
                </div>
              </div>
            </div>

            {/* Right: Direct Trained ML -> 3D Hero Controls */}
            <div className="flex flex-col items-start lg:items-end gap-3">
              {/* Quiet hairline ML detection readout when active or scanned */}
              <div
                aria-live="polite"
                className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] border-t pt-2.5 max-w-lg lg:justify-end ${
                  isFlagged
                    ? 'border-[#9F1239]/35 text-[#9F1239]'
                    : isAuthentic
                    ? 'border-[#0B7A6B]/35 text-[#0B7A6B]'
                    : 'border-[#0D211F]/14 text-[#344C49]'
                }`}
              >
                {isScanning ? (
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Running Spectrogram CNN &amp; Wav2Vec2…
                  </span>
                ) : detection ? (
                  <>
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      {isFlagged ? (
                        <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      )}
                      {detection.label}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums opacity-85">
                      CNN {detection.cnnScore}% · Wav2Vec2 {detection.wav2vec2Score}% · {detection.latencyMs}ms
                    </span>
                    <span className="w-full lg:text-right text-[11px] text-[#566E6A]">
                      {detection.dominantTell}
                    </span>
                  </>
                ) : (
                  <span className="text-[12px] text-[#566E6A]">
                    {modelsReady
                      ? 'Trained CNN & Wav2Vec2 linked — test a voice or enable Live Mic'
                      : 'Initializing trained voice-clone models…'}
                  </span>
                )}
              </div>

              {/* Action controls */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePresetTest('clone')}
                  disabled={isScanning}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[12px] font-medium border backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 ${
                    isFlagged
                      ? 'bg-[#9F1239] text-white border-[#9F1239]'
                      : 'bg-white/80 text-[#9F1239] border-[#9F1239]/30 hover:bg-[#9F1239] hover:text-white'
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Test Clone</span>
                </button>

                <button
                  type="button"
                  onClick={() => handlePresetTest('human')}
                  disabled={isScanning}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[12px] font-medium border backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 ${
                    isAuthentic
                      ? 'bg-[#0B7A6B] text-white border-[#0B7A6B]'
                      : 'bg-white/80 text-[#0B7A6B] border-[#0B7A6B]/30 hover:bg-[#0B7A6B] hover:text-white'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Test Human</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isScanning}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[12px] font-medium border bg-white/80 text-[#0D211F] border-[#0D211F]/14 hover:bg-white backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
                  title="Scan any audio file locally with the trained ONNX models"
                >
                  <Upload className="w-3.5 h-3.5 text-[#0B7A6B]" />
                  <span>Scan Audio</span>
                </button>

                <button
                  type="button"
                  onClick={toggleLiveMic}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[12px] font-medium border backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap ${
                    micActive
                      ? 'bg-[#0D211F] text-white border-[#0D211F]'
                      : 'bg-white/80 text-[#0D211F] border-[#0D211F]/14 hover:bg-white'
                  }`}
                  title="Stream local browser mic audio into the trained ONNX ensemble"
                >
                  {micActive ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-[#0B7A6B]" />}
                  <span>{micActive ? 'Stop Mic' : 'Live Mic'}</span>
                </button>

                {detection && (
                  <button
                    type="button"
                    onClick={handleResetHero}
                    className="p-2 rounded-full border bg-white/80 text-[#566E6A] border-[#0D211F]/14 hover:text-[#0D211F] hover:bg-white transition-colors cursor-pointer"
                    title="Reset 3D wave state"
                    aria-label="Reset 3D wave state"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}

                <div
                  className="inline-flex items-center p-1 rounded-full bg-white/80 backdrop-blur-md border border-[#0D211F]/14 shadow-[0_8px_24px_-12px_rgba(13,33,31,0.16)]"
                  role="tablist"
                  aria-label="3D wave focus mode"
                >
                  {(
                    [
                      { id: 'all', label: 'Full Wave' },
                      { id: 'spindle', label: 'Spindle Core' }
                    ] as const
                  ).map((opt) => {
                    const active = heroLayerView === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setHeroLayerView(opt.id)}
                        className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all duration-200 whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#0D211F] text-[#F3F5F4]'
                            : 'text-[#344C49] hover:text-[#0D211F]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {micError && (
                <span className="text-[11px] font-mono text-[#9F1239]">{micError}</span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Studio Microphone full-bleed background */}
      <section className="relative w-full overflow-hidden border-t border-[#0D211F]/12 bg-[#ECEFED]">
        {!imageErrors.mic && (
          <img
            src={STUDIO_MIC_SRC}
            alt="Ribbon microphone resting beneath a fluted glass baffle on cast concrete in angled daylight."
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => markImageError('mic')}
            className="absolute inset-0 z-0 w-full h-full object-cover object-left lg:object-center opacity-50 pointer-events-none"
          />
        )}
        <div
          className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-l from-[#F3F5F4] via-[#F3F5F4]/88 to-[#F3F5F4]/25"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-10 lg:px-14 py-24 lg:py-32">
          <div className="max-w-2xl lg:ml-auto space-y-10">
            <div className="space-y-5">
              <h2
                className="text-[clamp(2rem,3.6vw,3.1rem)] font-medium tracking-[-0.015em] leading-[1.12] text-[#0D211F]"
                style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
              >
                Measured in physics, not guesswork.
              </h2>
              <p className="text-[17px] leading-[1.68] text-[#344C49]">
                Every call is analyzed directly inside volatile memory using short-time Fourier transforms. Audio waveforms are discarded immediately after scoring, leaving zero recordings on disk.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-8 border-t border-[#0D211F]/14 tabular-nums">
              <div className="space-y-1">
                <div
                  className="text-2xl sm:text-3xl font-medium tracking-tight text-[#0D211F]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  8–12 Hz
                </div>
                <div className="text-[13px] text-[#566E6A]">
                  Vocal fold tremor band
                </div>
              </div>

              <div className="space-y-1">
                <div
                  className="text-2xl sm:text-3xl font-medium tracking-tight text-[#0B7A6B]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  3.8–4.4 kHz
                </div>
                <div className="text-[13px] text-[#566E6A]">
                  Vocoder phase gate
                </div>
              </div>

              <div className="space-y-1">
                <div
                  className="text-2xl sm:text-3xl font-medium tracking-tight text-[#0D211F]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  48 kHz
                </div>
                <div className="text-[13px] text-[#566E6A]">
                  Native FFT sampling
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final Conversion Band with Acoustic Lens full-bleed background */}
      <section className="relative w-full overflow-hidden border-t border-[#0D211F]/12 bg-[#ECEFED]">
        {!imageErrors.lens && (
          <img
            src={ACOUSTIC_LENS_SRC}
            alt="Brushed steel acoustic calibration dial beside a frosted optical glass resonator lens under angled window light."
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => markImageError('lens')}
            className="absolute inset-0 z-0 w-full h-full object-cover object-right opacity-62 pointer-events-none"
          />
        )}
        <div
          className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-r from-[#F3F5F4] via-[#F3F5F4]/88 to-[#F3F5F4]/20"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-10 lg:px-14 py-24 lg:py-32">
          <div className="max-w-xl space-y-6">
            <h2
              className="text-[clamp(2.1rem,4vw,3.3rem)] font-medium tracking-[-0.015em] leading-[1.12] text-[#0D211F]"
              style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
            >
              Inspect live voice streams with confidence.
            </h2>
            <p className="text-[17px] leading-[1.65] text-[#344C49]">
              Open the triage console to replay known voice clone attacks or review flagged forensic cases.
            </p>
            <div className="flex flex-wrap items-center gap-6 pt-2">
              <button
                type="button"
                onClick={onNavigateToLive}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#0B7A6B] hover:bg-[#086055] text-white text-[15px] font-medium shadow-[0_12px_28px_-10px_rgba(11,122,107,0.42)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Open live triage</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onNavigateToDashboard}
                className="text-[15px] font-medium text-[#0D211F] underline underline-offset-8 decoration-[#0D211F]/35 hover:decoration-[#0B7A6B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Go to dashboard
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="relative z-10 border-t border-[#0D211F]/12 bg-[#F3F5F4] py-10 px-6 md:px-10 lg:px-14">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[14px] text-[#566E6A]">
          <div className="flex items-center gap-2.5">
            <VoxShieldMark className="w-5 h-5" />
            <span className="font-medium text-[#0D211F]">VoxShield</span>
            <span aria-hidden="true">·</span>
            <span>Zero-audio retention</span>
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={onNavigateToPrivacy}
              className="hover:text-[#0D211F] underline underline-offset-4 decoration-[#0D211F]/25 hover:decoration-[#0B7A6B] transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={onNavigateToTerms}
              className="hover:text-[#0D211F] underline underline-offset-4 decoration-[#0D211F]/25 hover:decoration-[#0B7A6B] transition-colors cursor-pointer"
            >
              Terms of Service
            </button>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">NIST SP 800-63B</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
