import React from 'react';
import { ShieldAlert, Radio, Home } from 'lucide-react';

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
      <div className="w-16 h-16 rounded-2xl bg-rose-950/60 border border-rose-500/35 flex items-center justify-center text-rose-300">
        <ShieldAlert className="w-8 h-8" />
      </div>

      <div className="space-y-3 max-w-md">
        <div className="text-xs font-mono text-rose-300 font-medium">
          Error 404 · Route not found
        </div>
        <h1
          className="text-3xl sm:text-4xl font-medium text-white tracking-[-0.015em]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Page could not be found
        </h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          The requested investigation route or case record does not exist or has been released under zero-audio retention rules.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B7A6B] hover:bg-[#086055] text-white text-xs font-medium transition-colors cursor-pointer"
        >
          <Home className="w-4 h-4" />
          <span>Return to dashboard</span>
        </button>
        <button
          type="button"
          onClick={onNavigateLive}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0D1F1D] hover:bg-[#142C29] border border-[#284743] text-slate-200 text-xs font-medium transition-colors cursor-pointer"
        >
          <Radio className="w-4 h-4 text-teal-300" />
          <span>Launch live triage</span>
        </button>
      </div>
    </div>
  );
};
