import { useCallback, useEffect, useMemo, useState } from 'react';
import type { EntryStatus, GrimoireAccountState, GrimoireEntry, SpoilerLevel } from '../types/grimoire';
import { createInitialState, type ProfileDraft } from './profile/model';
import {
  createProfileInState,
  deleteProfileInState,
  duplicateProfileInState,
  getActiveProfile,
  setActiveProfileInState,
  updateProfileInState,
} from './profile/profiles';
import {
  resetTacticianProgressInState,
  setEntryNoteInState,
  setEntryRevealedInState,
  setEntryStatusInState,
  setGlobalSpoilerModeInState,
  setTacticianStepsInState,
  toggleAccountAchievementInState,
  toggleEntryDoneInState,
  toggleTacticianStepInState,
} from './profile/progress';
import { exportGrimoireStateJson, importGrimoireStateJson, type ImportResult } from './profile/backup';
import { readGrimoireState, saveGrimoireState } from './profile/storage';

export {
  createDefaultProfile,
  createInitialState,
  getMaxPartySize,
  normalizeParty,
  type ProfileDraft,
  STATE_VERSION,
} from './profile/model';
export * from './profile/profiles';
export * from './profile/progress';
export * from './profile/backup';
export * from './profile/storage';

export function useGrimoireStore(allEntries: GrimoireEntry[]) {
  const achievementIds = useMemo(
    () => new Set(allEntries.filter((e) => e.category === 'achievement').map((e) => e.id)),
    [allEntries],
  );
  const [initial] = useState(() => readGrimoireState(undefined, achievementIds));
  const [state, setState] = useState<GrimoireAccountState>(() =>
    initial.status === 'loaded' ? initial.state : createInitialState(),
  );

  useEffect(() => {
    // Never overwrite unreadable or unsupported saves with the startup fallback.
    if (initial.status === 'loaded' || initial.status === 'empty') saveGrimoireState(state);
  }, [initial, state]);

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
        setState((prev) => (prev === state ? outcome.state : prev));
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
