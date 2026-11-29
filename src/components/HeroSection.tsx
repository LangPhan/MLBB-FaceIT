import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Play } from 'lucide-react';
import { HERO_ARENA_IMAGE } from '../data/seedData';
import type { Match } from '../types/esports';
import { formatCountdown } from '../utils/tournamentLogic';
import { Button, LivePulseDot, NumberTicker, ScrollReveal } from './avara';

interface HeroSectionProps {
  featuredMatch: Match;
  activePrizeTotal: number;
  totalSquadCount: number;
  openTournamentsCount: number;
  onJoinPrimary: () => void;
  onInspectFeaturedMatch: () => void;
}

export function HeroSection({
  featuredMatch,
  activePrizeTotal,
  totalSquadCount,
  openTournamentsCount,
  onJoinPrimary,
  onInspectFeaturedMatch,
}: HeroSectionProps) {
  const [secondsLeft, setSecondsLeft] = useState(6138);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const countdown = formatCountdown(secondsLeft);

  return (
    <section id="top" className="border-b border-[#262A34] bg-[#0E0F12]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-10 lg:pt-14 lg:pb-12">
        {/* Asymmetric 2-Column Broadcast Hero with items-stretch */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left column: Value proposition + live check-in clock + primary CTA */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 min-w-0 flex flex-col justify-between py-1"
          >
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#FF5500] mb-4">
                <LivePulseDot tone="accent" />
                <span>MLBB Competitive Season 4 · SEA &amp; Global Verified Brackets</span>
              </p>

              <h1
                className="font-display font-extrabold text-[#F5F6F8] leading-[1.02] tracking-tight mb-5"
                style={{
                  fontSize: 'clamp(2.5rem, 4.4vw, 4.15rem)',
                  textWrap: 'balance',
                }}
              >
                Play verified MLBB tournaments for real cash prizes
              </h1>

              <p className="text-base sm:text-lg text-[#A1A7B5] leading-relaxed max-w-xl mb-8">
                Head to Glory brings FACEIT-grade matchmaking discipline to Mobile Legends: Bang
                Bang. Enter 5v5 draft cups, 1v1 mid-lane brackets, and seasonal leagues with
                automated check-ins and verified payout tracking.
              </p>
            </div>

            <div className="space-y-6">
              {/* Next Cup Check-In Timer Strip with live second tick */}
              <div className="relative overflow-hidden flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3.5 px-4 bg-[#15171C] border border-[#262A34] hover:border-[#FF5500]/50 transition-colors rounded-sm">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-[#A1A7B5]">
                  <LivePulseDot tone="warning" />
                  <span>Next 5v5 Cup Check-In · Invicta #19</span>
                </span>
                <div
                  aria-label="Countdown to next cup check-in"
                  className="font-mono tabular-nums text-sm sm:text-base font-semibold text-[#F5F6F8] tracking-wide flex items-center"
                >
                  <span>{countdown.hours}h</span>
                  <span className="text-[#6E7585] mx-1">:</span>
                  <span>{countdown.minutes}m</span>
                  <span className="text-[#6E7585] mx-1">:</span>
                  <motion.span
                    key={countdown.seconds}
                    initial={{ opacity: 0.45, y: -2 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="text-[#FF5500] inline-block min-w-[2.1ch]"
                  >
                    {countdown.seconds}s
                  </motion.span>
                </div>
              </div>

              {/* Single Dominant Primary CTA (Avara UI Button) + Quiet Secondary Link */}
              <div className="flex flex-wrap items-center gap-5">
                <Button variant="shine" size="lg" onClick={onJoinPrimary}>
                  <span>Join Open Tournament</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Button>

                <a
                  href="#matches"
                  className="inline-flex items-center gap-2 py-2.5 text-sm font-semibold text-[#F5F6F8] hover:text-[#FF5500] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Browse Live Brackets</span>
                </a>
              </div>
            </div>
          </motion.div>

          {/* Right column: Full-height 16:9 Featured Live Finals Media Carrier */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.52, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 min-w-0 flex"
          >
            <div className="group relative w-full min-h-[340px] sm:min-h-[380px] lg:h-full rounded-sm overflow-hidden border border-[#262A34] hover:border-[#FF5500]/60 transition-colors duration-300 bg-[#15171C] flex flex-col justify-end">
              {!imageFailed ? (
                <img
                  src={HERO_ARENA_IMAGE}
                  alt="Head to Glory MLBB Premier League live championship stage"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover object-top animate-[arena-breath_14s_ease-in-out_infinite] will-change-transform"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#1C1F26] via-[#15171C] to-[#0E0F12]" />
              )}

              {/* Subtle diagonal broadcast light sweep */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#FF5500]/12 to-transparent animate-[arena-sweep_6s_ease-in-out_infinite]"
              />

              {/* Measured Contrast Scrim (>= 7:1 across mobile and desktop frames) */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F12] via-[#0E0F12]/80 to-[#0E0F12]/25" />

              {/* Featured Live Finals Content */}
              <div className="relative z-10 pt-24 p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A1A7B5]">
                  <span className="inline-flex items-center gap-2 font-semibold text-[#FF5500]">
                    <LivePulseDot tone="accent" />
                    <span>LIVE BROADCAST · {featuredMatch.stage}</span>
                  </span>
                  <span className="font-mono tabular-nums text-[#F5F6F8]">
                    {typeof featuredMatch.streamViewers === 'number' ? (
                      <NumberTicker value={featuredMatch.streamViewers} duration={1100} />
                    ) : (
                      '0'
                    )}{' '}
                    watching · {featuredMatch.bestOf}
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F6F8] tracking-tight">
                    {featuredMatch.tournamentTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#A1A7B5] mt-1">
                    {featuredMatch.clockLabel} ·{' '}
                    <NumberTicker value={5000} prefix="$" duration={950} /> Prize Pool
                  </p>
                </div>

                {/* Live Scoreboard Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 pt-4 border-t border-white/15">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-4 font-mono tabular-nums">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#A1A7B5]">{featuredMatch.teamA.region}</span>
                      <span className="text-sm sm:text-base font-bold text-[#F5F6F8]">
                        {featuredMatch.teamA.name}
                      </span>
                    </div>
                    <span className="px-2.5 py-1 bg-[#0E0F12]/90 border border-[#FF5500]/50 text-base sm:text-lg font-bold text-[#F5F6F8] rounded-sm shadow-[0_0_16px_rgba(255,85,0,0.18)]">
                      <NumberTicker value={featuredMatch.teamA.score} duration={550} /> —{' '}
                      <NumberTicker value={featuredMatch.teamB.score} duration={550} delay={80} />
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm sm:text-base font-bold text-[#F5F6F8]">
                        {featuredMatch.teamB.name}
                      </span>
                      <span className="text-xs text-[#A1A7B5]">{featuredMatch.teamB.region}</span>
                    </div>
                  </div>

                  <Button variant="secondary" size="sm" onClick={onInspectFeaturedMatch}>
                    <Play className="w-3.5 h-3.5 text-[#FF5500]" />
                    <span>Inspect Match Room</span>
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Competitive Proof Strip (Avara UI NumberTicker) */}
        <ScrollReveal delay={0.12} className="mt-10 pt-8 border-t border-[#262A34]">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            <div className="group">
              <p className="text-xs text-[#A1A7B5] mb-1">Active Monthly Prize Pool</p>
              <p className="text-2xl sm:text-3xl font-bold text-[#F5F6F8] group-hover:text-[#FF5500] transition-colors">
                <NumberTicker value={activePrizeTotal} prefix="$" duration={1150} />
              </p>
              <p className="text-xs text-[#6E7585] mt-1">Verified payouts · Nov 2026</p>
            </div>
            <div className="group">
              <p className="text-xs text-[#A1A7B5] mb-1">Registered MLBB Squads</p>
              <p className="text-2xl sm:text-3xl font-bold text-[#F5F6F8] group-hover:text-[#FF5500] transition-colors">
                <NumberTicker value={totalSquadCount} duration={1050} delay={90} />
              </p>
              <p className="text-xs text-[#6E7585] mt-1">Across ID, PH, MY &amp; SG</p>
            </div>
            <div className="group">
              <p className="text-xs text-[#A1A7B5] mb-1">Open &amp; Live Brackets</p>
              <p className="text-2xl sm:text-3xl font-bold text-[#F5F6F8] group-hover:text-[#FF5500] transition-colors">
                <NumberTicker
                  value={openTournamentsCount}
                  suffix=" Events"
                  duration={720}
                  delay={160}
                />
              </p>
              <p className="text-xs text-[#6E7585] mt-1">5v5 Draft, 1v1 Solo &amp; Leagues</p>
            </div>
            <div className="group">
              <p className="text-xs text-[#A1A7B5] mb-1">Average Prize Settlement</p>
              <p className="text-2xl sm:text-3xl font-bold text-[#F5F6F8] group-hover:text-[#FF5500] transition-colors">
                <NumberTicker value={24} prefix="< " suffix=" Hours" duration={820} delay={220} />
              </p>
              <p className="text-xs text-[#6E7585] mt-1">Direct to verified squad captains</p>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
