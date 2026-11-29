import { useCallback, useEffect, useMemo, useState } from 'react';
import { Toaster, VictoryBurstLayer, toast, triggerVictoryBurst } from './components/avara';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MatchCenter } from './components/MatchCenter';
import {
  CreateTournamentModal,
  MatchRoomModal,
  PostLftModal,
  RegisterSquadModal,
} from './components/Modals';
import { OrganizerFooter } from './components/OrganizerFooter';
import { RankingsAndLft } from './components/RankingsAndLft';
import { TeamDetailPage } from './components/TeamDetailPage';
import { TournamentHub } from './components/TournamentHub';
import {
  useLeaderboard,
  useLftBoard,
  useMatchCenter,
  useTeamProfiles,
  useTournaments,
} from './hooks/useSupabaseData';
import type {
  CreateLftInput,
  CreateTournamentInput,
  Match,
  SquadRegistrationInput,
  Tournament,
} from './types/esports';
import { parseTeamIdFromPath } from './utils/tournamentLogic';

export default function App() {
  const { tournaments, loading, refetch, registerSquad, createTournament } = useTournaments();
  const { matches, bracket } = useMatchCenter();
  const { rankings } = useLeaderboard();
  const { players, toggleInvite, postProfile } = useLftBoard();
  const { teams, getTeamById, applyToTeam } = useTeamProfiles();

  const [activeTeamId, setActiveTeamId] = useState<string | null>(() =>
    parseTeamIdFromPath(window.location.pathname)
  );
  const [registerModalTournamentId, setRegisterModalTournamentId] = useState<string | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [postLftModalOpen, setPostLftModalOpen] = useState(false);
  const [activeMatchRoom, setActiveMatchRoom] = useState<Match | null>(null);

  useEffect(() => {
    const onPopState = () => {
      setActiveTeamId(parseTeamIdFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateHome = useCallback((hash?: string) => {
    const targetUrl = hash ? `/${hash}` : '/';
    if (window.location.pathname !== '/' || window.location.hash !== (hash ?? '')) {
      window.history.pushState({}, '', targetUrl);
    }
    setActiveTeamId(null);
    if (hash) {
      window.setTimeout(() => {
        const el = document.querySelector(hash);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const navigateToTeam = useCallback((teamId: string) => {
    const url = `/team/${encodeURIComponent(teamId)}`;
    if (window.location.pathname !== url) {
      window.history.pushState({}, '', url);
    }
    setActiveTeamId(teamId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const featuredMatch = matches[0];

  const stats = useMemo(() => {
    const activePrizeTotal = tournaments.reduce((sum, t) => sum + t.prizePoolUsd, 0);
    const openCount = tournaments.filter((t) => t.status !== 'Full').length;
    const totalSquadCount =
      1298 + tournaments.reduce((sum, t) => sum + t.registeredTeams, 0);
    return { activePrizeTotal, openCount, totalSquadCount };
  }, [tournaments]);

  const openDefaultRegistration = () => {
    const firstOpen = tournaments.find(
      (t) => t.status !== 'Live' && !t.isUserRegistered && t.registeredTeams < t.maxTeams
    );
    setRegisterModalTournamentId(firstOpen?.id ?? '');
  };

  const handleRegisterSubmit = (input: SquadRegistrationInput) => {
    registerSquad(input);
    triggerVictoryBurst();
    const target = tournaments.find((t) => t.id === input.tournamentId);
    toast(
      `Squad [${input.squadTag.toUpperCase()}] ${input.squadName} registered for ${
        target?.title ?? 'tournament'
      }.`
    );
  };

  const handleCreateTournament = (input: CreateTournamentInput) => {
    const created = createTournament(input);
    triggerVictoryBurst();
    toast(`Published "${created.title}" to Active MLBB Tournaments.`);
  };

  const handlePostLft = (input: CreateLftInput) => {
    postProfile(input);
    triggerVictoryBurst();
    toast(`LFT profile for ${input.ign} (${input.role}) is now live.`);
  };

  const handleInspectLiveTournament = (_tournament: Tournament) => {
    setActiveMatchRoom(featuredMatch);
  };

  const activeTeam = activeTeamId ? getTeamById(activeTeamId) : null;

  return (
    <div className="min-h-screen bg-[#0E0F12] text-[#F5F6F8] flex flex-col">
      <Header
        activeTeamId={activeTeamId}
        onNavigateHome={navigateHome}
        onOpenTeam={navigateToTeam}
        onOpenRegister={openDefaultRegistration}
      />

      <main className="flex-1">
        {activeTeam ? (
          <TeamDetailPage
            team={activeTeam}
            allTeams={teams}
            onBackHome={() => navigateHome()}
            onSelectTeam={navigateToTeam}
            onApplyToTeam={applyToTeam}
          />
        ) : (
          <>
            <HeroSection
              featuredMatch={featuredMatch}
              activePrizeTotal={stats.activePrizeTotal}
              totalSquadCount={stats.totalSquadCount}
              openTournamentsCount={stats.openCount}
              onJoinPrimary={openDefaultRegistration}
              onInspectFeaturedMatch={() => setActiveMatchRoom(featuredMatch)}
            />

            <TournamentHub
              tournaments={tournaments}
              loading={loading}
              onRefresh={refetch}
              onSelectRegister={(t) => setRegisterModalTournamentId(t.id)}
              onInspectLive={handleInspectLiveTournament}
            />

            <MatchCenter
              matches={matches}
              bracket={bracket}
              onInspectMatch={(m) => setActiveMatchRoom(m)}
            />

            <RankingsAndLft
              rankings={rankings}
              lftPlayers={players}
              onToggleInvite={toggleInvite}
              onOpenPostLft={() => setPostLftModalOpen(true)}
              onOpenTeam={navigateToTeam}
            />
          </>
        )}

        <OrganizerFooter
          onOpenCreateTournament={() => setCreateModalOpen(true)}
          onNavigateHome={navigateHome}
          onOpenTeam={navigateToTeam}
        />
      </main>

      {registerModalTournamentId !== null && (
        <RegisterSquadModal
          tournaments={tournaments}
          initialTournamentId={registerModalTournamentId}
          onSubmit={handleRegisterSubmit}
          onClose={() => setRegisterModalTournamentId(null)}
        />
      )}

      {createModalOpen && (
        <CreateTournamentModal
          onSubmit={handleCreateTournament}
          onClose={() => setCreateModalOpen(false)}
        />
      )}

      {postLftModalOpen && (
        <PostLftModal
          onSubmit={handlePostLft}
          onClose={() => setPostLftModalOpen(false)}
        />
      )}

      {activeMatchRoom && (
        <MatchRoomModal
          match={activeMatchRoom}
          onClose={() => setActiveMatchRoom(null)}
        />
      )}

      <Toaster />
      <VictoryBurstLayer />
    </div>
  );
}
