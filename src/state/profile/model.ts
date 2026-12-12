import type {
  ActId,
  DifficultyMode,
  EntryStatus,
  GiftBagId,
  GrimoireAccountState,
  OriginCharacter,
  SaveProfile,
  SpoilerLevel,
} from '../../types/grimoire';
import { GIFT_BAGS, ORIGIN_CHARACTERS } from '../../data/meta';

/**
 * Schema version written to storage and exports.
 * v1 → v2: SaveProfile gained `tacticianProgress` (missing in v1 data → {}).
 * The storage key is intentionally unchanged so v1 saves keep loading.
 */
export const STATE_VERSION = 2;
const MAX_TACTICIAN_STEP_ID_LENGTH = 128;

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

export const VALID_DIFFICULTIES = new Set<DifficultyMode>([
  'story',
  'explorer',
  'classic',
  'tactician',
  'honour',
]);
export const VALID_ORIGINS = new Set<OriginCharacter>(ORIGIN_CHARACTERS.map((o) => o.id));
export const VALID_GIFT_BAGS = new Set<GiftBagId>(GIFT_BAGS.map((g) => g.id));
export const VALID_ACTS = new Set<ActId>(['act1', 'act2', 'act3', 'act4']);
export const VALID_STATUSES = new Set<EntryStatus>(['todo', 'done', 'missed', 'skipped']);
export const VALID_SPOILERS = new Set<SpoilerLevel>(['blind', 'hint', 'walkthrough']);

export function generateProfileId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `prof-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `prof-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function nowIso(): string {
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

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isSafeRecordKey(key: string): boolean {
  return (
    key.length > 0 &&
    key !== '__proto__' &&
    key !== 'constructor' &&
    key !== 'prototype' &&
    !Object.prototype.hasOwnProperty.call(Object.prototype, key)
  );
}

export function isValidTacticianStepId(key: string): boolean {
  return isSafeRecordKey(key) && key.length <= MAX_TACTICIAN_STEP_ID_LENGTH;
}
