import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateFillPercentage,
  calculateWinRate,
  filterAndSortTournaments,
  filterLftPlayers,
  formatCountdown,
  validateLftCreation,
  validateSquadRegistration,
  validateTournamentCreation,
} from './tournamentLogic';
import type { LftPlayer, Tournament } from '../types/esports';

const sampleTournaments: Tournament[] = [
  {
    id: 't1',
    title: 'HTG Premier League Split 4',
    series: 'Premier Series',
    format: 'League',
    status: 'Live',
    prizePoolUsd: 5000,
    entryFee: 'Invited / Qualifiers',
    server: 'SEA (ID/PH/MY)',
    startTimestamp: 1000,
    startLabel: 'Live Now',
    registeredTeams: 16,
    maxTeams: 16,
    bannerVariant: 'photo',
    rulesSummary: 'BO3 Playoffs, 10-Ban Tournament Draft',
  },
  {
    id: 't2',
    title: 'Invicta 5v5 Open Cup #19',
    series: 'Invicta Series',
    format: '5v5 Squad',
    status: 'Open',
    prizePoolUsd: 1500,
    entryFee: 'Free Entry',
    server: 'SEA (ID/PH)',
    startTimestamp: 2000,
    startLabel: 'Today · 19:00 SGT',
    registeredTeams: 28,
    maxTeams: 32,
    bannerVariant: 'photo',
    rulesSummary: 'Single Elimination BO1, Finals BO3',
  },
  {
    id: 't3',
    title: 'Mid-Lane 1v1 Showdown',
    series: 'Solo Arena',
    format: '1v1 Solo',
    status: 'Check-In',
    prizePoolUsd: 400,
    entryFee: 'Free Entry',
    server: 'Global SEA',
    startTimestamp: 1500,
    startLabel: 'Check-In Open',
    registeredTeams: 60,
    maxTeams: 64,
    bannerVariant: 'photo',
    rulesSummary: 'First Blood or Mid Tower',
  },
];

test('calculateFillPercentage clamps cleanly between 0 and 100', () => {
  assert.equal(calculateFillPercentage(28, 32), 88);
  assert.equal(calculateFillPercentage(40, 32), 100);
  assert.equal(calculateFillPercentage(0, 0), 0);
});

test('calculateWinRate returns tabular formatted percentage', () => {
  assert.equal(calculateWinRate(18, 4), '81.8%');
  assert.equal(calculateWinRate(0, 0), '0.0%');
});

test('formatCountdown pads hours, minutes, and seconds', () => {
  assert.deepEqual(formatCountdown(3665), { hours: '01', minutes: '01', seconds: '05' });
  assert.deepEqual(formatCountdown(-10), { hours: '00', minutes: '00', seconds: '00' });
});

test('filterAndSortTournaments filters by format, status, search, and sorts properly', () => {
  const byPrize = filterAndSortTournaments(sampleTournaments, {
    search: '',
    format: 'All',
    status: 'All',
    sortBy: 'prize',
  });
  assert.deepEqual(
    byPrize.map((t) => t.id),
    ['t1', 't2', 't3']
  );

  const bySearch = filterAndSortTournaments(sampleTournaments, {
    search: 'invicta',
    format: '5v5 Squad',
    status: 'Open',
    sortBy: 'soonest',
  });
  assert.equal(bySearch.length, 1);
  assert.equal(bySearch[0].id, 't2');

  const emptySearch = filterAndSortTournaments(sampleTournaments, {
    search: 'nonexistent',
    format: 'All',
    status: 'All',
    sortBy: 'soonest',
  });
  assert.equal(emptySearch.length, 0);
});

test('validateSquadRegistration enforces required fields, tag format, MLBB ID, and live lock', () => {
  const invalid = validateSquadRegistration(
    {
      tournamentId: 't2',
      squadName: 'A',
      squadTag: 'too-long',
      captainIgn: '',
      mlbbAccountId: 'abc',
      region: 'ID',
    },
    sampleTournaments[1]
  );
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.squadName);
  assert.ok(invalid.errors.squadTag);
  assert.ok(invalid.errors.captainIgn);
  assert.ok(invalid.errors.mlbbAccountId);

  const liveBlocked = validateSquadRegistration(
    {
      tournamentId: 't1',
      squadName: 'Shadow Wolves',
      squadTag: 'SWV',
      captainIgn: 'KairiX',
      mlbbAccountId: '482910342',
      region: 'PH',
    },
    sampleTournaments[0]
  );
  assert.equal(liveBlocked.valid, false);
  assert.ok(liveBlocked.errors.tournamentId);

  const valid = validateSquadRegistration(
    {
      tournamentId: 't2',
      squadName: 'Shadow Wolves',
      squadTag: 'SWV',
      captainIgn: 'KairiX',
      mlbbAccountId: '482910342 (3012)',
      region: 'PH',
    },
    sampleTournaments[1]
  );
  assert.equal(valid.valid, true);
});

test('validateTournamentCreation checks title, prize bounds, and bracket sizes', () => {
  const bad = validateTournamentCreation({
    title: 'Hi',
    format: '5v5 Squad',
    prizePoolUsd: '-50',
    maxTeams: 20,
    server: '',
    entryFee: 'Free',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.title);
  assert.ok(bad.errors.prizePoolUsd);
  assert.ok(bad.errors.maxTeams);
  assert.ok(bad.errors.server);

  const good = validateTournamentCreation({
    title: 'Jakarta Mythic Showdown',
    format: '5v5 Squad',
    prizePoolUsd: '1000',
    maxTeams: 32,
    server: 'SEA (ID)',
    entryFee: 'Free Entry',
  });
  assert.equal(good.valid, true);
});

test('filterLftPlayers and validateLftCreation work accurately', () => {
  const players: LftPlayer[] = [
    {
      id: 'p1',
      ign: 'Zekken',
      mlbbId: '918273645',
      role: 'Jungler',
      region: 'ID',
      peakRank: 'Mythical Immortal 140★',
      winRate: 74.2,
      mainHeroes: ['Fanny', 'Ling'],
      availability: 'Weeknights SGT',
    },
    {
      id: 'p2',
      ign: 'Sora',
      mlbbId: '123456789',
      role: 'Roamer',
      region: 'PH',
      peakRank: 'Mythic Glory 88★',
      winRate: 68.5,
      mainHeroes: ['Tigreal', 'Chou'],
      availability: 'Daily Scrims',
    },
  ];
  assert.equal(filterLftPlayers(players, 'Jungler').length, 1);
  assert.equal(filterLftPlayers(players, 'All').length, 2);

  const validLft = validateLftCreation({
    ign: 'Renzio',
    mlbbId: '774128903',
    role: 'Gold Lane',
    region: 'PH',
    peakRank: 'Mythical Immortal 115★',
    mainHeroesText: 'Beatrix, Claude, Karrie',
  });
  assert.equal(validLft.valid, true);
});

test('parseTeamIdFromPath resolves /team/BAD-66373 and returns null for home', async () => {
  const { parseTeamIdFromPath, laneToRoleLabel, validateTeamApplication } = await import(
    './tournamentLogic'
  );
  assert.equal(parseTeamIdFromPath('/team/BAD-66373'), 'BAD-66373');
  assert.equal(parseTeamIdFromPath('/team/EVN-10042/'), 'EVN-10042');
  assert.equal(parseTeamIdFromPath('/'), null);
  assert.equal(laneToRoleLabel('Gold'), 'Gold Laner');

  const filledLane = validateTeamApplication(
    {
      ign: 'Zekken',
      handle: 'zekken_ml',
      mlbbId: '482910342',
      lane: 'Gold',
      peakRank: 'Mythic Glory 95★',
    },
    ['EXP', 'Jungle', 'Mid', 'Roam']
  );
  assert.equal(filledLane.valid, false);
  assert.ok(filledLane.errors.lane);

  const validApp = validateTeamApplication(
    {
      ign: 'Zekken',
      handle: 'zekken_ml',
      mlbbId: '482910342',
      lane: 'Jungle',
      peakRank: 'Mythic Glory 95★',
    },
    ['EXP', 'Jungle', 'Mid', 'Roam']
  );
  assert.equal(validApp.valid, true);
});
