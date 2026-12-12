import type { GrimoireAccountState } from '../../types/grimoire';
import { undoTarget } from './sync';

export const STORAGE_KEY = 'dos2-grimoire-v1';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export const BACKUP_KEY = STORAGE_KEY + '-last-good';
export const UNDO_KEY = STORAGE_KEY + '-undo';

export interface Disk {
  primary: string | null;
  backup: string | null;
  undo: string | null;
}

export function readDisk(storage: StorageLike | null): Disk | null {
  if (!storage) return null;
  try {
    return {
      primary: storage.getItem(STORAGE_KEY),
      backup: storage.getItem(BACKUP_KEY),
      undo: storage.getItem(UNDO_KEY),
    };
  } catch {
    return null;
  }
}

export function matches(a: Disk | null, b: Disk | null) {
  return a?.primary === b?.primary && a?.backup === b?.backup && a?.undo === b?.undo;
}

type WriteResult =
  | { kind: 'saved' | 'backup'; disk: Disk }
  | { kind: 'failed' | 'snapshot' | 'conflict'; disk: Disk | null };

/**
 * The primary key is the commit point. Storage events can arrive late, so compare the
 * actual bytes before each write and verify afterwards. localStorage has no atomic
 * compare-and-set: truly simultaneous writes in two tabs can still race.
 */
export function writeDisk(
  storage: StorageLike,
  expected: Disk,
  state: GrimoireAccountState,
  snapshot?: string,
): WriteResult {
  const primary = JSON.stringify(state);
  let disk = expected;
  function write(key: string, field: keyof Disk, value: string | null): boolean {
    if (!matches(readDisk(storage), disk)) return false;
    if (disk[field] === value) return true;
    try {
      if (value === null && storage.removeItem) storage.removeItem(key);
      else storage.setItem(key, value ?? '');
    } catch {
      return false;
    }
    disk = { ...disk, [field]: value === null && !storage.removeItem ? '' : value };
    return matches(readDisk(storage), disk);
  }

  function failure(kind: 'failed' | 'snapshot' | 'backup'): WriteResult {
    const actual = readDisk(storage);
    if (!matches(actual, disk)) return { kind: 'conflict', disk: actual };
    return { kind, disk };
  }

  if (snapshot && !write(UNDO_KEY, 'undo', snapshot)) return failure('snapshot');
  if (!write(STORAGE_KEY, 'primary', primary)) {
    // A failed second sync must not invalidate the preceding undo.
    if (snapshot && disk.primary === expected.primary) write(UNDO_KEY, 'undo', expected.undo);
    return failure('failed');
  }
  if (!write(BACKUP_KEY, 'backup', primary)) return failure('backup');
  if (disk.undo && !state.profiles.some((profile) => undoTarget(disk.undo, profile))) {
    if (!write(UNDO_KEY, 'undo', null)) return failure('backup');
  }
  return { kind: 'saved', disk };
}
