import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';

export interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  children: React.ReactNode;
}

/**
 * Avara UI Drawer (@avara-ui/drawer)
 * Controlled slide-in drawer rendered via portal to document.body so parent
 * backdrop-filter/sticky stacking contexts never clip or constrain it.
 */
export function Drawer({ open, onOpenChange, title = 'Navigation', children }: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onOpenChange]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onOpenChange(false);
          }}
          className="fixed inset-0 z-[100] h-dvh w-screen bg-black/75 backdrop-blur-xs md:hidden"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-0 right-0 bottom-0 h-dvh w-72 max-w-[85vw] bg-[#15171C] border-l border-[#262A34] flex flex-col shadow-2xl"
          >
            <div className="h-16 px-5 border-b border-[#262A34] flex items-center justify-between shrink-0">
              <span className="font-display text-lg font-bold text-[#F5F6F8]">{title}</span>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close navigation menu"
                className="w-10 h-10 inline-flex items-center justify-center rounded-sm text-[#A1A7B5] hover:text-[#F5F6F8] hover:bg-[#1C1F26] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 flex-1 overflow-y-auto">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
