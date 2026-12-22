import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { DashboardSkeleton } from '../components/DashboardSkeleton';
import { AnimatedDashboardBackground } from '../components/AnimatedDashboardBackground';
import {
  PhoneCall,
  ShieldAlert,
  Radio,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ChevronRight,
  LogOut,
  UploadCloud
} from 'lucide-react';
import { caseRegistry, LiveEnsembleTelemetryFrame } from '../utils/caseRegistry';
import { EASE_OUT_EXPO, STAGGER_CONTAINER, STAGGER_ITEM } from '../utils/motionConfig';
import { LiquidGlassCard } from '../components/LiquidGlass';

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
    const timer = setTimeout(() => setIsLoading(false), 260);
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
  const highRiskCount = cases.filter((c) => c.overallRiskScore >= 60).length + 83;
  const cloneCount = cases.filter((c) => c.overallRiskScore >= 80).length + 52;

  const recentCalls = cases.map((c) => ({
    caseId: c.id,
    date: c.timestamp.split(' - ')[0] || 'Today',
    duration: c.duration.split(' ')[0],
    riskScore: c.overallRiskScore,
    status: c.riskLevel === 'SAFE' ? 'Safe' : c.riskLevel === 'CRITICAL' ? 'Critical' : 'High',
    indicator: c.whyFlagged[0]?.split(':')[0] || 'Acoustic anomaly check',
    claimedIdentity: c.claimedIdentity,
    actionText: c.overallRiskScore >= 60 ? 'Investigate' : 'Review'
  }));

  const dailyTrend = [
    { day: 'Mon', calls: 180, synthetic: 5 },
    { day: 'Tue', calls: 210, synthetic: 9 },
    { day: 'Wed', calls: 195, synthetic: 4 },
    { day: 'Thu', calls: 240, synthetic: 11 },
    { day: 'Fri', calls: 220, synthetic: 8 },
    { day: 'Sat', calls: 170, synthetic: 7 },
    { day: 'Sun', calls: 213, synthetic: 10 }
  ];

  return (
    <motion.div
      variants={STAGGER_CONTAINER}
      initial="hidden"
      animate="visible"
      className="space-y-6 text-slate-100"
    >
      {/* 1. Compact Operational Session Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1 text-xs">
        <div className="flex items-center gap-2 text-slate-300 min-w-0">
          <span className="font-medium text-teal-300">Command Overview</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="text-slate-400 truncate">
            {user?.email || 'analyst@voxshield.io'}
          </span>
        </div>

        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0D1F1D] hover:bg-rose-950/60 text-slate-300 hover:text-rose-200 border border-[#284743] hover:border-rose-500/40 transition-colors cursor-pointer text-[11px] self-start sm:self-auto"
            title="Sign out of analyst session"
          >
            <LogOut className="w-3 h-3" />
            <span>Sign out</span>
          </button>
        )}
      </div>

      {/* 2. Hero Welcome Panel — Spruce Obsidian Optical Glass with subtle animated acoustic field */}
      <div className="lg-surface lg-surface-elevated text-white rounded-2xl p-6 sm:p-8 relative overflow-hidden">
        <AnimatedDashboardBackground />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-7 space-y-4 text-left">
            <div className="text-[12px] text-teal-300/90 font-medium">
              NIST SP 800-63B · Zero-audio disk retention
            </div>

            <h1
              className="text-3xl sm:text-4xl font-medium text-slate-100 tracking-[-0.015em] leading-[1.15]"
              style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
            >
              Enterprise Voice Security Command
            </h1>

            <p className="text-sm text-slate-300 max-w-xl leading-relaxed">
              Multi-spectral acoustic triage isolating neural vocoder artifacts, laryngeal micro-tremors, and synthetic telephony clones across executive lines and transfer approvals.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('live-analysis')}
                className="px-5 py-2.5 rounded-full bg-[#0B7A6B] hover:bg-[#086055] text-white text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer border border-teal-300/30 whitespace-nowrap"
              >
                <Radio className="w-3.5 h-3.5" />
                <span>Launch live triage</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('upload-analysis')}
                className="px-5 py-2.5 rounded-full bg-[#0D1F1D]/85 hover:bg-[#142C29] text-slate-100 border border-[#284743] text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <UploadCloud className="w-3.5 h-3.5 text-teal-300" />
                <span>Upload audio file</span>
              </button>
            </div>
          </div>

          {/* Unboxed hairline telemetry summary (zero nested bordered card soup) */}
          <div className="lg:col-span-5 lg:border-l lg:border-[#284743]/70 lg:pl-7 divide-y divide-[#18322F] text-xs">
            <div className="pb-2.5 flex items-center justify-between text-slate-400">
              <span className="font-medium text-slate-200">Perimeter summary</span>
              <span className="text-teal-300 font-medium">Volatile RAM</span>
            </div>
            <div className="py-2.5 flex justify-between items-center gap-3">
              <span className="text-slate-400">Inference core</span>
              <span className="text-slate-100 font-medium">Hybrid CNN + Wav2Vec2</span>
            </div>
            <div className="py-2.5 flex justify-between items-center gap-3">
              <span className="text-slate-400">Retention policy</span>
              <span className="text-teal-300 font-medium">Zeroized post-FFT</span>
            </div>
            <div className="py-2.5 flex justify-between items-center gap-3">
              <span className="text-slate-400">Challenge gate</span>
              <span className="text-slate-100 font-mono tabular-nums">&gt; 350 ms tripwire</span>
            </div>
            <div className="pt-2.5 flex justify-between items-center gap-3">
              <span className="text-slate-400">Active analyst</span>
              <span className="text-slate-100 truncate max-w-[180px] font-medium">
                {user?.name || 'SOC Analyst'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Asymmetric KPI Metric Panels */}
      <motion.div
        variants={STAGGER_CONTAINER}
        className="grid grid-cols-1 md:grid-cols-12 gap-4 tabular-nums"
      >
        <motion.div variants={STAGGER_ITEM} className="md:col-span-4">
          <LiquidGlassCard className="p-6 h-full">
            <div className="flex flex-col justify-between h-full space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
                  <PhoneCall className="w-3.5 h-3.5 text-teal-400" />
                  <span>Total calls analyzed</span>
                </div>
                <div
                  className="text-4xl font-medium text-white tracking-tight"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {totalAnalyzed.toLocaleString()}
                </div>
              </div>
              <div className="pt-3 border-t border-[#18322F] flex items-center justify-between text-xs">
                <span className="text-teal-300 flex items-center gap-1 font-medium">
                  <ArrowDownRight className="w-3.5 h-3.5" /> +14.2% volume
                </span>
                <span className="text-slate-400 text-[11px]">Past 7 days</span>
              </div>
            </div>
          </LiquidGlassCard>
        </motion.div>

        <motion.div variants={STAGGER_ITEM} className="md:col-span-3">
          <LiquidGlassCard className="p-6 h-full">
            <div className="flex flex-col justify-between h-full space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-rose-300 font-medium">
                  <Radio className="w-3.5 h-3.5 text-rose-400" />
                  <span>Synthetic clones</span>
                </div>
                <div
                  className="text-4xl font-medium text-rose-300 tracking-tight"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {cloneCount}
                </div>
              </div>
              <div className="pt-3 border-t border-[#18322F] flex items-center justify-between text-xs">
                <span className="text-rose-300 font-medium flex items-center gap-1">
                  <ArrowUpRight className="w-3.5 h-3.5" /> +18.1%
                </span>
                <span className="text-slate-400 text-[11px]">Vocoder hits</span>
              </div>
            </div>
          </LiquidGlassCard>
        </motion.div>

        <motion.div variants={STAGGER_ITEM} className="md:col-span-2">
          <LiquidGlassCard className="p-6 h-full">
            <div className="flex flex-col justify-between h-full space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs text-amber-300 font-medium">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                  <span>High risk</span>
                </div>
                <div
                  className="text-3xl font-medium text-amber-200 tracking-tight"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {highRiskCount}
                </div>
              </div>
              <div className="pt-3 border-t border-[#18322F] text-[11px] text-slate-400">
                Step-up required
              </div>
            </div>
          </LiquidGlassCard>
        </motion.div>

        <motion.div variants={STAGGER_ITEM} className="md:col-span-3">
          <LiquidGlassCard className="p-6 h-full">
            <div className="flex flex-col justify-between h-full space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
                  <Activity className="w-3.5 h-3.5 text-teal-400" />
                  <span>Live ensemble risk</span>
                </div>
                <div
                  className="text-3xl font-medium text-teal-300 tracking-tight"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {latestFrame ? `${latestFrame.fusionScore} / 100` : '42 / 100'}
                </div>
              </div>
              <div className="pt-3 border-t border-[#18322F] flex items-center justify-between text-xs gap-2">
                <span className="text-slate-300 truncate text-[11px]">
                  {latestFrame ? latestFrame.dominantTell : 'Nominal baseline'}
                </span>
                <span className="text-teal-300 font-mono text-[11px] shrink-0">Normal</span>
              </div>
            </div>
          </LiquidGlassCard>
        </motion.div>
      </motion.div>

      {/* 4. Asymmetric Charts & Risk Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <LiquidGlassCard className="lg:col-span-8 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#18322F] pb-4">
            <div>
              <div className="text-xs text-teal-300 font-medium">Acoustic ingestion</div>
              <h2
                className="text-xl font-medium text-white tracking-tight mt-0.5"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                7-Day Call Volume &amp; Synthetic Clones Flagged
              </h2>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#2A4D48]" /> Total ingested
              </span>
              <span className="flex items-center gap-1.5 text-rose-300">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#E11D48]" /> Confirmed clones
              </span>
            </div>
          </div>

          <div className="h-52 flex items-end justify-between gap-2 sm:gap-3 pt-6 px-1 sm:px-2 border-b border-[#18322F] tabular-nums">
            {dailyTrend.map((d, i) => {
              const heightPct = Math.round((d.calls / 260) * 100);
              const synthHeightPct = Math.round((d.synthetic / 20) * 80);
              return (
                <div
                  key={d.day}
                  tabIndex={0}
                  aria-label={`${d.day}: ${d.calls} calls analyzed, ${d.synthetic} synthetic clones`}
                  className="flex-1 flex flex-col items-center gap-1 h-full justify-end group cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal-400 rounded-md"
                >
                  <div className="w-full flex items-end justify-center gap-1 sm:gap-1.5 h-full">
                    <motion.div
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ duration: 0.48, delay: 0.05 + i * 0.04, ease: EASE_OUT_EXPO }}
                      style={{ height: `${heightPct}%`, transformOrigin: 'bottom center' }}
                      className="w-3.5 sm:w-6 bg-[#2A4D48] group-hover:bg-[#3A6A63] rounded-t-xs transition-colors relative"
                    >
                      <div className="opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 bg-[#071110] border border-[#284743] text-white text-[10px] font-mono px-1.5 py-0.5 rounded whitespace-nowrap z-20 transition-opacity">
                        {d.calls}
                      </div>
                    </motion.div>
                    <motion.div
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ duration: 0.52, delay: 0.08 + i * 0.04, ease: EASE_OUT_EXPO }}
                      style={{ height: `${synthHeightPct}%`, transformOrigin: 'bottom center' }}
                      className="w-2 sm:w-3 bg-[#E11D48] group-hover:bg-[#FB7185] rounded-t-xs transition-colors relative"
                    >
                      <div className="opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 bg-rose-950 border border-rose-500/40 text-rose-200 text-[10px] font-mono px-1.5 py-0.5 rounded whitespace-nowrap z-20 transition-opacity">
                        {d.synthetic}
                      </div>
                    </motion.div>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 mt-2">{d.day}</span>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400 font-mono">
            <span>Peak day: Thursday (16 flagged)</span>
            <span>In-memory latency: 18.2 ms</span>
          </div>
        </LiquidGlassCard>

        <LiquidGlassCard className="lg:col-span-4 p-6">
          <div className="flex flex-col justify-between h-full space-y-5">
            <div>
              <div className="text-xs text-teal-300 font-medium">Classification matrix</div>
              <h2
                className="text-xl font-medium text-white tracking-tight mt-0.5 mb-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Risk Severity Index
              </h2>
              <p className="text-xs text-slate-400 mb-5">
                Distribution across 1,428 verified interactions
              </p>

              <div className="space-y-4 tabular-nums">
                {[
                  { label: 'Low risk (0–30)', count: '1,142 (80.0%)', pct: 0.8, color: 'text-teal-300', bar: 'bg-[#14B8A6]', Icon: CheckCircle2 },
                  { label: 'Medium risk (31–60)', count: '200 (14.0%)', pct: 0.14, color: 'text-amber-300', bar: 'bg-amber-500', Icon: Activity },
                  { label: 'High risk (61–80)', count: '58 (4.1%)', pct: 0.041, color: 'text-orange-300', bar: 'bg-orange-500', Icon: AlertTriangle },
                  { label: 'Critical (81–100)', count: '28 (1.9%)', pct: 0.02, color: 'text-rose-300', bar: 'bg-[#E11D48]', Icon: ShieldAlert }
                ].map((row, idx) => {
                  const RowIcon = row.Icon;
                  return (
                    <div key={row.label}>
                      <div className="flex items-center justify-between text-xs mb-1.5 font-mono">
                        <span className={`${row.color} flex items-center gap-1.5`}>
                          <RowIcon className="w-3.5 h-3.5 shrink-0" /> {row.label}
                        </span>
                        <span className="text-slate-300">{row.count}</span>
                      </div>
                      <div className="w-full h-1.5 bg-[#071110] rounded-full overflow-hidden">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: row.pct }}
                          transition={{ duration: 0.5, delay: 0.08 + idx * 0.05, ease: EASE_OUT_EXPO }}
                          style={{ transformOrigin: 'left center' }}
                          className={`h-full w-full ${row.bar} rounded-full`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-[#18322F] text-[12px] text-slate-400 leading-relaxed">
              <span className="text-slate-200 font-medium">Escalation rule: </span>
              Scores of 80 or above dispatch SMS alerts and trigger dynamic phonetic challenge prompts.
            </div>
          </div>
        </LiquidGlassCard>
      </div>

      {/* 5. Recent Forensic Detections Table (fixed row vs button event propagation) */}
      <LiquidGlassCard interactive={false} className="overflow-hidden">
        <div className="p-6 border-b border-[#18322F] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs text-teal-300 font-medium">Live ingestion stream</div>
            <h2
              className="text-xl font-medium text-white tracking-tight mt-0.5"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Recent Forensic Audio Detections
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="text-xs font-medium text-teal-300 hover:text-teal-200 inline-flex items-center gap-1 self-start sm:self-auto cursor-pointer underline underline-offset-4 decoration-teal-500/40"
          >
            <span>View full logs</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="bg-[#071110] text-slate-400 font-mono text-[11px] border-b border-[#18322F]">
              <tr>
                <th className="py-3 px-5 font-medium">Case ID</th>
                <th className="py-3 px-4 font-medium">Timestamp &amp; Length</th>
                <th className="py-3 px-4 font-medium">Claimed Target</th>
                <th className="py-3 px-4 font-medium text-right">Risk Score</th>
                <th className="py-3 px-4 font-medium">Primary Signature</th>
                <th className="py-3 px-5 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#18322F] text-slate-300">
              {recentCalls.map((call) => (
                <tr
                  key={call.caseId}
                  onClick={() => onNavigate('case', call.caseId)}
                  className="hover:bg-white/[0.03] transition-colors cursor-pointer"
                >
                  <td className="py-3.5 px-5 font-mono font-semibold text-teal-300 whitespace-nowrap">
                    {call.caseId}
                  </td>
                  <td className="py-3.5 px-4 font-mono whitespace-nowrap">
                    <div className="text-slate-200">{call.date}</div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" /> {call.duration}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 max-w-xs truncate font-medium text-slate-100">
                    {call.claimedIdentity}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono whitespace-nowrap">
                    <span
                      className={`font-semibold ${
                        call.riskScore >= 80
                          ? 'text-rose-300'
                          : call.riskScore >= 60
                          ? 'text-amber-300'
                          : 'text-teal-300'
                      }`}
                    >
                      {call.riskScore} / 100 · {call.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-300 text-xs max-w-xs truncate">
                    {call.indicator}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigate('case', call.caseId);
                      }}
                      className="group px-3 py-1.5 rounded-full bg-[#0D1F1D] hover:bg-[#0B7A6B] hover:text-white text-slate-200 text-xs border border-[#284743] hover:border-teal-400/40 transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <span>{call.actionText}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-teal-400 group-hover:text-white transition-colors" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </LiquidGlassCard>
    </motion.div>
  );
};
