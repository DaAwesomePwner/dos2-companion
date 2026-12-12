import { describe, expect, it, vi } from 'vitest';
import { BACKUP_KEY } from '../profile/persistence';
import { createProfileSession } from '../profile/session';
import {
  createInitialState, getActiveProfile, saveGrimoireState, setEntryNoteInState, STORAGE_KEY,
} from '../profileStore';

const data = JSON.stringify(createInitialState());
const edit = (text: string) => (state: ReturnType<typeof createInitialState>) =>
  setEntryNoteInState(state, 'quest', text);

function browser(primary?: string, backup?: string) {
  const values = new Map<string, string>();
  if (primary !== undefined) values.set(STORAGE_KEY, primary);
  if (backup !== undefined) values.set(BACKUP_KEY, backup);
  const storage = {
    accessible: true,
    fail: '',
    getItem: (key: string) => values.get(key) ?? null,
    setItem: vi.fn((key: string, value: string) => {
      if (key === storage.fail) throw Error('quota');
      values.set(key, value);
    }),
  };
  const open = () => createProfileSession(new Set(), () => storage.accessible ? storage : null);
  return { values, storage, open };
}

describe('recovery and saved copies', () => {
  it('also protects unreadable data and mirrors valid writes in the standalone save API', () => {
    const { storage, values } = browser('{');
    expect(saveGrimoireState(createInitialState(), storage)).toBe(false);
    expect(storage.setItem).not.toHaveBeenCalled();
    values.clear();
    expect(saveGrimoireState(createInitialState(), storage)).toBe(true);
    expect(values.get(BACKUP_KEY)).toBe(values.get(STORAGE_KEY));
  });

  it.each([undefined, data])('mounting twice never writes, and edits refresh both copies', (raw) => {
    const { open, storage, values } = browser(raw);
    open().checkStorage();
    const tab = open();
    tab.checkStorage();
    expect(storage.setItem).not.toHaveBeenCalled();
    tab.edit(edit('first'));
    tab.edit(edit('second'));
    expect(values.get(STORAGE_KEY)).toEqual(JSON.stringify(tab.getSnapshot().state));
    expect(values.get(BACKUP_KEY)).toEqual(values.get(STORAGE_KEY));
    expect(storage.setItem).toHaveBeenCalledTimes(4);
  });

  it.each(['{', '', '{"version":99}', undefined])('protects %j until explicit recovery', (raw) => {
    const { open, values, storage } = browser(raw, data);
    const tab = open();
    tab.edit(edit('export this first'));
    const view = tab.getSnapshot();
    expect(view.unsaved).toBe(true);
    expect(view.issue?.raw).toBe(raw);
    expect(getActiveProfile(view.state).notes.quest).toBe('export this first');
    expect(tab.importJson(view.state, data).ok).toBe(false);
    tab.resolve(view, 'retry');
    expect(storage.setItem).not.toHaveBeenCalled();
    tab.resolve(view, 'restore');
    expect(tab.getSnapshot()).toMatchObject({ state: JSON.parse(data), issue: null, unsaved: false });
    expect(values.get(STORAGE_KEY)).toBe(data);
  });

  it('refuses an invalid recovery copy and requires another confirmation after a failed replacement', () => {
    const { open, values, storage } = browser('{', '{"profiles":[{"name":"valid"},null]}');
    const tab = open();
    tab.resolve(tab.getSnapshot(), 'restore');
    expect(storage.setItem).not.toHaveBeenCalled();
    storage.fail = STORAGE_KEY;
    tab.resolve(tab.getSnapshot(), 'replace');
    storage.fail = '';
    tab.resolve(tab.getSnapshot(), 'retry');
    expect(values.get(STORAGE_KEY)).toBe('{');
    tab.resolve(tab.getSnapshot(), 'replace');
    expect(values.get(STORAGE_KEY)).toBe(JSON.stringify(tab.getSnapshot().state));
    expect(tab.getSnapshot().issue).toBeNull();
  });

  it('does not bless unseen profiles when storage access returns', () => {
    const { open, storage } = browser(data);
    storage.accessible = false;
    const tab = open();
    tab.edit(edit('keep me'));
    expect(tab.getSnapshot().issue?.kind).toBe('unavailable');
    storage.accessible = true;
    tab.resolve(tab.getSnapshot(), 'retry');
    expect(tab.getSnapshot().issue?.kind).toBe('conflict');
    expect(getActiveProfile(tab.getSnapshot().state).notes.quest).toBe('keep me');
    expect(storage.setItem).not.toHaveBeenCalled();
    tab.resolve(tab.getSnapshot(), 'load');
    expect(tab.getSnapshot().state).toEqual(JSON.parse(data));
  });

  it('keeps failed edits for export and retries the latest local version', () => {
    const { open, storage, values } = browser(data, data);
    const tab = open();
    storage.fail = STORAGE_KEY;
    tab.edit(edit('1'));
    tab.edit(edit('2'));
    expect(tab.getSnapshot()).toMatchObject({ unsaved: true, issue: { kind: 'failed' } });
    expect(values.get(BACKUP_KEY)).toBe(data);
    storage.fail = '';
    tab.resolve(tab.getSnapshot(), 'retry');
    expect(tab.getSnapshot().issue).toBeNull();
    expect(getActiveProfile(open().getSnapshot().state).notes.quest).toBe('2');
  });

  it('reports a committed import with a failed mirror, then repairs only that copy', () => {
    const { open, storage, values } = browser(data, data);
    const tab = open();
    storage.fail = BACKUP_KEY;
    const result = tab.importJson(tab.getSnapshot().state, '{"name":"Imported","entries":{}}');
    expect(result).toMatchObject({ ok: true, warning: expect.stringMatching(/recovery copy/) });
    expect(tab.getSnapshot()).toMatchObject({ issue: { kind: 'backup' }, unsaved: false });
    expect(values.get(BACKUP_KEY)).toBe(data);
    const reopened = open();
    expect(reopened.getSnapshot().state.profiles).toHaveLength(2);
    storage.fail = '';
    storage.setItem.mockClear();
    reopened.resolve(reopened.getSnapshot(), 'retry');
    expect(storage.setItem).toHaveBeenCalledExactlyOnceWith(BACKUP_KEY, values.get(STORAGE_KEY));
    expect(reopened.getSnapshot().issue).toBeNull();
  });

  it('returns errors for stale and failed imports without applying them', () => {
    const { open, storage, values } = browser();
    const tab = open();
    const { state } = tab.getSnapshot();
    tab.edit(edit('keep me'));
    const next = tab.getSnapshot().state;
    expect(tab.importJson(state, data).ok).toBe(false);
    storage.fail = STORAGE_KEY;
    expect(tab.importJson(next, data).ok).toBe(false);
    expect(tab.getSnapshot().state).toBe(next);
    expect(values.get(STORAGE_KEY)).toBe(JSON.stringify(next));
  });
});

describe('cross-tab conflicts', () => {
  it('retains both versions on a delayed event and rejects stale resolution', () => {
    const { open, values } = browser(data);
    const a = open();
    const b = open();
    a.edit(edit('remote'));
    b.edit(edit('local'));
    const conflict = b.getSnapshot();
    expect(conflict.issue?.kind).toBe('conflict');
    b.checkStorage({ key: STORAGE_KEY });
    expect(b.getSnapshot()).toBe(conflict);
    a.edit(edit('newer'));
    b.resolve(conflict, 'replace');
    expect(values.get(STORAGE_KEY)).toBe(JSON.stringify(a.getSnapshot().state));
    expect(getActiveProfile(b.getSnapshot().state).notes.quest).toBe('local');
    b.resolve(b.getSnapshot(), 'replace');
    expect(values.get(STORAGE_KEY)).toBe(JSON.stringify(conflict.state));
    a.checkStorage({ key: STORAGE_KEY });
    expect(a.getSnapshot().issue?.kind).toBe('conflict');
  });

  it('handles a clear event and blocks retry after a remote write during quota failure', () => {
    const { open, values, storage } = browser(data);
    const tab = open();
    storage.fail = STORAGE_KEY;
    tab.edit(edit('unsaved'));
    values.clear();
    storage.fail = '';
    tab.resolve(tab.getSnapshot(), 'retry');
    expect(tab.getSnapshot().issue?.kind).toBe('conflict');
    expect(values.size).toBe(0);
    tab.resolve(tab.getSnapshot(), 'replace');
    values.clear();
    tab.checkStorage({ key: null });
    expect(tab.getSnapshot().issue?.kind).toBe('conflict');
    tab.edit(edit('still local'));
    expect(values.size).toBe(0);
  });
});
