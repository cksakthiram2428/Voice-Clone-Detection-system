import React, { useRef } from 'react';

export type GlassTone = 'dark' | 'light';

interface LiquidGlassSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: GlassTone;
  elevated?: boolean;
  interactive?: boolean;
  children: React.ReactNode;
}

/**
 * Base optical Liquid Glass surface.
 * Uses direct DOM CSS variable writes on pointermove so zero React re-renders occur.
 */
export const LiquidGlassSurface: React.FC<LiquidGlassSurfaceProps> = ({
  tone = 'dark',
  elevated = false,
  interactive = true,
  className = '',
  children,
  onPointerMove,
  onPointerEnter,
  onPointerLeave,
  ...rest
}) => {
  const ref = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (interactive && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      ref.current.style.setProperty('--lg-mx', `${e.clientX - rect.left}px`);
      ref.current.style.setProperty('--lg-my', `${e.clientY - rect.top}px`);
    }
    onPointerMove?.(e);
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (interactive && ref.current) {
      ref.current.style.setProperty('--lg-hover', '1');
    }
    onPointerEnter?.(e);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (interactive && ref.current) {
      ref.current.style.setProperty('--lg-hover', '0');
    }
    onPointerLeave?.(e);
  };

  const toneClass = tone === 'light' ? 'lg-surface-light' : '';
  const elevClass = elevated ? 'lg-surface-elevated' : '';
  const specClass = interactive ? 'lg-specular' : '';

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className={`lg-surface ${toneClass} ${elevClass} ${specClass} ${className}`}
      {...rest}
    >
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};

export const LiquidGlassCard: React.FC<LiquidGlassSurfaceProps> = ({
  className = '',
  ...props
}) => (
  <LiquidGlassSurface
    className={`rounded-2xl ${className}`}
    {...props}
  />
);

export const LiquidGlassPanel: React.FC<LiquidGlassSurfaceProps> = ({
  className = '',
  elevated = true,
  ...props
}) => (
  <LiquidGlassSurface
    elevated={elevated}
    className={`rounded-2xl p-5 sm:p-6 ${className}`}
    {...props}
  />
);

export const LiquidGlassNavigation: React.FC<LiquidGlassSurfaceProps> = ({
  className = '',
  elevated = true,
  interactive = false,
  ...props
}) => (
  <LiquidGlassSurface
    elevated={elevated}
    interactive={interactive}
    className={`${className}`}
    {...props}
  />
);

export const LiquidGlassModal: React.FC<LiquidGlassSurfaceProps> = ({
  className = '',
  elevated = true,
  ...props
}) => (
  <LiquidGlassSurface
    elevated={elevated}
    className={`rounded-2xl overflow-hidden ${className}`}
    {...props}
  />
);

interface LiquidGlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: GlassTone;
  accent?: 'neutral' | 'blue' | 'vermilion';
}

export const LiquidGlassButton: React.FC<LiquidGlassButtonProps> = ({
  tone = 'dark',
  accent = 'neutral',
  className = '',
  children,
  ...rest
}) => {
  const accentStyle =
    accent === 'vermilion'
      ? 'bg-[#9F1239] hover:bg-[#881337] text-white border border-rose-300/25'
      : accent === 'blue'
      ? 'bg-[#0B7A6B] hover:bg-[#086055] text-white border border-teal-200/30'
      : tone === 'light'
      ? 'bg-white/65 hover:bg-white/90 text-[#0D211F] border border-[#0D211F]/15'
      : 'bg-[#0D1F1D] hover:bg-[#142C29] text-slate-100 border border-[#284743]';

  return (
    <button
      type={rest.type || 'button'}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_6px_16px_-6px_rgba(0,0,0,0.24)] active:scale-[0.98] transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${accentStyle} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

interface LiquidGlassBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'accent';
}

export const LiquidGlassBadge: React.FC<LiquidGlassBadgeProps> = ({
  tone = 'neutral',
  className = '',
  children,
  ...rest
}) => {
  const toneClasses: Record<NonNullable<LiquidGlassBadgeProps['tone']>, string> = {
    neutral: 'bg-[#0D1F1D] text-slate-200 border-[#284743]',
    success: 'bg-teal-950/75 text-teal-300 border-teal-500/35',
    warning: 'bg-amber-950/70 text-amber-300 border-amber-500/35',
    danger: 'bg-rose-950/75 text-rose-300 border-rose-500/40',
    accent: 'bg-[#0B7A6B]/30 text-teal-200 border-teal-400/35'
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border backdrop-blur-md whitespace-nowrap ${toneClasses[tone]} ${className}`}
      {...rest}
    >
      {children}
    </span>
  );
};

interface LiquidGlassTooltipProps {
  label: string;
  children: React.ReactNode;
  className?: string;
}

export const LiquidGlassTooltip: React.FC<LiquidGlassTooltipProps> = ({
  label,
  children,
  className = ''
}) => (
  <span className={`relative group inline-flex ${className}`}>
    {children}
    <span
      role="tooltip"
      className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 rounded-lg text-[11px] font-mono text-slate-100 bg-slate-950/88 border border-white/20 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_8px_20px_rgba(0,0,0,0.4)] whitespace-nowrap z-50"
    >
      {label}
    </span>
  </span>
);
