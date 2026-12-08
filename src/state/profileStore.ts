import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  ActId,
  DifficultyMode,
  EntryStatus,
  GiftBagId,
  GrimoireAccountState,
  GrimoireEntry,
  OriginCharacter,
  SaveProfile,
  SpoilerLevel,
} from '../types/grimoire';
import { GIFT_BAGS, ORIGIN_CHARACTERS } from '../data/meta';

export const STORAGE_KEY = 'dos2-grimoire-v1';
/**
 * Schema version written to storage and exports.
 * v1 → v2: SaveProfile gained `tacticianProgress` (missing in v1 data → {}).
 * The storage key is intentionally unchanged so v1 saves keep loading.
 */
export const STATE_VERSION = 2;
const MAX_TACTICIAN_STEP_ID_LENGTH = 128;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface ProfileDraft {
  name: string;
  difficulty: DifficultyMode;
  loneWolf: boolean;
  mainCharacter: OriginCharacter;
  party: OriginCharacter[];
  giftBagsEnabled: boolean;
  enabledGiftBags: GiftBagId[];
  scriptExtenderAchievements: boolean;
  currentAct?: ActId;
}

export type ImportResult =
  | { ok: true; state: GrimoireAccountState; summary: string }
  | { ok: false; error: string };

const VALID_DIFFICULTIES = new Set<DifficultyMode>([
  'story',
  'explorer',
  'classic',
  'tactician',
  'honour',
]);
const VALID_ORIGINS = new Set<OriginCharacter>(ORIGIN_CHARACTERS.map((o) => o.id));
const VALID_GIFT_BAGS = new Set<GiftBagId>(GIFT_BAGS.map((g) => g.id));
const VALID_ACTS = new Set<ActId>(['act1', 'act2', 'act3', 'act4']);
const VALID_STATUSES = new Set<EntryStatus>(['todo', 'done', 'missed', 'skipped']);
const VALID_SPOILERS = new Set<SpoilerLevel>(['blind', 'hint', 'walkthrough']);

function generateProfileId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `prof-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `prof-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

export function getMaxPartySize(loneWolf: boolean): number {
  return loneWolf ? 2 : 4;
}

export function normalizeParty(
  mainCharacter: OriginCharacter,
  party: OriginCharacter[],
  loneWolf: boolean,
): OriginCharacter[] {
  const maxSize = getMaxPartySize(loneWolf);
  const safeMain: OriginCharacter = VALID_ORIGINS.has(mainCharacter) ? mainCharacter : 'custom';
  const unique: OriginCharacter[] = [safeMain];

  for (const member of party) {
    if (unique.length >= maxSize) break;
    if (VALID_ORIGINS.has(member) && !unique.includes(member)) {
      unique.push(member);
    }
  }
  return unique;
}

export function createDefaultProfile(overrides?: Partial<ProfileDraft>): SaveProfile {
  const timestamp = nowIso();
  const mainCharacter = overrides?.mainCharacter ?? 'custom';
  const loneWolf = overrides?.loneWolf ?? false;
  const rawParty = overrides?.party ?? [mainCharacter, 'fane', 'lohse', 'sebille'];
  const enabledGiftBags = (overrides?.enabledGiftBags ?? []).filter((g) => VALID_GIFT_BAGS.has(g));
  const giftBagsEnabled = overrides?.giftBagsEnabled ?? enabledGiftBags.length > 0;

  return {
    id: generateProfileId(),
    name: (overrides?.name ?? 'Fort Joy Playthrough').trim() || 'Fort Joy Playthrough',
    createdAt: timestamp,
    updatedAt: timestamp,
    difficulty:
      overrides?.difficulty && VALID_DIFFICULTIES.has(overrides.difficulty)
        ? overrides.difficulty
        : 'classic',
    loneWolf,
    mainCharacter: VALID_ORIGINS.has(mainCharacter) ? mainCharacter : 'custom',
    party: normalizeParty(mainCharacter, rawParty, loneWolf),
    giftBagsEnabled,
    enabledGiftBags: Array.from(new Set(enabledGiftBags)),
    scriptExtenderAchievements: Boolean(overrides?.scriptExtenderAchievements ?? false),
    currentAct:
      overrides?.currentAct && VALID_ACTS.has(overrides.currentAct)
        ? overrides.currentAct
        : 'act1',
    entries: {},
    notes: {},
    revealed: {},
    tacticianProgress: {},
  };
}

export function createInitialState(): GrimoireAccountState {
  const starter = createDefaultProfile({ name: 'Fort Joy Playthrough' });
  return {
    version: STATE_VERSION,
    profiles: [starter],
    activeProfileId: starter.id,
    globalSpoilerMode: 'blind',
    accountAchievements: {},
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSafeRecordKey(key: string): boolean {
  return (
    key.length > 0 &&
    key !== '__proto__' &&
    key !== 'constructor' &&
    key !== 'prototype' &&
    !Object.prototype.hasOwnProperty.call(Object.prototype, key)
  );
}

function sanitizeEntriesMap(raw: unknown): Record<string, EntryStatus> {
  if (!isRecord(raw)) return {};
  const result: Record<string, EntryStatus> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (isSafeRecordKey(k) && typeof v === 'string' && VALID_STATUSES.has(v as EntryStatus) && v !== 'todo') {
      result[k] = v as EntryStatus;
    }
  }
  return result;
}

function sanitizeNotesMap(raw: unknown): Record<string, string> {
  if (!isRecord(raw)) return {};
  const result: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (isSafeRecordKey(k) && typeof v === 'string' && v.length > 0) {
      result[k] = v;
    }
  }
  return result;
}

function sanitizeRevealedMap(raw: unknown): Record<string, SpoilerLevel> {
  if (!isRecord(raw)) return {};
  const result: Record<string, SpoilerLevel> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (isSafeRecordKey(k) && typeof v === 'string' && VALID_SPOILERS.has(v as SpoilerLevel) && v !== 'blind') {
      result[k] = v as SpoilerLevel;
    }
  }
  return result;
}

function isValidTacticianStepId(key: string): boolean {
  return isSafeRecordKey(key) && key.length <= MAX_TACTICIAN_STEP_ID_LENGTH;
}

function sanitizeTacticianProgress(raw: unknown): Record<string, boolean> {
  if (!isRecord(raw)) return {};
  const result: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (isValidTacticianStepId(k) && v === true) {
      result[k] = true;
    }
  }
  return result;
}

function sanitizeProfile(raw: unknown): SaveProfile | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.name !== 'string' || raw.name.trim().length === 0) return null;

  const mainCharacter: OriginCharacter =
    typeof raw.mainCharacter === 'string' && VALID_ORIGINS.has(raw.mainCharacter as OriginCharacter)
      ? (raw.mainCharacter as OriginCharacter)
      : 'custom';
  const loneWolf = Boolean(raw.loneWolf);
  const rawParty = Array.isArray(raw.party)
    ? raw.party.filter((m): m is OriginCharacter => typeof m === 'string' && VALID_ORIGINS.has(m as OriginCharacter))
    : [mainCharacter];
  const enabledGiftBags = Array.isArray(raw.enabledGiftBags)
    ? Array.from(
        new Set(
          raw.enabledGiftBags.filter(
            (g): g is GiftBagId => typeof g === 'string' && VALID_GIFT_BAGS.has(g as GiftBagId),
          ),
        ),
      )
    : [];
  const difficulty: DifficultyMode =
    typeof raw.difficulty === 'string' && VALID_DIFFICULTIES.has(raw.difficulty as DifficultyMode)
      ? (raw.difficulty as DifficultyMode)
      : 'classic';
  const currentAct: ActId =
    typeof raw.currentAct === 'string' && VALID_ACTS.has(raw.currentAct as ActId)
      ? (raw.currentAct as ActId)
      : 'act1';

  const timestamp = nowIso();
  return {
    id: typeof raw.id === 'string' && raw.id.trim().length > 0 ? raw.id.trim() : generateProfileId(),
    name: raw.name.trim().slice(0, 80),
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : timestamp,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : timestamp,
    difficulty,
    loneWolf,
    mainCharacter,
    party: normalizeParty(mainCharacter, rawParty, loneWolf),
    giftBagsEnabled:
      raw.giftBagsEnabled === undefined
        ? enabledGiftBags.length > 0
        : Boolean(raw.giftBagsEnabled),
    enabledGiftBags,
    scriptExtenderAchievements: Boolean(raw.scriptExtenderAchievements),
    currentAct,
    entries: sanitizeEntriesMap(raw.entries),
    notes: sanitizeNotesMap(raw.notes),
    revealed: sanitizeRevealedMap(raw.revealed),
    tacticianProgress: sanitizeTacticianProgress(raw.tacticianProgress),
  };
}

function sanitizeAccountAchievements(raw: unknown): Record<string, boolean> {
  if (!isRecord(raw)) return {};
  const result: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (isSafeRecordKey(k) && v === true) {
      result[k] = true;
    }
  }
  return result;
}

function resolveStorage(storage?: StorageLike | null): StorageLike | null {
  if (storage !== undefined) return storage;
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function loadGrimoireState(storage?: StorageLike | null): GrimoireAccountState {
  const store = resolveStorage(storage);
  if (!store) return createInitialState();

  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed: unknown = JSON.parse(raw);
    const validated = validateAccountState(parsed);
    return validated ?? createInitialState();
  } catch {
    return createInitialState();
  }
}

export function saveGrimoireState(
  state: GrimoireAccountState,
  storage?: StorageLike | null,
): boolean {
  const store = resolveStorage(storage);
  if (!store) return false;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

function validateAccountState(raw: unknown): GrimoireAccountState | null {
  if (!isRecord(raw)) return null;
  if (!Array.isArray(raw.profiles) || raw.profiles.length === 0) return null;

  const seenIds = new Set<string>();
  const profiles: SaveProfile[] = [];
  for (const candidate of raw.profiles) {
    const sanitized = sanitizeProfile(candidate);
    if (!sanitized) continue;
    let id = sanitized.id;
    while (seenIds.has(id)) {
      id = generateProfileId();
    }
    seenIds.add(id);
    profiles.push({ ...sanitized, id });
  }

  if (profiles.length === 0) return null;

  const activeProfileId =
    typeof raw.activeProfileId === 'string' && profiles.some((p) => p.id === raw.activeProfileId)
      ? raw.activeProfileId
      : profiles[0].id;

  const globalSpoilerMode: SpoilerLevel =
    typeof raw.globalSpoilerMode === 'string' &&
    VALID_SPOILERS.has(raw.globalSpoilerMode as SpoilerLevel)
      ? (raw.globalSpoilerMode as SpoilerLevel)
      : 'blind';

  return {
    version: STATE_VERSION,
    profiles,
    activeProfileId,
    globalSpoilerMode,
    accountAchievements: sanitizeAccountAchievements(raw.accountAchievements),
  };
}

export function getActiveProfile(state: GrimoireAccountState): SaveProfile {
  return state.profiles.find((p) => p.id === state.activeProfileId) ?? state.profiles[0];
}

export function createProfileInState(
  state: GrimoireAccountState,
  draft: Partial<ProfileDraft>,
): GrimoireAccountState {
  const profile = createDefaultProfile(draft);
  return {
    ...state,
    profiles: [...state.profiles, profile],
    activeProfileId: profile.id,
  };
}

export function updateProfileInState(
  state: GrimoireAccountState,
  profileId: string,
  patch: Partial<ProfileDraft>,
): GrimoireAccountState {
  return {
    ...state,
    profiles: state.profiles.map((profile) => {
      if (profile.id !== profileId) return profile;
      const nextMain =
        patch.mainCharacter && VALID_ORIGINS.has(patch.mainCharacter)
          ? patch.mainCharacter
          : profile.mainCharacter;
      const nextLoneWolf = patch.loneWolf !== undefined ? patch.loneWolf : profile.loneWolf;
      const nextParty = normalizeParty(nextMain, patch.party ?? profile.party, nextLoneWolf);
      const nextEnabledGiftBags =
        patch.enabledGiftBags !== undefined
          ? Array.from(new Set(patch.enabledGiftBags.filter((g) => VALID_GIFT_BAGS.has(g))))
          : profile.enabledGiftBags;

      return {
        ...profile,
        name:
          patch.name !== undefined
            ? patch.name.trim().slice(0, 80) || profile.name
            : profile.name,
        difficulty:
          patch.difficulty && VALID_DIFFICULTIES.has(patch.difficulty)
            ? patch.difficulty
            : profile.difficulty,
        loneWolf: nextLoneWolf,
        mainCharacter: nextMain,
        party: nextParty,
        giftBagsEnabled:
          patch.giftBagsEnabled !== undefined ? patch.giftBagsEnabled : profile.giftBagsEnabled,
        enabledGiftBags: nextEnabledGiftBags,
        scriptExtenderAchievements:
          patch.scriptExtenderAchievements !== undefined
            ? patch.scriptExtenderAchievements
            : profile.scriptExtenderAchievements,
        currentAct:
          patch.currentAct && VALID_ACTS.has(patch.currentAct)
            ? patch.currentAct
            : profile.currentAct,
        updatedAt: nowIso(),
      };
    }),
  };
}

export function duplicateProfileInState(
  state: GrimoireAccountState,
  profileId: string,
): GrimoireAccountState {
  const source = state.profiles.find((p) => p.id === profileId);
  if (!source) return state;

  const timestamp = nowIso();
  const copy: SaveProfile = {
    ...source,
    id: generateProfileId(),
    name: `${source.name} (Copy)`.slice(0, 80),
    createdAt: timestamp,
    updatedAt: timestamp,
    party: [...source.party],
    enabledGiftBags: [...source.enabledGiftBags],
    entries: { ...source.entries },
    notes: { ...source.notes },
    revealed: { ...source.revealed },
    tacticianProgress: { ...source.tacticianProgress },
  };

  return {
    ...state,
    profiles: [...state.profiles, copy],
    activeProfileId: copy.id,
  };
}

export function deleteProfileInState(
  state: GrimoireAccountState,
  profileId: string,
): GrimoireAccountState {
  if (state.profiles.length <= 1) return state;
  const remaining = state.profiles.filter((p) => p.id !== profileId);
  if (remaining.length === state.profiles.length) return state;

  const nextActiveId =
    state.activeProfileId === profileId ? remaining[0].id : state.activeProfileId;

  return {
    ...state,
    profiles: remaining,
    activeProfileId: nextActiveId,
  };
}

export function setActiveProfileInState(
  state: GrimoireAccountState,
  profileId: string,
): GrimoireAccountState {
  if (!state.profiles.some((p) => p.id === profileId)) return state;
  return { ...state, activeProfileId: profileId };
}

export function setGlobalSpoilerModeInState(
  state: GrimoireAccountState,
  mode: SpoilerLevel,
): GrimoireAccountState {
  if (!VALID_SPOILERS.has(mode)) return state;
  return { ...state, globalSpoilerMode: mode };
}

export function setEntryStatusInState(
  state: GrimoireAccountState,
  entryId: string,
  status: EntryStatus,
  isAchievement = false,
): GrimoireAccountState {
  if (!VALID_STATUSES.has(status)) return state;

  const profiles = state.profiles.map((profile) => {
    if (profile.id !== state.activeProfileId) return profile;
    const nextEntries = { ...profile.entries };
    if (status === 'todo') {
      delete nextEntries[entryId];
    } else {
      nextEntries[entryId] = status;
    }
    return {
      ...profile,
      entries: nextEntries,
      updatedAt: nowIso(),
    };
  });

  const accountAchievements =
    isAchievement && status === 'done'
      ? { ...state.accountAchievements, [entryId]: true }
      : state.accountAchievements;

  return {
    ...state,
    profiles,
    accountAchievements,
  };
}

export function toggleEntryDoneInState(
  state: GrimoireAccountState,
  entryId: string,
  isAchievement = false,
): GrimoireAccountState {
  const active = getActiveProfile(state);
  const current = active.entries[entryId] ?? 'todo';
  const nextStatus: EntryStatus = current === 'done' ? 'todo' : 'done';
  return setEntryStatusInState(state, entryId, nextStatus, isAchievement);
}

export function toggleAccountAchievementInState(
  state: GrimoireAccountState,
  entryId: string,
  unlocked?: boolean,
): GrimoireAccountState {
  const nextValue = unlocked !== undefined ? unlocked : !state.accountAchievements[entryId];
  const nextAchievements = { ...state.accountAchievements };
  if (nextValue) {
    nextAchievements[entryId] = true;
  } else {
    delete nextAchievements[entryId];
  }
  return {
    ...state,
    accountAchievements: nextAchievements,
  };
}

export function setEntryNoteInState(
  state: GrimoireAccountState,
  entryId: string,
  note: string,
): GrimoireAccountState {
  return {
    ...state,
    profiles: state.profiles.map((profile) => {
      if (profile.id !== state.activeProfileId) return profile;
      const nextNotes = { ...profile.notes };
      if (note.length === 0) {
        delete nextNotes[entryId];
      } else {
        nextNotes[entryId] = note;
      }
      return {
        ...profile,
        notes: nextNotes,
        updatedAt: nowIso(),
      };
    }),
  };
}

export function setEntryRevealedInState(
  state: GrimoireAccountState,
  entryId: string,
  level: SpoilerLevel,
): GrimoireAccountState {
  if (!VALID_SPOILERS.has(level)) return state;
  return {
    ...state,
    profiles: state.profiles.map((profile) => {
      if (profile.id !== state.activeProfileId) return profile;
      const nextRevealed = { ...profile.revealed };
      if (level === 'blind') {
        delete nextRevealed[entryId];
      } else {
        nextRevealed[entryId] = level;
      }
      return {
        ...profile,
        revealed: nextRevealed,
        updatedAt: nowIso(),
      };
    }),
  };
}

function updateTacticianProgressInProfile(
  state: GrimoireAccountState,
  profileId: string,
  /** Mutates the cloned progress map; returns whether anything changed. */
  update: (progress: Record<string, boolean>) => boolean,
): GrimoireAccountState {
  const target = state.profiles.find((p) => p.id === profileId);
  if (!target) return state;
  const nextProgress = { ...target.tacticianProgress };
  if (!update(nextProgress)) return state;
  return {
    ...state,
    profiles: state.profiles.map((profile) =>
      profile.id === profileId
        ? { ...profile, tacticianProgress: nextProgress, updatedAt: nowIso() }
        : profile,
    ),
  };
}

export function toggleTacticianStepInState(
  state: GrimoireAccountState,
  profileId: string,
  stepId: string,
): GrimoireAccountState {
  if (!isValidTacticianStepId(stepId)) return state;
  return updateTacticianProgressInProfile(state, profileId, (progress) => {
    if (progress[stepId] === true) {
      delete progress[stepId];
    } else {
      progress[stepId] = true;
    }
    return true;
  });
}

export function setTacticianStepsInState(
  state: GrimoireAccountState,
  profileId: string,
  stepIds: string[],
  done: boolean,
): GrimoireAccountState {
  return updateTacticianProgressInProfile(state, profileId, (progress) => {
    let changed = false;
    for (const stepId of stepIds) {
      if (!isValidTacticianStepId(stepId)) continue;
      const isDone = progress[stepId] === true;
      if (done && !isDone) {
        progress[stepId] = true;
        changed = true;
      } else if (!done && isDone) {
        delete progress[stepId];
        changed = true;
      }
    }
    return changed;
  });
}

export function resetTacticianProgressInState(
  state: GrimoireAccountState,
  profileId: string,
  stepIds?: string[],
): GrimoireAccountState {
  if (stepIds === undefined) {
    return updateTacticianProgressInProfile(state, profileId, (progress) => {
      const keys = Object.keys(progress);
      for (const key of keys) delete progress[key];
      return keys.length > 0;
    });
  }
  return setTacticianStepsInState(state, profileId, stepIds, false);
}

export function exportGrimoireStateJson(state: GrimoireAccountState): string {
  return JSON.stringify(state, null, 2);
}

export function importGrimoireStateJson(
  currentState: GrimoireAccountState,
  rawJson: string,
  achievementIds?: ReadonlySet<string>,
): ImportResult {
  if (!rawJson || !rawJson.trim()) {
    return { ok: false, error: 'Paste or select a valid Grimoire JSON backup first.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Invalid JSON syntax — check for truncated or malformed text.' };
  }

  if (!isRecord(parsed)) {
    return { ok: false, error: 'Backup must be a JSON object.' };
  }

  // Case 1: Full GrimoireAccountState backup
  if ('profiles' in parsed) {
    const validated = validateAccountState(parsed);
    if (!validated) {
      return {
        ok: false,
        error: 'Backup contains no valid save profiles. Make sure you exported from Rivellon Grimoire.',
      };
    }

    const syncedAchievements = { ...validated.accountAchievements };
    if (achievementIds) {
      for (const profile of validated.profiles) {
        for (const [entryId, status] of Object.entries(profile.entries)) {
          if (status === 'done' && achievementIds.has(entryId)) {
            syncedAchievements[entryId] = true;
          }
        }
      }
    }

    return {
      ok: true,
      state: { ...validated, accountAchievements: syncedAchievements },
      summary: `Imported ${validated.profiles.length} save profile${validated.profiles.length === 1 ? '' : 's'}.`,
    };
  }

  // Case 2: Single SaveProfile object import
  if (
    'name' in parsed &&
    ('entries' in parsed ||
      'difficulty' in parsed ||
      'mainCharacter' in parsed ||
      'tacticianProgress' in parsed)
  ) {
    const single = sanitizeProfile(parsed);
    if (!single) {
      return { ok: false, error: 'Single profile backup is missing a valid profile name.' };
    }
    const existingIds = new Set(currentState.profiles.map((p) => p.id));
    const uniqueId = existingIds.has(single.id) ? generateProfileId() : single.id;
    const importedProfile: SaveProfile = { ...single, id: uniqueId, updatedAt: nowIso() };

    const syncedAchievements = { ...currentState.accountAchievements };
    if (achievementIds) {
      for (const [entryId, status] of Object.entries(importedProfile.entries)) {
        if (status === 'done' && achievementIds.has(entryId)) {
          syncedAchievements[entryId] = true;
        }
      }
    }

    return {
      ok: true,
      state: {
        ...currentState,
        profiles: [...currentState.profiles, importedProfile],
        activeProfileId: importedProfile.id,
        accountAchievements: syncedAchievements,
      },
      summary: `Imported profile "${importedProfile.name}".`,
    };
  }

  return {
    ok: false,
    error: 'Unrecognized JSON format — expected a Rivellon Grimoire backup or single save profile.',
  };
}

export function useGrimoireStore(allEntries: GrimoireEntry[]) {
  const [state, setState] = useState<GrimoireAccountState>(() => loadGrimoireState());
  const achievementIds = useMemo(
    () => new Set(allEntries.filter((e) => e.category === 'achievement').map((e) => e.id)),
    [allEntries],
  );

  useEffect(() => {
    saveGrimoireState(state);
  }, [state]);

  const activeProfile = getActiveProfile(state);

  const createProfile = useCallback((draft: Partial<ProfileDraft>) => {
    setState((prev) => createProfileInState(prev, draft));
  }, []);

  const updateProfile = useCallback((profileId: string, patch: Partial<ProfileDraft>) => {
    setState((prev) => updateProfileInState(prev, profileId, patch));
  }, []);

  const duplicateProfile = useCallback((profileId: string) => {
    setState((prev) => duplicateProfileInState(prev, profileId));
  }, []);

  const deleteProfile = useCallback((profileId: string) => {
    setState((prev) => deleteProfileInState(prev, profileId));
  }, []);

  const setActiveProfile = useCallback((profileId: string) => {
    setState((prev) => setActiveProfileInState(prev, profileId));
  }, []);

  const setGlobalSpoilerMode = useCallback((mode: SpoilerLevel) => {
    setState((prev) => setGlobalSpoilerModeInState(prev, mode));
  }, []);

  const setEntryStatus = useCallback(
    (entryId: string, status: EntryStatus) => {
      const isAch = achievementIds.has(entryId);
      setState((prev) => setEntryStatusInState(prev, entryId, status, isAch));
    },
    [achievementIds],
  );

  const toggleEntryDone = useCallback(
    (entryId: string) => {
      const isAch = achievementIds.has(entryId);
      setState((prev) => toggleEntryDoneInState(prev, entryId, isAch));
    },
    [achievementIds],
  );

  const toggleAccountAchievement = useCallback((entryId: string, unlocked?: boolean) => {
    setState((prev) => toggleAccountAchievementInState(prev, entryId, unlocked));
  }, []);

  const setEntryNote = useCallback((entryId: string, note: string) => {
    setState((prev) => setEntryNoteInState(prev, entryId, note));
  }, []);

  const setEntryRevealed = useCallback((entryId: string, level: SpoilerLevel) => {
    setState((prev) => setEntryRevealedInState(prev, entryId, level));
  }, []);

  const toggleTacticianStep = useCallback((stepId: string) => {
    setState((prev) => toggleTacticianStepInState(prev, prev.activeProfileId, stepId));
  }, []);

  const setTacticianSteps = useCallback((stepIds: string[], done: boolean) => {
    setState((prev) => setTacticianStepsInState(prev, prev.activeProfileId, stepIds, done));
  }, []);

  const resetTacticianProgress = useCallback((stepIds?: string[]) => {
    setState((prev) => resetTacticianProgressInState(prev, prev.activeProfileId, stepIds));
  }, []);

  const exportJson = useCallback(() => exportGrimoireStateJson(state), [state]);

  const importJson = useCallback(
    (rawJson: string): ImportResult => {
      const outcome = importGrimoireStateJson(state, rawJson, achievementIds);
      if (outcome.ok) {
        setState(outcome.state);
      }
      return outcome;
    },
    [state, achievementIds],
  );

  return {
    state,
    activeProfile,
    createProfile,
    updateProfile,
    duplicateProfile,
    deleteProfile,
    setActiveProfile,
    setGlobalSpoilerMode,
    setEntryStatus,
    toggleEntryDone,
    toggleAccountAchievement,
    setEntryNote,
    setEntryRevealed,
    toggleTacticianStep,
    setTacticianSteps,
    resetTacticianProgress,
    exportJson,
    importJson,
  };
}
