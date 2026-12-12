import type { EntryStatus, GrimoireAccountState, SpoilerLevel } from '../../types/grimoire';
import { isValidTacticianStepId, nowIso, VALID_SPOILERS, VALID_STATUSES } from './model';
import { getActiveProfile } from './profiles';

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
