import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { DashboardSkeleton } from '../components/DashboardSkeleton';
import { AnimatedDashboardBackground } from '../components/AnimatedDashboardBackground';
import { 
  PhoneCall, 
  ShieldAlert, 
  Radio, 
  Activity, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight, 
  AlertTriangle, 
  CheckCircle2, 
  FileText, 
  Play, 
  Clock, 
  ChevronRight,
  LogOut,
  Shield,
  Zap,
  Lock,
  Search,
  UploadCloud,
  Terminal,
  Volume2
} from 'lucide-react';
import { caseRegistry, LiveEnsembleTelemetryFrame } from '../utils/caseRegistry';

interface DashboardPageProps {
  onNavigate: (page: string, caseId?: string) => void;
  onLogout?: () => void;
  user?: { email: string; role: string; name: string } | null;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate, onLogout, user }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [cases, setCases] = useState(() => caseRegistry.getAllCases());
  const [latestFrame, setLatestFrame] = useState<LiveEnsembleTelemetryFrame | null>(() => {
    const history = caseRegistry.getLiveTelemetryHistory();
    return history[0] || null;
  });

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 300);
    const unsubCases = caseRegistry.subscribeToCases(() => {
      setCases(caseRegistry.getAllCases());
    });
    const unsubTelemetry = caseRegistry.subscribeToLiveFusion((frame) => {
      setLatestFrame(frame);
    });
    return () => {
      clearTimeout(timer);
      unsubCases();
      unsubTelemetry();
    };
  }, []);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const totalAnalyzed = 1428 + (cases.length - 3);
  const highRiskCount = cases.filter(c => c.overallRiskScore >= 60).length + 83;
  const cloneCount = cases.filter(c => c.overallRiskScore >= 80).length + 52;

  const recentCalls = cases.map(c => ({
    caseId: c.id,
    date: c.timestamp.split(' - ')[0] || 'Today',
    duration: c.duration.split(' ')[0],
    riskScore: c.overallRiskScore,
    status: c.riskLevel === 'SAFE' ? 'SAFE' : c.riskLevel === 'CRITICAL' ? 'CRITICAL' : 'HIGH',
    indicator: c.whyFlagged[0]?.split(':')[0] || 'Acoustic Anomaly & Vocoder Analysis',
    claimedIdentity: c.claimedIdentity,
    actionText: c.overallRiskScore >= 60 ? 'Investigate' : 'Review'
  }));

  const dailyTrend = [
    { day: 'Mon', calls: 180, synthetic: 5, flagged: 8 },
    { day: 'Tue', calls: 210, synthetic: 9, flagged: 12 },
    { day: 'Wed', calls: 195, synthetic: 4, flagged: 7 },
    { day: 'Thu', calls: 240, synthetic: 11, flagged: 16 },
    { day: 'Fri', calls: 220, synthetic: 8, flagged: 14 },
    { day: 'Sat', calls: 170, synthetic: 7, flagged: 11 },
    { day: 'Sun', calls: 213, synthetic: 10, flagged: 18 }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 12 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} 
      className="space-y-6 text-slate-100 animate-in fade-in duration-700 slide-in-from-bottom-2"
    >
      
      {/* 1. Terminal Command Masthead / Breadcrumb Navigation Archetype */}
      <div className="bg-[#090d16] border border-slate-800/80 rounded-xl px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono animate-in fade-in duration-700">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-bold text-white tracking-wider">VOXSHIELD_SOC</span>
            <span className="text-slate-500">::</span>
            <span className="text-blue-400">COMMAND_NODE_01</span>
          </div>
          <span className="hidden md:inline text-slate-600">|</span>
          <span className="hidden md:inline text-slate-400 text-[11px]">
            SESSION: {user?.email || 'analyst@voxshield.io'} ({user?.role || 'ANALYST'})
          </span>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <span className="text-[10px] text-emerald-400 bg-emerald-950/80 border border-emerald-800/80 px-2 py-0.5 rounded font-mono">
            AAL3 ENFORCED
          </span>
          {onLogout && (
            <button
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900 hover:bg-red-950/60 text-slate-300 hover:text-red-300 border border-slate-700 hover:border-red-800 transition-colors cursor-pointer text-[11px]"
              title="Terminate SOC Analyst Session"
            >
              <LogOut className="w-3 h-3 text-red-400" />
              <span>TERMINATE_SESSION</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Top Welcome / Hero Banner: Glassmorphic Frame with High-Tech Animated Background */}
      <div className="bg-[#090d16]/90 backdrop-blur-xl text-white rounded-2xl p-6 sm:p-8 border border-slate-700/60 shadow-2xl relative overflow-hidden">
        {/* Animated Background Engine */}
        <AnimatedDashboardBackground />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center relative z-10">
          
          {/* Left Column: 7 Columns Wide with Clear Typographic Hierarchy */}
          <div className="lg:col-span-7 space-y-3 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-700/80 text-[11px] text-slate-200 glass-tag shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400/50" />
              <span className="text-blue-400 font-bold">NIST SP 800-63B</span>
              <span className="text-slate-600">&bull;</span>
              <span>Zero-Audio Disk Retention Standard</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight leading-[1.1]">
              Enterprise Voice Security Command
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
              Continuous multi-spectral acoustic triage isolating neural vocoder artifacts, laryngeal micro-tremors, and synthetic telephony clones across executive communications and banking transactions.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigate('live-analysis')}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-600/30 transition-all cursor-pointer border border-blue-400/30"
              >
                <Radio className="w-3.5 h-3.5 text-red-300 animate-pulse" />
                <span>LAUNCH LIVE TRIAGE</span>
              </button>
              <button
                onClick={() => onNavigate('upload-analysis')}
                className="px-4 py-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-slate-700/80 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer glass-tag"
              >
                <UploadCloud className="w-3.5 h-3.5 text-blue-400" />
                <span>UPLOAD AUDIO DOSSIER</span>
              </button>
              {onLogout && (
                <button
                  onClick={onLogout}
                  className="px-3 py-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 text-slate-400 hover:text-red-400 border border-slate-800 hover:border-red-900 text-xs flex items-center gap-1.5 transition-colors cursor-pointer glass-tag"
                >
                  <LogOut className="w-3.5 h-3.5 text-red-400" />
                  <span>LOGOUT</span>
                </button>
              )}
            </div>
          </div>

          {/* Right Column: 5 Columns Wide with High-Density Operational Status */}
          <div className="lg:col-span-5 bg-slate-950/70 backdrop-blur-md border border-slate-700/60 rounded-xl p-5 space-y-3 text-xs glass-tag shadow-xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-slate-400">
              <span className="uppercase text-[10px] tracking-wider font-bold">Perimeter Defense Telemetry</span>
              <span className="text-emerald-400 font-bold text-[10px] px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-700/60 glass-tag">
                ALL_CHANNELS_SECURE
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center py-1 border-b border-slate-900/80">
                <span className="text-slate-400">Inference Core:</span>
                <span className="text-slate-200 font-bold">Hybrid CNN + Wav2Vec2</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-900/80">
                <span className="text-slate-400">RAM Telemetry Mode:</span>
                <span className="text-emerald-400 font-bold">Volatile (Zeroized post-FFT)</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-900/80">
                <span className="text-slate-400">Step-Up Challenge Gate:</span>
                <span className="text-blue-400 font-bold">&gt; 350ms RVC Tripwire Active</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-400">Active Analyst:</span>
                <span className="text-slate-200 truncate max-w-[180px] font-semibold">{user?.name || 'SOC Analyst'}</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* 3. Asymmetric KPI Metric Panels: Leading with Type and Varied Proportions */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        
        {/* Panel 1: Dominant 4-column card for Total Calls Analyzed */}
        <div className="md:col-span-4 p-6 rounded-2xl bg-[#090d16]/80 backdrop-blur-md border border-slate-800/80 shadow-md flex flex-col justify-between space-y-4 glass-tag">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-slate-400 uppercase tracking-wider font-semibold">
              <PhoneCall className="w-3.5 h-3.5 text-blue-400" />
              <span>Total Calls Analyzed</span>
            </div>
            <div className="text-4xl font-bold text-white tracking-tight pt-1">
              {totalAnalyzed.toLocaleString()}
            </div>
          </div>
          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-emerald-400 flex items-center gap-1 font-bold">
              <ArrowDownRight className="w-3 h-3" /> +14.2% volume
            </span>
            <span className="text-slate-400 text-[11px]">past 7 operating days</span>
          </div>
        </div>

        {/* Panel 2: 3-column High-Contrast Synthetic Clones Detected */}
        <div className="md:col-span-3 p-6 rounded-2xl bg-[#1a0c14]/70 backdrop-blur-md border border-rose-900/50 shadow-md flex flex-col justify-between space-y-4 glass-tag">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-rose-400 uppercase tracking-wider font-semibold">
              <Radio className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
              <span>Synthetic Clones</span>
            </div>
            <div className="text-4xl font-bold text-rose-400 tracking-tight pt-1">
              {cloneCount}
            </div>
          </div>
          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-rose-400 font-bold flex items-center gap-1">
              <ArrowUpRight className="w-3 h-3" /> +18.1%
            </span>
            <span className="text-slate-400 text-[11px]">neural vocoder hits</span>
          </div>
        </div>

        {/* Panel 3: 2-column High Risk Step-Up Card */}
        <div className="md:col-span-2 p-6 rounded-2xl bg-[#161209]/70 backdrop-blur-md border border-amber-900/50 shadow-md flex flex-col justify-between space-y-4 glass-tag">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-amber-400 uppercase tracking-wider font-semibold">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span>High Risk</span>
            </div>
            <div className="text-3xl font-bold text-amber-300 tracking-tight pt-1">
              {highRiskCount}
            </div>
          </div>
          <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-400 font-medium">
            Step-up mandated
          </div>
        </div>

        {/* Panel 4: 3-column Live Fusion Risk Score */}
        <div className="md:col-span-3 p-6 rounded-2xl bg-[#091512]/70 backdrop-blur-md border border-emerald-900/50 shadow-md flex flex-col justify-between space-y-4 glass-tag">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-slate-400 uppercase tracking-wider font-semibold">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span>Live Ensemble Risk</span>
            </div>
            <div className="text-3xl font-bold text-emerald-400 tracking-tight pt-1">
              {latestFrame ? `${latestFrame.fusionScore} / 100` : '42 / 100'}
            </div>
          </div>
          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-slate-300 truncate text-[11px] font-medium">
              {latestFrame ? latestFrame.dominantTell : 'Perimeter Safe'}
            </span>
            <span className="text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-700/60 glass-tag">NORMAL</span>
          </div>
        </div>

      </div>

      {/* 4. Asymmetric Charts & Distribution Row (8-col : 4-col split) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Weekly Trend Chart Card: 8 Columns Wide */}
        <div className="lg:col-span-8 bg-[#090d16] p-6 rounded-2xl border border-slate-800 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
            <div>
              <span className="text-[10px] font-mono text-blue-400 uppercase tracking-wider font-semibold">
                Acoustic Ingestion Volume
              </span>
              <h2 className="text-xl font-normal text-white font-serif tracking-tight mt-0.5">
                7-Day Call Volume &amp; Synthetic Clones Flagged
              </h2>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="flex items-center gap-1.5 text-slate-400">
                <span className="w-2 h-2 rounded-xs bg-slate-600" /> Total Ingested
              </span>
              <span className="flex items-center gap-1.5 text-red-400">
                <span className="w-2 h-2 rounded-xs bg-red-500" /> Confirmed Clones
              </span>
            </div>
          </div>

          <div className="h-52 flex items-end justify-between gap-3 pt-6 px-2 border-b border-slate-800/80">
            {dailyTrend.map((d, i) => {
              const heightPct = Math.round((d.calls / 260) * 100);
              const synthHeightPct = Math.round((d.synthetic / 20) * 80);
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group cursor-pointer">
                  <div className="w-full flex items-end justify-center gap-1.5 h-full">
                    {/* Total Bar */}
                    <div 
                      style={{ height: `${heightPct}%` }}
                      className="w-4 sm:w-6 bg-slate-800 group-hover:bg-slate-700 rounded-t-sm transition-all relative"
                    >
                      <div className="opacity-0 group-hover:opacity-100 absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-700 text-white text-[10px] font-mono px-1.5 py-0.5 rounded shadow whitespace-nowrap z-20 transition-opacity">
                        {d.calls} calls
                      </div>
                    </div>
                    {/* Synthetic Clone Bar */}
                    <div 
                      style={{ height: `${synthHeightPct}%` }}
                      className="w-2 sm:w-3 bg-red-500 group-hover:bg-red-400 rounded-t-sm transition-all relative"
                    >
                      <div className="opacity-0 group-hover:opacity-100 absolute -top-7 left-1/2 -translate-x-1/2 bg-red-950 border border-red-800 text-red-200 text-[10px] font-mono px-1.5 py-0.5 rounded shadow whitespace-nowrap z-20 transition-opacity">
                        {d.synthetic} clones
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 mt-2">{d.day}</span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 font-mono pt-1">
            <span>Peak Day: Thursday (16 Flagged for Step-Up)</span>
            <span>Ensemble In-Memory Latency: 18.2ms</span>
          </div>
        </div>

        {/* Risk Distribution Breakdown: 4 Columns Wide */}
        <div className="lg:col-span-4 bg-[#090d16] p-6 rounded-2xl border border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <span className="text-[10px] font-mono text-blue-400 uppercase tracking-wider font-semibold">
              Classification Matrix
            </span>
            <h2 className="text-xl font-normal text-white font-serif tracking-tight mt-0.5 mb-1">
              Risk Severity Index
            </h2>
            <p className="text-xs text-slate-400 mb-5 font-sans">
              Distribution across 1,428 verified telephonic interactions
            </p>

            <div className="space-y-3.5">
              <div>
                <div className="flex items-center justify-between text-xs mb-1 font-mono">
                  <span className="text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Low Risk (0–30)
                  </span>
                  <span className="text-slate-300">1,142 (80.0%)</span>
                </div>
                <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: '80%' }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1 font-mono">
                  <span className="text-amber-400 flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5" /> Medium Risk (31–60)
                  </span>
                  <span className="text-slate-300">200 (14.0%)</span>
                </div>
                <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: '14%' }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1 font-mono">
                  <span className="text-orange-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" /> High Risk (61–80)
                  </span>
                  <span className="text-slate-300">58 (4.1%)</span>
                </div>
                <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                  <div className="h-full bg-orange-500 rounded-full" style={{ width: '4.1%' }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1 font-mono">
                  <span className="text-red-400 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5" /> Critical (81–100)
                  </span>
                  <span className="text-slate-300">28 (1.9%)</span>
                </div>
                <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                  <div className="h-full bg-red-600 rounded-full" style={{ width: '2%' }} />
                </div>
              </div>
            </div>
          </div>

          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-[11px] text-slate-400 font-mono">
            <span className="text-slate-300 font-semibold block mb-0.5">Automated Escalation Rule:</span>
            Scores &ge; 80 automatically dispatch SOC SMS alerts and invoke dynamic phonetic challenge tripwires.
          </div>
        </div>

      </div>

      {/* 5. Recent Suspicious Analysis Table: Asymmetric Column Hierarchy */}
      <div className="bg-[#090d16] rounded-2xl border border-slate-800 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-mono text-blue-400 uppercase tracking-wider font-semibold">
              Live Ingestion Stream
            </span>
            <h2 className="text-xl font-normal text-white font-serif tracking-tight mt-0.5">
              Recent Forensic Audio Detections
            </h2>
            <p className="text-xs text-slate-400 font-sans">
              Acoustic monitoring across inbound executive lines, wire approvals, and helpdesk resets
            </p>
          </div>
          <button
            onClick={() => onNavigate('history')}
            className="text-xs font-mono text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1 self-start sm:self-auto cursor-pointer"
          >
            <span>VIEW_FULL_LOGS</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-5">Case Identifier</th>
                <th className="py-3 px-4">Timestamp &amp; Length</th>
                <th className="py-3 px-4">Claimed Target</th>
                <th className="py-3 px-4">Risk Metric</th>
                <th className="py-3 px-4">Primary Anomaly Signature</th>
                <th className="py-3 px-5 text-right">SOC Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-300 font-sans">
              {recentCalls.map((call, idx) => (
                <tr key={idx} className="hover:bg-slate-900/60 transition-colors">
                  <td className="py-3.5 px-5 font-mono font-bold text-blue-400">
                    {call.caseId}
                  </td>
                  <td className="py-3.5 px-4 font-mono">
                    <div className="text-slate-200">{call.date}</div>
                    <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" /> {call.duration}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 max-w-xs truncate font-medium text-slate-200">
                    {call.claimedIdentity}
                  </td>
                  <td className="py-3.5 px-4 font-mono">
                    <span className={`px-2.5 py-0.5 rounded-md font-bold text-xs glass-tag ${
                      call.riskScore >= 80 ? 'bg-rose-950/80 text-rose-300 border border-rose-600/50 shadow-sm shadow-rose-600/30' :
                      call.riskScore >= 60 ? 'bg-amber-950/80 text-amber-300 border border-amber-600/50 shadow-sm shadow-amber-600/30' :
                      'bg-emerald-950/80 text-emerald-300 border border-emerald-600/50 shadow-sm shadow-emerald-600/30'
                    }`}>
                      {call.riskScore} / 100
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-300 text-xs">
                    <span className="px-2 py-0.5 rounded bg-slate-900/80 border border-slate-700/60 glass-tag text-slate-300">
                      {call.indicator}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-right font-mono">
                    <button
                      onClick={() => onNavigate('case', call.caseId)}
                      className="px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-blue-600 hover:text-white text-slate-200 text-xs border border-slate-700/80 transition-all cursor-pointer inline-flex items-center gap-1.5 glass-tag"
                    >
                      <span>{call.actionText}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-blue-400 group-hover:text-white" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </motion.div>
  );
};
