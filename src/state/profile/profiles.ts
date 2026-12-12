import type { GrimoireAccountState, SaveProfile } from '../../types/grimoire';
import {
  createDefaultProfile,
  generateProfileId,
  normalizeParty,
  nowIso,
  type ProfileDraft,
  VALID_ACTS,
  VALID_DIFFICULTIES,
  VALID_GIFT_BAGS,
  VALID_ORIGINS,
} from './model';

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
    ...(source.saveSync
      ? {
          saveSync: {
            ...source.saveSync,
            partyRequirements: [...source.saveSync.partyRequirements],
            activeEntryIds: [...source.saveSync.activeEntryIds],
          },
        }
      : {}),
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
