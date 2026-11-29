import React, { forwardRef, useState } from 'react';
import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

export type AvaraButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'shine';
export type AvaraButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: AvaraButtonVariant;
  size?: AvaraButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<AvaraButtonVariant, string> = {
  primary:
    'bg-[#FF5500] text-white hover:bg-[#FF6B1A] active:bg-[#E04800] border border-[#FF5500] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]',
  shine:
    'relative overflow-hidden bg-[#FF5500] text-white hover:bg-[#FF6B1A] active:bg-[#E04800] border border-[#FF5500] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]',
  secondary:
    'bg-[#1C1F26] text-[#F5F6F8] hover:bg-[#262A34] border border-[#343A48] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]',
  outline:
    'bg-[#0E0F12] text-[#F5F6F8] hover:bg-[#1C1F26] hover:border-[#FF5500] border border-[#343A48]',
  ghost:
    'bg-transparent text-[#A1A7B5] hover:text-[#F5F6F8] hover:bg-[#1C1F26] border border-transparent',
};

const SIZE_CLASSES: Record<AvaraButtonSize, string> = {
  sm: 'min-h-[36px] px-3 py-1.5 text-xs',
  md: 'min-h-[40px] px-4 py-2 text-sm',
  lg: 'min-h-[48px] px-6 py-3 text-sm sm:text-base',
  icon: 'w-10 h-10 p-0',
};

/**
 * Avara UI Button (@avara-ui/button)
 * Features press spring micro-interaction, click ripple burst, and optional shine sweep.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    className,
    variant = 'primary',
    size = 'md',
    loading = false,
    fullWidth = false,
    disabled,
    onClick,
    children,
    type = 'button',
    ...props
  },
  ref
) {
  const [rippleKey, setRippleKey] = useState(0);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled && !loading) {
      setRippleKey((k) => k + 1);
      onClick?.(e);
    }
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      whileHover={disabled || loading ? undefined : { y: -1 }}
      whileTap={disabled || loading ? undefined : { scale: 0.975, y: 0 }}
      transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
      disabled={disabled || loading}
      onClick={handleClick}
      className={cn(
        'group relative inline-flex items-center justify-center gap-2 font-semibold rounded-sm transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none',
        variant === 'shine' && 'hover:shadow-[0_0_24px_rgba(255,85,0,0.38)]',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth && 'w-full',
        className
      )}
      {...(props as React.ComponentProps<typeof motion.button>)}
    >
      {variant === 'shine' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-600 ease-out"
        />
      )}
      {rippleKey > 0 && (
        <motion.span
          key={rippleKey}
          aria-hidden="true"
          initial={{ opacity: 0.35, scale: 0.35 }}
          animate={{ opacity: 0, scale: 1.9 }}
          transition={{ duration: 0.38, ease: 'easeOut' }}
          className="pointer-events-none absolute inset-0 rounded-sm bg-white/30"
        />
      )}
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </motion.button>
  );
});
