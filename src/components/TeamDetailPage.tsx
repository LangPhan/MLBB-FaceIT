import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Award,
  Crown,
  Lock,
  MessageSquare,
  Send,
  Shield,
  Trophy,
  UserPlus,
} from 'lucide-react';
import type {
  LaneShortCode,
  TeamApplicationInput,
  TeamProfile,
  TeamTrophyItem,
} from '../types/esports';
import {
  calculateFillPercentage,
  laneToRoleLabel,
  validateTeamApplication,
} from '../utils/tournamentLogic';
import { calculateWinRateNumeric } from '../utils/numberFormat';
import {
  Button,
  Card,
  CardContent,
  CopyButton,
  Dialog,
  InputBlock,
  LivePulseDot,
  NumberTicker,
  Progress,
  SelectBlock,
  SpotlightCard,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  ToggleGroup,
  toast,
  triggerVictoryBurst,
} from './avara';

interface TeamDetailPageProps {
  team: TeamProfile;
  allTeams: TeamProfile[];
  onBackHome: () => void;
  onSelectTeam: (teamId: string) => void;
  onApplyToTeam: (input: TeamApplicationInput) => void;
}

const ALL_LANES: LaneShortCode[] = ['EXP', 'Jungle', 'Mid', 'Gold', 'Roam'];

function TeamEmblem({ tag, accent }: { tag: string; accent: string }) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-sm bg-[#15171C] border border-[#343A48] hover:border-[#FF5500]/70 flex items-center justify-center shrink-0 overflow-hidden shadow-[0_0_24px_rgba(255,85,0,0.12)]"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 112 112"
        className="absolute inset-0 w-full h-full"
      >
        <defs>
          <pattern id={`emblem-grid-${tag}`} width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M 16 0 L 0 0 0 16" fill="none" stroke="#262A34" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="112" height="112" fill={`url(#emblem-grid-${tag})`} />
        <g
          className="origin-center animate-[radar-spin_18s_linear_infinite]"
          style={{ transformOrigin: '56px 56px' }}
        >
          <circle
            cx="56"
            cy="56"
            r="46"
            fill="none"
            stroke={accent}
            strokeOpacity="0.35"
            strokeWidth="1.2"
            strokeDasharray="16 12"
          />
        </g>
        <polygon
          points="56,10 98,32 98,78 56,102 14,78 14,32"
          fill="#0E0F12"
          stroke={accent}
          strokeWidth="2.5"
        />
        <polygon
          points="56,18 90,36 90,74 56,94 22,74 22,36"
          fill="none"
          stroke="#262A34"
          strokeWidth="1"
        />
      </svg>
      <span className="relative z-10 font-display text-3xl font-extrabold tracking-wider text-[#F5F6F8]">
        {tag}
      </span>
    </motion.div>
  );
}

export function TeamDetailPage({
  team,
  allTeams,
  onBackHome,
  onSelectTeam,
  onApplyToTeam,
}: TeamDetailPageProps) {
  const [fixturesTab, setFixturesTab] = useState<'upcoming' | 'history'>('upcoming');
  const [applyOpen, setApplyOpen] = useState(false);
  const [selectedTrophy, setSelectedTrophy] = useState<TeamTrophyItem | null>(null);
  const [applyForm, setApplyForm] = useState<TeamApplicationInput>({
    teamId: team.id,
    ign: '',
    handle: '',
    mlbbId: '',
    lane: team.lookingForRoles[0] ?? 'EXP',
    peakRank: 'Mythic Glory 85★',
    note: '',
  });
  const [applyErrors, setApplyErrors] = useState<Record<string, string>>({});

  const openSlotsCount = Math.max(0, 5 - team.roster.length);
  const rosterFillPct = calculateFillPercentage(team.roster.length, 5);
  const seasonalUnlocked = team.trophies.filter(
    (t) => t.category === 'Seasonal' && t.unlocked
  ).length;
  const yearlyUnlocked = team.trophies.filter(
    (t) => t.category === 'Yearly' && t.unlocked
  ).length;
  const totalPodiums = team.medals.gold + team.medals.silver + team.medals.bronze;

  const openApplyForLane = (lane?: LaneShortCode) => {
    const defaultLane = lane ?? team.lookingForRoles[0] ?? 'EXP';
    setApplyForm({
      teamId: team.id,
      ign: '',
      handle: '',
      mlbbId: '',
      lane: defaultLane,
      peakRank: 'Mythic Glory 85★',
      note: '',
    });
    setApplyErrors({});
    setApplyOpen(true);
  };

  const handleApplySubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateTeamApplication(applyForm, team.lookingForRoles);
    if (!validation.valid) {
      setApplyErrors(validation.errors);
      return;
    }
    onApplyToTeam({ ...applyForm, teamId: team.id });
    setApplyOpen(false);
    triggerVictoryBurst();
    toast(
      `Application approved: ${applyForm.ign} joined ${team.name} (${laneToRoleLabel(
        applyForm.lane
      )}).`
    );
  };

  const openLanesForSlots: LaneShortCode[] = ALL_LANES.filter(
    (lane) => !team.roster.some((member) => member.lane === lane)
  );

  return (
    <div className="bg-[#0E0F12] min-h-[calc(100vh-4rem)] pb-16">
      {/* Top Breadcrumb & Team Switcher Bar */}
      <div className="border-b border-[#262A34] bg-[#15171C]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBackHome}
              aria-label="Back to Head to Glory homepage"
              className="px-2.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Button>
            <span className="text-[#6E7585]" aria-hidden="true">
              /
            </span>
            <span className="text-[#A1A7B5]">Teams</span>
            <span className="text-[#6E7585]" aria-hidden="true">
              /
            </span>
            <span className="font-mono font-semibold text-[#F5F6F8]">{team.id}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <div className="w-full sm:w-64">
              <SelectBlock
                id="team-switcher"
                label="Switch team profile"
                srOnlyLabel
                inputSize="sm"
                searchable
                value={team.id}
                onChange={(val) => onSelectTeam(val)}
                options={allTeams.map((t) => ({
                  value: t.id,
                  label: `[${t.tag}] ${t.name} (${t.id})`,
                }))}
              />
            </div>

            <CopyButton
              value={team.id}
              label={`Copy ID ${team.id}`}
              copiedLabel="ID Copied!"
              onCopied={() => toast(`Copied team ID ${team.id} to clipboard.`, 'info')}
            />
          </div>
        </div>
      </div>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-10">
        {/* 1. Team Profile Hero & Team Power */}
        <section aria-label="Team overview" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <Card className="lg:col-span-8 min-w-0 p-4 sm:p-6 flex flex-col justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <TeamEmblem tag={team.tag} accent={team.emblemAccent} />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs mb-1.5">
                  <span
                    className={`inline-flex items-center gap-1.5 font-semibold ${
                      team.recruiting ? 'text-[#22C55E]' : 'text-[#A1A7B5]'
                    }`}
                  >
                    {team.recruiting && <LivePulseDot tone="success" />}
                    <span>{team.recruiting ? 'Recruiting' : 'Roster Full'}</span>
                  </span>
                  <span className="text-[#6E7585]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#A1A7B5]">{team.country}</span>
                  <span className="text-[#6E7585]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#A1A7B5]">{team.tierLabel}</span>
                </div>

                <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#F5F6F8] tracking-tight leading-none">
                  {team.name}
                </h1>

                <p className="font-mono tabular-nums text-xs sm:text-sm text-[#A1A7B5] mt-2">
                  [{team.tag}] · ID {team.id} · {team.roster.length}{' '}
                  {team.roster.length === 1 ? 'member' : 'members'}
                </p>

                <p className="text-sm text-[#F5F6F8]/90 mt-2.5">{team.motto}</p>
              </div>
            </div>

            {/* Social Comms + Team Power Strip */}
            <div className="pt-5 border-t border-[#262A34] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="flex flex-wrap items-center gap-2">
                <CopyButton
                  value={team.socials.discord}
                  label="Discord"
                  copiedLabel="Copied Discord"
                  onCopied={() => toast(`Copied Discord invite: ${team.socials.discord}`, 'info')}
                />
                <CopyButton
                  value={team.socials.whatsapp}
                  label="WhatsApp"
                  copiedLabel="Copied WhatsApp"
                  onCopied={() => toast(`Copied WhatsApp contact: ${team.socials.whatsapp}`, 'info')}
                />
                <CopyButton
                  value={team.socials.telegram}
                  label="Telegram"
                  copiedLabel="Copied Telegram"
                  onCopied={() => toast(`Copied Telegram handle: ${team.socials.telegram}`, 'info')}
                />
              </div>

              <div
                role="region"
                aria-label="Team power"
                className="grid grid-cols-3 gap-6 sm:gap-8 text-left sm:text-right"
              >
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-[#FF5500]">
                    <NumberTicker value={team.avgOvr} duration={850} />
                  </p>
                  <p className="text-[11px] text-[#6E7585]">Avg OVR</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-[#F5F6F8]">
                    <NumberTicker value={team.avgElo} useGrouping={false} duration={950} delay={70} />
                  </p>
                  <p className="text-[11px] text-[#6E7585]">Avg ELO</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-[#F5F6F8]">
                    <NumberTicker value={team.matchesPlayed} duration={880} delay={130} />
                  </p>
                  <p className="text-[11px] text-[#6E7585]">Matches played</p>
                </div>
              </div>
            </div>
          </Card>

          {/* Right Column: Looking For / Squad Recruiting Card */}
          <Card
            role="region"
            aria-label="Looking for"
            className="lg:col-span-4 min-w-0 p-4 sm:p-6 flex flex-col justify-between gap-5"
          >
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-[#FF5500]">
                  {team.recruiting ? 'Squad recruiting' : 'Active 5-man roster'}
                </span>
                <span
                  data-testid="team-member-count"
                  className="font-mono tabular-nums font-semibold text-[#F5F6F8]"
                >
                  <NumberTicker value={team.roster.length} duration={500} />/5 members
                </span>
              </div>

              <Progress
                value={rosterFillPct}
                status={team.roster.length >= 5 ? 'success' : 'accent'}
                className="mb-4"
              />

              <h2 className="font-display text-2xl font-bold text-[#F5F6F8] tracking-tight mb-3">
                Looking for
              </h2>

              <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                {ALL_LANES.map((lane) => {
                  const needed = team.lookingForRoles.includes(lane);
                  const filled = team.roster.some((m) => m.lane === lane);
                  return (
                    <button
                      key={lane}
                      type="button"
                      disabled={!needed}
                      aria-pressed={needed}
                      onClick={() => openApplyForLane(lane)}
                      aria-label={
                        needed
                          ? `Apply for ${laneToRoleLabel(lane)} role`
                          : `${laneToRoleLabel(lane)} role filled`
                      }
                      className={`py-2.5 px-1.5 rounded-sm border text-center transition-colors ${
                        needed
                          ? 'bg-[#0E0F12] border-[#22C55E]/60 text-[#22C55E] hover:bg-[#22C55E]/10 cursor-pointer'
                          : filled
                          ? 'bg-[#1C1F26] border-[#262A34] text-[#6E7585] cursor-not-allowed'
                          : 'bg-[#0E0F12] border-[#262A34] text-[#6E7585] cursor-not-allowed'
                      }`}
                    >
                      <span className="block font-mono text-xs font-bold">{lane}</span>
                      <span className="block text-[10px] mt-0.5">
                        {needed ? 'Open' : 'Filled'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              {team.recruiting && team.lookingForRoles.length > 0 ? (
                <Button
                  variant="shine"
                  size="lg"
                  fullWidth
                  onClick={() => openApplyForLane()}
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Apply to Join Squad</span>
                </Button>
              ) : (
                <Button variant="secondary" size="lg" fullWidth disabled>
                  <Shield className="w-4 h-4" />
                  <span>Roster Complete (5/5)</span>
                </Button>
              )}
              <p className="text-[11px] text-[#6E7585] mt-2 text-center">
                {team.recruiting
                  ? `${openSlotsCount} open MLBB roster ${openSlotsCount === 1 ? 'slot' : 'slots'} available for trials`
                  : 'All 5 starting lane positions are currently locked.'}
              </p>
            </div>
          </Card>
        </section>

        {/* 2. 5-Slot Roster Section */}
        <section aria-label="Roster">
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-3xl font-bold text-[#F5F6F8] tracking-tight">
                Roster
              </h2>
              <p className="text-sm text-[#A1A7B5] mt-0.5">
                Active starting lineup and open recruiting slots for {team.name}.
              </p>
            </div>
            <span className="font-mono tabular-nums text-xs text-[#6E7585]">
              {team.roster.length} / 5 Assigned
            </span>
          </div>

          <div
            data-testid="team-roster-grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
          >
            {team.roster.map((member, idx) => (
              <motion.div
                key={member.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              >
                <SpotlightCard className="p-4 h-full">
                  <div className="flex flex-col justify-between gap-4 h-full">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs mb-2">
                        <span className="font-semibold text-[#FF5500]">{member.roleLabel}</span>
                        {member.isCaptain && (
                          <span className="inline-flex items-center gap-1 text-[#F59E0B] font-semibold">
                            <Crown className="w-3.5 h-3.5" />
                            <span>Captain</span>
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-2xl font-bold text-[#F5F6F8] leading-tight">
                        {member.ign}
                      </h3>
                      <p className="text-xs text-[#A1A7B5] mt-0.5">@{member.handle}</p>
                      <p className="text-[11px] text-[#6E7585] mt-1">
                        Member since {member.memberSince}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#262A34] grid grid-cols-3 gap-2 font-mono tabular-nums">
                      <div>
                        <span className="block text-xs font-bold text-[#F5F6F8]">
                          {member.ovr !== null ? (
                            <NumberTicker
                              value={member.ovr}
                              duration={760}
                              delay={idx * 45}
                            />
                          ) : (
                            '—'
                          )}
                        </span>
                        <span className="block text-[10px] text-[#6E7585]">OVR</span>
                      </div>
                      <div>
                        <span className="block text-xs font-bold text-[#F5F6F8]">
                          {member.elo !== null ? (
                            <NumberTicker
                              value={member.elo}
                              useGrouping={false}
                              duration={860}
                              delay={idx * 45}
                            />
                          ) : (
                            '—'
                          )}
                        </span>
                        <span className="block text-[10px] text-[#6E7585]">ELO</span>
                      </div>
                      <div>
                        <span className="block text-xs font-bold text-[#F5F6F8]">
                          <NumberTicker
                            value={member.matchesPlayed}
                            duration={720}
                            delay={idx * 45}
                          />
                        </span>
                        <span className="block text-[10px] text-[#6E7585]">Matches</span>
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>
            ))}

            {openLanesForSlots.slice(0, openSlotsCount).map((lane, idx) => (
              <motion.button
                key={`open-${lane}`}
                type="button"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -3, scale: 1.01 }}
                whileTap={{ scale: 0.985 }}
                transition={{
                  duration: 0.25,
                  delay: (team.roster.length + idx) * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                onClick={() => openApplyForLane(lane)}
                aria-label={`Apply for open ${laneToRoleLabel(lane)} slot`}
                className="group p-4 bg-[#15171C]/60 hover:bg-[#15171C] border border-dashed border-[#343A48] hover:border-[#FF5500] rounded-sm flex flex-col items-center justify-center text-center min-h-[172px] transition-colors cursor-pointer"
              >
                <UserPlus className="w-5 h-5 text-[#6E7585] group-hover:text-[#FF5500] group-hover:scale-110 transition-all mb-2" />
                <span className="text-sm font-semibold text-[#F5F6F8]">Open slot</span>
                <span className="text-xs text-[#A1A7B5] mt-0.5">{laneToRoleLabel(lane)}</span>
                <span className="text-[11px] text-[#FF5500] mt-2 font-semibold">
                  Click to apply
                </span>
              </motion.button>
            ))}
          </div>
        </section>

        {/* 3. Fixtures & History + All-Time Record */}
        <section aria-label="Fixtures and History" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
              <div>
                <h2 className="font-display text-3xl font-bold text-[#F5F6F8] tracking-tight">
                  Fixtures &amp; History
                </h2>
                <p className="text-sm text-[#A1A7B5] mt-0.5">
                  Scheduled HTG matches and last 5 official series results.
                </p>
              </div>

              <ToggleGroup
                value={fixturesTab}
                onValueChange={setFixturesTab}
                ariaLabel="Fixtures and match history view"
                options={[
                  {
                    value: 'upcoming',
                    label: 'Upcoming fixtures',
                    meta: String(team.upcomingFixtures.length),
                  },
                  {
                    value: 'history',
                    label: 'Last 5 matches',
                    meta: String(team.recentMatches.length),
                  },
                ]}
              />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={fixturesTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              >
                {fixturesTab === 'upcoming' ? (
                  team.upcomingFixtures.length === 0 ? (
                    <Card className="p-8 text-center">
                      <p className="text-sm font-semibold text-[#F5F6F8]">
                        No upcoming fixtures scheduled
                      </p>
                      <p className="text-xs text-[#A1A7B5] mt-1 max-w-md mx-auto">
                        {team.name} has not locked a bracket slot for this week yet. Once the squad
                        registers for an open cup, match lobbies appear here.
                      </p>
                    </Card>
                  ) : (
                    <Table>
                      <TableHeader>
                        <tr>
                          <TableHead>Schedule</TableHead>
                          <TableHead>Opponent</TableHead>
                          <TableHead>Tournament</TableHead>
                          <TableHead className="text-right">Series</TableHead>
                        </tr>
                      </TableHeader>
                      <TableBody>
                        {team.upcomingFixtures.map((fx) => (
                          <TableRow key={fx.id}>
                            <TableCell className="font-mono text-xs text-[#FF5500] font-semibold">
                              {fx.dateLabel}
                            </TableCell>
                            <TableCell className="font-semibold text-[#F5F6F8]">
                              vs {fx.opponentName}{' '}
                              <span className="font-mono text-xs text-[#6E7585]">
                                [{fx.opponentTag}]
                              </span>
                            </TableCell>
                            <TableCell className="text-xs text-[#A1A7B5]">
                              {fx.tournament}
                            </TableCell>
                            <TableCell className="text-right font-mono tabular-nums text-xs text-[#F5F6F8]">
                              {fx.bestOf}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )
                ) : team.recentMatches.length === 0 ? (
                  <Card className="p-8 text-center">
                    <p className="text-sm font-semibold text-[#F5F6F8]">
                      No recorded series history
                    </p>
                    <p className="text-xs text-[#A1A7B5] mt-1">
                      Completed HTG tournament matches for {team.name} will be tracked
                      automatically.
                    </p>
                  </Card>
                ) : (
                  <Table>
                    <TableHeader>
                      <tr>
                        <TableHead>Result</TableHead>
                        <TableHead>Opponent</TableHead>
                        <TableHead>Event</TableHead>
                        <TableHead className="text-right">Score</TableHead>
                      </tr>
                    </TableHeader>
                    <TableBody>
                      {team.recentMatches.map((rm) => (
                        <TableRow key={rm.id}>
                          <TableCell>
                            <span
                              className={`text-xs font-semibold ${
                                rm.status === 'Win' ? 'text-[#22C55E]' : 'text-[#EF4444]'
                              }`}
                            >
                              {rm.status}
                            </span>
                            <span className="text-xs text-[#6E7585] ml-2">{rm.dateLabel}</span>
                          </TableCell>
                          <TableCell className="font-semibold text-[#F5F6F8]">
                            {rm.opponentName}{' '}
                            <span className="font-mono text-xs text-[#6E7585]">
                              [{rm.opponentTag}]
                            </span>
                          </TableCell>
                          <TableCell className="text-xs text-[#A1A7B5]">{rm.tournament}</TableCell>
                          <TableCell className="text-right font-mono tabular-nums text-xs font-bold text-[#F5F6F8]">
                            {rm.scoreLabel} ({rm.bestOf})
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* All-Time Record Card */}
          <Card className="lg:col-span-4 min-w-0 p-5 sm:p-6">
            <h3 className="text-xs font-semibold text-[#A1A7B5] pb-3 border-b border-[#262A34] mb-4">
              All-time record
            </h3>
            <div className="grid grid-cols-2 gap-5 font-mono tabular-nums">
              <div>
                <p className="text-2xl font-bold text-[#F5F6F8]">
                  {team.htgRank ? (
                    <NumberTicker value={team.htgRank} prefix="#" duration={720} />
                  ) : (
                    '—'
                  )}
                </p>
                <p className="text-xs text-[#6E7585] font-sans mt-0.5">HTG Rank</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#F5F6F8]">
                  <NumberTicker value={team.wins} duration={760} />–
                  <NumberTicker value={team.losses} duration={760} delay={60} />
                </p>
                <p className="text-xs text-[#6E7585] font-sans mt-0.5">Wins – Losses</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#F5F6F8]">
                  <NumberTicker
                    value={calculateWinRateNumeric(team.wins, team.losses)}
                    decimals={1}
                    suffix="%"
                    duration={860}
                    delay={90}
                  />
                </p>
                <p className="text-xs text-[#6E7585] font-sans mt-0.5">Win rate</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#FF5500]">
                  <NumberTicker value={team.bestStreak} suffix="W" duration={740} delay={130} />
                </p>
                <p className="text-xs text-[#6E7585] font-sans mt-0.5">Best streak</p>
              </div>
            </div>
          </Card>
        </section>

        {/* 4. Trophy Cabinet */}
        <section aria-label="Trophy Cabinet">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-3xl font-bold text-[#F5F6F8] tracking-tight">
                Trophy Cabinet
              </h2>
              <p className="text-sm text-[#A1A7B5] mt-0.5">
                Team-only seasonal trophies, Champions Cup honours &amp; podium medals.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs font-mono tabular-nums text-[#A1A7B5]">
              <span>
                Seasonal:{' '}
                <strong className="text-[#F5F6F8]">
                  <NumberTicker value={seasonalUnlocked} duration={650} />
                </strong>
              </span>
              <span>
                Yearly:{' '}
                <strong className="text-[#F5F6F8]">
                  <NumberTicker value={yearlyUnlocked} duration={650} delay={60} />
                </strong>
              </span>
              <span>
                Podiums:{' '}
                <strong className="text-[#F5F6F8]">
                  <NumberTicker value={totalPodiums} duration={700} delay={120} />
                </strong>
              </span>
            </div>
          </div>

          <Card className="p-5 sm:p-6 space-y-6">
            {/* Trophy Slots */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {team.trophies.map((trophy, idx) => (
                <motion.button
                  key={trophy.id}
                  type="button"
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.22, delay: idx * 0.035, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => setSelectedTrophy(trophy)}
                  aria-label={
                    trophy.unlocked
                      ? `Inspect earned trophy ${trophy.title}`
                      : `Inspect locked trophy ${trophy.title}`
                  }
                  className={`group relative overflow-hidden p-3.5 rounded-sm border text-left flex flex-col justify-between min-h-[116px] transition-colors cursor-pointer ${
                    trophy.unlocked
                      ? 'bg-[#1C1F26] border-[#FF5500]/65 hover:border-[#FF5500] shadow-[0_0_20px_rgba(255,85,0,0.12)]'
                      : 'bg-[#0E0F12] border-[#262A34] hover:border-[#343A48]'
                  }`}
                >
                  {trophy.unlocked && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-[#FF5500]/18 to-transparent transition-transform duration-700"
                    />
                  )}
                  <div className="relative z-10 flex items-center justify-between">
                    {trophy.unlocked ? (
                      <Trophy className="w-5 h-5 text-[#FF5500] group-hover:scale-110 transition-transform" />
                    ) : (
                      <Lock className="w-4 h-4 text-[#6E7585]" />
                    )}
                    <span className="text-[10px] font-mono text-[#6E7585]">
                      {trophy.category}
                    </span>
                  </div>
                  <div className="relative z-10 mt-3">
                    <p
                      className={`text-xs font-semibold leading-snug ${
                        trophy.unlocked ? 'text-[#F5F6F8]' : 'text-[#A1A7B5]'
                      }`}
                    >
                      {trophy.title}
                    </p>
                    <p className="text-[10px] text-[#6E7585] mt-0.5">{trophy.earnedLabel}</p>
                  </div>
                </motion.button>
              ))}
            </div>

            {/* Podium Medals Bar */}
            <div className="pt-5 border-t border-[#262A34] grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-3.5 bg-[#0E0F12] border border-[#262A34] rounded-sm flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#F59E0B]">
                  <Award className="w-4 h-4" />
                  <span>Gold Tournament Medals</span>
                </span>
                <span className="font-mono tabular-nums text-sm font-bold text-[#F5F6F8]">
                  1ST × <NumberTicker value={team.medals.gold} duration={650} />
                </span>
              </div>
              <div className="p-3.5 bg-[#0E0F12] border border-[#262A34] rounded-sm flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#A1A7B5]">
                  <Award className="w-4 h-4" />
                  <span>Silver Tournament Medals</span>
                </span>
                <span className="font-mono tabular-nums text-sm font-bold text-[#F5F6F8]">
                  2ND × <NumberTicker value={team.medals.silver} duration={650} delay={60} />
                </span>
              </div>
              <div className="p-3.5 bg-[#0E0F12] border border-[#262A34] rounded-sm flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#D97706]">
                  <Award className="w-4 h-4" />
                  <span>Bronze Tournament Medals</span>
                </span>
                <span className="font-mono tabular-nums text-sm font-bold text-[#F5F6F8]">
                  3RD × <NumberTicker value={team.medals.bronze} duration={650} delay={120} />
                </span>
              </div>
            </div>
          </Card>
        </section>
      </div>

      {/* Apply to Squad Dialog (Avara UI Dialog) */}
      <Dialog
        open={applyOpen}
        onOpenChange={setApplyOpen}
        title={`Apply to ${team.name} [${team.tag}]`}
        description="Submit your MLBB profile to claim an open recruiting lane slot on this roster."
      >
        <form onSubmit={handleApplySubmit} noValidate className="space-y-4">
          <SelectBlock
            id="apply-lane"
            label="Target MLBB Lane Role"
            value={applyForm.lane}
            onChange={(val) => setApplyForm((p) => ({ ...p, lane: val as LaneShortCode }))}
            options={team.lookingForRoles.map((lane) => ({
              value: lane,
              label: `${laneToRoleLabel(lane)} (${lane}) — Open`,
            }))}
            error={applyErrors.lane}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputBlock
              id="apply-ign"
              label="In-Game Name (IGN)"
              placeholder="e.g. ZekkenSG"
              value={applyForm.ign}
              onChange={(e) => setApplyForm((p) => ({ ...p, ign: e.target.value }))}
              error={applyErrors.ign}
            />
            <InputBlock
              id="apply-handle"
              label="HTG Handle"
              placeholder="e.g. zekken_sg"
              value={applyForm.handle}
              onChange={(e) => setApplyForm((p) => ({ ...p, handle: e.target.value }))}
              error={applyErrors.handle}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputBlock
              id="apply-mlbb-id"
              label="MLBB Account ID"
              placeholder="482910342 (3012)"
              value={applyForm.mlbbId}
              onChange={(e) => setApplyForm((p) => ({ ...p, mlbbId: e.target.value }))}
              error={applyErrors.mlbbId}
              className="font-mono"
            />
            <InputBlock
              id="apply-rank"
              label="Peak Rank"
              placeholder="Mythical Immortal 110★"
              value={applyForm.peakRank}
              onChange={(e) => setApplyForm((p) => ({ ...p, peakRank: e.target.value }))}
              error={applyErrors.peakRank}
            />
          </div>

          <InputBlock
            id="apply-note"
            label="Trial Note (Optional)"
            placeholder="Main heroes & scrim availability"
            value={applyForm.note}
            onChange={(e) => setApplyForm((p) => ({ ...p, note: e.target.value }))}
            icon={<MessageSquare className="w-3.5 h-3.5" />}
          />

          <div className="pt-3 border-t border-[#262A34] flex items-center justify-end gap-3">
            <Button variant="ghost" onClick={() => setApplyOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              <Send className="w-3.5 h-3.5" />
              <span>Submit Application</span>
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Trophy Inspection Dialog */}
      <Dialog
        open={selectedTrophy !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedTrophy(null);
        }}
        title={selectedTrophy?.title ?? 'Trophy Details'}
        description={`${selectedTrophy?.category ?? ''} Honour · ${selectedTrophy?.earnedLabel ?? ''}`}
      >
        {selectedTrophy && (
          <div className="space-y-4">
            <CardContent className="p-4 bg-[#0E0F12] border border-[#262A34] rounded-sm">
              <p className="text-xs font-semibold text-[#A1A7B5] mb-1">Qualification Criteria</p>
              <p className="text-sm text-[#F5F6F8]">{selectedTrophy.requirement}</p>
            </CardContent>
            <div className="flex justify-end">
              <Button variant="primary" onClick={() => setSelectedTrophy(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
