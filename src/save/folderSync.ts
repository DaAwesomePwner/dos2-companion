const DB_NAME = 'dos2-grimoire-save-sync';
const DB_VERSION = 1;
const STORE_NAME = 'handles';
const FOLDER_KEY = 'story-save-folder';

export interface DirectoryHandleLike {
  name: string;
  kind: 'directory';
  queryPermission?: (opts: { mode: 'read' }) => Promise<'granted' | 'denied' | 'prompt'>;
  requestPermission?: (opts: { mode: 'read' }) => Promise<'granted' | 'denied' | 'prompt'>;
  values(): AsyncIterable<FileSystemHandleLike>;
}

export interface FileHandleLike {
  name: string;
  kind: 'file';
  getFile(): Promise<File>;
}

export type FileSystemHandleLike = DirectoryHandleLike | FileHandleLike;

declare global {
  interface Window {
    showDirectoryPicker?: (options?: {
      id?: string;
      mode?: 'read';
      startIn?: string;
    }) => Promise<DirectoryHandleLike>;
  }
}

export function supportsSaveFolderSync(): boolean {
  return typeof window !== 'undefined' && typeof window.showDirectoryPicker === 'function';
}

export function pickSaveFolder() {
  if (!window.showDirectoryPicker) throw new Error('Choose a single .lsv file in this browser.');
  return window.showDirectoryPicker({ id: 'dos2-story-saves', mode: 'read', startIn: 'documents' });
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    let blocked = false;
    request.onblocked = () => {
      blocked = true;
      reject(new Error('Folder storage is blocked.'));
    };
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME);
    request.onsuccess = () => blocked ? request.result.close() : resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Serialize remembered links across rapid changes and dialog reopens. The
// transaction must commit before a subsequent restore can read the new link.
let pending = Promise.resolve();

async function transact(handle?: DirectoryHandleLike | null): Promise<DirectoryHandleLike | null> {
  const db = await openDb();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, handle === undefined ? 'readonly' : 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const read = handle === undefined ? store.get(FOLDER_KEY) : null;
      if (handle === null) store.delete(FOLDER_KEY);
      else if (handle) store.put(handle, FOLDER_KEY);
      tx.oncomplete = () => resolve(read?.result ?? null);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export function rememberFolder(handle: DirectoryHandleLike | null) {
  const result = pending.then(() => transact(handle));
  pending = result.then(() => {}, () => {});
  return result;
}

export function loadLinkedFolderHandle() {
  return pending.then(() => transact());
}

export async function findLatestSaveInFolder(handle: DirectoryHandleLike, signal: AbortSignal) {
  signal.throwIfAborted();
  let permission = await handle.queryPermission?.({ mode: 'read' });
  signal.throwIfAborted();
  if (permission !== 'granted' && handle.requestPermission) {
    permission = await handle.requestPermission({ mode: 'read' });
    signal.throwIfAborted();
  }
  if (permission && permission !== 'granted') {
    throw new Error('Read permission denied. Relink the folder or choose a single .lsv file.');
  }

  type Source = { file: File; relativePath: string };
  async function scan(dir: DirectoryHandleLike, path: string, depth: number): Promise<Source | null> {
    let newest: Source | null = null;
    for await (const entry of dir.values()) {
      signal.throwIfAborted();
      const relativePath = path + '/' + entry.name;
      let source: Source | null = null;
      if (entry.kind === 'directory' && depth < 2) {
        source = await scan(entry, relativePath, depth + 1);
      } else if (entry.kind === 'file' && /\.lsv$/i.test(entry.name)) {
        source = { file: await entry.getFile(), relativePath };
      }
      signal.throwIfAborted();
      if (source && (!newest || source.file.lastModified > newest.file.lastModified ||
          (source.file.lastModified === newest.file.lastModified && source.relativePath < newest.relativePath))) {
        newest = source;
      }
    }
    return newest;
  }
  return scan(handle, handle.name, 0);
}
