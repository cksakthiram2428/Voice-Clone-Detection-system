import React from 'react';

const KPI_SPANS = ['md:col-span-4', 'md:col-span-3', 'md:col-span-2', 'md:col-span-3'] as const;

export const DashboardSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 text-slate-100" role="status" aria-label="Loading dashboard">
      {/* Terminal Command Masthead Skeleton */}
      <div className="bg-[#0B1A18] border border-[#18322F] rounded-xl px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-4 w-36 rounded-md skeleton-shimmer" />
          <div className="h-4 w-44 rounded-md skeleton-shimmer hidden md:block" />
        </div>
        <div className="h-6 w-28 rounded-md skeleton-shimmer" />
      </div>

      {/* Hero Banner Skeleton */}
      <div className="bg-[#0B1A18] border border-[#18322F] rounded-2xl p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="h-5 w-48 rounded-full skeleton-shimmer" />
            <div className="h-9 w-3/4 rounded-xl skeleton-shimmer" />
            <div className="space-y-2">
              <div className="h-4 w-full rounded-md skeleton-shimmer" />
              <div className="h-4 w-5/6 rounded-md skeleton-shimmer" />
            </div>
            <div className="pt-2 flex items-center gap-3">
              <div className="h-10 w-36 rounded-xl skeleton-shimmer" />
              <div className="h-10 w-40 rounded-xl skeleton-shimmer" />
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-950/80 border border-slate-800/80 rounded-xl p-5 space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800/80">
              <div className="h-3 w-36 rounded skeleton-shimmer" />
              <div className="h-3 w-24 rounded skeleton-shimmer" />
            </div>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex justify-between items-center py-1.5 border-b border-slate-900">
                <div className="h-3 w-28 rounded skeleton-shimmer" />
                <div className="h-3 w-32 rounded skeleton-shimmer" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Asymmetric KPI Cards Skeleton (explicit static classes for Tailwind v4) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {KPI_SPANS.map((spanClass, idx) => (
          <div
            key={idx}
            className={`${spanClass} p-6 rounded-2xl bg-[#0B1A18] border border-[#18322F] space-y-4`}
          >
            <div className="flex items-center justify-between">
              <div className="h-3 w-24 rounded skeleton-shimmer" />
              <div className="w-7 h-7 rounded-lg skeleton-shimmer" />
            </div>
            <div className="h-8 w-20 rounded-lg skeleton-shimmer" />
            <div className="h-3 w-28 rounded skeleton-shimmer" />
          </div>
        ))}
      </div>

      {/* Chart Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 p-6 rounded-2xl bg-[#0B1A18] border border-[#18322F] space-y-4">
          <div className="flex justify-between items-center">
            <div className="h-4 w-48 rounded skeleton-shimmer" />
            <div className="h-4 w-24 rounded skeleton-shimmer" />
          </div>
          <div className="h-48 flex items-end gap-3 pt-4 px-2">
            {[55, 72, 60, 88, 76, 48, 82].map((h, i) => (
              <div key={i} className="flex-1 rounded-t-sm skeleton-shimmer" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 p-6 rounded-2xl bg-[#0B1A18] border border-[#18322F] space-y-4">
          <div className="h-4 w-40 rounded skeleton-shimmer" />
          <div className="space-y-3 pt-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-1.5">
                <div className="flex justify-between">
                  <div className="h-3 w-28 rounded skeleton-shimmer" />
                  <div className="h-3 w-16 rounded skeleton-shimmer" />
                </div>
                <div className="h-2 w-full rounded-full skeleton-shimmer" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Table Skeleton */}
      <div className="bg-[#0B1A18] rounded-2xl border border-[#18322F] overflow-hidden">
        <div className="p-5 border-b border-slate-800/80 flex justify-between items-center">
          <div className="h-5 w-52 rounded skeleton-shimmer" />
          <div className="h-4 w-28 rounded skeleton-shimmer" />
        </div>
        <div className="divide-y divide-slate-800/70">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-4 flex items-center justify-between gap-4">
              <div className="h-3.5 w-28 rounded skeleton-shimmer" />
              <div className="h-3.5 w-44 rounded skeleton-shimmer hidden sm:block" />
              <div className="h-5 w-20 rounded skeleton-shimmer" />
              <div className="h-7 w-24 rounded-lg skeleton-shimmer" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
