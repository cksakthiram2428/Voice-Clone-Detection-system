import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Search,
  Clock,
  ChevronRight,
  FileText,
  Loader2,
  AlertCircle,
  RefreshCw,
  X,
  Eye,
  CheckCircle2,
  ShieldAlert,
  AlertTriangle
} from 'lucide-react';
import { caseRegistry } from '../utils/caseRegistry';
import { HistoryRowsSkeleton } from '../components/LoadingSkeletons';
import { PriorityQueueBoard } from '../components/PriorityQueueBoard';
import { ModalDialog } from '../components/ModalDialog';
import { useToast, ToastPosition } from '../components/ToastContext';

interface HistoryPageProps {
  onNavigateToCase: (caseId: string) => void;
  onOpenReportModal: () => void;
}

interface HistoryItem {
  caseId: string;
  date: string;
  duration: string;
  caller: string;
  account: string;
  riskScore: number;
  riskLevel: 'CRITICAL' | 'HIGH' | 'SAFE';
  indicator: string;
  language: string;
  status: string;
}

/** Safe React text highlighter — zero dangerouslySetInnerHTML */
const HighlightMatch: React.FC<{ text: string; query: string }> = ({ text, query }) => {
  const trimmed = query.trim();
  if (!trimmed) return <>{text}</>;
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'ig');
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === trimmed.toLowerCase() ? (
          <mark
            key={i}
            className="bg-amber-400/25 text-amber-200 rounded-[3px] px-0.5 font-semibold"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  );
};

const PAGE_SIZE = 8;

export const HistoryPage: React.FC<HistoryPageProps> = ({
  onNavigateToCase,
  onOpenReportModal
}) => {
  const { showToast, position, setPosition } = useToast();

  // Search & filter state
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [filterRisk, setFilterRisk] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'SAFE'>('ALL');

  // Pagination & API state
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Quick preview modal
  const [previewItem, setPreviewItem] = useState<HistoryItem | null>(null);

  // Locally registered cases (from Upload/Live analysis during this session)
  const [registeredCases, setRegisteredCases] = useState(() => caseRegistry.getAllCases());

  const abortControllerRef = useRef<AbortController | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const scrollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const unsub = caseRegistry.subscribeToCases(() => {
      setRegisteredCases(caseRegistry.getAllCases());
    });
    return () => unsub();
  }, []);

  // 1. Debounce search input (350ms)
  useEffect(() => {
    if (searchInput !== debouncedQuery) {
      setIsSearching(true);
    }
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchInput, debouncedQuery]);

  // 2. Fetch paginated history with AbortController cancellation
  const fetchPage = useCallback(
    async (targetPage: number, query: string, risk: typeof filterRisk, append: boolean) => {
      // Cancel any previous in-flight request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      if (append) {
        setIsLoadingMore(true);
      } else {
        setIsInitialLoading(true);
      }
      setError(null);

      try {
        const params = new URLSearchParams({
          page: String(targetPage),
          limit: String(PAGE_SIZE),
          q: query,
          risk
        });
        const res = await fetch(`/api/history?${params.toString()}`, {
          signal: controller.signal
        });
        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.error || `Request failed with status ${res.status}`);
        }

        const fetched: HistoryItem[] = Array.isArray(data.items) ? data.items : [];
        setItems((prev) => {
          if (!append) return fetched;
          const seen = new Set(prev.map((x) => x.caseId));
          return [...prev, ...fetched.filter((x) => !seen.has(x.caseId))];
        });
        setPage(data.page);
        setTotal(data.total ?? fetched.length);
        setHasMore(Boolean(data.hasMore));
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return; // Expected when a newer query supersedes an older one
        }
        const message = err instanceof Error ? err.message : 'Unable to load detection history.';
        setError(message);
        showToast({
          type: 'error',
          title: 'Failed to load history',
          message
        });
      } finally {
        if (!controller.signal.aborted) {
          setIsInitialLoading(false);
          setIsLoadingMore(false);
          setIsSearching(false);
        }
      }
    },
    [showToast]
  );

  // Trigger fresh page 1 fetch whenever debounced query or risk filter changes
  useEffect(() => {
    fetchPage(1, debouncedQuery, filterRisk, false);
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [debouncedQuery, filterRisk, fetchPage]);

  const loadNextPage = useCallback(() => {
    if (isInitialLoading || isLoadingMore || !hasMore || error) return;
    fetchPage(page + 1, debouncedQuery, filterRisk, true);
  }, [isInitialLoading, isLoadingMore, hasMore, error, page, debouncedQuery, filterRisk, fetchPage]);

  // 3. Debounced window scroll listener + IntersectionObserver sentinel
  useEffect(() => {
    const handleScroll = () => {
      if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = window.setTimeout(() => {
        const threshold = 240;
        const nearBottom =
          window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - threshold;
        if (nearBottom) {
          loadNextPage();
        }
      }, 150);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
    };
  }, [loadNextPage]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || isInitialLoading || error) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadNextPage();
        }
      },
      { rootMargin: '160px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, isInitialLoading, error, loadNextPage]);

  // Prepend newly uploaded/live session cases that match active filters
  const mergedItems = useMemo(() => {
    const q = debouncedQuery.toLowerCase();
    const localRows: HistoryItem[] = registeredCases
      .map((c) => ({
        caseId: c.id,
        date: c.timestamp.split(' - ')[0] || 'Today',
        duration: c.duration.split(' ')[0],
        caller: c.claimedIdentity,
        account: c.targetAccount,
        riskScore: c.overallRiskScore,
        riskLevel:
          c.riskLevel === 'SAFE' || c.overallRiskScore < 50
            ? ('SAFE' as const)
            : c.overallRiskScore >= 80
            ? ('CRITICAL' as const)
            : ('HIGH' as const),
        indicator: c.whyFlagged[0]?.split(':')[0] || 'Forensic Multi-Model Evaluation',
        language: c.language,
        status: c.status
      }))
      .filter((row) => {
        const matchRisk = filterRisk === 'ALL' || row.riskLevel === filterRisk;
        if (!matchRisk) return false;
        if (!q) return true;
        return (
          row.caseId.toLowerCase().includes(q) ||
          row.caller.toLowerCase().includes(q) ||
          row.account.toLowerCase().includes(q) ||
          row.indicator.toLowerCase().includes(q)
        );
      });

    const apiIds = new Set(items.map((x) => x.caseId));
    const uniqueLocal = localRows.filter((x) => !apiIds.has(x.caseId));
    return [...uniqueLocal, ...items];
  }, [registeredCases, items, debouncedQuery, filterRisk]);

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedQuery('');
    setFilterRisk('ALL');
    showToast({ type: 'info', title: 'Filters cleared', message: 'Showing all recorded cases.' });
  };

  const handleRetry = () => {
    const retryPage = items.length === 0 ? 1 : page + 1;
    fetchPage(retryPage, debouncedQuery, filterRisk, items.length > 0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6 text-slate-100"
    >
      {/* Header */}
      <div className="bg-[#0b111e] text-white rounded-2xl p-6 border border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">Detection History</h1>
          <p className="text-xs text-slate-400">
            Searchable forensic ledger with paginated infinite scroll and pinned triage queue.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <label className="inline-flex items-center gap-2 text-[11px] text-slate-400 bg-slate-950/70 border border-slate-800 rounded-xl px-2.5 py-1.5">
            <span>Alerts:</span>
            <select
              value={position}
              onChange={(e) => {
                const nextPos = e.target.value as ToastPosition;
                setPosition(nextPos);
                showToast({
                  type: 'info',
                  title: 'Notification position updated',
                  message: `Toasts now appear at ${nextPos.replace('-', ' ')}.`
                });
              }}
              aria-label="Notification position"
              className="bg-transparent text-slate-200 font-medium focus:outline-none cursor-pointer"
            >
              <option value="top-right" className="bg-slate-900">Top right</option>
              <option value="bottom-right" className="bg-slate-900">Bottom right</option>
              <option value="top-left" className="bg-slate-900">Top left</option>
              <option value="bottom-left" className="bg-slate-900">Bottom left</option>
            </select>
          </label>

          <button
            type="button"
            onClick={() => {
              onOpenReportModal();
              showToast({ type: 'info', title: 'Opening report export', message: 'Review or export the latest forensic dossier.' });
            }}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export Audit</span>
          </button>
        </div>
      </div>

      {/* Drag & Drop Priority Investigation Queue */}
      <PriorityQueueBoard onOpenCase={onNavigateToCase} />

      {/* Debounced Search & Filter Toolbar */}
      <div className="bg-[#0b111e] rounded-2xl border border-slate-800/90 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by Case ID, caller, account, or anomaly..."
            aria-label="Search detection history"
            className="w-full pl-10 pr-16 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/80 focus:ring-2 focus:ring-cyan-500/20 transition-all"
          />
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {(isSearching || (isInitialLoading && debouncedQuery)) && (
              <Loader2 className="w-3.5 h-3.5 text-cyan-400 animate-spin" aria-label="Searching" />
            )}
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between md:justify-end gap-3">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800" role="tablist" aria-label="Filter by risk severity">
            {(['ALL', 'CRITICAL', 'HIGH', 'SAFE'] as const).map((risk) => {
              const active = filterRisk === risk;
              return (
                <button
                  key={risk}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilterRisk(risk)}
                  className={`relative px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="history-risk-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-blue-600"
                    />
                  )}
                  <span className="relative z-10">{risk}</span>
                </button>
              );
            })}
          </div>

          <span className="text-[11px] font-mono text-slate-400 tabular-nums whitespace-nowrap">
            {mergedItems.length} of {Math.max(total, mergedItems.length)} records
          </span>
        </div>
      </div>

      {/* Infinite Scroll Case Ledger */}
      <div className="bg-[#0b111e] rounded-2xl border border-slate-800/90 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/90 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Case ID</th>
                <th className="py-3.5 px-4">Timestamp</th>
                <th className="py-3.5 px-4">Caller &amp; Account</th>
                <th className="py-3.5 px-4">Risk Score</th>
                <th className="py-3.5 px-4">Primary Indicator</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-slate-200">
              {isInitialLoading ? (
                <HistoryRowsSkeleton rows={8} />
              ) : mergedItems.length === 0 && !error ? (
                <tr>
                  <td colSpan={7} className="py-14 px-6 text-center">
                    <div className="max-w-sm mx-auto space-y-3">
                      <Search className="w-7 h-7 text-slate-500 mx-auto" />
                      <div className="text-sm font-semibold text-white">No results found</div>
                      <p className="text-xs text-slate-400">
                        No forensic records matched{' '}
                        {debouncedQuery ? (
                          <span className="text-slate-200 font-medium">&ldquo;{debouncedQuery}&rdquo;</span>
                        ) : (
                          'the selected severity filter'
                        )}
                        .
                      </p>
                      <button
                        type="button"
                        onClick={handleClearFilters}
                        className="mt-1 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Clear search &amp; filters
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                mergedItems.map((item) => (
                  <tr
                    key={item.caseId}
                    className="hover:bg-slate-800/40 transition-colors group"
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-cyan-400 whitespace-nowrap">
                      <HighlightMatch text={item.caseId} query={debouncedQuery} />
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-medium text-slate-100">{item.date}</div>
                      <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1 tabular-nums mt-0.5">
                        <Clock className="w-3 h-3" /> {item.duration}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-100">
                        <HighlightMatch text={item.caller} query={debouncedQuery} />
                      </div>
                      <div className="text-[11px] text-slate-400">
                        <HighlightMatch text={item.account} query={debouncedQuery} />
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-mono font-semibold text-[11px] tabular-nums border ${
                          item.riskLevel === 'CRITICAL'
                            ? 'bg-rose-950/70 text-rose-300 border-rose-800/80'
                            : item.riskLevel === 'HIGH'
                            ? 'bg-amber-950/70 text-amber-300 border-amber-800/80'
                            : 'bg-emerald-950/70 text-emerald-300 border-emerald-800/80'
                        }`}
                      >
                        {item.riskLevel === 'CRITICAL' ? (
                          <ShieldAlert className="w-3 h-3" />
                        ) : item.riskLevel === 'HIGH' ? (
                          <AlertTriangle className="w-3 h-3" />
                        ) : (
                          <CheckCircle2 className="w-3 h-3" />
                        )}
                        {item.riskScore}/100 · {item.riskLevel}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 max-w-xs truncate">
                      <HighlightMatch text={item.indicator} query={debouncedQuery} />
                    </td>
                    <td className="py-3.5 px-4 text-[11px] text-slate-400 whitespace-nowrap">
                      <HighlightMatch text={item.status} query={debouncedQuery} />
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewItem(item)}
                          className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 transition-colors cursor-pointer"
                          aria-label={`Quick preview ${item.caseId}`}
                          title="Quick preview"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigateToCase(item.caseId)}
                          className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1"
                        >
                          <span>Review</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}

              {/* Inline skeleton rows while lazy-loading next page */}
              {isLoadingMore && <HistoryRowsSkeleton rows={3} />}
            </tbody>
          </table>
        </div>

        {/* Pagination Status Footer / Error Handling / Infinite Scroll Sentinel */}
        <div ref={sentinelRef} className="p-4 border-t border-slate-800/80 bg-slate-950/60 flex flex-col items-center justify-center gap-2 text-xs">
          {error ? (
            <div className="flex flex-wrap items-center justify-center gap-3 text-rose-300">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950 hover:bg-rose-900 border border-rose-700 text-rose-100 font-semibold transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            </div>
          ) : isLoadingMore ? (
            <div className="flex items-center gap-2 text-cyan-400 font-mono text-[11px]">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Loading more records…</span>
            </div>
          ) : !isInitialLoading && !hasMore && mergedItems.length > 0 ? (
            <span className="text-slate-400 font-mono text-[11px]">
              No more data — all {mergedItems.length} matching records loaded.
            </span>
          ) : !isInitialLoading && hasMore ? (
            <button
              type="button"
              onClick={loadNextPage}
              className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white text-[11px] font-medium transition-colors cursor-pointer"
            >
              Load more records
            </button>
          ) : null}
        </div>
      </div>

      {/* Accessible Quick Case Preview Modal */}
      <ModalDialog
        isOpen={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        titleId="case-preview-title"
        maxWidthClass="max-w-lg"
      >
        {previewItem && (
          <div className="bg-[#0b111e] text-slate-100 rounded-2xl border border-slate-700 shadow-2xl overflow-hidden flex flex-col">
            <div className="p-5 border-b border-slate-800 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-mono font-bold text-cyan-400">{previewItem.caseId}</div>
                <h3 id="case-preview-title" className="text-lg font-bold text-white">
                  {previewItem.caller}
                </h3>
                <p className="text-xs text-slate-400">{previewItem.account}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Close preview modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[11px] text-slate-400">Classification</div>
                  <div
                    className={`text-base font-mono font-bold mt-1 tabular-nums ${
                      previewItem.riskLevel === 'CRITICAL'
                        ? 'text-rose-400'
                        : previewItem.riskLevel === 'HIGH'
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                    }`}
                  >
                    {previewItem.riskScore}/100 ({previewItem.riskLevel})
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[11px] text-slate-400">Call Duration</div>
                  <div className="text-base font-mono font-bold text-slate-100 mt-1 tabular-nums">
                    {previewItem.duration}
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Primary indicator</span>
                  <span className="text-slate-100 font-medium text-right">{previewItem.indicator}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Language</span>
                  <span className="text-slate-100">{previewItem.language}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Recorded</span>
                  <span className="text-slate-100 font-mono">{previewItem.date}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Status</span>
                  <span className="text-slate-100">{previewItem.status}</span>
                </div>
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                Model scores reflect statistical likelihood from acoustic classifiers and should be corroborated with out-of-band verification before irreversible actions.
              </p>
            </div>

            <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = previewItem.caseId;
                  setPreviewItem(null);
                  onNavigateToCase(id);
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Open full dossier</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </ModalDialog>
    </motion.div>
  );
};
