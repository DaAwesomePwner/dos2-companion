import type { GrimoireAccountState } from '../../types/grimoire';
import { importGrimoireStateJson, type ImportResult } from './backup';
import { createInitialState } from './model';
import { BACKUP_KEY, matches, readDisk, UNDO_KEY, writeDisk, type Disk } from './persistence';
import { getActiveProfile } from './profiles';
import { messages, openDisk, storageIssue, type StorageIssue } from './recovery';
import { resolveStorage, STORAGE_KEY } from './storage';
import {
  applySaveSyncInState, createUndoSnapshot, undoTarget, type SaveResult, type SaveSyncApplyPayload,
} from './sync';

interface View {
  state: GrimoireAccountState;
  issue: StorageIssue | null;
  unsaved: boolean;
  canUndo: boolean;
}

const stale = { ok: false, error: 'This preview is out of date. Preview the backup again.' } as const;

/** Synchronous transactions outside React renders, state updaters and mount effects. */
export function createProfileSession(ids: ReadonlySet<string>, storage = resolveStorage) {
  let disk = readDisk(storage());
  const initial = openDisk(disk, ids);
  const listeners = new Set<() => void>();
  let view = snapshot(initial.state ?? createInitialState(), initial.issue, false);

  function snapshot(state: GrimoireAccountState, issue: StorageIssue | null, unsaved: boolean): View {
    return {
      state, issue, unsaved,
      canUndo: (!issue || issue.kind === 'backup') &&
        !!undoTarget(disk?.undo ?? null, getActiveProfile(state)),
    };
  }

  function publish(state: GrimoireAccountState, issue: StorageIssue | null, unsaved = false) {
    view = snapshot(state, issue, unsaved);
    listeners.forEach((listener) => listener());
  }

  function conflict(actual: Disk | null, state = view.state, unsaved = view.unsaved): SaveResult {
    // Retain the previous baseline while access is denied so Retry cannot bless a later edit.
    if (actual) disk = actual;
    const issue = !actual && view.issue?.canReplace
      ? { ...view.issue, message: messages.unavailable + ' ' + messages[view.issue.kind] }
      : storageIssue(actual ? 'conflict' : 'unavailable', actual, ids);
    publish(state, issue, unsaved);
    return { ok: false, error: issue.message };
  }

  function commit(next: GrimoireAccountState, localEdit = false, undo?: string): SaveResult {
    const pending = localEdit ? next : view.state;
    const unsaved = localEdit || view.unsaved;
    const store = storage();
    if (!store || !disk) return conflict(null, pending, unsaved);
    const result = writeDisk(store, disk, next, undo);
    if (result.kind === 'conflict') return conflict(result.disk, pending, unsaved);
    disk = result.disk;
    if (result.kind === 'failed' || result.kind === 'snapshot') {
      const issue = view.issue?.canReplace
        ? { ...view.issue, message: messages.failed + ' ' + messages[view.issue.kind] }
        : storageIssue(result.kind, disk, ids);
      publish(pending, issue, unsaved);
      return { ok: false, error: issue.message };
    }
    const issue = result.kind === 'backup' ? storageIssue('backup', disk, ids) : null;
    publish(next, issue);
    return { ok: true, state: next, warning: issue?.message };
  }

  function edit(update: (state: GrimoireAccountState) => GrimoireAccountState) {
    const next = update(view.state);
    if (next === view.state) return;
    if (view.issue && view.issue.kind !== 'backup') publish(next, view.issue, true);
    else commit(next, true);
  }

  function importJson(expected: GrimoireAccountState, raw: string): ImportResult {
    if (expected !== view.state) return stale;
    if (view.issue) return { ok: false, error: view.issue.message };
    const parsed = importGrimoireStateJson(expected, raw, ids);
    if (!parsed.ok) return parsed;
    const result = commit(parsed.state);
    return result.ok ? { ...parsed, warning: result.warning } : result;
  }

  function applySaveSync(payload: SaveSyncApplyPayload): SaveResult {
    if (view.issue) return { ok: false, error: view.issue.message };
    const result = applySaveSyncInState(view.state, payload);
    if (!result.ok) return result;
    const after = getActiveProfile(result.state);
    const undo = createUndoSnapshot(payload.expectedProfile, after);
    if (!undoTarget(undo, after)) {
      return { ok: false, error: 'Cannot safely restore this profile from an undo copy.' };
    }
    return commit(result.state, false, undo);
  }

  function undoSaveSync(expected: GrimoireAccountState): SaveResult {
    const profile = getActiveProfile(view.state);
    const target = undoTarget(disk?.undo ?? null, profile);
    if (expected !== view.state || !view.canUndo || !target) {
      return { ok: false, error: 'This sync can no longer be undone safely.' };
    }
    return commit({ ...expected, profiles: expected.profiles.map((p) => p === profile ? target : p) });
  }

  function resolve(expected: View, choice: 'load' | 'restore' | 'replace' | 'retry') {
    if (view !== expected || !view.issue) return;
    const actual = readDisk(storage());
    if (!disk && actual && Object.values(actual).every((item) => item === null)) disk = actual;
    if (!actual || !matches(actual, disk)) return conflict(actual);
    const { issue, state, unsaved } = view;
    if (choice === 'load' && issue.stored) {
      publish(issue.stored, openDisk(actual, ids).issue);
    } else if (choice === 'restore' && issue.recovery) {
      return commit(issue.recovery);
    } else if (choice === 'replace' && issue.canReplace) {
      return commit(state);
    } else if (choice === 'retry' && !issue.canReplace) {
      const reopened = openDisk(actual, ids);
      if (reopened.issue && reopened.issue.kind !== 'backup') {
        publish(state, reopened.issue, unsaved);
      } else if (unsaved || reopened.issue || issue.kind === 'backup') {
        return commit(state, unsaved);
      } else {
        publish(state, null);
      }
    }
  }

  function checkStorage(event?: Pick<StorageEvent, 'key'>) {
    if (event?.key && ![STORAGE_KEY, BACKUP_KEY, UNDO_KEY].includes(event.key)) return;
    const actual = readDisk(storage());
    if (!matches(actual, disk)) conflict(actual);
  }

  return {
    getSnapshot: () => view,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    edit, importJson, applySaveSync, undoSaveSync, resolve, checkStorage,
  };
}
