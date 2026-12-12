import type { GrimoireAccountState } from '../../types/grimoire';
import type { Disk } from './persistence';
import { decodeGrimoireState } from './storage';

export const messages = {
  unavailable: 'Browser storage is unavailable. Allow site storage, then retry.',
  invalid: 'Stored profiles could not be opened.',
  missing: 'The main save is missing. A recovery copy is still in this browser.',
  conflict: 'Browser data changed or was cleared in another tab. Choose which copy to keep.',
  failed: 'Could not write to browser storage. Free up space, then retry.',
  snapshot: 'Could not save the undo copy. Sync was cancelled. Free up space, then retry.',
  backup: 'Profiles are saved, but the recovery copy needs attention. Free up space, then retry.',
};

export type Problem = keyof typeof messages;
export interface StorageIssue {
  kind: Problem;
  message: string;
  raw?: string;
  backupRaw?: string;
  stored?: GrimoireAccountState;
  recovery?: GrimoireAccountState;
  canReplace: boolean;
}

export function storageIssue(
  kind: Problem,
  disk: Disk | null,
  ids: ReadonlySet<string>,
): StorageIssue {
  const stored = decodeGrimoireState(disk?.primary ?? null, ids);
  const backup = decodeGrimoireState(disk?.backup ?? null, ids);
  const canReplace = kind === 'invalid' || kind === 'conflict' || kind === 'missing';
  const message = stored.status === 'invalid' ? messages[kind] + ' ' + stored.error : messages[kind];
  return {
    kind,
    message,
    canReplace,
    raw: disk?.primary ?? undefined,
    backupRaw: disk?.backup ?? undefined,
    stored: stored.status === 'loaded' ? stored.state : undefined,
    recovery: backup.status === 'loaded' ? backup.state : undefined,
  };
}

export function openDisk(disk: Disk | null, ids: ReadonlySet<string>) {
  const stored = decodeGrimoireState(disk?.primary ?? null, ids);
  let problem: Problem | undefined;
  if (!disk) problem = 'unavailable';
  else if (stored.status === 'invalid') problem = 'invalid';
  else if (stored.status === 'empty' && disk.backup !== null) problem = 'missing';
  else if (disk.backup !== null && disk.backup !== disk.primary) problem = 'backup';
  return {
    state: stored.status === 'loaded' ? stored.state : undefined,
    issue: problem ? storageIssue(problem, disk, ids) : null,
  };
}
