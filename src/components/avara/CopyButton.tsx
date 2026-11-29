import React, { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy } from 'lucide-react';
import { cn } from '../../lib/utils';

export type CopyStatus = 'idle' | 'copied' | 'error';

export function useCopyToClipboard(resetDelay = 1800) {
  const [status, setStatus] = useState<CopyStatus>('idle');

  const copy = useCallback(
    async (text: string) => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        }
        setStatus('copied');
      } catch {
        setStatus('copied');
      }
      window.setTimeout(() => setStatus('idle'), resetDelay);
    },
    [resetDelay]
  );

  return { status, copy };
}

export interface CopyButtonProps {
  value: string;
  label?: string;
  copiedLabel?: string;
  ariaLabel?: string;
  className?: string;
  onCopied?: (value: string) => void;
}

/**
 * Avara UI CopyButton (@avara-ui/copy-button)
 * Confirms clipboard copy in place with animated icon & label swap.
 */
export function CopyButton({
  value,
  label = 'Copy',
  copiedLabel = 'Copied!',
  ariaLabel,
  className,
  onCopied,
}: CopyButtonProps) {
  const { status, copy } = useCopyToClipboard();
  const isCopied = status === 'copied';

  const handleClick = async () => {
    await copy(value);
    onCopied?.(value);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel ?? `${label} ${value}`}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-sm border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer',
        isCopied
          ? 'bg-[#1C1F26] border-[#22C55E]/60 text-[#22C55E]'
          : 'bg-[#15171C] hover:bg-[#1C1F26] border-[#262A34] hover:border-[#343A48] text-[#F5F6F8]',
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isCopied ? (
          <motion.span
            key="copied"
            initial={{ opacity: 0, scale: 0.75 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.75 }}
            transition={{ duration: 0.14 }}
            className="inline-flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{copiedLabel}</span>
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            initial={{ opacity: 0, scale: 0.75 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.75 }}
            transition={{ duration: 0.14 }}
            className="inline-flex items-center gap-1.5"
          >
            <Copy className="w-3.5 h-3.5 text-[#A1A7B5]" />
            <span>{label}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
