import type { GrimoireAccountState, SaveProfile, SpoilerLevel } from '../../types/grimoire';
import { generateProfileId, isRecord, nowIso, STATE_VERSION, VALID_SPOILERS } from './model';
import { sanitizeAccountAchievements, sanitizeProfile } from './sanitize';

type ImportError = { ok: false; error: string };
type ValidationResult = { ok: true; state: GrimoireAccountState } | ImportError;
export type ImportResult =
  | { ok: true; state: GrimoireAccountState; summary: string; warning?: string }
  | ImportError;

function versionError(raw: Record<string, unknown>): ImportError | null {
  // Unversioned backups predate v2. Never interpret an explicit unknown version as v1.
  if (!Object.hasOwn(raw, 'version') || raw.version === 1 || raw.version === STATE_VERSION) {
    return null;
  }
  return {
    ok: false,
    error: 'Unsupported or malformed backup version. Only versions 1 and 2 are supported.',
  };
}

function earnedAchievements(profiles: SaveProfile[], achievementIds?: ReadonlySet<string>) {
  const earned: Record<string, boolean> = {};
  if (!achievementIds) return earned;
  for (const profile of profiles) {
    for (const [id, status] of Object.entries(profile.entries)) {
      if (status === 'done' && achievementIds.has(id)) earned[id] = true;
    }
  }
  return earned;
}

export function validateAccountState(
  raw: unknown,
  achievementIds?: ReadonlySet<string>,
): ValidationResult {
  if (!isRecord(raw)) return { ok: false, error: 'Backup must be a JSON object.' };
  const unsupported = versionError(raw);
  if (unsupported) return unsupported;
  if (!Array.isArray(raw.profiles) || raw.profiles.length === 0) {
    return { ok: false, error: 'Backup must contain a non-empty list of save profiles.' };
  }
  const hasAccountMap = Object.hasOwn(raw, 'accountAchievements');
  if (hasAccountMap && !isRecord(raw.accountAchievements)) {
    return { ok: false, error: 'The accountAchievements field must be an object.' };
  }

  const seenIds = new Set<string>();
  const profiles: SaveProfile[] = [];
  for (const [index, candidate] of raw.profiles.entries()) {
    // v1 → v2: sanitizeProfile fills missing tacticianProgress with an empty map.
    const profile = sanitizeProfile(candidate);
    if (!profile) {
      return {
        ok: false,
        error: `Profile ${index + 1} of ${raw.profiles.length} must be an object with a non-empty name. No profiles were imported.`,
      };
    }
    while (seenIds.has(profile.id)) profile.id = generateProfileId();
    seenIds.add(profile.id);
    profiles.push(profile);
  }

  const activeProfileId =
    typeof raw.activeProfileId === 'string' && seenIds.has(raw.activeProfileId)
      ? raw.activeProfileId
      : profiles[0].id;
  const globalSpoilerMode = VALID_SPOILERS.has(raw.globalSpoilerMode as SpoilerLevel)
    ? (raw.globalSpoilerMode as SpoilerLevel)
    : 'blind';

  return {
    ok: true,
    state: {
      version: STATE_VERSION,
      profiles,
      activeProfileId,
      globalSpoilerMode,
      // An empty map can mean the player explicitly unchecked every Steam achievement.
      accountAchievements: hasAccountMap
        ? sanitizeAccountAchievements(raw.accountAchievements)
        : earnedAchievements(profiles, achievementIds),
    },
  };
}

export function exportGrimoireStateJson(state: GrimoireAccountState): string {
  return JSON.stringify(state, null, 2);
}

export function importGrimoireStateJson(
  currentState: GrimoireAccountState,
  rawJson: string,
  achievementIds?: ReadonlySet<string>,
): ImportError | { ok: true; state: GrimoireAccountState; summary: string; kind: 'replace' | 'append' } {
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
  if ('profiles' in parsed) {
    const validated = validateAccountState(parsed, achievementIds);
    if (!validated.ok) return validated;
    const count = validated.state.profiles.length;
    return {
      ...validated,
      kind: 'replace',
      summary: `Imported ${count} save profile${count === 1 ? '' : 's'}.`,
    };
  }

  const unsupported = versionError(parsed);
  if (unsupported) return unsupported;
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
    while (existingIds.has(single.id)) single.id = generateProfileId();
    single.updatedAt = nowIso();
    return {
      ok: true,
      kind: 'append',
      state: {
        ...currentState,
        profiles: [...currentState.profiles, single],
        activeProfileId: single.id,
        accountAchievements: {
          ...currentState.accountAchievements,
          ...earnedAchievements([single], achievementIds),
        },
      },
      summary: `Imported profile "${single.name}".`,
    };
  }

  return {
    ok: false,
    error: 'Unrecognized JSON format — expected a Rivellon Grimoire backup or single save profile.',
  };
}
