import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Radio, 
  UploadCloud, 
  ArrowRight, 
  Cpu, 
  Activity, 
  Lock, 
  CheckCircle2, 
  Terminal, 
  FileText, 
  Zap, 
  Layers,
  Scale,
  LogOut,
  Sliders,
  Volume2,
  AlertTriangle
} from 'lucide-react';
import { AcousticCanvas3D, ThreatMode } from '../components/landing/AcousticCanvas3D';
import { ThreatSimulator3D } from '../components/landing/ThreatSimulator3D';
import { LayerExploder3D } from '../components/landing/LayerExploder3D';
import { PhoneticChallengeDemo } from '../components/landing/PhoneticChallengeDemo';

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
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [threatMode, setThreatMode] = useState<ThreatMode>('genuine');
  const [activeLayer, setActiveLayer] = useState<number>(0);
  const [audioActivity, setAudioActivity] = useState<number>(0.5);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#070a12] text-slate-100 selection:bg-blue-600 selection:text-white font-sans overflow-x-hidden">
      
      {/* 1. 3D WebGL Background Canvas */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <AcousticCanvas3D
          threatMode={threatMode}
          scrollProgress={scrollProgress}
          activeLayer={activeLayer}
          audioActivity={audioActivity}
        />
      </div>

      {/* 2. Nav Archetype: Terminal Command Masthead (Edge-to-edge, military SOC style) */}
      <header className="sticky top-0 z-40 bg-[#070a12]/90 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto h-14 flex items-center justify-between">
          
          {/* Left: Terminal Node Info */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="font-mono text-xs font-bold tracking-wider text-white">VOXSHIELD</span>
              <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">:: FORENSIC_NODE_01</span>
            </div>
            <div className="hidden md:flex items-center gap-3 text-[11px] font-mono text-slate-400 pl-4 border-l border-slate-800">
              <span>FREQ_BAND: 0-8000Hz</span>
              <span>&bull;</span>
              <span>SAMPLING: 48kHz_24BIT</span>
              <span>&bull;</span>
              <span>LATENCY: &lt;180ms</span>
            </div>
          </div>

          {/* Right: Edge-Aligned Direct Command Triggers */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={onNavigateToLive}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-mono border border-slate-700 transition-colors cursor-pointer"
            >
              <Radio className="w-3.5 h-3.5 text-red-400 animate-pulse" />
              <span>LIVE_TRIAGE</span>
            </button>

            <button
              onClick={onNavigateToUpload}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-mono border border-slate-700 transition-colors cursor-pointer"
            >
              <UploadCloud className="w-3.5 h-3.5 text-blue-400" />
              <span>UPLOAD_WAV</span>
            </button>

            {user ? (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
                <button
                  onClick={onNavigateToDashboard}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-mono font-bold transition-all cursor-pointer"
                >
                  <Terminal className="w-3.5 h-3.5" />
                  <span>SOC_DASHBOARD</span>
                </button>
                <button
                  onClick={onLogout}
                  className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-xs transition-colors cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onNavigateToLogin}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-mono font-bold transition-all cursor-pointer"
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>ANALYST_LOGIN</span>
              </button>
            )}
          </div>

        </div>
      </header>

      {/* 3. Hero Section: Asymmetric, Left-Biased Editorial Layout (No hero gradient) */}
      <section className="relative z-10 pt-16 pb-20 sm:pt-24 sm:pb-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: 7 Columns wide with Newsreader display typography */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-blue-400 font-bold">NIST SP 800-63B</span>
              <span className="text-slate-500">&bull;</span>
              <span>Zero-Audio Disk Retention Standard</span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-normal text-white tracking-tight leading-[1.05] font-serif">
              Real-Time Defense Against <br />
              <span className="italic text-blue-400">AI Voice Clones</span> &amp; <br />
              Telephony Deepfakes.
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed font-sans">
              Continuous multi-spectral acoustic inspection isolating neural vocoder phase discontinuities, laryngeal human micro-tremors, and generative diffusion anomalies during high-value phone transactions.
            </p>

            {/* Asymmetric Command Action Cluster */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={onNavigateToLive}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs font-bold transition-all cursor-pointer shadow-lg shadow-blue-600/20"
              >
                <Radio className="w-3.5 h-3.5 text-red-300 animate-pulse" />
                <span>LAUNCH LIVE TRIAGE CONSOLE</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </button>

              <button
                onClick={onNavigateToUpload}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 font-mono text-xs border border-slate-700 transition-colors cursor-pointer"
              >
                <UploadCloud className="w-3.5 h-3.5 text-blue-400" />
                <span>UPLOAD AUDIO DOSSIER</span>
              </button>

              <button
                onClick={onNavigateToLogin}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-slate-200 font-mono text-xs border border-slate-800 transition-colors cursor-pointer"
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>SOC LOGIN</span>
              </button>
            </div>
          </div>

          {/* Right Column: 5 Columns wide with Live Telemetry Matrix */}
          <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 backdrop-blur-md space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs font-mono text-slate-400">
              <span>TELEMETRY_STREAM</span>
              <span className="text-emerald-400 font-bold">PASS_ONLINE</span>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="flex justify-between items-center p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-slate-400">Equal Error Rate (EER):</span>
                <span className="text-blue-400 font-bold">&lt; 3.8% (ASVspoof 2021)</span>
              </div>

              <div className="flex justify-between items-center p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-slate-400">Disk Retention Guarantee:</span>
                <span className="text-emerald-400 font-bold">0% (Volatile RAM Only)</span>
              </div>

              <div className="flex justify-between items-center p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-slate-400">Edge Decision Latency:</span>
                <span className="text-sky-400 font-bold">&lt; 180 ms</span>
              </div>

              <div className="flex justify-between items-center p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-slate-400">Multi-Model Ensemble:</span>
                <span className="text-indigo-400 font-bold">CNN + Wav2Vec + Prosody</span>
              </div>
            </div>

            <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-[11px] text-slate-400 font-mono leading-relaxed">
              &gt; Telephony streams are processed via in-memory short-time Fourier transforms (STFT). Raw waveforms are discarded immediately after feature extraction.
            </div>
          </div>

        </div>
      </section>

      {/* 4. Interactive Live Threat Simulator */}
      <section className="relative z-10 py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-900">
        <ThreatSimulator3D
          onModeChange={(mode) => setThreatMode(mode)}
          onSetAudioActivity={(level) => setAudioActivity(level)}
        />
      </section>

      {/* 6. Interactive 3D Layer Breakdown */}
      <section className="relative z-10 py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-900">
        <LayerExploder3D
          onSelectLayer={(idx) => setActiveLayer(idx)}
          onModeChange={(mode) => setThreatMode(mode)}
        />
      </section>

      {/* 7. Dynamic Step-Up Phonetic Challenge Showcase */}
      <section className="relative z-10 py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-900">
        <PhoneticChallengeDemo />
      </section>

      {/* 8. Conversion Command Call */}
      <section className="relative z-10 py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-900">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 sm:p-12 text-left space-y-6">
          <div className="max-w-2xl space-y-2">
            <span className="text-[10px] font-mono text-blue-400 uppercase tracking-wider font-bold">
              Ready to Inspect Live Voice Streams?
            </span>
            <h2 className="text-3xl sm:text-4xl font-normal text-white font-serif tracking-tight">
              Launch the Real-Time Investigation Console
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Access the live acoustic triage terminal, replay historical deepfake attack vectors, or initiate dynamic phonetic challenge verifications.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={onNavigateToLive}
              className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs font-bold transition-all cursor-pointer shadow-lg shadow-blue-600/20"
            >
              LAUNCH LIVE TRIAGE CONSOLE
            </button>
            <button
              onClick={onNavigateToDashboard}
              className="px-6 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 font-mono text-xs border border-slate-700 transition-colors cursor-pointer"
            >
              OPEN SOC TERMINAL
            </button>
          </div>
        </div>
      </section>

      {/* 9. Landing Footer with Verified Policy Links */}
      <footer className="relative z-10 border-t border-slate-900 bg-[#070a12] py-8 px-4 sm:px-6 lg:px-8 text-xs font-mono text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-blue-500" />
            <span>VOXSHIELD DEFENSE CORE &bull; ZERO-AUDIO RETENTION COMPLIANT</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={onNavigateToPrivacy}
              className="text-slate-400 hover:text-slate-200 underline underline-offset-2 transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <span>&bull;</span>
            <button
              onClick={onNavigateToTerms}
              className="text-slate-400 hover:text-slate-200 underline underline-offset-2 transition-colors cursor-pointer"
            >
              Terms of Service
            </button>
            <span>&bull;</span>
            <span className="text-slate-500">NIST SP 800-63B &bull; ISO 27001</span>
          </div>
        </div>
      </footer>

    </div>
  );
};
