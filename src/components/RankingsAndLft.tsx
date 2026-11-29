import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Check, UserPlus } from 'lucide-react';
import type { LftPlayer, MlbbRole, RegionCode, TeamRanking } from '../types/esports';
import {
  filterLftPlayers,
  filterRankingsByRegion,
} from '../utils/tournamentLogic';
import { calculateWinRateNumeric } from '../utils/numberFormat';
import {
  Button,
  Card,
  LivePulseDot,
  NumberTicker,
  ScrollReveal,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  ToggleGroup,
  triggerVictoryBurst,
} from './avara';

interface RankingsAndLftProps {
  rankings: TeamRanking[];
  lftPlayers: LftPlayer[];
  onToggleInvite: (playerId: string) => void;
  onOpenPostLft: () => void;
  onOpenTeam: (teamId: string) => void;
}

const REGION_OPTIONS: { value: RegionCode | 'All'; label: string }[] = [
  { value: 'All', label: 'All' },
  { value: 'ID', label: 'ID' },
  { value: 'PH', label: 'PH' },
  { value: 'MY/SG', label: 'MY/SG' },
];

const ROLE_OPTIONS: { value: MlbbRole | 'All'; label: string }[] = [
  { value: 'All', label: 'All Roles' },
  { value: 'Jungler', label: 'Jungler' },
  { value: 'Gold Lane', label: 'Gold Lane' },
  { value: 'Mid Lane', label: 'Mid Lane' },
  { value: 'EXP Lane', label: 'EXP Lane' },
  { value: 'Roamer', label: 'Roamer' },
];

export function RankingsAndLft({
  rankings,
  lftPlayers,
  onToggleInvite,
  onOpenPostLft,
  onOpenTeam,
}: RankingsAndLftProps) {
  const [regionFilter, setRegionFilter] = useState<RegionCode | 'All'>('All');
  const [roleFilter, setRoleFilter] = useState<MlbbRole | 'All'>('All');

  const visibleRankings = useMemo(
    () => filterRankingsByRegion(rankings, regionFilter),
    [rankings, regionFilter]
  );

  const visiblePlayers = useMemo(
    () => filterLftPlayers(lftPlayers, roleFilter),
    [lftPlayers, roleFilter]
  );

  return (
    <section className="py-14 lg:py-16 border-b border-[#262A34] bg-[#0E0F12]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left 7 Columns: Season 4 MLBB Power Rankings */}
          <div id="rankings" className="scroll-mt-20 lg:col-span-7 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F5F6F8] tracking-tight">
                  Season 4 Power Rankings
                </h2>
                <p className="text-sm text-[#A1A7B5] mt-1">
                  Click any squad to open its full roster, fixtures, and trophy cabinet.
                </p>
              </div>

              <ToggleGroup
                value={regionFilter}
                onValueChange={setRegionFilter}
                options={REGION_OPTIONS}
                ariaLabel="Filter rankings by region"
                className="self-start sm:self-auto"
              />
            </div>

            <Table className="min-w-[540px]">
              <TableHeader>
                <tr>
                  <TableHead className="w-14">Rank</TableHead>
                  <TableHead>Squad</TableHead>
                  <TableHead className="text-right">Record</TableHead>
                  <TableHead className="text-right">Win Rate</TableHead>
                  <TableHead className="text-right">Earnings</TableHead>
                  <TableHead className="text-right">HTG ELO</TableHead>
                </tr>
              </TableHeader>
              <TableBody>
                {visibleRankings.map((team, idx) => (
                  <TableRow key={team.teamId}>
                    <TableCell className="font-mono tabular-nums font-bold">
                      <span className={team.rank === 1 ? 'text-[#FF5500]' : 'text-[#A1A7B5]'}>
                        #{team.rank}
                      </span>
                    </TableCell>
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => onOpenTeam(team.teamId)}
                        aria-label={`View team profile for ${team.teamName}`}
                        className="group text-left cursor-pointer"
                      >
                        <div className="font-semibold text-[#F5F6F8] group-hover:text-[#FF5500] transition-colors inline-flex items-center gap-1">
                          <span>{team.teamName}</span>
                          <span className="font-mono text-xs text-[#6E7585] ml-0.5">
                            {team.tag}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-[#6E7585] group-hover:text-[#FF5500] transition-colors" />
                        </div>
                        <div className="text-xs text-[#6E7585]">
                          {team.region} · Capt. {team.captain}
                        </div>
                      </button>
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-xs text-[#A1A7B5] whitespace-nowrap">
                      <NumberTicker
                        value={team.wins}
                        suffix="W"
                        duration={700}
                        delay={Math.min(idx * 45, 220)}
                      />{' '}
                      -{' '}
                      <NumberTicker
                        value={team.losses}
                        suffix="L"
                        duration={700}
                        delay={Math.min(idx * 45, 220)}
                      />
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-xs font-semibold text-[#F5F6F8]">
                      <NumberTicker
                        value={calculateWinRateNumeric(team.wins, team.losses)}
                        decimals={1}
                        suffix="%"
                        duration={820}
                        delay={Math.min(idx * 45, 220)}
                      />
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums text-xs text-[#A1A7B5]">
                      <NumberTicker
                        value={team.earningsUsd}
                        prefix="$"
                        duration={940}
                        delay={Math.min(idx * 45, 220)}
                      />
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums font-bold text-[#F5F6F8]">
                      <NumberTicker
                        value={team.elo}
                        useGrouping={false}
                        duration={980}
                        delay={Math.min(idx * 45, 220)}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Recruiting Squad Quick Entry (BAD-66373) */}
            <ScrollReveal delay={0.08}>
              <div className="mt-4 p-4 bg-[#15171C] border border-[#262A34] hover:border-[#22C55E]/50 transition-colors rounded-sm flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#22C55E]">
                    <LivePulseDot tone="success" />
                    <span>Featured Recruiting Squad</span>
                  </p>
                  <p className="text-sm font-semibold text-[#F5F6F8] mt-0.5">
                    bad boy <span className="font-mono text-xs text-[#6E7585]">[BBY] · BAD-66373</span>
                  </p>
                  <p className="text-xs text-[#A1A7B5]">
                    Singapore · Looking for EXP, Jungle, Mid &amp; Roam
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onOpenTeam('BAD-66373')}
                  aria-label="Open bad boy BAD-66373 team profile"
                >
                  <span>Inspect Team BAD-66373</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Button>
              </div>
            </ScrollReveal>
          </div>

          {/* Right 5 Columns: Looking For Team (LFT) Squad Finder */}
          <div id="lft" className="scroll-mt-20 lg:col-span-5 min-w-0">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F5F6F8] tracking-tight">
                  Looking For Team
                </h2>
                <p className="text-sm text-[#A1A7B5] mt-1">
                  Recruit verified MLBB free agents by lane role.
                </p>
              </div>

              <Button variant="secondary" size="sm" onClick={onOpenPostLft}>
                <UserPlus className="w-3.5 h-3.5 text-[#FF5500]" />
                <span>Post LFT</span>
              </Button>
            </div>

            <ToggleGroup
              value={roleFilter}
              onValueChange={setRoleFilter}
              options={ROLE_OPTIONS}
              ariaLabel="Filter LFT players by MLBB role"
              className="mb-4 w-full"
            />

            <Card data-testid="lft-list" className="divide-y divide-[#262A34]">
              {visiblePlayers.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-sm text-[#A1A7B5] mb-3">
                    No free agents currently listed for {roleFilter}.
                  </p>
                  <button
                    type="button"
                    onClick={() => setRoleFilter('All')}
                    className="text-xs font-semibold text-[#FF5500] hover:underline cursor-pointer"
                  >
                    Show all roles
                  </button>
                </div>
              ) : (
                visiblePlayers.map((player) => (
                  <div
                    key={player.id}
                    className="p-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 sm:gap-4 hover:bg-[#1C1F26] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-sm">
                        <span className="font-bold text-[#F5F6F8] truncate">{player.ign}</span>
                        <span className="text-xs font-semibold text-[#FF5500]">{player.role}</span>
                        <span className="text-xs text-[#6E7585]">{player.region}</span>
                      </div>
                      <p className="text-xs text-[#A1A7B5] mt-1">
                        {player.peakRank} ·{' '}
                        <NumberTicker
                          value={player.winRate}
                          decimals={1}
                          suffix="% WR"
                          duration={780}
                          className="text-[#F5F6F8]"
                        />
                      </p>
                      <p className="text-xs text-[#6E7585] mt-0.5 truncate">
                        Heroes: {player.mainHeroes.join(' · ')}
                      </p>
                    </div>

                    <Button
                      variant={player.invited ? 'secondary' : 'outline'}
                      size="sm"
                      onClick={() => {
                        if (!player.invited) triggerVictoryBurst();
                        onToggleInvite(player.id);
                      }}
                      aria-label={
                        player.invited
                          ? `Cancel trial invite for ${player.ign}`
                          : `Invite ${player.ign} to trial`
                      }
                      className={
                        player.invited ? 'border-[#22C55E]/50 text-[#22C55E]' : undefined
                      }
                    >
                      {player.invited ? (
                        <motion.span
                          key="invited"
                          initial={{ scale: 0.75, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                          className="inline-flex items-center gap-1.5"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Trial Invited</span>
                        </motion.span>
                      ) : (
                        <span>Invite to Trial</span>
                      )}
                    </Button>
                  </div>
                ))
              )}
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
