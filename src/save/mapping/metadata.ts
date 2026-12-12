import type { SaveProfile, SaveSyncMetadata } from '../../types/grimoire';
import type { ParsedDos2Save } from '../extractSaveData';

export type SaveProfilePatch = Partial<Pick<SaveProfile,
  'currentAct' | 'difficulty' | 'loneWolf' | 'mainCharacter' | 'party' |
  'giftBagsEnabled' | 'enabledGiftBags'
>>;

export function profilePatch(save: ParsedDos2Save, profile: SaveProfile): SaveProfilePatch {
  const patch: SaveProfilePatch = {};
  if (save.currentAct) patch.currentAct = save.currentAct;
  if (save.difficulty) patch.difficulty = save.difficulty;

  // The store normalizes the roster when either the avatar or Lone Wolf
  // changes. Only propose a replacement the profile can represent in full.
  const { partyOrigins, mainCharacter, loneWolf } = save;
  const limit = (loneWolf ?? profile.loneWolf) ? 2 : 4;
  const complete = save.coverage.partyOrigins && mainCharacter !== null &&
    partyOrigins.includes(mainCharacter) && partyOrigins.length === save.party.length &&
    partyOrigins.length <= limit;
  if (complete) {
    patch.mainCharacter = mainCharacter;
    patch.party = [...partyOrigins];
  }
  if (loneWolf !== null && (!loneWolf || complete || profile.party.length <= 2)) {
    patch.loneWolf = loneWolf;
  }

  if (save.coverage.giftBags === 'partial' && save.enabledGiftBags.length) {
    patch.giftBagsEnabled = true;
    patch.enabledGiftBags = [...new Set([...profile.enabledGiftBags, ...save.enabledGiftBags])];
  }
  return patch;
}

/** Stamp at apply time. Navigation and prior imports never supply observations. */
export function buildSaveSyncMetadata(
  plan: { save: ParsedDos2Save; activeEntryIds: string[] },
  syncedAt: string,
): SaveSyncMetadata {
  const { save, activeEntryIds } = plan;
  return {
    fileName: save.fileName,
    syncedAt,
    saveTimeIso: save.saveTimeIso,
    ...(save.currentAct && { importedAct: save.currentAct }),
    ...(save.party.length && Number.isInteger(save.partyLevel) && save.partyLevel > 0
      ? { partyLevel: save.partyLevel } : {}),
    partyXpPercent: save.partyXpPercent,
    partyRequirements: [...save.partyRequirements],
    activeEntryIds: [...activeEntryIds],
  };
}
