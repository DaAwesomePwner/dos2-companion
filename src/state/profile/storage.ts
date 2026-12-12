import type { GrimoireAccountState } from '../../types/grimoire';
import { createInitialState } from './model';
import { validateAccountState } from './backup';
import { readDisk, STORAGE_KEY, writeDisk, type StorageLike } from './persistence';

export { STORAGE_KEY, type StorageLike };

export function resolveStorage(storage?: StorageLike | null): StorageLike | null {
  if (storage !== undefined) return storage;
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export type LoadResult =
  | { status: 'loaded'; state: GrimoireAccountState }
  | { status: 'empty' }
  | { status: 'unavailable' }
  | { status: 'invalid'; raw: string; error: string };

export function readGrimoireState(
  storage?: StorageLike | null,
  achievementIds?: ReadonlySet<string>,
): LoadResult {
  const store = resolveStorage(storage);
  if (!store) return { status: 'unavailable' };

  let raw: string | null;
  try {
    raw = store.getItem(STORAGE_KEY);
  } catch {
    return { status: 'unavailable' };
  }
  return decodeGrimoireState(raw, achievementIds);
}

export function decodeGrimoireState(
  raw: string | null,
  achievementIds?: ReadonlySet<string>,
): Exclude<LoadResult, { status: 'unavailable' }> {
  if (raw === null) return { status: 'empty' };

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { status: 'invalid', raw, error: 'Stored profile data is not valid JSON.' };
  }
  const result = validateAccountState(parsed, achievementIds);
  return result.ok
    ? { status: 'loaded', state: result.state }
    : { status: 'invalid', raw, error: result.error };
}

export function loadGrimoireState(storage?: StorageLike | null): GrimoireAccountState {
  const result = readGrimoireState(storage);
  return result.status === 'loaded' ? result.state : createInitialState();
}

/** One-off save. Interactive callers use createProfileSession to retain their read baseline. */
export function saveGrimoireState(
  state: GrimoireAccountState,
  storage?: StorageLike | null,
): boolean {
  const store = resolveStorage(storage);
  const disk = readDisk(store);
  if (!store || !disk) return false;
  const current = decodeGrimoireState(disk.primary);
  if (current.status === 'invalid' || (current.status === 'empty' && disk.backup !== null)) return false;
  try {
    return writeDisk(store, disk, state).kind === 'saved';
  } catch {
    return false;
  }
}
