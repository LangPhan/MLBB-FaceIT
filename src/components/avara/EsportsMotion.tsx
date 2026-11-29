import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '../../lib/utils';

/**
 * Broadcast-grade live sonar pulse indicator for active MLBB matches,
 * open recruiting slots, and live brackets.
 */
export function LivePulseDot({
  tone = 'accent',
  className,
}: {
  tone?: 'accent' | 'success' | 'warning';
  className?: string;
}) {
  const colorMap = {
    accent: { ring: 'bg-[#FF5500]', core: 'bg-[#FF5500]' },
    success: { ring: 'bg-[#22C55E]', core: 'bg-[#22C55E]' },
    warning: { ring: 'bg-[#F59E0B]', core: 'bg-[#F59E0B]' },
  }[tone];

  return (
    <span
      aria-hidden="true"
      className={cn('relative inline-flex h-2 w-2 shrink-0 items-center justify-center', className)}
    >
      <span
        className={cn(
          'absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping',
          colorMap.ring
        )}
      />
      <span className={cn('relative inline-flex h-2 w-2 rounded-full', colorMap.core)} />
    </span>
  );
}

/**
 * Pointer-tracking tactical spotlight card that illuminates a crisp orange
 * radial sheen & border energy as gamers hover over tournament, roster, or trophy cards.
 */
export function SpotlightCard({
  children,
  className,
  accentColor = 'rgba(255, 85, 0, 0.14)',
  hoverLift = true,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  accentColor?: string;
  hoverLift?: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState({ x: 0, y: 0, visible: false });

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setSpot({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      visible: true,
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setSpot((prev) => ({ ...prev, visible: false }));
  }, []);

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={hoverLift ? { y: -3 } : undefined}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'relative overflow-hidden bg-[#15171C] border border-[#262A34] hover:border-[#FF5500]/55 rounded-sm transition-colors duration-200',
        className
      )}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.visible ? 1 : 0,
          background: `radial-gradient(320px circle at ${spot.x}px ${spot.y}px, ${accentColor}, transparent 70%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

/**
 * Crisp GPU-composited scroll-triggered reveal wrapper for staggered section choreography.
 */
export function ScrollReveal({
  children,
  delay = 0,
  y = 18,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.42, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Victory Spark Burst (Triggered on squad register, tournament publish, etc.) */
/* -------------------------------------------------------------------------- */

interface SparkParticle {
  id: number;
  dx: number;
  dy: number;
  rotate: number;
  size: number;
  color: string;
  delay: number;
}

interface BurstEvent {
  id: string;
  sparks: SparkParticle[];
}

type BurstListener = (burst: BurstEvent | null) => void;
const burstListeners = new Set<BurstListener>();

const SPARK_COLORS = ['#FF5500', '#FF6B1A', '#F59E0B', '#F5F6F8', '#22C55E'];

/**
 * Fires a brief, celebratory esports spark burst at the top-center of the viewport
 * whenever a player locks in a tournament slot, joins a squad, or invites a free agent.
 */
export function triggerVictoryBurst() {
  const sparks: SparkParticle[] = Array.from({ length: 22 }, (_, idx) => {
    const angle = (-Math.PI * 0.9) + (Math.PI * 0.8 * idx) / 21 + ((idx % 3) - 1) * 0.08;
    const distance = 90 + (idx % 5) * 38;
    return {
      id: idx,
      dx: Math.cos(angle) * distance,
      dy: Math.sin(angle) * distance + 130,
      rotate: (idx % 2 === 0 ? 1 : -1) * (120 + idx * 14),
      size: idx % 3 === 0 ? 9 : 6,
      color: SPARK_COLORS[idx % SPARK_COLORS.length],
      delay: (idx % 4) * 0.025,
    };
  });

  const payload: BurstEvent = {
    id: `burst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    sparks,
  };

  burstListeners.forEach((fn) => fn(payload));
  window.setTimeout(() => {
    burstListeners.forEach((fn) => fn(null));
  }, 950);
}

export function VictoryBurstLayer() {
  const [burst, setBurst] = useState<BurstEvent | null>(null);

  useEffect(() => {
    burstListeners.add(setBurst);
    return () => {
      burstListeners.delete(setBurst);
    };
  }, []);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-14 z-[120] flex justify-center overflow-visible"
    >
      <AnimatePresence>
        {burst && (
          <div key={burst.id} className="relative h-0 w-0">
            {/* Expanding impact shockwave ring */}
            <motion.span
              initial={{ opacity: 0.75, scale: 0.2 }}
              animate={{ opacity: 0, scale: 2.8 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="absolute -left-10 -top-10 h-20 w-20 rounded-full border-2 border-[#FF5500]"
            />

            {burst.sparks.map((spark) => (
              <motion.span
                key={spark.id}
                initial={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
                animate={{
                  opacity: [1, 1, 0],
                  x: spark.dx,
                  y: spark.dy,
                  scale: [1, 0.9, 0.3],
                  rotate: spark.rotate,
                }}
                transition={{
                  duration: 0.75,
                  delay: spark.delay,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{
                  width: spark.size,
                  height: spark.size * 0.55,
                  backgroundColor: spark.color,
                }}
                className="absolute rounded-[1px]"
              />
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>,
    document.body
  );
}
