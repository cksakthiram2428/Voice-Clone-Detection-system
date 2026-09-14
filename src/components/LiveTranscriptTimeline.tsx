import React from 'react';
import { 
  MessageSquare, 
  AlertTriangle, 
  CheckCircle2, 
  Volume2, 
  Clock, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { TranscriptEntry } from '../types';

interface LiveTranscriptTimelineProps {
  transcripts: TranscriptEntry[];
  selectedSegmentId: string | null;
  onSelectSegment: (segment: TranscriptEntry) => void;
}

export const LiveTranscriptTimeline: React.FC<LiveTranscriptTimelineProps> = ({
  transcripts,
  selectedSegmentId,
  onSelectSegment
}) => {
  return (
    <div className="terminal-card bg-white border border-slate-200 space-y-3 shadow-sm">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-blue-600" />
          <span className="font-mono-code text-xs font-bold text-slate-800 tracking-wider">
            SYNCHRONIZED SPEECH TRANSCRIPT & ARTIFACT ANNOTATION
          </span>
        </div>
        <span className="text-[9px] font-mono-code px-1.5 py-0.2 rounded bg-slate-100 border border-slate-200 text-slate-600 font-semibold whitespace-nowrap tracking-tight">
          48kHz ALIGN
        </span>
      </div>

      {/* Transcript List */}
      <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
        {transcripts.map((entry) => {
          const isCaller = entry.speaker === 'Caller';
          const isSelected = selectedSegmentId === entry.id;

          return (
            <div
              key={entry.id}
              onClick={() => onSelectSegment(entry)}
              className={`p-2.5 rounded-lg border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-slate-50 border-blue-600 shadow-xs ring-1 ring-blue-600/30'
                  : entry.isArtifact
                    ? 'bg-rose-50/70 border-rose-200 hover:bg-rose-50 shadow-2xs'
                    : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100/70'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5 mb-1 text-xs font-mono-code">
                <div className="flex items-center gap-1.5">
                  <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold whitespace-nowrap tracking-tight ${
                    isCaller 
                      ? 'bg-slate-200 text-slate-800 border border-slate-300' 
                      : 'bg-blue-50 text-blue-800 border border-blue-200'
                  }`}>
                    {entry.speaker}
                  </span>
                  <span className="text-slate-500 flex items-center gap-1 whitespace-nowrap text-[9px]">
                    <Clock className="w-2.5 h-2.5" />
                    {entry.timestamp}
                  </span>
                </div>

                {entry.isArtifact && (
                  <span className="text-[9px] font-bold text-rose-700 bg-rose-100 border border-rose-300 px-1.5 py-0.2 rounded flex items-center gap-1 animate-pulse whitespace-nowrap tracking-tight">
                    <AlertTriangle className="w-2.5 h-2.5" />
                    {entry.artifactLabel || 'Acoustic Anomaly Flagged'}
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-800 font-sans leading-relaxed">
                "{entry.text}"
              </p>

              {entry.isArtifact && (
                <div className="mt-1.5 pt-1.5 border-t border-rose-200 flex items-center justify-between text-[10px] font-mono-code text-rose-800">
                  <span className="truncate">FORENSIC: Phase discontinuity + flat F0</span>
                  <span className="font-bold text-rose-700 shrink-0 text-[9px] px-1 py-0.2 rounded bg-rose-100/80 border border-rose-200 tracking-tight">
                    +{entry.riskContribution}% Risk
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
};
