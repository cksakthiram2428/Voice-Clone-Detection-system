import React, { useState, useEffect, useRef } from 'react';
import { Reorder, useDragControls } from 'motion/react';
import { GripVertical, ArrowUp, ArrowDown, RotateCcw, ChevronRight } from 'lucide-react';
import { useToast } from './ToastContext';

export interface QueueItem {
  caseId: string;
  caller: string;
  reason: string;
  riskScore: number;
  riskLevel: 'CRITICAL' | 'HIGH' | 'SAFE';
}

const DEFAULT_QUEUE: QueueItem[] = [
  {
    caseId: 'CALL-2026-8894',
    caller: 'Arthur Sterling (CEO Desk)',
    reason: 'Zero micro-tremor flatline on $4.25M wire',
    riskScore: 94,
    riskLevel: 'CRITICAL'
  },
  {
    caseId: 'VX-2026-00941',
    caller: 'Vikram Malhotra (Apex Holdings)',
    reason: 'Vocoder phase discontinuity in 3.8 kHz band',
    riskScore: 87,
    riskLevel: 'CRITICAL'
  },
  {
    caseId: 'VX-2026-00937',
    caller: 'Regional Branch Director',
    reason: 'Speaker inconsistency & audio splice',
    riskScore: 79,
    riskLevel: 'HIGH'
  },
  {
    caseId: 'VX-2026-00934',
    caller: 'Marcus Vance (VP Procurement)',
    reason: 'Formant F2 drift (+118 Hz)',
    riskScore: 68,
    riskLevel: 'HIGH'
  }
];

const STORAGE_KEY = 'voxshield_priority_queue_v1';

interface QueueRowProps {
  item: QueueItem;
  index: number;
  total: number;
  onMove: (index: number, delta: -1 | 1) => void;
  onOpenCase: (caseId: string) => void;
  onDragFinished: (item: QueueItem) => void;
}

const QueueRow: React.FC<QueueRowProps> = ({
  item,
  index,
  total,
  onMove,
  onOpenCase,
  onDragFinished
}) => {
  const dragControls = useDragControls();
  const [isDragging, setIsDragging] = useState(false);

  return (
    <Reorder.Item
      value={item}
      id={item.caseId}
      dragListener={false}
      dragControls={dragControls}
      onDragStart={() => setIsDragging(true)}
      onDragEnd={() => {
        setIsDragging(false);
        onDragFinished(item);
      }}
      whileDrag={{
        scale: 1.02,
        boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.55)',
        zIndex: 30
      }}
      transition={{ layout: { type: 'spring', stiffness: 460, damping: 34 } }}
      className={`flex items-center gap-3 p-3.5 rounded-xl border transition-colors select-none ${
        isDragging
          ? 'bg-slate-800 border-blue-500/80 ring-1 ring-blue-500/40'
          : 'bg-slate-950/85 border-slate-800 hover:border-slate-700'
      }`}
    >
      {/* Explicit Drag Handle (supports both desktop mouse & mobile touch via touch-none) */}
      <button
        type="button"
        onPointerDown={(e) => dragControls.start(e)}
        className="touch-none cursor-grab active:cursor-grabbing p-1.5 -ml-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
        aria-label={`Drag to reorder ${item.caseId}`}
        title="Drag to reorder"
      >
        <GripVertical className="w-4 h-4" />
      </button>

      {/* Priority Position */}
      <span className="w-6 text-center text-xs font-mono font-bold text-slate-400 tabular-nums shrink-0">
        {index + 1}
      </span>

      {/* Case Content */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <span className="text-xs font-mono font-bold text-blue-400">{item.caseId}</span>
          <span className="text-xs font-semibold text-slate-100 truncate">{item.caller}</span>
        </div>
        <p className="text-[11px] text-slate-400 truncate mt-0.5">{item.reason}</p>
      </div>

      {/* Risk Readout */}
      <span
        className={`hidden sm:inline-flex px-2 py-0.5 rounded text-[11px] font-mono font-bold tabular-nums shrink-0 border ${
          item.riskLevel === 'CRITICAL'
            ? 'bg-rose-950/80 text-rose-300 border-rose-800/80'
            : 'bg-amber-950/80 text-amber-300 border-amber-800/80'
        }`}
      >
        {item.riskScore}/100
      </span>

      {/* Mobile & Keyboard Reorder Controls */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={() => onMove(index, -1)}
          disabled={index === 0}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
          aria-label={`Move ${item.caseId} up`}
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onMove(index, 1)}
          disabled={index === total - 1}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
          aria-label={`Move ${item.caseId} down`}
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onOpenCase(item.caseId)}
          className="ml-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-blue-600 text-slate-200 hover:text-white border border-slate-700 hover:border-blue-500 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
        >
          <span className="hidden md:inline">Open</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </Reorder.Item>
  );
};

interface PriorityQueueBoardProps {
  onOpenCase: (caseId: string) => void;
}

export const PriorityQueueBoard: React.FC<PriorityQueueBoardProps> = ({ onOpenCase }) => {
  const { showToast } = useToast();
  const [items, setItems] = useState<QueueItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as QueueItem[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fall back to default
    }
    return DEFAULT_QUEUE;
  });

  const lastOrderRef = useRef<string>(items.map((i) => i.caseId).join(','));

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  const handleDragFinished = (movedItem: QueueItem) => {
    const newOrder = items.map((i) => i.caseId).join(',');
    if (newOrder !== lastOrderRef.current) {
      lastOrderRef.current = newOrder;
      const newPos = items.findIndex((i) => i.caseId === movedItem.caseId) + 1;
      showToast({
        type: 'info',
        title: 'Triage order updated',
        message: `${movedItem.caseId} moved to priority #${newPos}.`
      });
    }
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setItems(next);
    lastOrderRef.current = next.map((i) => i.caseId).join(',');
    showToast({
      type: 'info',
      title: 'Triage order updated',
      message: `${moved.caseId} moved to priority #${target + 1}.`
    });
  };

  const handleReset = () => {
    setItems(DEFAULT_QUEUE);
    lastOrderRef.current = DEFAULT_QUEUE.map((i) => i.caseId).join(',');
    showToast({
      type: 'success',
      title: 'Queue reset',
      message: 'Restored default risk-sorted priority order.'
    });
  };

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-white">Priority Investigation Queue</h2>
          <p className="text-xs text-slate-400">
            Drag handles or use arrow buttons to reorder pinned escalations.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset order</span>
        </button>
      </div>

      <Reorder.Group axis="y" values={items} onReorder={setItems} className="space-y-2">
        {items.map((item, idx) => (
          <QueueRow
            key={item.caseId}
            item={item}
            index={idx}
            total={items.length}
            onMove={handleMove}
            onOpenCase={onOpenCase}
            onDragFinished={handleDragFinished}
          />
        ))}
      </Reorder.Group>
    </div>
  );
};
