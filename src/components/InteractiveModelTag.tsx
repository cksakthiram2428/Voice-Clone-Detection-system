import React from 'react';
import { Info, Sparkles, Activity, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { getTagDetailInfo, TagDetailInfo } from '../data/tagDetails';

interface InteractiveModelTagProps {
  tag: string;
  modelName: string;
  score?: number;
  weight?: string;
  onTagClick: (info: TagDetailInfo) => void;
  size?: 'sm' | 'md' | 'lg';
  showInfoIcon?: boolean;
  className?: string;
}

export const InteractiveModelTag: React.FC<InteractiveModelTagProps> = ({
  tag,
  modelName,
  score = 50,
  weight = '20%',
  onTagClick,
  size = 'md',
  showInfoIcon = true,
  className = ''
}) => {
  const info = getTagDetailInfo(tag, modelName, score, weight);
  const isCritical = info.severity === 'CRITICAL';
  const isHigh = info.severity === 'HIGH';
  const isSafe = info.severity === 'SAFE';

  const severityStyle = isCritical
    ? 'bg-red-950/80 hover:bg-red-900/90 text-red-300 border-red-700/80 shadow-[0_0_12px_rgba(239,68,68,0.25)]'
    : isHigh
    ? 'bg-amber-950/80 hover:bg-amber-900/90 text-amber-300 border-amber-700/80 shadow-[0_0_12px_rgba(245,158,11,0.25)]'
    : isSafe
    ? 'bg-emerald-950/80 hover:bg-emerald-900/90 text-emerald-300 border-emerald-700/80 shadow-[0_0_12px_rgba(16,185,129,0.25)]'
    : 'bg-blue-950/80 hover:bg-blue-900/90 text-blue-300 border-blue-700/80 shadow-[0_0_12px_rgba(59,130,246,0.25)]';

  const pulseDotColor = isCritical
    ? 'bg-red-400'
    : isHigh
    ? 'bg-amber-400'
    : isSafe
    ? 'bg-emerald-400'
    : 'bg-blue-400';

  const sizeClasses = size === 'sm'
    ? 'text-[10px] px-2 py-0.5 gap-1'
    : size === 'lg'
    ? 'text-xs px-3 py-1.5 gap-2'
    : 'text-[11px] px-2.5 py-1 gap-1.5';

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onTagClick(info);
      }}
      className={`group relative inline-flex items-center font-mono font-bold tracking-tight rounded-xl border backdrop-blur-md transition-all duration-200 cursor-pointer active:scale-95 ${severityStyle} ${sizeClasses} ${className}`}
      title="Click for forensic acoustic deep-dive & telemetry matrix"
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${pulseDotColor} ${isCritical ? 'animate-ping' : isHigh ? 'animate-pulse' : ''}`} />
      
      <span className="truncate max-w-[160px] sm:max-w-none">{tag}</span>

      {showInfoIcon && (
        <span className="opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-current ml-0.5">
          <Info className="w-3 h-3" />
        </span>
      )}
    </button>
  );
};
