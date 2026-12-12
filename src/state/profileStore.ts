import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import type { EntryStatus, GrimoireEntry, SpoilerLevel } from '../types/grimoire';
import type { ProfileDraft } from './profile/model';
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
import { exportGrimoireStateJson, type ImportResult } from './profile/backup';
import { createProfileSession } from './profile/session';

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
export { applySaveSyncInState, type SaveSyncApplyPayload, type SaveResult } from './profile/sync';

export function useGrimoireStore(allEntries: GrimoireEntry[]) {
  const achievementIds = useMemo(
    () => new Set(allEntries.filter((e) => e.category === 'achievement').map((e) => e.id)),
    [allEntries],
  );
  const [session] = useState(() => createProfileSession(achievementIds));
  const view = useSyncExternalStore(session.subscribe, session.getSnapshot, session.getSnapshot);
  const { state } = view;
  const { edit } = session;

  useEffect(() => {
    window.addEventListener('storage', session.checkStorage);
    session.checkStorage();
    return () => window.removeEventListener('storage', session.checkStorage);
  }, [session]);

  useEffect(() => {
    if (!view.unsaved) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [view.unsaved]);

  const activeProfile = getActiveProfile(state);

  const createProfile = useCallback((draft: Partial<ProfileDraft>) => {
    edit((prev) => createProfileInState(prev, draft));
  }, [edit]);

  const updateProfile = useCallback((profileId: string, patch: Partial<ProfileDraft>) => {
    edit((prev) => updateProfileInState(prev, profileId, patch));
  }, [edit]);

  const duplicateProfile = useCallback((profileId: string) => {
    edit((prev) => duplicateProfileInState(prev, profileId));
  }, [edit]);

  const deleteProfile = useCallback((profileId: string) => {
    edit((prev) => deleteProfileInState(prev, profileId));
  }, [edit]);

  const setActiveProfile = useCallback((profileId: string) => {
    edit((prev) => setActiveProfileInState(prev, profileId));
  }, [edit]);

  const setGlobalSpoilerMode = useCallback((mode: SpoilerLevel) => {
    edit((prev) => setGlobalSpoilerModeInState(prev, mode));
  }, [edit]);

  const setEntryStatus = useCallback(
    (entryId: string, status: EntryStatus) => {
      const isAch = achievementIds.has(entryId);
      edit((prev) => setEntryStatusInState(prev, entryId, status, isAch));
    },
    [achievementIds, edit],
  );

  const toggleEntryDone = useCallback(
    (entryId: string) => {
      const isAch = achievementIds.has(entryId);
      edit((prev) => toggleEntryDoneInState(prev, entryId, isAch));
    },
    [achievementIds, edit],
  );

  const toggleAccountAchievement = useCallback((entryId: string, unlocked?: boolean) => {
    edit((prev) => toggleAccountAchievementInState(prev, entryId, unlocked));
  }, [edit]);

  const setEntryNote = useCallback((entryId: string, note: string) => {
    edit((prev) => setEntryNoteInState(prev, entryId, note));
  }, [edit]);

  const setEntryRevealed = useCallback((entryId: string, level: SpoilerLevel) => {
    edit((prev) => setEntryRevealedInState(prev, entryId, level));
  }, [edit]);

  const toggleTacticianStep = useCallback((stepId: string) => {
    edit((prev) => toggleTacticianStepInState(prev, prev.activeProfileId, stepId));
  }, [edit]);

  const setTacticianSteps = useCallback((stepIds: string[], done: boolean) => {
    edit((prev) => setTacticianStepsInState(prev, prev.activeProfileId, stepIds, done));
  }, [edit]);

  const resetTacticianProgress = useCallback((stepIds?: string[]) => {
    edit((prev) => resetTacticianProgressInState(prev, prev.activeProfileId, stepIds));
  }, [edit]);

  const exportJson = useCallback(() => exportGrimoireStateJson(state), [state]);

  const importJson = useCallback(
    (rawJson: string): ImportResult => session.importJson(state, rawJson),
    [state, session],
  );

  return {
    state,
    storageIssue: view.issue,
    unsaved: view.unsaved,
    resolveStorageIssue: (choice: Parameters<typeof session.resolve>[1]) => session.resolve(view, choice),
    applySaveSync: session.applySaveSync,
    canUndoSaveSync: view.canUndo,
    undoSaveSync: () => session.undoSaveSync(state),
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
