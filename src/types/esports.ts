export type TournamentFormat = '5v5 Squad' | '1v1 Solo' | 'League';
export type TournamentStatus = 'Open' | 'Check-In' | 'Live' | 'Full';
export type SortOption = 'soonest' | 'prize' | 'slots';
export type MlbbRole = 'Jungler' | 'Gold Lane' | 'EXP Lane' | 'Mid Lane' | 'Roamer';
export type RegionCode = 'ID' | 'PH' | 'MY/SG' | 'GLOBAL';

export interface Tournament {
  id: string;
  title: string;
  series: string;
  format: TournamentFormat;
  status: TournamentStatus;
  prizePoolUsd: number;
  entryFee: string;
  server: string;
  startTimestamp: number;
  startLabel: string;
  registeredTeams: number;
  maxTeams: number;
  bannerImage?: string;
  bannerVariant: 'photo' | 'tactical-grid' | 'tactical-chevron' | 'tactical-radar';
  rulesSummary: string;
  isUserRegistered?: boolean;
  registeredSquadName?: string;
}

export interface TournamentFilters {
  search: string;
  format: TournamentFormat | 'All';
  status: TournamentStatus | 'All';
  sortBy: SortOption;
}

export interface MatchParticipant {
  name: string;
  tag: string;
  region: RegionCode;
  score: number;
  isWinner?: boolean;
}

export interface Match {
  id: string;
  tournamentTitle: string;
  stage: string;
  bestOf: 'BO1' | 'BO3' | 'BO5';
  status: 'Live' | 'Upcoming' | 'Completed';
  clockLabel: string;
  teamA: MatchParticipant;
  teamB: MatchParticipant;
  bansA: string[];
  bansB: string[];
  mvpLeader: {
    ign: string;
    hero: string;
    kda: string;
    goldPerMin: number;
  };
  streamViewers?: number;
}

export interface BracketSlot {
  id: string;
  round: 'Quarterfinals' | 'Semifinals' | 'Grand Final';
  matchLabel: string;
  status: 'Completed' | 'Live' | 'Scheduled';
  teamA: { tag: string; name: string; score: number | null; winner?: boolean };
  teamB: { tag: string; name: string; score: number | null; winner?: boolean };
  linkedMatchId?: string;
}

export interface TeamRanking {
  teamId: string;
  rank: number;
  teamName: string;
  tag: string;
  region: RegionCode;
  wins: number;
  losses: number;
  elo: number;
  recentForm: ('W' | 'L')[];
  earningsUsd: number;
  captain: string;
}

export type LaneShortCode = 'EXP' | 'Jungle' | 'Mid' | 'Gold' | 'Roam';

export interface TeamRosterMember {
  id: string;
  ign: string;
  handle: string;
  lane: LaneShortCode;
  roleLabel: string;
  isCaptain: boolean;
  memberSince: string;
  ovr: number | null;
  elo: number | null;
  matchesPlayed: number;
}

export interface TeamFixtureItem {
  id: string;
  opponentName: string;
  opponentTag: string;
  tournament: string;
  dateLabel: string;
  status: 'Upcoming' | 'Win' | 'Loss';
  scoreLabel: string;
  bestOf: 'BO1' | 'BO3' | 'BO5';
}

export interface TeamTrophyItem {
  id: string;
  title: string;
  category: 'Seasonal' | 'Yearly' | 'Medal';
  tier: 'Gold' | 'Silver' | 'Bronze' | 'Champion';
  unlocked: boolean;
  earnedLabel: string;
  requirement: string;
}

export interface TeamProfile {
  id: string;
  name: string;
  tag: string;
  motto: string;
  country: string;
  region: RegionCode;
  tierLabel: string;
  recruiting: boolean;
  avgOvr: number;
  avgElo: number;
  matchesPlayed: number;
  htgRank: number | null;
  wins: number;
  losses: number;
  bestStreak: number;
  socials: {
    discord: string;
    whatsapp: string;
    telegram: string;
  };
  lookingForRoles: LaneShortCode[];
  roster: TeamRosterMember[];
  upcomingFixtures: TeamFixtureItem[];
  recentMatches: TeamFixtureItem[];
  trophies: TeamTrophyItem[];
  medals: {
    gold: number;
    silver: number;
    bronze: number;
  };
  emblemAccent: string;
}

export interface TeamApplicationInput {
  teamId: string;
  ign: string;
  handle: string;
  mlbbId: string;
  lane: LaneShortCode;
  peakRank: string;
  note: string;
}

export interface LftPlayer {
  id: string;
  ign: string;
  mlbbId: string;
  role: MlbbRole;
  region: RegionCode;
  peakRank: string;
  winRate: number;
  mainHeroes: string[];
  availability: string;
  invited?: boolean;
}

export interface SquadRegistrationInput {
  tournamentId: string;
  squadName: string;
  squadTag: string;
  captainIgn: string;
  mlbbAccountId: string;
  region: RegionCode;
}

export interface CreateTournamentInput {
  title: string;
  format: TournamentFormat;
  prizePoolUsd: string;
  maxTeams: number;
  server: string;
  entryFee: string;
}

export interface CreateLftInput {
  ign: string;
  mlbbId: string;
  role: MlbbRole;
  region: RegionCode;
  peakRank: string;
  mainHeroesText: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}
