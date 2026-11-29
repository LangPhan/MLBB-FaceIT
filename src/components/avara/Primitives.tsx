import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { cn } from '../../lib/utils';
import { formatTickerValue, interpolateTickerNumber } from '../../utils/numberFormat';

/**
 * Avara UI Progress (@avara-ui/progress)
 */
export function Progress({
  value,
  status = 'default',
  className,
}: {
  value: number;
  status?: 'default' | 'accent' | 'success';
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const fillClass =
    status === 'accent'
      ? 'bg-[#FF5500]'
      : status === 'success'
      ? 'bg-[#22C55E]'
      : 'bg-[#F5F6F8]';

  return (
    <div className={cn('h-1.5 w-full bg-[#262A34] overflow-hidden rounded-xs', className)}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className={cn('relative h-full overflow-hidden', fillClass)}
      >
        {status === 'accent' && clamped > 0 && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/45 to-transparent animate-[arena-sweep_2.2s_ease-in-out_infinite]"
          />
        )}
      </motion.div>
    </div>
  );
}

/**
 * Avara UI Table primitives (@avara-ui/table)
 */
export function Table({ className, ...props }: React.TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="w-full max-w-full bg-[#15171C] border border-[#262A34] rounded-sm overflow-x-auto">
      <table className={cn('w-full text-left border-collapse', className)} {...props} />
    </div>
  );
}

export function TableHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={cn('border-b border-[#262A34]', className)} {...props} />;
}

export function TableBody({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cn('divide-y divide-[#262A34] text-sm', className)} {...props} />;
}

export function TableRow({ className, ...props }: React.HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={cn('hover:bg-[#1C1F26] transition-colors duration-150', className)}
      {...props}
    />
  );
}

export function TableHead({
  className,
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={cn('py-3.5 px-4 text-[11px] font-semibold text-[#6E7585]', className)}
      {...props}
    />
  );
}

export function TableCell({
  className,
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={cn('py-3.5 px-4 align-middle', className)} {...props} />;
}

/**
 * Avara UI SkeletonBlock (@avara-ui/skeleton)
 */
export function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'relative overflow-hidden bg-[#1C1F26] rounded-xs before:absolute before:inset-0 before:-translate-x-full before:bg-gradient-to-r before:from-transparent before:via-white/5 before:to-transparent before:animate-[shimmer_1.4s_infinite]',
        className
      )}
    />
  );
}

/**
 * Avara UI NumberTicker (@avara-ui/counter)
 * Smooth 60fps esports HUD count-up ticker that triggers when scrolled into view
 * and dynamically counts between values whenever live state updates.
 */
export function NumberTicker({
  value,
  startFrom = 0,
  duration = 920,
  delay = 0,
  decimals = 0,
  useGrouping = true,
  prefix = '',
  suffix = '',
  className,
}: {
  value: number;
  startFrom?: number;
  duration?: number;
  delay?: number;
  decimals?: number;
  useGrouping?: boolean;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const isInView = useInView(spanRef, { once: true, amount: 'some' });
  const prefersReducedMotion = useReducedMotion();

  const [display, setDisplay] = useState<number>(() =>
    prefersReducedMotion ? value : startFrom
  );
  const currentRef = useRef<number>(prefersReducedMotion ? value : startFrom);
  const hasEnteredRef = useRef<boolean>(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      currentRef.current = value;
      setDisplay(value);
      return;
    }

    if (!isInView) return;

    const isInitialEntrance = !hasEnteredRef.current;
    hasEnteredRef.current = true;

    const from = isInitialEntrance ? startFrom : currentRef.current;
    const target = value;

    if (from === target) {
      currentRef.current = target;
      setDisplay(target);
      return;
    }

    const activeDuration = isInitialEntrance ? Math.max(220, duration) : Math.min(540, Math.max(240, duration));
    const activeDelay = isInitialEntrance ? Math.max(0, delay) : 0;

    let rafId = 0;
    let timeoutId = 0;

    const startAnimation = () => {
      const startTime = performance.now();

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / activeDuration);
        const nextValue = interpolateTickerNumber(from, target, progress, decimals);

        currentRef.current = nextValue;
        setDisplay(nextValue);

        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          currentRef.current = target;
          setDisplay(target);
        }
      };

      rafId = window.requestAnimationFrame(tick);
    };

    if (activeDelay > 0) {
      timeoutId = window.setTimeout(startAnimation, activeDelay);
    } else {
      startAnimation();
    }

    return () => {
      if (timeoutId) window.clearTimeout(timeoutId);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isInView, value, startFrom, duration, delay, decimals, prefersReducedMotion]);

  return (
    <span ref={spanRef} className={cn('font-mono tabular-nums', className)}>
      {formatTickerValue(display, { decimals, useGrouping, prefix, suffix })}
    </span>
  );
}

/**
 * Avara UI InputBlock (@avara-ui/input)
 */
export interface InputBlockProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  srOnlyLabel?: boolean;
  icon?: React.ReactNode;
}

export function InputBlock({
  id,
  label,
  error,
  srOnlyLabel = false,
  icon,
  className,
  ...props
}: InputBlockProps) {
  return (
    <div className="w-full">
      <label
        htmlFor={id}
        className={cn(
          srOnlyLabel ? 'sr-only' : 'block text-xs font-semibold text-[#A1A7B5] mb-1.5'
        )}
      >
        {label}
      </label>
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6E7585] pointer-events-none">
            {icon}
          </span>
        )}
        <input
          id={id}
          className={cn(
            'w-full h-10 px-3 bg-[#0E0F12] border border-[#262A34] focus:border-[#FF5500] rounded-sm text-sm text-[#F5F6F8] placeholder:text-[#6E7585] outline-none transition-colors',
            Boolean(icon) && 'pl-9',
            Boolean(error) && 'border-[#EF4444]',
            className
          )}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-[#EF4444] mt-1">{error}</p>}
    </div>
  );
}
