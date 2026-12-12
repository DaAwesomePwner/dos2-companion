import type { GrimoireAccountState, SaveProfile, SaveSyncMetadata } from '../../types/grimoire';
import { isRecord, isSafeRecordKey, isValidTacticianStepId, type ProfileDraft } from './model';
import { getActiveProfile, updateProfileInState } from './profiles';
import { sanitizeProfile, sanitizeSaveSync } from './sanitize';

export interface SaveSyncApplyPayload {
  /** Capture both at preview start. Keep the original immutable profile reference. */
  profileId: string;
  expectedProfile: SaveProfile;
  completedEntryIds: readonly string[];
  missedEntryIds: readonly string[];
  tacticianStepIds?: readonly string[];
  meta?: Partial<Omit<ProfileDraft, 'name' | 'scriptExtenderAchievements'>>;
  /** Supply importedAct here even when currentAct was not selected for update. */
  saveSync: SaveSyncMetadata;
}

export type SaveResult = { ok: true; state: GrimoireAccountState; warning?: string } | { ok: false; error: string };

export function applySaveSyncInState(
  state: GrimoireAccountState,
  payload: SaveSyncApplyPayload,
): SaveResult {
  const { profileId, expectedProfile, meta = {} } = payload;
  if (state.activeProfileId !== profileId || getActiveProfile(state) !== expectedProfile ||
      expectedProfile.id !== profileId) {
    return { ok: false, error: 'The profile changed. Preview the save again.' };
  }
  const saveSync = sanitizeSaveSync(payload.saveSync);
  if (!saveSync) return { ok: false, error: 'Invalid save details. Preview the save again.' };

  // Explicit allowlist even for callers passing a structurally wider object.
  const settings = updateProfileInState(state, profileId, {
    currentAct: meta.currentAct,
    difficulty: meta.difficulty,
    loneWolf: meta.loneWolf,
    mainCharacter: meta.mainCharacter,
    party: meta.party,
    giftBagsEnabled: meta.giftBagsEnabled,
    enabledGiftBags: meta.enabledGiftBags,
  });
  const updated = getActiveProfile(settings);
  if (!meta.party && JSON.stringify(updated.party) !== JSON.stringify(expectedProfile.party)) {
    return { ok: false, error: 'These settings would change your party. Review the party selection.' };
  }

  const entries = { ...expectedProfile.entries };
  for (const id of payload.completedEntryIds) {
    if (isSafeRecordKey(id) && entries[id] !== 'skipped') entries[id] = 'done';
  }
  for (const id of payload.missedEntryIds) {
    if (isSafeRecordKey(id) && (!entries[id] || entries[id] === 'todo')) entries[id] = 'missed';
  }
  const tacticianProgress = { ...expectedProfile.tacticianProgress };
  for (const id of payload.tacticianStepIds ?? []) {
    if (isValidTacticianStepId(id)) tacticianProgress[id] = true;
  }
  const next = { ...updated, entries, tacticianProgress, saveSync };
  return {
    ok: true,
    state: { ...state, profiles: state.profiles.map((p) => p === expectedProfile ? next : p) },
  };
}

// Keep just one sync, isolated from account flags and other profiles. Comparing the entire
// post-sync profile also catches edits in the same millisecond and survives a page reload.
export function createUndoSnapshot(before: SaveProfile, after: SaveProfile): string {
  return JSON.stringify({ before, after });
}

export function undoTarget(raw: string | null, profile: SaveProfile): SaveProfile | null {
  if (!raw || !profile.saveSync) return null;
  try {
    const record: unknown = JSON.parse(raw);
    if (!isRecord(record) || JSON.stringify(record.after) !== JSON.stringify(profile)) return null;
    const before = sanitizeProfile(record.before);
    // Never treat a partial/corrupt snapshot as a legacy import and silently fill defaults.
    if (!before || before.id !== profile.id || JSON.stringify(before) !== JSON.stringify(record.before)) {
      return null;
    }
    if (before.createdAt !== profile.createdAt || before.name !== profile.name ||
        before.scriptExtenderAchievements !== profile.scriptExtenderAchievements ||
        JSON.stringify(before.notes) !== JSON.stringify(profile.notes) ||
        JSON.stringify(before.revealed) !== JSON.stringify(profile.revealed)) return null;
    return before;
  } catch {
    return null;
  }
}
