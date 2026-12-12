import type { SaveProfile } from '../../types/grimoire';
import type { SaveResult, SaveSyncApplyPayload } from '../../state/profileStore';
import {
  findLatestSaveInFolder, loadLinkedFolderHandle, pickSaveFolder, rememberFolder,
  supportsSaveFolderSync, type DirectoryHandleLike,
} from '../folderSync';
import { computeSaveSyncPlan } from '../grimoireMapper';
import { parseDos2SaveFile } from '../parseSave';
import { pickSaveFile } from './pickFile';
import { buildPayload, changeChoice, createPreview, type Choice, type Preview } from './selection';

export interface SyncOptions {
  activeProfile: SaveProfile;
  allEntries: Parameters<typeof computeSaveSyncPlan>[2];
  onApplySync: (payload: SaveSyncApplyPayload) => SaveResult;
}

interface View {
  busy?: string;
  error?: string;
  preview?: Preview;
  folder?: DirectoryHandleLike | null;
  folderWarning?: string;
}

export type SaveSource = { kind: 'file' | 'folder' | 'rescan' } | { kind: 'drop'; file?: File };

async function loadSteps() {
  try {
    return (await import('../../data/tactician')).TACTICIAN_STEPS;
  } catch {
    throw new Error('Could not load Tactician steps. Continue without them or reload to try again.');
  }
}

/** One dialog and one immutable profile revision. Each request owns its entire
 * pipeline, starting before the user has even chosen a file or directory. */
export function createSyncSession({ activeProfile, allEntries, onApplySync }: SyncOptions) {
  let view: View = {};
  const listeners = new Set<() => void>();
  let current: AbortController | undefined;
  let closed = false;
  let linkVersion = 0;

  function update(patch: Partial<View>) {
    view = { ...view, ...patch };
    listeners.forEach((listener) => listener());
  }

  function cancel() {
    current?.abort();
    current = undefined;
    update({ busy: undefined, preview: undefined, error: undefined });
  }

  // Remembering a confirmed link is independent of subsequent manual file
  // imports. Only another link operation or disposal can supersede it.
  async function link(folder?: DirectoryHandleLike | null) {
    const version = ++linkVersion;
    const previous = view.folder;
    if (folder !== undefined) update({ folder, folderWarning: undefined });
    try {
      const restored = folder === undefined ? await loadLinkedFolderHandle() : await rememberFolder(folder);
      if (version === linkVersion && folder === undefined) update({ folder: restored });
    } catch {
      if (version !== linkVersion) return;
      if (folder === null) {
        update({ folder: previous, folderWarning: 'Could not forget this folder. Try unlinking again.' });
      } else {
        update({ folderWarning: 'Folder storage unavailable. Links may not persist. You can still choose a file.' });
      }
    }
  }

  function mount() {
    closed = false;
    if (supportsSaveFolderSync()) void link();
    return () => {
      closed = true;
      linkVersion++;
      current?.abort();
      view = {};
    };
  }

  async function read(source: SaveSource, signal: AbortSignal) {
    let file: File | null | undefined;
    let path: string | undefined;
    if (source.kind === 'folder' || source.kind === 'rescan') {
      const folder = source.kind === 'folder' ? await pickSaveFolder() : view.folder;
      signal.throwIfAborted();
      if (!folder) return;
      if (source.kind === 'folder') void link(folder);
      update({ busy: 'Looking for the latest save in ' + folder.name + '…' });
      const latest = await findLatestSaveInFolder(folder, signal);
      if (!latest) throw new Error('No .lsv files found. Try Savegames/Story or choose a file.');
      file = latest.file;
      path = latest.relativePath;
    } else if (source.kind === 'drop') {
      file = source.file;
      if (!file) throw new Error('Drop one .lsv file at a time.');
    } else {
      file = await pickSaveFile(signal);
      if (!file) return;
    }
    signal.throwIfAborted();
    if (!/\.lsv$/i.test(file.name)) throw new Error('Choose a DOS2:DE .lsv save file.');
    update({ busy: 'Reading ' + file.name + ' locally…' });
    const save = await parseDos2SaveFile(file, { signal });
    signal.throwIfAborted();
    return createPreview(computeSaveSyncPlan(save, activeProfile, allEntries), path ?? file.name);
  }

  async function request(source: SaveSource | 'steps', preview?: Preview) {
    if (closed || (source === 'steps' && (!preview || view.preview !== preview || view.busy))) return;
    current?.abort();
    current = new AbortController();
    const { signal } = current;
    const busy = source === 'steps' ? 'Loading Tactician steps…' : 'Choosing a save…';
    update({ busy, error: undefined, preview: source === 'steps' ? preview : undefined });
    try {
      const next = source === 'steps'
        ? { ...preview!, steps: await loadSteps() }
        : await read(source, signal);
      if (!signal.aborted) update({ preview: next });
    } catch (error) {
      if (!signal.aborted && !(error instanceof DOMException && error.name === 'AbortError')) {
        update({ error: error instanceof Error ? error.message : 'Could not open this save.' });
      }
    } finally {
      if (!signal.aborted) update({ busy: undefined });
    }
  }

  function choose(preview: Preview, choice: Choice) {
    if (closed || view.busy || preview !== view.preview) return;
    update({ preview: changeChoice(preview, choice) });
  }

  // All async work (including the optional guide chunk) finishes before
  // review. Consume this exact selection synchronously before calling the store.
  function apply(preview: Preview) {
    if (closed || view.busy || preview !== view.preview) return;
    update({ busy: 'Applying…', error: undefined });
    try {
      const result = onApplySync(buildPayload(preview, new Date().toISOString()));
      if (result.ok) {
        update({ preview: undefined, busy: undefined });
        return result;
      }
      update({ error: result.error, busy: undefined });
    } catch (error) {
      update({ error: error instanceof Error ? error.message : 'Could not apply this save.', busy: undefined });
    }
  }

  return {
    mount, cancel, request, choose, apply,
    unlink() {
      if (closed) return;
      cancel();
      void link(null);
    },
    getSnapshot: () => view,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
  };
}
