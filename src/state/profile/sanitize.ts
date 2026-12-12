import type {
  ActId,
  DifficultyMode,
  EntryStatus,
  GiftBagId,
  OriginCharacter,
  RequirementTag,
  SaveProfile,
  SaveSyncMetadata,
  SpoilerLevel,
} from '../../types/grimoire';
import { REQUIREMENT_LABELS } from '../../data/meta';
import {
  generateProfileId,
  isRecord,
  isSafeRecordKey,
  isValidTacticianStepId,
  normalizeParty,
  nowIso,
  VALID_ACTS,
  VALID_DIFFICULTIES,
  VALID_GIFT_BAGS,
  VALID_ORIGINS,
  VALID_SPOILERS,
  VALID_STATUSES,
} from './model';

const VALID_REQUIREMENTS = new Set<RequirementTag>(
  Object.keys(REQUIREMENT_LABELS) as RequirementTag[],
);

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

export function sanitizeSaveSync(raw: unknown): SaveSyncMetadata | undefined {
  if (!isRecord(raw)) return undefined;
  if (typeof raw.fileName !== 'string' || !raw.fileName.trim()) return undefined;
  if (typeof raw.syncedAt !== 'string' || !raw.syncedAt.trim()) return undefined;
  const partyLevel =
    typeof raw.partyLevel === 'number' && Number.isInteger(raw.partyLevel) &&
    raw.partyLevel >= 1 && raw.partyLevel <= 30
      ? raw.partyLevel
      : undefined;
  const importedAct = VALID_ACTS.has(raw.importedAct as ActId) ? raw.importedAct as ActId : undefined;
  const partyXpPercent =
    typeof raw.partyXpPercent === 'number' && Number.isFinite(raw.partyXpPercent)
      ? Math.max(0, Math.min(100, Math.round(raw.partyXpPercent)))
      : 0;
  const partyRequirements = Array.isArray(raw.partyRequirements)
    ? Array.from(
        new Set(
          raw.partyRequirements.filter(
            (r): r is RequirementTag =>
              typeof r === 'string' && VALID_REQUIREMENTS.has(r as RequirementTag),
          ),
        ),
      )
    : [];
  const activeEntryIds = Array.isArray(raw.activeEntryIds)
    ? Array.from(
        new Set(
          raw.activeEntryIds.filter((id): id is string => typeof id === 'string' && isSafeRecordKey(id)),
        ),
      )
    : [];
  const saveTimeIso = typeof raw.saveTimeIso === 'string' ? raw.saveTimeIso : null;

  return {
    fileName: raw.fileName.trim().slice(0, 120),
    syncedAt: raw.syncedAt,
    saveTimeIso,
    ...(importedAct && { importedAct }),
    ...(partyLevel && { partyLevel }),
    partyXpPercent,
    partyRequirements,
    activeEntryIds,
  };
}

export function sanitizeProfile(raw: unknown): SaveProfile | null {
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
  const saveSync = sanitizeSaveSync(raw.saveSync);
  const profile: SaveProfile = {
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
  if (saveSync) {
    profile.saveSync = saveSync;
  }
  return profile;
}

export function sanitizeAccountAchievements(raw: unknown): Record<string, boolean> {
  if (!isRecord(raw)) return {};
  const result: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (isSafeRecordKey(k) && v === true) {
      result[k] = true;
    }
  }
  return result;
}
