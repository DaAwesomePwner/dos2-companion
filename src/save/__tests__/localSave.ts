import { ACHIEVEMENT_IDS, CATALOG } from '../../data/catalog';
import { createProfileSession } from '../../state/profile/session';
import { getActiveProfile } from '../../state/profile/profiles';
import { createSyncSession } from '../sync/session';

export { MAX_SAVE_BYTES } from '../parser/limits';
export { exportGrimoireStateJson } from '../../state/profile/backup';

// Each test or local check gets its own disk. Reload through the normal
// deserializer, without touching browser storage or saving a file name.
export function memoryProfiles() {
  const disk = new Map<string, string>();
  const storage = {
    getItem: (key: string) => disk.get(key) ?? null,
    setItem: (key: string, value: string) => { disk.set(key, value); },
    removeItem: (key: string) => { disk.delete(key); },
  };
  const reload = () => createProfileSession(ACHIEVEMENT_IDS, () => storage);
  return { store: reload(), reload };
}

export async function reviewSave(store: ReturnType<typeof createProfileSession>, bytes: ArrayBuffer) {
  const session = createSyncSession({
    activeProfile: getActiveProfile(store.getSnapshot().state),
    allEntries: CATALOG,
    onApplySync: store.applySaveSync,
  });
  const close = session.mount();
  await session.request({ kind: 'drop', file: new File([bytes], 'Local.lsv') });
  function preview() {
    const view = session.getSnapshot();
    if (!view.preview) throw new Error(view.error ?? 'Missing preview');
    return view.preview;
  }
  return { session, preview, close };
}
