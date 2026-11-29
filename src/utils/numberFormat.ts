/**
 * Pure numeric easing and formatting utilities for esports HUD count-up tickers.
 */

export function clampUnit(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

/**
 * Exponential ease-out curve: fast launch with a crisp, decisive settle
 * suited for competitive esports scoreboards and stat tickers.
 */
export function easeOutExpo(progress: number): number {
  const t = clampUnit(progress);
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return 1 - Math.pow(2, -10 * t);
}

/**
 * Interpolates between `from` and `to` using exponential ease-out and
 * rounds cleanly to `decimals` decimal places.
 */
export function interpolateTickerNumber(
  from: number,
  to: number,
  progress: number,
  decimals = 0
): number {
  const t = clampUnit(progress);
  if (t <= 0) return from;
  if (t >= 1) return to;

  const eased = easeOutExpo(t);
  const raw = from + (to - from) * eased;
  const precision = Math.max(0, Math.min(6, Math.floor(decimals)));

  if (precision === 0) {
    return Math.round(raw);
  }
  const factor = Math.pow(10, precision);
  return Math.round(raw * factor) / factor;
}

export interface FormatTickerOptions {
  decimals?: number;
  useGrouping?: boolean;
  prefix?: string;
  suffix?: string;
}

/**
 * Formats a numeric ticker frame consistently with fixed decimal places
 * and optional thousands grouping, prefix, and suffix.
 */
export function formatTickerValue(
  value: number,
  {
    decimals = 0,
    useGrouping = true,
    prefix = '',
    suffix = '',
  }: FormatTickerOptions = {}
): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  const precision = Math.max(0, Math.min(6, Math.floor(decimals)));
  // Normalize -0 to 0
  const normalized = Object.is(safeValue, -0) ? 0 : safeValue;

  const formatted = normalized.toLocaleString('en-US', {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
    useGrouping,
  });

  return `${prefix}${formatted}${suffix}`;
}

/**
 * Computes numeric win-rate percentage (0–100) rounded to 1 decimal place
 * so `NumberTicker` can animate win-rate stats cleanly.
 */
export function calculateWinRateNumeric(wins: number, losses: number): number {
  const total = wins + losses;
  if (total <= 0) return 0;
  return Math.round((wins / total) * 1000) / 10;
}
