import { expect, it, vi } from 'vitest';
import { ALL_ENTRIES } from '../../data';
import { createProfileSession } from '../../state/profile/session';
import { getActiveProfile, setEntryNoteInState } from '../../state/profileStore';
import { createSyncSession } from '../sync/session';
import { buildSave } from './fixtures/save';

vi.mock('../../data/tactician', () => { throw Error('Chunk unavailable'); });

function setup() {
  const disk = new Map<string, string>();
  const store = createProfileSession(new Set(), () => ({
    getItem: (key) => disk.get(key) ?? null,
    setItem: (key, value) => { disk.set(key, value); },
    removeItem: (key) => { disk.delete(key); },
  }));
  const activeProfile = getActiveProfile(store.getSnapshot().state);
  const session = createSyncSession({ activeProfile, allEntries: ALL_ENTRIES, onApplySync: store.applySaveSync });
  const file = new File([buildSave()], 'Synthetic.lsv');
  const close = session.mount();
  return { session, file, store, activeProfile, close };
}

it('parses a synthetic file and preserves review and undo when guide loading fails', async () => {
  const { session, file, store, activeProfile, close } = setup();
  await session.request({ kind: 'drop', file });
  const preview = session.getSnapshot().preview!;
  expect(preview.plan.expectedProfile).toBe(activeProfile);
  const steps = session.request('steps', preview);
  expect(session.apply(preview)).toBeUndefined();
  await steps;
  expect(session.getSnapshot().error).toMatch(/Tactician steps/);
  expect(session.getSnapshot().preview).toBe(preview);
  expect(session.apply(preview)?.ok).toBe(true);
  close();

  const { state, canUndo } = store.getSnapshot();
  const synced = getActiveProfile(state);
  expect(synced.entries['sk-a1-bless']).toBe('done');
  expect(synced.entries['q-a1-the-escape']).toBeUndefined();
  expect(synced.saveSync).toMatchObject({ importedAct: 'act2', fileName: 'Synthetic.lsv' });
  expect(synced.currentAct).toBe(activeProfile.currentAct);
  expect(canUndo).toBe(true);
  expect(store.undoSaveSync(state).ok).toBe(true);
  expect(getActiveProfile(store.getSnapshot().state)).toEqual(activeProfile);
});

it('refuses to target a new profile revision even before the UI commits the change', async () => {
  const { session, file, store, close } = setup();
  const reading = session.request({ kind: 'drop', file });
  store.edit((state) => setEntryNoteInState(state, 'sk-a1-bless', 'Manual edit'));
  await reading;
  expect(session.apply(session.getSnapshot().preview!)).toBeUndefined();
  expect(session.getSnapshot().error).toMatch(/profile changed/);
  expect(getActiveProfile(store.getSnapshot().state).saveSync).toBeUndefined();
  close();
});
