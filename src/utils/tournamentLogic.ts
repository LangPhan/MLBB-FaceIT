import type {
  CreateLftInput,
  CreateTournamentInput,
  LftPlayer,
  MlbbRole,
  RegionCode,
  SquadRegistrationInput,
  TeamRanking,
  Tournament,
  TournamentFilters,
  ValidationResult,
} from '../types/esports';

export function calculateFillPercentage(registered: number, max: number): number {
  if (max <= 0) return 0;
  const raw = Math.round((registered / max) * 100);
  return Math.max(0, Math.min(100, raw));
}

export function calculateWinRate(wins: number, losses: number): string {
  const total = wins + losses;
  if (total <= 0) return '0.0%';
  return `${((wins / total) * 100).toFixed(1)}%`;
}

export function formatUsdPrize(amount: number): string {
  if (amount <= 0) return 'Community Cup';
  return `$${amount.toLocaleString('en-US')}`;
}

export function formatCountdown(totalSeconds: number): {
  hours: string;
  minutes: string;
  seconds: string;
} {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  return {
    hours: String(hrs).padStart(2, '0'),
    minutes: String(mins).padStart(2, '0'),
    seconds: String(secs).padStart(2, '0'),
  };
}

export function filterAndSortTournaments(
  tournaments: Tournament[],
  filters: TournamentFilters
): Tournament[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = tournaments.filter((item) => {
    if (filters.format !== 'All' && item.format !== filters.format) {
      return false;
    }
    if (filters.status !== 'All' && item.status !== filters.status) {
      return false;
    }
    if (query.length > 0) {
      const haystack = `${item.title} ${item.series} ${item.server} ${item.format}`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...filtered];
  if (filters.sortBy === 'prize') {
    sorted.sort((a, b) => b.prizePoolUsd - a.prizePoolUsd || a.startTimestamp - b.startTimestamp);
  } else if (filters.sortBy === 'slots') {
    sorted.sort(
      (a, b) =>
        calculateFillPercentage(b.registeredTeams, b.maxTeams) -
          calculateFillPercentage(a.registeredTeams, a.maxTeams) ||
        b.prizePoolUsd - a.prizePoolUsd
    );
  } else {
    sorted.sort((a, b) => a.startTimestamp - b.startTimestamp);
  }

  return sorted;
}

export function filterRankingsByRegion(
  rankings: TeamRanking[],
  region: RegionCode | 'All'
): TeamRanking[] {
  if (region === 'All') return rankings;
  return rankings.filter((team) => team.region === region);
}

export function filterLftPlayers(
  players: LftPlayer[],
  role: MlbbRole | 'All'
): LftPlayer[] {
  if (role === 'All') return players;
  return players.filter((player) => player.role === role);
}

export function validateSquadRegistration(
  input: SquadRegistrationInput,
  tournament: Tournament | undefined
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!tournament) {
    errors.tournamentId = 'Select a valid tournament to enter.';
  } else if (tournament.isUserRegistered) {
    errors.tournamentId = 'Your squad is already registered for this tournament.';
  } else if (tournament.status === 'Live') {
    errors.tournamentId = 'Registration is locked while this bracket is live.';
  } else if (tournament.registeredTeams >= tournament.maxTeams || tournament.status === 'Full') {
    errors.tournamentId = 'This bracket is currently at maximum capacity.';
  }

  const trimmedName = input.squadName.trim();
  if (trimmedName.length < 2 || trimmedName.length > 32) {
    errors.squadName = 'Enter a squad name between 2 and 32 characters.';
  }

  const trimmedTag = input.squadTag.trim().toUpperCase();
  if (!/^[A-Z0-9]{2,5}$/.test(trimmedTag)) {
    errors.squadTag = 'Squad tag must be 2–5 letters or numbers (e.g. EVOS, RRQ).';
  }

  const trimmedIgn = input.captainIgn.trim();
  if (trimmedIgn.length < 2) {
    errors.captainIgn = 'Enter the captain in-game name (IGN).';
  }

  const trimmedId = input.mlbbAccountId.trim();
  if (!/^\d{6,12}(\s*\(\d{4,5}\))?$/.test(trimmedId)) {
    errors.mlbbAccountId = 'Enter a valid numeric MLBB ID (e.g. 482910342 or 482910342 (3012)).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateTournamentCreation(input: CreateTournamentInput): ValidationResult {
  const errors: Record<string, string> = {};
  const validBracketSizes = [8, 16, 32, 64];

  if (input.title.trim().length < 4 || input.title.trim().length > 60) {
    errors.title = 'Tournament title must be between 4 and 60 characters.';
  }

  const numericPrize = Number(input.prizePoolUsd);
  if (input.prizePoolUsd.trim() === '' || Number.isNaN(numericPrize) || numericPrize < 0 || numericPrize > 250000) {
    errors.prizePoolUsd = 'Enter a prize pool between $0 and $250,000.';
  }

  if (!validBracketSizes.includes(input.maxTeams)) {
    errors.maxTeams = 'Bracket size must be 8, 16, 32, or 64 teams.';
  }

  if (input.server.trim().length < 2) {
    errors.server = 'Specify a target MLBB server region.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateLftCreation(input: CreateLftInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (input.ign.trim().length < 2 || input.ign.trim().length > 24) {
    errors.ign = 'Enter an IGN between 2 and 24 characters.';
  }

  if (!/^\d{6,12}$/.test(input.mlbbId.trim())) {
    errors.mlbbId = 'Enter a 6–12 digit numeric MLBB Account ID.';
  }

  if (input.peakRank.trim().length < 3) {
    errors.peakRank = 'Specify your peak rank (e.g. Mythical Immortal 120★).';
  }

  const heroes = input.mainHeroesText
    .split(',')
    .map((h) => h.trim())
    .filter(Boolean);
  if (heroes.length === 0) {
    errors.mainHeroesText = 'List at least one signature MLBB hero (comma-separated).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function parseTeamIdFromPath(pathname: string): string | null {
  const match = pathname.match(/^\/team\/([A-Za-z0-9_-]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function laneToRoleLabel(lane: 'EXP' | 'Jungle' | 'Mid' | 'Gold' | 'Roam'): string {
  switch (lane) {
    case 'EXP':
      return 'EXP Laner';
    case 'Jungle':
      return 'Jungler';
    case 'Mid':
      return 'Mid Laner';
    case 'Gold':
      return 'Gold Laner';
    case 'Roam':
      return 'Roamer';
  }
}

export function validateTeamApplication(
  input: {
    ign: string;
    handle: string;
    mlbbId: string;
    lane: 'EXP' | 'Jungle' | 'Mid' | 'Gold' | 'Roam';
    peakRank: string;
  },
  openRoles: ('EXP' | 'Jungle' | 'Mid' | 'Gold' | 'Roam')[]
): ValidationResult {
  const errors: Record<string, string> = {};

  if (openRoles.length > 0 && !openRoles.includes(input.lane)) {
    errors.lane = `${laneToRoleLabel(input.lane)} is already filled on this roster.`;
  }

  if (input.ign.trim().length < 2 || input.ign.trim().length > 24) {
    errors.ign = 'Enter your IGN (2–24 characters).';
  }

  if (input.handle.trim().length < 2 || input.handle.trim().length > 24) {
    errors.handle = 'Enter your HTG handle (e.g. Slayer_sheeesh).';
  }

  if (!/^\d{6,12}(\s*\(\d{4,5}\))?$/.test(input.mlbbId.trim())) {
    errors.mlbbId = 'Enter a valid numeric MLBB Account ID.';
  }

  if (input.peakRank.trim().length < 3) {
    errors.peakRank = 'Enter your current or peak MLBB rank.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
