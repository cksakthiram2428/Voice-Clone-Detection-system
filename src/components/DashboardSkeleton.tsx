import React from 'react';

export const DashboardSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 text-slate-100 animate-in fade-in duration-500">
      
      {/* 1. Terminal Command Masthead Skeleton */}
      <div className="bg-[#090d16] border border-slate-800/80 rounded-xl px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-blue-600/60 animate-pulse" />
          <div className="h-4 w-32 bg-slate-800/80 rounded-md animate-pulse" />
          <div className="h-4 w-40 bg-slate-800/40 rounded-md animate-pulse hidden md:block" />
        </div>
        <div className="h-6 w-28 bg-slate-800/80 rounded-md animate-pulse" />
      </div>

      {/* 2. Top Hero Banner Skeleton: Wide-Left (7 cols) & Narrow-Right (5 cols) */}
      <div className="bg-[#090d16] border border-slate-800/80 rounded-2xl p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          {/* Left Column Skeleton */}
          <div className="lg:col-span-7 space-y-4">
            <div className="h-5 w-48 bg-slate-800/80 rounded-full animate-pulse" />
            <div className="h-9 w-3/4 bg-slate-800/90 rounded-xl animate-pulse" />
            <div className="space-y-2">
              <div className="h-4 w-full bg-slate-800/60 rounded-md animate-pulse" />
              <div className="h-4 w-5/6 bg-slate-800/50 rounded-md animate-pulse" />
            </div>
            <div className="pt-2 flex items-center gap-3">
              <div className="h-10 w-36 bg-blue-900/40 border border-blue-800/60 rounded-xl animate-pulse" />
              <div className="h-10 w-40 bg-slate-800/80 rounded-xl animate-pulse" />
            </div>
          </div>

          {/* Right Column Telemetry Skeleton */}
          <div className="lg:col-span-5 bg-slate-950/80 border border-slate-800/80 rounded-xl p-5 space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800/80">
              <div className="h-3 w-36 bg-slate-800/80 rounded animate-pulse" />
              <div className="h-3 w-24 bg-emerald-900/40 rounded animate-pulse" />
            </div>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex justify-between items-center py-1.5 border-b border-slate-900">
                <div className="h-3 w-28 bg-slate-800/60 rounded animate-pulse" />
                <div className="h-3 w-32 bg-slate-800/80 rounded animate-pulse" />
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* 3. KPI Cards Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {[4, 3, 2, 3].map((cols, idx) => (
          <div 
            key={idx} 
            className={`md:col-span-${cols} p-6 rounded-2xl bg-[#090d16] border border-slate-800/80 space-y-4`}
          >
            <div className="flex items-center justify-between">
              <div className="h-3 w-28 bg-slate-800/80 rounded animate-pulse" />
              <div className="w-8 h-8 rounded-xl bg-slate-800/60 animate-pulse" />
            </div>
            <div className="h-8 w-24 bg-slate-800/90 rounded-lg animate-pulse" />
            <div className="h-3 w-36 bg-slate-800/50 rounded animate-pulse" />
          </div>
        ))}
      </div>

      {/* 4. Asymmetric Chart Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 p-6 rounded-2xl bg-[#090d16] border border-slate-800/80 space-y-4">
          <div className="flex justify-between items-center">
            <div className="h-4 w-48 bg-slate-800/80 rounded animate-pulse" />
            <div className="h-4 w-24 bg-slate-800/60 rounded animate-pulse" />
          </div>
          <div className="h-48 bg-slate-950/80 rounded-xl border border-slate-800/60 animate-pulse flex items-center justify-center">
            <div className="text-xs font-mono text-slate-600">Initializing Multi-Spectral Waveform Telemetry...</div>
          </div>
        </div>

        <div className="lg:col-span-4 p-6 rounded-2xl bg-[#090d16] border border-slate-800/80 space-y-4">
          <div className="h-4 w-40 bg-slate-800/80 rounded animate-pulse" />
          <div className="space-y-3 pt-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 bg-slate-950/80 rounded-xl border border-slate-800/60 animate-pulse" />
            ))}
          </div>
        </div>
      </div>

    </div>
  );
};
