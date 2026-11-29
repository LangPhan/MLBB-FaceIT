import { useCallback, useEffect, useState } from 'react';
import {
  SEED_BRACKET,
  SEED_LFT_PLAYERS,
  SEED_MATCHES,
  SEED_RANKINGS,
  SEED_TEAMS,
  SEED_TOURNAMENTS,
} from '../data/seedData';
import type {
  BracketSlot,
  CreateLftInput,
  CreateTournamentInput,
  LftPlayer,
  Match,
  SquadRegistrationInput,
  TeamApplicationInput,
  TeamProfile,
  TeamRanking,
  Tournament,
} from '../types/esports';
import { laneToRoleLabel } from '../utils/tournamentLogic';

const STORAGE_KEYS = {
  tournaments: 'htg_v1_tournaments',
  lft: 'htg_v1_lft_players',
  teams: 'htg_v1_team_profiles',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota restrictions
  }
}

/**
 * Drop-in Supabase-compatible hooks layer.
 * Preserves standard { data, loading, error, refetch, mutations } signatures so
 * existing Supabase queries/realtime channels bind directly without UI rewrites.
 */
export function useTournaments() {
  const [tournaments, setTournaments] = useState<Tournament[]>(() =>
    readStorage<Tournament[]>(STORAGE_KEYS.tournaments, SEED_TOURNAMENTS)
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.tournaments, tournaments);
  }, [tournaments]);

  const refetch = useCallback(() => {
    setLoading(true);
    setError(null);
    window.setTimeout(() => {
      setLoading(false);
    }, 220);
  }, []);

  const registerSquad = useCallback((input: SquadRegistrationInput) => {
    setTournaments((prev) =>
      prev.map((t) => {
        if (t.id !== input.tournamentId) return t;
        const nextRegistered = Math.min(t.maxTeams, t.registeredTeams + 1);
        return {
          ...t,
          registeredTeams: nextRegistered,
          status: nextRegistered >= t.maxTeams ? 'Full' : t.status,
          isUserRegistered: true,
          registeredSquadName: `[${input.squadTag.trim().toUpperCase()}] ${input.squadName.trim()}`,
        };
      })
    );
  }, []);

  const createTournament = useCallback((input: CreateTournamentInput): Tournament => {
    const variants: Tournament['bannerVariant'][] = [
      'tactical-grid',
      'tactical-chevron',
      'tactical-radar',
    ];
    const newTournament: Tournament = {
      id: `custom-${Date.now()}`,
      title: input.title.trim(),
      series: 'Community Hosted',
      format: input.format,
      status: 'Open',
      prizePoolUsd: Number(input.prizePoolUsd) || 0,
      entryFee: input.entryFee.trim() || 'Free Entry',
      server: input.server.trim(),
      startTimestamp: Date.now() + 10800000,
      startLabel: 'Registration Open · Custom Lobby',
      registeredTeams: 1,
      maxTeams: input.maxTeams,
      bannerVariant: variants[Math.floor(Math.random() * variants.length)],
      rulesSummary:
        input.format === '1v1 Solo'
          ? 'Mid Lane Only · First Blood or First Turret'
          : 'Single Elimination · Tournament Draft Pick',
    };
    setTournaments((prev) => [newTournament, ...prev]);
    return newTournament;
  }, []);

  return {
    tournaments,
    loading,
    error,
    refetch,
    registerSquad,
    createTournament,
  };
}

export function useMatchCenter() {
  const [matches] = useState<Match[]>(SEED_MATCHES);
  const [bracket] = useState<BracketSlot[]>(SEED_BRACKET);
  return { matches, bracket };
}

export function useLeaderboard() {
  const [rankings] = useState<TeamRanking[]>(SEED_RANKINGS);
  return { rankings };
}

export function useLftBoard() {
  const [players, setPlayers] = useState<LftPlayer[]>(() =>
    readStorage<LftPlayer[]>(STORAGE_KEYS.lft, SEED_LFT_PLAYERS)
  );

  useEffect(() => {
    writeStorage(STORAGE_KEYS.lft, players);
  }, [players]);

  const toggleInvite = useCallback((playerId: string) => {
    setPlayers((prev) =>
      prev.map((p) => (p.id === playerId ? { ...p, invited: !p.invited } : p))
    );
  }, []);

  const postProfile = useCallback((input: CreateLftInput) => {
    const heroes = input.mainHeroesText
      .split(',')
      .map((h) => h.trim())
      .filter(Boolean)
      .slice(0, 4);

    const nextPlayer: LftPlayer = {
      id: `lft-${Date.now()}`,
      ign: input.ign.trim(),
      mlbbId: input.mlbbId.trim(),
      role: input.role,
      region: input.region,
      peakRank: input.peakRank.trim(),
      winRate: 69.5,
      mainHeroes: heroes,
      availability: 'Available Now',
    };
    setPlayers((prev) => [nextPlayer, ...prev]);
  }, []);

  return {
    players,
    toggleInvite,
    postProfile,
  };
}

export function useTeamProfiles() {
  const [teams, setTeams] = useState<TeamProfile[]>(() =>
    readStorage<TeamProfile[]>(STORAGE_KEYS.teams, SEED_TEAMS)
  );

  useEffect(() => {
    writeStorage(STORAGE_KEYS.teams, teams);
  }, [teams]);

  const getTeamById = useCallback(
    (teamId: string): TeamProfile => {
      const existing = teams.find(
        (t) => t.id.toLowerCase() === teamId.toLowerCase()
      );
      if (existing) return existing;

      // Fallback synthesized profile if someone opens an arbitrary ranked team ID
      const ranked = SEED_RANKINGS.find(
        (r) => r.teamId.toLowerCase() === teamId.toLowerCase()
      );
      if (ranked) {
        return {
          ...SEED_TEAMS[0],
          id: ranked.teamId,
          name: ranked.teamName,
          tag: ranked.tag,
          motto: `Official Season 4 ${ranked.region} competitive squad.`,
          country: ranked.region === 'ID' ? 'Indonesia' : ranked.region === 'PH' ? 'Philippines' : 'Malaysia / Singapore',
          region: ranked.region,
          tierLabel: 'Premier Division',
          recruiting: true,
          avgOvr: 84,
          avgElo: ranked.elo,
          matchesPlayed: ranked.wins + ranked.losses,
          htgRank: ranked.rank,
          wins: ranked.wins,
          losses: ranked.losses,
          bestStreak: 5,
          lookingForRoles: ['EXP', 'Roam'],
          roster: [
            {
              id: `cap-${ranked.tag}`,
              ign: ranked.captain,
              handle: ranked.captain.toLowerCase().replace(/\./g, '_'),
              lane: 'Jungle',
              roleLabel: 'Jungler',
              isCaptain: true,
              memberSince: 'Feb 2026',
              ovr: 86,
              elo: ranked.elo,
              matchesPlayed: ranked.wins + ranked.losses,
            },
          ],
          medals: { gold: 1, silver: 1, bronze: 2 },
        };
      }

      return teams[0];
    },
    [teams]
  );

  const applyToTeam = useCallback((input: TeamApplicationInput) => {
    setTeams((prev) =>
      prev.map((team) => {
        if (team.id.toLowerCase() !== input.teamId.toLowerCase()) return team;
        if (team.roster.length >= 5) return team;

        const newMember = {
          id: `mem-${Date.now()}`,
          ign: input.ign.trim(),
          handle: input.handle.trim().replace(/^@/, ''),
          lane: input.lane,
          roleLabel: laneToRoleLabel(input.lane),
          isCaptain: false,
          memberSince: 'Nov 2026',
          ovr: 72,
          elo: Math.max(1150, team.avgElo + 85),
          matchesPlayed: 1,
        };

        const nextRoster = [...team.roster, newMember];
        const nextLookingFor = team.lookingForRoles.filter((r) => r !== input.lane);
        const ratedOvr = nextRoster.map((m) => m.ovr ?? 65);
        const ratedElo = nextRoster.map((m) => m.elo ?? 1019);
        const nextAvgOvr = Math.round(
          ratedOvr.reduce((a, b) => a + b, 0) / ratedOvr.length
        );
        const nextAvgElo = Math.round(
          ratedElo.reduce((a, b) => a + b, 0) / ratedElo.length
        );

        return {
          ...team,
          roster: nextRoster,
          lookingForRoles: nextLookingFor,
          recruiting: nextRoster.length < 5 && nextLookingFor.length > 0,
          avgOvr: nextAvgOvr,
          avgElo: nextAvgElo,
        };
      })
    );
  }, []);

  return {
    teams,
    getTeamById,
    applyToTeam,
  };
}
