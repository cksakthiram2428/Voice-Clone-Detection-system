import React from 'react';
import { ShieldAlert, ArrowLeft, Radio, FileText, Home } from 'lucide-react';

interface NotFoundPageProps {
  onNavigateHome: () => void;
  onNavigateLive: () => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  onNavigateHome,
  onNavigateLive
}) => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 space-y-6">
      <div className="w-16 h-16 rounded-2xl bg-red-950/60 border border-red-800/80 flex items-center justify-center text-red-400 shadow-lg shadow-red-950/40">
        <ShieldAlert className="w-8 h-8" />
      </div>

      <div className="space-y-2 max-w-md">
        <span className="text-xs font-mono font-bold text-red-400 uppercase tracking-widest px-2.5 py-1 rounded bg-red-950/80 border border-red-800">
          HTTP 404 &bull; ROUTE NOT FOUND
        </span>
        <h1 className="text-3xl font-extrabold text-white tracking-tight pt-2">
          Forensic Telemetry Vector Missing
        </h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          The requested security investigation route or case dossier does not exist or has been securely purged per Zero-Audio Retention protocols.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          onClick={onNavigateHome}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20 transition-all cursor-pointer"
        >
          <Home className="w-4 h-4" />
          <span>Return to SOC Dashboard</span>
        </button>
        <button
          onClick={onNavigateLive}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
        >
          <Radio className="w-4 h-4 text-red-400" />
          <span>Launch Live Triage</span>
        </button>
      </div>
    </div>
  );
};
