import React, { useState } from 'react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  Sparkles, 
  Sliders, 
  CheckCircle2,
  Lock,
  Zap,
  Info
} from 'lucide-react';
import { RiskLevel, CallScenario } from '../types';

interface RiskScoreGaugeCardProps {
  riskScore: number;
  scenario: CallScenario;
  onRiskChange?: (score: number) => void;
  isCallTerminated?: boolean;
}

export const RiskScoreGaugeCard: React.FC<RiskScoreGaugeCardProps> = ({
  riskScore,
  scenario,
  onRiskChange,
  isCallTerminated = false
}) => {
  const [showSensitivityControl, setShowSensitivityControl] = useState<boolean>(false);

  // Risk categorization
  // Green: Low Risk (0 - 34)
  // Yellow: Medium Risk (35 - 69)
  // Red: High / Critical Risk (70 - 100)
  const isLowRisk = riskScore < 35;
  const isMediumRisk = riskScore >= 35 && riskScore < 70;
  const isHighRisk = riskScore >= 70;

  // Arc Gauge Geometry (240 degree circular gauge)
  const radius = 64;
  const strokeWidth = 11;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const gaugeArcAngle = 240; // degrees
  const arcLength = (gaugeArcAngle / 360) * circumference;
  
  // Progress fraction (0 to 1)
  const progress = Math.min(Math.max(riskScore / 100, 0), 1);
  const strokeDashoffset = arcLength - progress * arcLength;

  // Color mapping based on tri-chromatic palette:
  // Cobalt Blue for Low Risk, Slate for Medium Risk, Signal Crimson for High Risk
  const getRiskColor = () => {
    if (isLowRisk) return {
      primary: '#2563EB', // blue-600
      glow: 'rgba(37, 99, 235, 0.2)',
      bgLight: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-700',
      badgeBg: 'bg-blue-100/90 text-blue-800 border-blue-300',
      statusText: 'SECURE / AUTHENTIC',
      statusSummary: 'Natural acoustic variance, authentic laryngeal micro-tremor, and verified vocal tract resonance confirmed.',
      label: 'Nominal'
    };
    if (isMediumRisk) return {
      primary: '#334155', // slate-700
      glow: 'rgba(51, 65, 85, 0.2)',
      bgLight: 'bg-slate-100',
      border: 'border-slate-300',
      text: 'text-slate-800',
      badgeBg: 'bg-slate-200 text-slate-800 border-slate-300',
      statusText: 'ELEVATED / SUSPICIOUS',
      statusSummary: 'Unusual pitch flatness or slight formant resonance drift detected. Continuous acoustic analysis active.',
      label: 'Elevated'
    };
    return {
      primary: '#DC2626', // rose-600
      glow: 'rgba(220, 38, 38, 0.25)',
      bgLight: 'bg-rose-50',
      border: 'border-rose-200',
      text: 'text-rose-700',
      badgeBg: 'bg-rose-100/90 text-rose-800 border-rose-300',
      statusText: 'CRITICAL / CLONE',
      statusSummary: 'Severe synthetic vocoder artifacts detected. Zero natural breath respiration and inorganic phase continuity.',
      label: 'Critical'
    };
  };

  const currentTheme = getRiskColor();

  // Calculate synthetic vs authentic confidence
  const authenticityConfidence = Math.max(1, 100 - riskScore);
  const cloneProbability = riskScore;

  return (
    <div id="risk-score-gauge-card" className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm relative overflow-hidden flex flex-col justify-between">
      
      {/* Background ambient radial glow matching risk color */}
      <div 
        className="absolute -top-12 -left-12 w-48 h-48 rounded-full pointer-events-none blur-3xl opacity-10 transition-all duration-700"
        style={{ backgroundColor: currentTheme.primary }}
      />

      {/* Header Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 relative z-10">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-md border ${currentTheme.badgeBg}`}>
            {isHighRisk ? (
              <ShieldAlert className="w-4 h-4 text-rose-600 animate-pulse" />
            ) : isMediumRisk ? (
              <AlertTriangle className="w-4 h-4 text-amber-600" />
            ) : (
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
            )}
          </div>
          <div>
            <h3 className="text-xs font-mono font-bold text-slate-800 uppercase tracking-wider">
              REAL-TIME RISK SCORE GAUGE
            </h3>
            <span className="text-[10px] text-slate-500 font-sans">
              Continuous Multi-Layer Biometric Intercept
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => setShowSensitivityControl(!showSensitivityControl)}
            title="Toggle Analyst Score Fine-Tuning Slider"
            className="min-h-[36px] min-w-[36px] sm:min-h-0 sm:min-w-0 p-1 sm:p-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-300 sm:border-slate-200 transition-colors flex items-center justify-center shadow-2xs active:scale-95"
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>
          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-slate-100 border border-slate-200 text-slate-600 font-semibold tracking-tight whitespace-nowrap">
            12ms SLA
          </span>
        </div>
      </div>

      {/* Analyst Score Fine-Tuning Slider (Collapsible / Mobile Optimized) */}
      {showSensitivityControl && onRiskChange && (
        <div className="my-2.5 p-3 bg-slate-50 border border-slate-200 rounded-xl relative z-10 space-y-2 shadow-2xs">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-slate-700 font-bold uppercase">Analyst Risk Override:</span>
            <span className={`font-bold px-2 py-0.5 rounded border text-xs ${currentTheme.badgeBg}`}>
              {riskScore} / 100
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={riskScore}
            onChange={(e) => onRiskChange(Number(e.target.value))}
            className="w-full h-3 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 touch-none py-1"
          />
          <div className="flex justify-between text-[10px] font-mono font-semibold">
            <span className="text-blue-700">0 Safe</span>
            <span className="text-slate-700">35 Elevated</span>
            <span className="text-rose-700">70 Critical</span>
            <span className="text-rose-900">100 Deepfake</span>
          </div>
          {/* Quick preset buttons for mobile tap */}
          <div className="grid grid-cols-3 gap-1 pt-1">
            <button
              type="button"
              onClick={() => onRiskChange(8)}
              className="min-h-[32px] sm:min-h-[36px] px-1.5 py-1 rounded-md bg-blue-50 hover:bg-blue-100 active:bg-blue-200 border border-blue-300 text-blue-800 text-[10px] sm:text-[11px] font-mono font-bold transition-all shadow-2xs whitespace-nowrap tracking-tight"
            >
              8% Nominal
            </button>
            <button
              type="button"
              onClick={() => onRiskChange(52)}
              className="min-h-[32px] sm:min-h-[36px] px-1.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 active:bg-slate-300 border border-slate-300 text-slate-800 text-[10px] sm:text-[11px] font-mono font-bold transition-all shadow-2xs whitespace-nowrap tracking-tight"
            >
              52% Elevated
            </button>
            <button
              type="button"
              onClick={() => onRiskChange(94)}
              className="min-h-[32px] sm:min-h-[36px] px-1.5 py-1 rounded-md bg-rose-50 hover:bg-rose-100 active:bg-rose-200 border border-rose-300 text-rose-800 text-[10px] sm:text-[11px] font-mono font-bold transition-all shadow-2xs whitespace-nowrap tracking-tight"
            >
              94% Synthetic
            </button>
          </div>
        </div>
      )}

      {/* Main Center Gauge Display */}
      <div className="my-3 flex flex-col sm:flex-row items-center justify-around gap-4 relative z-10">
        
        {/* SVG Radial Arc Gauge */}
        <div className="relative w-40 h-40 flex items-center justify-center shrink-0">
          <svg className="w-full h-full transform rotate-150" viewBox="0 0 160 160">
            {/* Background Track (240 degree arc) */}
            <circle
              cx="80"
              cy="80"
              r={normalizedRadius}
              fill="transparent"
              stroke="#e2e8f0"
              strokeWidth={strokeWidth}
              strokeDasharray={`${arcLength} ${circumference}`}
              strokeLinecap="round"
            />

            {/* Threshold Zone Markers (Subtle colored background zones) */}
            {/* Safe Zone (0 - 35%) */}
            <circle
              cx="80"
              cy="80"
              r={normalizedRadius}
              fill="transparent"
              stroke="#2563EB"
              strokeOpacity="0.25"
              strokeWidth={strokeWidth}
              strokeDasharray={`${arcLength * 0.35} ${circumference}`}
              strokeDashoffset="0"
              strokeLinecap="butt"
            />
            {/* Warning Zone (35 - 70%) */}
            <circle
              cx="80"
              cy="80"
              r={normalizedRadius}
              fill="transparent"
              stroke="#475569"
              strokeOpacity="0.25"
              strokeWidth={strokeWidth}
              strokeDasharray={`${arcLength * 0.35} ${circumference}`}
              strokeDashoffset={-arcLength * 0.35}
              strokeLinecap="butt"
            />
            {/* Danger Zone (70 - 100%) */}
            <circle
              cx="80"
              cy="80"
              r={normalizedRadius}
              fill="transparent"
              stroke="#DC2626"
              strokeOpacity="0.25"
              strokeWidth={strokeWidth}
              strokeDasharray={`${arcLength * 0.30} ${circumference}`}
              strokeDashoffset={-arcLength * 0.70}
              strokeLinecap="butt"
            />

            {/* Active Dynamic Colored Fill */}
            <circle
              cx="80"
              cy="80"
              r={normalizedRadius}
              fill="transparent"
              stroke={currentTheme.primary}
              strokeWidth={strokeWidth}
              strokeDasharray={`${arcLength} ${circumference}`}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-500 ease-out"
              style={{
                filter: `drop-shadow(0 0 3px ${currentTheme.glow})`
              }}
            />
          </svg>

          {/* Central Score HUD */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none pt-2">
            <span className="text-[9px] font-mono uppercase tracking-widest text-slate-500 font-semibold">
              RISK INDEX
            </span>
            <div className="flex items-baseline justify-center">
              <span className={`text-4xl font-mono font-extrabold tracking-tighter ${currentTheme.text} transition-colors duration-300`}>
                {riskScore}
              </span>
              <span className="text-xs font-mono text-slate-400 ml-0.5">/100</span>
            </div>
            
            {/* Dynamic Color-Coded Status Badge (Compact size) */}
            <span className={`mt-0.5 px-1.5 py-0.2 rounded text-[8px] sm:text-[9px] font-mono font-bold tracking-tight uppercase border whitespace-nowrap ${currentTheme.badgeBg}`}>
              {currentTheme.label}
            </span>
          </div>
        </div>

        {/* Gauge Telemetry & Threshold Breakdown */}
        <div className="flex-1 w-full space-y-2.5">
          
          {/* Security Analyst Verdict Banner */}
          <div className={`p-2.5 rounded-lg border ${currentTheme.bgLight} ${currentTheme.border} transition-all duration-300`}>
            <div className="flex items-center justify-between text-[11px] font-mono font-bold mb-1">
              <span className={currentTheme.text}>{currentTheme.statusText}</span>
              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-white/80 border border-slate-200 text-slate-600 font-semibold whitespace-nowrap">
                98.4% CONF
              </span>
            </div>
            <p className="text-[11px] text-slate-700 leading-relaxed font-sans font-medium">
              {currentTheme.statusSummary}
            </p>
          </div>

          {/* 3 Threshold Levels Visual Indicator Bar */}
          <div className="space-y-1 bg-slate-50 p-2 rounded-lg border border-slate-200">
            <div className="flex justify-between text-[9px] font-mono text-slate-600 mb-0.5 font-semibold">
              <span>ALERT MATRIX</span>
              <span className="text-slate-400">TIER-1 BANK</span>
            </div>

            {/* Threshold Segments */}
            <div className="grid grid-cols-3 gap-1 text-center font-mono">
              <div className={`p-1 rounded border transition-colors ${
                isLowRisk 
                  ? 'bg-blue-100/90 border-blue-400 text-blue-800 font-bold shadow-2xs' 
                  : 'bg-white border-slate-200 text-slate-400'
              }`}>
                <div className="text-[8px] text-blue-700 font-semibold tracking-tight">0-34</div>
                <div className="text-[9px] font-bold tracking-tight whitespace-nowrap">LOW</div>
              </div>

              <div className={`p-1 rounded border transition-colors ${
                isMediumRisk 
                  ? 'bg-slate-200 border-slate-400 text-slate-800 font-bold shadow-2xs' 
                  : 'bg-white border-slate-200 text-slate-400'
              }`}>
                <div className="text-[8px] text-slate-700 font-semibold tracking-tight">35-69</div>
                <div className="text-[9px] font-bold tracking-tight whitespace-nowrap">MED</div>
              </div>

              <div className={`p-1 rounded border transition-colors ${
                isHighRisk 
                  ? 'bg-rose-100/90 border-rose-400 text-rose-800 font-bold animate-pulse shadow-2xs' 
                  : 'bg-white border-slate-200 text-slate-400'
              }`}>
                <div className="text-[8px] text-rose-700 font-semibold tracking-tight">70-100</div>
                <div className="text-[9px] font-bold tracking-tight whitespace-nowrap">HIGH</div>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Footer Metrics Breakdown */}
      <div className="pt-2 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-center font-mono relative z-10">
        <div className="bg-slate-50 p-1 sm:p-1.5 rounded border border-slate-200">
          <span className="text-slate-500 block text-[8px] sm:text-[9px] font-medium whitespace-nowrap tracking-tight">SYNTHETIC</span>
          <span className={`font-bold text-[10px] sm:text-xs ${isHighRisk ? 'text-rose-700' : 'text-slate-800'}`}>
            {cloneProbability}%
          </span>
        </div>

        <div className="bg-slate-50 p-1 sm:p-1.5 rounded border border-slate-200">
          <span className="text-slate-500 block text-[8px] sm:text-[9px] font-medium whitespace-nowrap tracking-tight">AUTHENTICITY</span>
          <span className={`font-bold text-[10px] sm:text-xs ${isLowRisk ? 'text-blue-700' : 'text-slate-800'}`}>
            {authenticityConfidence}%
          </span>
        </div>

        <div className="bg-slate-50 p-1 sm:p-1.5 rounded border border-slate-200">
          <span className="text-slate-500 block text-[8px] sm:text-[9px] font-medium whitespace-nowrap tracking-tight">VOCODER</span>
          <span className={`font-bold text-[10px] sm:text-xs ${scenario.metrics.vocoderArtifactScore > 60 ? 'text-rose-700' : 'text-slate-800'}`}>
            {scenario.metrics.vocoderArtifactScore}%
          </span>
        </div>

        <div className="bg-slate-50 p-1 sm:p-1.5 rounded border border-slate-200">
          <span className="text-slate-500 block text-[8px] sm:text-[9px] font-medium whitespace-nowrap tracking-tight">COSINE</span>
          <span className={`font-bold text-[10px] sm:text-xs ${scenario.metrics.enrolledDistanceCosine > 0.8 ? 'text-blue-700' : 'text-slate-800'}`}>
            {(scenario.metrics.enrolledDistanceCosine * 100).toFixed(0)}%
          </span>
        </div>
      </div>

    </div>
  );
};
