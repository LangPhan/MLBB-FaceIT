import { useState, type FormEvent } from 'react';
import type {
  CreateLftInput,
  CreateTournamentInput,
  Match,
  MlbbRole,
  RegionCode,
  SquadRegistrationInput,
  Tournament,
  TournamentFormat,
} from '../types/esports';
import {
  validateLftCreation,
  validateSquadRegistration,
  validateTournamentCreation,
} from '../utils/tournamentLogic';
import { Button, Dialog, InputBlock, NumberTicker, SelectBlock } from './avara';

const REGION_OPTIONS = [
  { value: 'ID', label: 'Indonesia (ID)' },
  { value: 'PH', label: 'Philippines (PH)' },
  { value: 'MY/SG', label: 'Malaysia / Singapore (MY/SG)' },
  { value: 'GLOBAL', label: 'Global / Other SEA' },
];

const FORMAT_OPTIONS = [
  { value: '5v5 Squad', label: '5v5 Squad' },
  { value: '1v1 Solo', label: '1v1 Solo' },
  { value: 'League', label: 'League' },
];

const CAPACITY_OPTIONS = [
  { value: '8', label: '8 Teams' },
  { value: '16', label: '16 Teams' },
  { value: '32', label: '32 Teams' },
  { value: '64', label: '64 Teams' },
];

const MLBB_ROLE_OPTIONS = [
  { value: 'Jungler', label: 'Jungler' },
  { value: 'Gold Lane', label: 'Gold Lane' },
  { value: 'Mid Lane', label: 'Mid Lane' },
  { value: 'EXP Lane', label: 'EXP Lane' },
  { value: 'Roamer', label: 'Roamer' },
];

/* 1. Squad Registration Modal (Avara UI Dialog + InputBlock + Button) */
export function RegisterSquadModal({
  tournaments,
  initialTournamentId,
  onSubmit,
  onClose,
}: {
  tournaments: Tournament[];
  initialTournamentId: string;
  onSubmit: (input: SquadRegistrationInput) => void;
  onClose: () => void;
}) {
  const openTournaments = tournaments.filter(
    (t) => t.status !== 'Live' && !t.isUserRegistered && t.registeredTeams < t.maxTeams
  );

  const [form, setForm] = useState<SquadRegistrationInput>({
    tournamentId: initialTournamentId || openTournaments[0]?.id || '',
    squadName: '',
    squadTag: '',
    captainIgn: '',
    mlbbAccountId: '',
    region: 'ID',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const target = tournaments.find((t) => t.id === form.tournamentId);
    const result = validateSquadRegistration(form, target);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    onSubmit(form);
    onClose();
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="Register MLBB Squad"
      description="Lock your roster slot directly into the verified tournament bracket."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <SelectBlock
          id="reg-tournament"
          label="Tournament Bracket"
          searchable
          placeholder="No open brackets available"
          value={form.tournamentId}
          onChange={(val) => setForm((p) => ({ ...p, tournamentId: val }))}
          options={openTournaments.map((t) => ({
            value: t.id,
            label: `${t.title} (${t.registeredTeams}/${t.maxTeams})`,
          }))}
          error={errors.tournamentId}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <InputBlock
              id="reg-squad-name"
              label="Squad Name"
              value={form.squadName}
              onChange={(e) => setForm((p) => ({ ...p, squadName: e.target.value }))}
              placeholder="e.g. Obsidian Vanguard"
              error={errors.squadName}
            />
          </div>

          <InputBlock
            id="reg-squad-tag"
            label="Tag (2–5 chars)"
            maxLength={5}
            value={form.squadTag}
            onChange={(e) => setForm((p) => ({ ...p, squadTag: e.target.value.toUpperCase() }))}
            placeholder="OBV"
            error={errors.squadTag}
            className="font-mono"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputBlock
            id="reg-captain-ign"
            label="Captain In-Game Name (IGN)"
            value={form.captainIgn}
            onChange={(e) => setForm((p) => ({ ...p, captainIgn: e.target.value }))}
            placeholder="e.g. KaelX"
            error={errors.captainIgn}
          />
          <InputBlock
            id="reg-mlbb-id"
            label="MLBB Account ID"
            value={form.mlbbAccountId}
            onChange={(e) => setForm((p) => ({ ...p, mlbbAccountId: e.target.value }))}
            placeholder="482910342 (3012)"
            error={errors.mlbbAccountId}
            className="font-mono"
          />
        </div>

        <SelectBlock
          id="reg-region"
          label="Primary Server Region"
          value={form.region}
          onChange={(val) => setForm((p) => ({ ...p, region: val as RegionCode }))}
          options={REGION_OPTIONS}
        />

        <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#262A34]">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Confirm Registration
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

/* 2. Create Custom Tournament Modal */
export function CreateTournamentModal({
  onSubmit,
  onClose,
}: {
  onSubmit: (input: CreateTournamentInput) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<CreateTournamentInput>({
    title: '',
    format: '5v5 Squad',
    prizePoolUsd: '500',
    maxTeams: 16,
    server: 'SEA (ID / PH)',
    entryFee: 'Free Entry',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = validateTournamentCreation(form);
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    onSubmit(form);
    onClose();
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="Create Custom Tournament"
      description="Publish a new MLBB community bracket straight to the live homepage schedule."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <InputBlock
          id="ct-title"
          label="Tournament Title"
          value={form.title}
          onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
          placeholder="e.g. Manila Weekend 5v5 Blitz"
          error={errors.title}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SelectBlock
            id="ct-format"
            label="Format"
            value={form.format}
            onChange={(val) => setForm((p) => ({ ...p, format: val as TournamentFormat }))}
            options={FORMAT_OPTIONS}
          />

          <SelectBlock
            id="ct-slots"
            label="Bracket Capacity"
            value={String(form.maxTeams)}
            onChange={(val) => setForm((p) => ({ ...p, maxTeams: Number(val) }))}
            options={CAPACITY_OPTIONS}
            error={errors.maxTeams}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputBlock
            id="ct-prize"
            type="number"
            min={0}
            label="Prize Pool (USD)"
            value={form.prizePoolUsd}
            onChange={(e) => setForm((p) => ({ ...p, prizePoolUsd: e.target.value }))}
            error={errors.prizePoolUsd}
            className="font-mono"
          />

          <InputBlock
            id="ct-server"
            label="Server Region"
            value={form.server}
            onChange={(e) => setForm((p) => ({ ...p, server: e.target.value }))}
            placeholder="SEA (ID / PH)"
            error={errors.server}
          />
        </div>

        <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#262A34]">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Publish Tournament
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

/* 3. Post LFT Profile Modal */
export function PostLftModal({
  onSubmit,
  onClose,
}: {
  onSubmit: (input: CreateLftInput) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<CreateLftInput>({
    ign: '',
    mlbbId: '',
    role: 'Jungler',
    region: 'ID',
    peakRank: 'Mythical Immortal 110★',
    mainHeroesText: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = validateLftCreation(form);
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    onSubmit(form);
    onClose();
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="Post Looking For Team Profile"
      description="List your primary MLBB role and signature hero pool for squad captains."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputBlock
            id="lft-ign"
            label="In-Game Name (IGN)"
            value={form.ign}
            onChange={(e) => setForm((p) => ({ ...p, ign: e.target.value }))}
            placeholder="e.g. Renzio"
            error={errors.ign}
          />
          <InputBlock
            id="lft-id"
            label="MLBB Account ID"
            value={form.mlbbId}
            onChange={(e) => setForm((p) => ({ ...p, mlbbId: e.target.value }))}
            placeholder="774128903"
            error={errors.mlbbId}
            className="font-mono"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SelectBlock
            id="lft-role"
            label="Primary Role"
            value={form.role}
            onChange={(val) => setForm((p) => ({ ...p, role: val as MlbbRole }))}
            options={MLBB_ROLE_OPTIONS}
          />

          <SelectBlock
            id="lft-region"
            label="Region"
            value={form.region}
            onChange={(val) => setForm((p) => ({ ...p, region: val as RegionCode }))}
            options={REGION_OPTIONS}
          />
        </div>

        <InputBlock
          id="lft-rank"
          label="Peak Rank"
          value={form.peakRank}
          onChange={(e) => setForm((p) => ({ ...p, peakRank: e.target.value }))}
          placeholder="Mythical Immortal 110★"
          error={errors.peakRank}
        />

        <InputBlock
          id="lft-heroes"
          label="Signature Heroes (comma-separated)"
          value={form.mainHeroesText}
          onChange={(e) => setForm((p) => ({ ...p, mainHeroesText: e.target.value }))}
          placeholder="Fanny, Ling, Hayabusa"
          error={errors.mainHeroesText}
        />

        <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#262A34]">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Publish LFT Profile
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

/* 4. Match Room Detail Modal */
export function MatchRoomModal({
  match,
  onClose,
}: {
  match: Match;
  onClose: () => void;
}) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={`${match.teamA.name} vs ${match.teamB.name}`}
      description={`${match.tournamentTitle} · ${match.stage} · ${match.bestOf}`}
    >
      <div className="space-y-5">
        <div className="p-4 bg-[#0E0F12] border border-[#262A34] rounded-sm flex items-center justify-between">
          <div>
            <p className="font-mono text-xs text-[#6E7585]">{match.teamA.region}</p>
            <p className="font-display text-2xl font-bold text-[#F5F6F8]">{match.teamA.name}</p>
          </div>
          <div className="text-center">
            <p className="text-xs font-semibold text-[#FF5500] mb-1">
              {match.status} · {match.clockLabel}
            </p>
            <p className="font-mono tabular-nums text-3xl font-bold text-[#F5F6F8]">
              <NumberTicker value={match.teamA.score} duration={500} /> —{' '}
              <NumberTicker value={match.teamB.score} duration={500} delay={60} />
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-xs text-[#6E7585]">{match.teamB.region}</p>
            <p className="font-display text-2xl font-bold text-[#F5F6F8]">{match.teamB.name}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 bg-[#0E0F12] border border-[#262A34] rounded-sm">
            <p className="text-xs font-semibold text-[#A1A7B5] mb-2">
              {match.teamA.tag} Draft Bans
            </p>
            <p className="text-xs text-[#F5F6F8] leading-relaxed">{match.bansA.join(' · ')}</p>
          </div>
          <div className="p-4 bg-[#0E0F12] border border-[#262A34] rounded-sm">
            <p className="text-xs font-semibold text-[#A1A7B5] mb-2">
              {match.teamB.tag} Draft Bans
            </p>
            <p className="text-xs text-[#F5F6F8] leading-relaxed">{match.bansB.join(' · ')}</p>
          </div>
        </div>

        <div className="p-4 bg-[#0E0F12] border border-[#262A34] rounded-sm flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#6E7585]">Series MVP Pace Leader</p>
            <p className="text-sm font-bold text-[#F5F6F8] mt-0.5">
              {match.mvpLeader.ign} · {match.mvpLeader.hero}
            </p>
          </div>
          <div className="font-mono tabular-nums text-right">
            <p className="text-sm font-bold text-[#FF5500]">{match.mvpLeader.kda} KDA</p>
            <p className="text-xs text-[#A1A7B5]">
              <NumberTicker value={match.mvpLeader.goldPerMin} suffix=" GPM" duration={780} />
            </p>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-end">
          <Button variant="primary" onClick={onClose}>
            Close Match Room
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
