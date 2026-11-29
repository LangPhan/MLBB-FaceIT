import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import type { BracketSlot, Match } from '../types/esports';
import {
  Button,
  Card,
  LivePulseDot,
  NumberTicker,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  ToggleGroup,
} from './avara';

interface MatchCenterProps {
  matches: Match[];
  bracket: BracketSlot[];
  onInspectMatch: (match: Match) => void;
}

export function MatchCenter({ matches, bracket, onInspectMatch }: MatchCenterProps) {
  const [activeView, setActiveView] = useState<'matches' | 'bracket'>('matches');

  const quarterfinals = bracket.filter((b) => b.round === 'Quarterfinals');
  const semifinals = bracket.filter((b) => b.round === 'Semifinals');
  const grandFinal = bracket.filter((b) => b.round === 'Grand Final');

  const handleBracketClick = (slot: BracketSlot) => {
    const linked = matches.find((m) => m.id === slot.linkedMatchId) ?? matches[0];
    onInspectMatch(linked);
  };

  return (
    <section
      id="matches"
      className="scroll-mt-16 py-14 lg:py-16 border-b border-[#262A34] bg-[#0E0F12]"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F5F6F8] tracking-tight">
              Match Center &amp; Playoff Bracket
            </h2>
            <p className="text-sm sm:text-base text-[#A1A7B5] mt-1">
              Inspect live series scores, MLBB 10-ban drafts, and Split 4 playoff progression.
            </p>
          </div>

          <ToggleGroup
            value={activeView}
            onValueChange={setActiveView}
            ariaLabel="Match center view"
            options={[
              { value: 'matches', label: 'Live Matches' },
              { value: 'bracket', label: 'Playoff Bracket' },
            ]}
            className="self-start sm:self-auto"
          />
        </div>

        <AnimatePresence mode="wait">
          {activeView === 'matches' ? (
            <motion.div
              key="matches-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <Table className="min-w-[720px]">
                <TableHeader>
                  <tr>
                    <TableHead className="px-5">Status &amp; Event</TableHead>
                    <TableHead>Matchup</TableHead>
                    <TableHead className="text-center">Series</TableHead>
                    <TableHead>MVP Pace Leader</TableHead>
                    <TableHead className="px-5 text-right">Match Room</TableHead>
                  </tr>
                </TableHeader>
                <TableBody>
                  {matches.map((match) => (
                    <TableRow key={match.id} className="group">
                      <TableCell className="py-4 px-5">
                        <div className="flex items-center gap-2 text-xs mb-0.5">
                          <span
                            className={`inline-flex items-center gap-1.5 font-semibold ${
                              match.status === 'Live'
                                ? 'text-[#FF5500]'
                                : match.status === 'Upcoming'
                                ? 'text-[#F59E0B]'
                                : 'text-[#A1A7B5]'
                            }`}
                          >
                            {match.status === 'Live' && <LivePulseDot tone="accent" />}
                            <span>{match.status}</span>
                          </span>
                          <span className="text-[#6E7585]" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-mono tabular-nums text-[#A1A7B5]">
                            {match.clockLabel}
                          </span>
                        </div>
                        <p className="text-xs text-[#6E7585]">
                          {match.tournamentTitle} — {match.stage}
                        </p>
                      </TableCell>

                      <TableCell className="py-4">
                        <div className="flex items-center gap-3 font-mono tabular-nums whitespace-nowrap">
                          <span className="font-semibold text-[#F5F6F8]">{match.teamA.name}</span>
                          <span
                            className={`px-2 py-0.5 bg-[#0E0F12] border text-xs font-bold text-[#F5F6F8] rounded-sm whitespace-nowrap shrink-0 transition-colors ${
                              match.status === 'Live'
                                ? 'border-[#FF5500]/50 group-hover:border-[#FF5500]'
                                : 'border-[#262A34]'
                            }`}
                          >
                            <NumberTicker value={match.teamA.score} duration={500} /> :{' '}
                            <NumberTicker value={match.teamB.score} duration={500} delay={60} />
                          </span>
                          <span className="font-semibold text-[#F5F6F8]">{match.teamB.name}</span>
                        </div>
                      </TableCell>

                      <TableCell className="py-4 text-center">
                        <span className="font-mono tabular-nums text-xs font-semibold text-[#A1A7B5]">
                          {match.bestOf}
                        </span>
                      </TableCell>

                      <TableCell className="py-4">
                        <p className="text-xs font-semibold text-[#F5F6F8]">
                          {match.mvpLeader.ign}{' '}
                          <span className="text-[#6E7585] font-normal">
                            ({match.mvpLeader.hero})
                          </span>
                        </p>
                        <p className="font-mono tabular-nums text-[11px] text-[#A1A7B5]">
                          {match.mvpLeader.kda} ·{' '}
                          <NumberTicker
                            value={match.mvpLeader.goldPerMin}
                            suffix=" GPM"
                            duration={850}
                          />
                        </p>
                      </TableCell>

                      <TableCell className="py-4 px-5 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onInspectMatch(match)}
                          aria-label={`Inspect match room for ${match.teamA.name} vs ${match.teamB.name}`}
                        >
                          <span>Inspect</span>
                          <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </motion.div>
          ) : (
            <motion.div
              key="bracket-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <Card data-testid="playoff-bracket" className="p-5 sm:p-6 overflow-x-auto">
                <div className="min-w-[820px]">
                  <div className="grid grid-cols-3 gap-8 pb-3 mb-5 border-b border-[#262A34]">
                    <h3 className="text-xs font-semibold text-[#A1A7B5]">Quarterfinals</h3>
                    <h3 className="text-xs font-semibold text-[#A1A7B5]">Semifinals</h3>
                    <h3 className="inline-flex items-center gap-2 text-xs font-semibold text-[#FF5500]">
                      <LivePulseDot tone="accent" />
                      <span>Grand Final — $5,000 Split 4</span>
                    </h3>
                  </div>

                  <div className="grid grid-cols-3 gap-8 items-center">
                    <div className="space-y-3">
                      {quarterfinals.map((slot, i) => (
                        <BracketCard
                          key={slot.id}
                          slot={slot}
                          delay={i * 0.05}
                          onClick={() => handleBracketClick(slot)}
                        />
                      ))}
                    </div>

                    <div className="space-y-16">
                      {semifinals.map((slot, i) => (
                        <BracketCard
                          key={slot.id}
                          slot={slot}
                          delay={0.15 + i * 0.06}
                          onClick={() => handleBracketClick(slot)}
                        />
                      ))}
                    </div>

                    <div>
                      {grandFinal.map((slot) => (
                        <BracketCard
                          key={slot.id}
                          slot={slot}
                          delay={0.28}
                          featured
                          onClick={() => handleBracketClick(slot)}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function BracketCard({
  slot,
  featured = false,
  delay = 0,
  onClick,
}: {
  slot: BracketSlot;
  featured?: boolean;
  delay?: number;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      whileHover={{ y: -2, scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.24, delay, ease: [0.16, 1, 0.3, 1] }}
      onClick={onClick}
      aria-label={`View ${slot.matchLabel}: ${slot.teamA.name} vs ${slot.teamB.name}`}
      className={`w-full text-left bg-[#0E0F12] border rounded-sm overflow-hidden transition-all cursor-pointer ${
        featured
          ? 'border-[#FF5500] shadow-[0_0_24px_rgba(255,85,0,0.2)] hover:shadow-[0_0_32px_rgba(255,85,0,0.32)] hover:bg-[#1C1F26]'
          : 'border-[#262A34] hover:border-[#FF5500]/60 hover:bg-[#1C1F26]'
      }`}
    >
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#262A34] text-[11px]">
        <span className="text-[#6E7585]">{slot.matchLabel}</span>
        <span
          className={`inline-flex items-center gap-1.5 font-semibold ${
            slot.status === 'Live' ? 'text-[#FF5500]' : 'text-[#A1A7B5]'
          }`}
        >
          {slot.status === 'Live' && <LivePulseDot tone="accent" />}
          <span>{slot.status}</span>
        </span>
      </div>
      <div className="divide-y divide-[#262A34]">
        <div className="flex items-center justify-between px-3 py-2 text-xs">
          <span
            className={
              slot.teamA.winner ? 'font-bold text-[#F5F6F8]' : 'font-medium text-[#A1A7B5]'
            }
          >
            <span className="font-mono text-[#6E7585] mr-2">{slot.teamA.tag}</span>
            {slot.teamA.name}
          </span>
          <span
            className={`font-mono tabular-nums font-bold ${
              slot.teamA.winner || featured ? 'text-[#FF5500]' : 'text-[#A1A7B5]'
            }`}
          >
            {typeof slot.teamA.score === 'number' ? (
              <NumberTicker value={slot.teamA.score} duration={500} delay={Math.round(delay * 600)} />
            ) : (
              '—'
            )}
          </span>
        </div>
        <div className="flex items-center justify-between px-3 py-2 text-xs">
          <span
            className={
              slot.teamB.winner ? 'font-bold text-[#F5F6F8]' : 'font-medium text-[#A1A7B5]'
            }
          >
            <span className="font-mono text-[#6E7585] mr-2">{slot.teamB.tag}</span>
            {slot.teamB.name}
          </span>
          <span
            className={`font-mono tabular-nums font-bold ${
              slot.teamB.winner ? 'text-[#FF5500]' : 'text-[#A1A7B5]'
            }`}
          >
            {typeof slot.teamB.score === 'number' ? (
              <NumberTicker value={slot.teamB.score} duration={500} delay={Math.round(delay * 600) + 60} />
            ) : (
              '—'
            )}
          </span>
        </div>
      </div>
    </motion.button>
  );
}
