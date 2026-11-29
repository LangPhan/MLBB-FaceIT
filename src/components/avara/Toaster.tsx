import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Info, X } from 'lucide-react';

export interface ToastItem {
  id: string;
  message: string;
  tone?: 'success' | 'info';
}

type Listener = (items: ToastItem[]) => void;

let toastQueue: ToastItem[] = [];
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((fn) => fn([...toastQueue]));
}

/**
 * Avara UI Sonner-style toast API (@avara-ui/sonner)
 */
export function toast(message: string, tone: 'success' | 'info' = 'success') {
  const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  toastQueue = [...toastQueue.slice(-2), { id, message, tone }];
  emit();
  window.setTimeout(() => {
    toastQueue = toastQueue.filter((t) => t.id !== id);
    emit();
  }, 4200);
}

export function dismissToast(id: string) {
  toastQueue = toastQueue.filter((t) => t.id !== id);
  emit();
}

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    listeners.add(setItems);
    return () => {
      listeners.delete(setItems);
    };
  }, []);

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 w-[340px] max-w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      <AnimatePresence>
        {items.map((item) => (
          <motion.div
            key={item.id}
            role="status"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto bg-[#15171C] border border-[#343A48] rounded-sm px-4 py-3 shadow-2xl flex items-start gap-3"
          >
            {item.tone === 'info' ? (
              <Info className="w-4 h-4 text-[#FF5500] shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0 mt-0.5" />
            )}
            <p className="text-xs sm:text-sm text-[#F5F6F8] flex-1 leading-snug">{item.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(item.id)}
              aria-label="Dismiss notification"
              className="text-[#6E7585] hover:text-[#F5F6F8] p-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
