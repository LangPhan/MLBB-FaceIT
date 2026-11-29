import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RefreshCw, Search, Trophy, Users } from 'lucide-react';
import type {
  SortOption,
  Tournament,
  TournamentFilters,
  TournamentFormat,
  TournamentStatus,
} from '../types/esports';
import {
  calculateFillPercentage,
  filterAndSortTournaments,
} from '../utils/tournamentLogic';
import {
  Button,
  Card,
  InputBlock,
  LivePulseDot,
  NumberTicker,
  Progress,
  SelectBlock,
  SkeletonBlock,
  SpotlightCard,
  ToggleGroup,
} from './avara';

interface TournamentHubProps {
  tournaments: Tournament[];
  loading: boolean;
  onRefresh: () => void;
  onSelectRegister: (tournament: Tournament) => void;
  onInspectLive: (tournament: Tournament) => void;
}

const FORMAT_OPTIONS: { value: TournamentFormat | 'All'; label: string }[] = [
  { value: 'All', label: 'All Formats' },
  { value: '5v5 Squad', label: '5v5 Squad' },
  { value: '1v1 Solo', label: '1v1 Solo' },
  { value: 'League', label: 'League' },
];

const STATUS_SELECT_OPTIONS = [
  { value: 'All', label: 'Status: All' },
  { value: 'Open', label: 'Status: Open' },
  { value: 'Check-In', label: 'Status: Check-In' },
  { value: 'Live', label: 'Status: Live' },
];

const SORT_SELECT_OPTIONS = [
  { value: 'soonest', label: 'Sort: Soonest' },
  { value: 'prize', label: 'Sort: Highest Prize' },
  { value: 'slots', label: 'Sort: Most Filled' },
];

function TacticalBanner({ tournament }: { tournament: Tournament }) {
  const [imgErr, setImgErr] = useState(false);

  if (tournament.bannerImage && !imgErr) {
    return (
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#1C1F26] border-b border-[#262A34]">
        <img
          src={tournament.bannerImage}
          alt={`${tournament.title} tournament visual`}
          referrerPolicy="no-referrer"
          onError={() => setImgErr(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#15171C] via-transparent to-transparent" />
      </div>
    );
  }

  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#181B22] border-b border-[#262A34] flex items-end p-4">
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full opacity-35"
        viewBox="0 0 400 225"
        preserveAspectRatio="none"
      >
        {tournament.bannerVariant === 'tactical-grid' && (
          <>
            <defs>
              <pattern
                id={`grid-pat-${tournament.id}`}
                width="28"
                height="28"
                patternUnits="userSpaceOnUse"
              >
                <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#343A48" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="400" height="225" fill={`url(#grid-pat-${tournament.id})`} />
            <polygon points="280,0 400,0 400,225 190,225" fill="#FF5500" fillOpacity="0.16" />
            <line
              x1="280"
              y1="0"
              x2="190"
              y2="225"
              stroke="#FF5500"
              strokeWidth="1.5"
              strokeOpacity="0.6"
            />
          </>
        )}
        {tournament.bannerVariant === 'tactical-chevron' && (
          <>
            <path d="M0 175 L150 45 L300 175" fill="none" stroke="#343A48" strokeWidth="2" />
            <path
              d="M60 225 L210 95 L360 225"
              fill="none"
              stroke="#FF5500"
              strokeWidth="2"
              strokeOpacity="0.55"
            />
            <path d="M120 225 L270 95 L420 225" fill="none" stroke="#343A48" strokeWidth="1.5" />
          </>
        )}
        {tournament.bannerVariant === 'tactical-radar' && (
          <>
            <circle cx="320" cy="40" r="95" fill="none" stroke="#343A48" strokeWidth="1.5" />
            <circle
              cx="320"
              cy="40"
              r="150"
              fill="none"
              stroke="#FF5500"
              strokeWidth="1"
              strokeOpacity="0.45"
            />
            <circle cx="320" cy="40" r="205" fill="none" stroke="#262A34" strokeWidth="1.5" />
            <line x1="0" y1="185" x2="400" y2="185" stroke="#343A48" strokeWidth="1" />
          </>
        )}
      </svg>
      <div className="relative z-10 flex items-center justify-between w-full">
        <span className="font-display text-lg font-bold tracking-wide text-[#A1A7B5]">
          {tournament.series}
        </span>
        <span className="font-mono tabular-nums text-xs text-[#6E7585]">{tournament.format}</span>
      </div>
    </div>
  );
}

function getStatusColorClass(status: TournamentStatus): string {
  switch (status) {
    case 'Live':
      return 'text-[#FF5500]';
    case 'Open':
      return 'text-[#22C55E]';
    case 'Check-In':
      return 'text-[#F59E0B]';
    case 'Full':
      return 'text-[#A1A7B5]';
  }
}

export function TournamentHub({
  tournaments,
  loading,
  onRefresh,
  onSelectRegister,
  onInspectLive,
}: TournamentHubProps) {
  const [filters, setFilters] = useState<TournamentFilters>({
    search: '',
    format: 'All',
    status: 'All',
    sortBy: 'soonest',
  });

  const visibleTournaments = useMemo(
    () => filterAndSortTournaments(tournaments, filters),
    [tournaments, filters]
  );

  const resetFilters = () => {
    setFilters({ search: '', format: 'All', status: 'All', sortBy: 'soonest' });
  };

  return (
    <section id="tournaments" className="scroll-mt-16 py-14 lg:py-16 border-b border-[#262A34]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F5F6F8] tracking-tight">
              Active MLBB Tournaments
            </h2>
            <p className="text-sm sm:text-base text-[#A1A7B5] mt-1">
              Filter by bracket format, server region, or status and lock your roster slot in
              seconds.
            </p>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={onRefresh}
            aria-label="Refresh tournament schedule"
            className="self-start md:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#FF5500]' : ''}`} />
            <span>Sync Brackets</span>
          </Button>
        </div>

        {/* High-Contrast Filter & Search Toolbar (Avara UI ToggleGroup + InputBlock) */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-8 border-b border-[#262A34]">
          <ToggleGroup
            value={filters.format}
            onValueChange={(fmt) => setFilters((prev) => ({ ...prev, format: fmt }))}
            options={FORMAT_OPTIONS}
            ariaLabel="Filter tournaments by format"
            className="self-start"
          />

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex-1 sm:w-64">
              <InputBlock
                id="tournament-search"
                type="search"
                label="Search tournaments"
                srOnlyLabel
                value={filters.search}
                onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                placeholder="Search cup, series, or server..."
                icon={<Search className="w-4 h-4" />}
                className="bg-[#15171C]"
              />
            </div>

            <div className="grid grid-cols-2 sm:flex items-center gap-3">
              <div className="sm:w-40">
                <SelectBlock
                  id="status-filter"
                  label="Filter by status"
                  srOnlyLabel
                  variant="filled"
                  inputSize="sm"
                  value={filters.status}
                  onChange={(val) =>
                    setFilters((prev) => ({
                      ...prev,
                      status: val as TournamentStatus | 'All',
                    }))
                  }
                  options={STATUS_SELECT_OPTIONS}
                />
              </div>

              <div className="sm:w-44">
                <SelectBlock
                  id="sort-tournaments"
                  label="Sort tournaments"
                  srOnlyLabel
                  variant="filled"
                  inputSize="sm"
                  value={filters.sortBy}
                  onChange={(val) =>
                    setFilters((prev) => ({
                      ...prev,
                      sortBy: val as SortOption,
                    }))
                  }
                  options={SORT_SELECT_OPTIONS}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Loading Skeleton State (Avara UI SkeletonBlock) */}
        {loading ? (
          <div
            data-testid="tournaments-loading"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {[0, 1, 2].map((idx) => (
              <Card key={idx}>
                <SkeletonBlock className="aspect-[16/9] w-full rounded-none" />
                <div className="p-5 space-y-3">
                  <SkeletonBlock className="h-3 w-40" />
                  <SkeletonBlock className="h-6 w-3/4" />
                  <SkeletonBlock className="h-4 w-full" />
                  <SkeletonBlock className="h-10 w-full mt-4" />
                </div>
              </Card>
            ))}
          </div>
        ) : visibleTournaments.length === 0 ? (
          /* Empty State with Working Reset */
          <Card data-testid="tournaments-empty" className="py-16 px-6 text-center">
            <Trophy className="w-8 h-8 text-[#6E7585] mx-auto mb-3" />
            <h3 className="font-display text-2xl font-bold text-[#F5F6F8]">
              No matching tournaments found
            </h3>
            <p className="text-sm text-[#A1A7B5] max-w-md mx-auto mt-1.5 mb-6">
              Try widening your format, status, or search filter to see all upcoming Head to Glory
              brackets.
            </p>
            <Button variant="primary" onClick={resetFilters}>
              Reset Filters
            </Button>
          </Card>
        ) : (
          /* 3-Column Tournament Grid (Avara UI SpotlightCard + Progress + Button) */
          <motion.div
            layout
            data-testid="tournaments-grid"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {visibleTournaments.map((tournament, idx) => {
                const fillPct = calculateFillPercentage(
                  tournament.registeredTeams,
                  tournament.maxTeams
                );
                const isLive = tournament.status === 'Live';
                const isFull =
                  tournament.status === 'Full' ||
                  tournament.registeredTeams >= tournament.maxTeams;

                return (
                  <motion.article
                    key={tournament.id}
                    layout
                    initial={{ opacity: 0, y: 18, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{
                      duration: 0.28,
                      delay: Math.min(idx * 0.045, 0.22),
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    data-testid={`tournament-card-${tournament.id}`}
                  >
                    <SpotlightCard className="group h-full flex flex-col justify-between">
                      <div className="flex flex-col justify-between h-full">
                        <div>
                          <TacticalBanner tournament={tournament} />

                          <div className="p-5">
                            <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs mb-2">
                              <span
                                className={`inline-flex items-center gap-1.5 font-semibold ${getStatusColorClass(
                                  tournament.status
                                )}`}
                              >
                                {isLive && <LivePulseDot tone="accent" />}
                                {tournament.status === 'Check-In' && <LivePulseDot tone="warning" />}
                                <span>{tournament.status}</span>
                              </span>
                              <span className="text-[#6E7585]" aria-hidden="true">
                                ·
                              </span>
                              <span className="text-[#A1A7B5]">{tournament.format}</span>
                              <span className="text-[#6E7585]" aria-hidden="true">
                                ·
                              </span>
                              <span className="text-[#A1A7B5]">{tournament.server}</span>
                            </div>

                            <h3 className="font-display text-2xl font-bold text-[#F5F6F8] group-hover:text-white leading-snug mb-1.5 transition-colors">
                              {tournament.title}
                            </h3>

                            <p className="text-xs text-[#A1A7B5] mb-5">{tournament.rulesSummary}</p>

                            <div className="grid grid-cols-2 gap-4 py-3.5 border-t border-b border-[#262A34] mb-4">
                              <div>
                                <span className="block text-[11px] text-[#6E7585] mb-0.5">
                                  Prize Pool
                                </span>
                                <span className="font-mono tabular-nums text-lg font-bold text-[#F5F6F8] group-hover:text-[#FF5500] transition-colors">
                                  {tournament.prizePoolUsd > 0 ? (
                                    <NumberTicker
                                      value={tournament.prizePoolUsd}
                                      prefix="$"
                                      duration={880}
                                      delay={Math.min(idx * 55, 220)}
                                    />
                                  ) : (
                                    'Community Cup'
                                  )}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[11px] text-[#6E7585] mb-0.5">
                                  Schedule
                                </span>
                                <span className="text-xs font-semibold text-[#F5F6F8] block mt-1">
                                  {tournament.startLabel}
                                </span>
                              </div>
                            </div>

                            <div className="space-y-1.5 mb-5">
                              <div className="flex items-center justify-between text-xs">
                                <span className="inline-flex items-center gap-1.5 text-[#A1A7B5]">
                                  <Users className="w-3.5 h-3.5 text-[#6E7585]" />
                                  <span>{tournament.entryFee}</span>
                                </span>
                                <span className="font-mono tabular-nums font-semibold text-[#F5F6F8]">
                                  <NumberTicker
                                    value={tournament.registeredTeams}
                                    duration={680}
                                    delay={Math.min(idx * 55, 220)}
                                  />{' '}
                                  /{' '}
                                  <NumberTicker
                                    value={tournament.maxTeams}
                                    duration={680}
                                    delay={Math.min(idx * 55, 220)}
                                  />{' '}
                                  {tournament.format === '1v1 Solo' ? 'players' : 'squads'}
                                </span>
                              </div>
                              <Progress
                                value={fillPct}
                                status={fillPct >= 85 ? 'accent' : 'default'}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="px-5 pb-5">
                          {tournament.isUserRegistered ? (
                            <div className="w-full min-h-[42px] px-4 py-2.5 bg-[#1C1F26] border border-[#22C55E]/40 rounded-sm flex items-center justify-between text-xs font-semibold">
                              <span className="inline-flex items-center gap-1.5 text-[#22C55E]">
                                <LivePulseDot tone="success" />
                                <span>Registered</span>
                              </span>
                              <span className="font-mono text-[#F5F6F8] truncate max-w-[170px]">
                                {tournament.registeredSquadName}
                              </span>
                            </div>
                          ) : isLive ? (
                            <Button
                              variant="secondary"
                              fullWidth
                              onClick={() => onInspectLive(tournament)}
                              aria-label={`View live bracket for ${tournament.title}`}
                            >
                              View Live Bracket
                            </Button>
                          ) : (
                            <Button
                              variant={tournament.status === 'Check-In' ? 'shine' : 'outline'}
                              fullWidth
                              disabled={isFull}
                              onClick={() => onSelectRegister(tournament)}
                              aria-label={`Register for ${tournament.title}`}
                              className={
                                !isFull && tournament.status !== 'Check-In'
                                  ? 'bg-[#1C1F26] hover:bg-[#FF5500] hover:border-[#FF5500] hover:text-white'
                                  : undefined
                              }
                            >
                              {isFull
                                ? 'Bracket Full'
                                : tournament.format === '1v1 Solo'
                                ? 'Enter Solo Bracket'
                                : 'Register Squad'}
                            </Button>
                          )}
                        </div>
                      </div>
                    </SpotlightCard>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
}
