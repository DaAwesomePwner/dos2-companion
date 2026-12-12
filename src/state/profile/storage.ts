import type { GrimoireAccountState } from '../../types/grimoire';
import { createInitialState } from './model';
import { validateAccountState } from './backup';

export const STORAGE_KEY = 'dos2-grimoire-v1';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function resolveStorage(storage?: StorageLike | null): StorageLike | null {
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

export function saveGrimoireState(
  state: GrimoireAccountState,
  storage?: StorageLike | null,
): boolean {
  const store = resolveStorage(storage);
  if (!store) return false;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
