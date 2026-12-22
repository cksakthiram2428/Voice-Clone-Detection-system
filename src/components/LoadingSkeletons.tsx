import React from 'react';

export const HistoryRowsSkeleton: React.FC<{ rows?: number }> = ({ rows = 6 }) => (
  <>
    {Array.from({ length: rows }).map((_, i) => (
      <tr key={i} className="border-b border-slate-800/70">
        <td className="py-4 px-4">
          <div className="h-3.5 w-28 rounded skeleton-shimmer" />
        </td>
        <td className="py-4 px-4 space-y-1.5">
          <div className="h-3.5 w-24 rounded skeleton-shimmer" />
          <div className="h-2.5 w-14 rounded skeleton-shimmer" />
        </td>
        <td className="py-4 px-4 space-y-1.5">
          <div className="h-3.5 w-40 rounded skeleton-shimmer" />
          <div className="h-2.5 w-32 rounded skeleton-shimmer" />
        </td>
        <td className="py-4 px-4">
          <div className="h-5 w-24 rounded skeleton-shimmer" />
        </td>
        <td className="py-4 px-4">
          <div className="h-3.5 w-44 rounded skeleton-shimmer" />
        </td>
        <td className="py-4 px-4">
          <div className="h-3.5 w-28 rounded skeleton-shimmer" />
        </td>
        <td className="py-4 px-4 text-right">
          <div className="h-7 w-24 rounded-lg skeleton-shimmer ml-auto" />
        </td>
      </tr>
    ))}
  </>
);

export const CaseProfileSkeleton: React.FC = () => (
  <div className="space-y-6" aria-label="Loading case profile" role="status">
    {/* Back nav & action bar */}
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="h-4 w-48 rounded skeleton-shimmer" />
      <div className="flex items-center gap-2">
        <div className="h-9 w-36 rounded-xl skeleton-shimmer" />
        <div className="h-9 w-48 rounded-xl skeleton-shimmer" />
      </div>
    </div>

    {/* Case Hero Card */}
    <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div className="space-y-3 flex-1">
        <div className="flex items-center gap-2">
          <div className="h-5 w-28 rounded skeleton-shimmer" />
          <div className="h-5 w-36 rounded skeleton-shimmer" />
        </div>
        <div className="h-7 w-2/3 rounded-lg skeleton-shimmer" />
        <div className="h-3.5 w-1/2 rounded skeleton-shimmer" />
      </div>
      <div className="flex items-center gap-5 bg-slate-950/70 p-4 rounded-xl border border-slate-800 shrink-0">
        <div className="space-y-2 text-center">
          <div className="h-3 w-20 rounded skeleton-shimmer mx-auto" />
          <div className="h-8 w-16 rounded skeleton-shimmer mx-auto" />
        </div>
        <div className="h-10 w-px bg-slate-800" />
        <div className="space-y-2">
          <div className="h-3 w-28 rounded skeleton-shimmer" />
          <div className="h-3 w-32 rounded skeleton-shimmer" />
        </div>
      </div>
    </div>

    {/* Tabs */}
    <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
      {[180, 160, 190, 150].map((w, i) => (
        <div key={i} className="h-9 rounded-xl skeleton-shimmer" style={{ width: `${w}px` }} />
      ))}
    </div>

    {/* Waveform Player Card */}
    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="h-4 w-56 rounded skeleton-shimmer" />
        <div className="h-3.5 w-24 rounded skeleton-shimmer" />
      </div>
      <div className="h-24 w-full rounded-xl skeleton-shimmer" />
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl skeleton-shimmer" />
          <div className="h-3.5 w-32 rounded skeleton-shimmer" />
        </div>
        <div className="h-3.5 w-40 rounded skeleton-shimmer" />
      </div>
    </div>

    {/* Segments Card */}
    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-3">
      <div className="h-4 w-64 rounded skeleton-shimmer" />
      <div className="h-16 w-full rounded-xl skeleton-shimmer" />
      <div className="h-16 w-full rounded-xl skeleton-shimmer" />
    </div>
  </div>
);

export const PriorityQueueSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => (
  <div className="space-y-2.5">
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-950/80 border border-slate-800"
      >
        <div className="w-5 h-5 rounded skeleton-shimmer shrink-0" />
        <div className="flex-1 space-y-1.5">
          <div className="h-3.5 w-44 rounded skeleton-shimmer" />
          <div className="h-2.5 w-64 rounded skeleton-shimmer" />
        </div>
        <div className="h-6 w-20 rounded skeleton-shimmer shrink-0" />
      </div>
    ))}
  </div>
);
