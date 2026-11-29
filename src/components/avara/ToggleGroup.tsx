import React, { useId } from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';

export interface ToggleOption<T extends string> {
  value: T;
  label: string;
  disabled?: boolean;
  meta?: string;
}

export interface ToggleGroupProps<T extends string> {
  value: T;
  onValueChange: (val: T) => void;
  options: ToggleOption<T>[];
  ariaLabel: string;
  variant?: 'segmented' | 'outline';
  className?: string;
}

/**
 * Avara UI ToggleGroup (@avara-ui/toggle-group)
 * Segmented control with animated Motion layout indicator and keyboard accessibility.
 */
export function ToggleGroup<T extends string>({
  value,
  onValueChange,
  options,
  ariaLabel,
  variant = 'segmented',
  className,
}: ToggleGroupProps<T>) {
  const layoutGroupId = useId();

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex flex-wrap items-center gap-1 p-1 rounded-sm border border-[#262A34]',
        variant === 'segmented' ? 'bg-[#15171C]' : 'bg-[#0E0F12]',
        className
      )}
    >
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={opt.disabled}
            onClick={() => onValueChange(opt.value)}
            className={cn(
              'relative px-3.5 py-1.5 min-h-[34px] text-xs font-semibold rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed',
              active ? 'text-white' : 'text-[#A1A7B5] hover:text-[#F5F6F8]'
            )}
          >
            {active && (
              <motion.span
                layoutId={`avara-toggle-pill-${layoutGroupId}`}
                transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                className="absolute inset-0 bg-[#FF5500] rounded-sm"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              <span>{opt.label}</span>
              {opt.meta && (
                <span className={cn('font-mono text-[10px]', active ? 'text-white/80' : 'text-[#6E7585]')}>
                  {opt.meta}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
