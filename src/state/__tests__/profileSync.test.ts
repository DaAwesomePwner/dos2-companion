import { describe, expect, it, vi } from 'vitest';
import { BACKUP_KEY, UNDO_KEY } from '../profile/persistence';
import { createProfileSession } from '../profile/session';
import {
  applySaveSyncInState, createInitialState, createProfileInState, getActiveProfile,
  setActiveProfileInState, setEntryNoteInState, STORAGE_KEY, toggleAccountAchievementInState,
  type SaveSyncApplyPayload,
} from '../profileStore';
import type { GrimoireAccountState } from '../../types/grimoire';

function payload(state: GrimoireAccountState): SaveSyncApplyPayload {
  return {
    profileId: state.activeProfileId,
    expectedProfile: getActiveProfile(state),
    completedEntryIds: ['completed', 'skipped', 'earned', '__proto__'],
    missedEntryIds: ['completed', 'done', 'skipped', 'missed', 'constructor'],
    tacticianStepIds: ['new', 'prototype'],
    saveSync: {
      fileName: 'Test.lsv', syncedAt: '2026-12-01', importedAct: 'act3',
      partyXpPercent: 42, partyRequirements: [], activeEntryIds: [],
    },
  };
}

function setup() {
  const state = createProfileInState(createInitialState(), { name: 'Second' });
  const values = new Map([[STORAGE_KEY, JSON.stringify(state)]]);
  const storage = {
    fail: '',
    getItem: (key: string) => values.get(key) ?? null,
    setItem: vi.fn((key: string, value: string) => {
      if (storage.fail === key) throw Error('quota');
      values.set(key, value);
    }),
    removeItem: (key: string) => values.delete(key),
  };
  const open = () => createProfileSession(new Set(['earned']), () => storage);
  const tab = open();
  const before = tab.getSnapshot().state;
  const preview = payload(before);
  return { tab, before, preview, open, values, storage };
}

describe('explicit save sync', () => {
  it('only adds selected progress, ignores wider metadata, and stamps importedAct independently', () => {
    const { before, preview } = setup();
    const profile = getActiveProfile(before);
    profile.entries = { skipped: 'skipped', done: 'done', completed: 'missed' };
    profile.notes = { done: 'manual' };
    profile.revealed = { done: 'hint' };
    profile.tacticianProgress = { existing: true };
    const original = structuredClone(before);
    const meta = { difficulty: 'story', name: 'Injected', scriptExtenderAchievements: true } as const;
    const result = applySaveSyncInState(before, { ...preview, meta });
    if (!result.ok) throw Error(result.error);
    expect(result.state.profiles[0]).toBe(before.profiles[0]);
    expect(result.state.accountAchievements).toEqual({});
    expect(getActiveProfile(result.state)).toEqual({
      ...profile, difficulty: 'story', currentAct: 'act1', updatedAt: expect.any(String),
      entries: { skipped: 'skipped', done: 'done', completed: 'done', earned: 'done', missed: 'missed' },
      tacticianProgress: { existing: true, new: true },
      saveSync: { ...preview.saveSync, saveTimeIso: null },
    });
    expect(before).toEqual(original);
  });

  it('rejects changed profiles even at identical timestamps, switched targets and malformed telemetry', () => {
    const { before, preview } = setup();
    const changed = { ...before, profiles: before.profiles.map((p) => ({ ...p, notes: { e: 'x' } })) };
    expect(applySaveSyncInState(changed, preview).ok).toBe(false);
    expect(applySaveSyncInState(setActiveProfileInState(before, before.profiles[0].id), preview).ok)
      .toBe(false);
    expect(applySaveSyncInState(before, {
      ...preview, saveSync: { ...preview.saveSync, fileName: '' },
    }).ok).toBe(false);
    expect(applySaveSyncInState(before, { ...preview, meta: { loneWolf: true } }).ok).toBe(false);
  });

  it('refuses to apply without a durable snapshot and rejects stale disk contents', () => {
    const { tab, storage, preview, before, values } = setup();
    storage.fail = UNDO_KEY;
    expect(tab.applySaveSync(preview).ok).toBe(false);
    expect(tab.getSnapshot().state).toBe(before);
    expect(storage.setItem).toHaveBeenCalledExactlyOnceWith(UNDO_KEY, expect.any(String));
    storage.fail = '';
    tab.resolve(tab.getSnapshot(), 'retry');
    values.set(STORAGE_KEY, 'external');
    expect(tab.applySaveSync(preview).ok).toBe(false);
    expect(values.get(STORAGE_KEY)).toBe('external');
    expect(values.has(UNDO_KEY)).toBe(false);
  });

  it('keeps undo available after a partial sync and rejects an external edit before undo', () => {
    const { tab, storage, preview, values, open } = setup();
    storage.fail = BACKUP_KEY;
    expect(tab.applySaveSync(preview)).toMatchObject({ ok: true, warning: expect.any(String) });
    expect(tab.getSnapshot().canUndo).toBe(true);
    expect(open().getSnapshot().canUndo).toBe(true);
    values.set(STORAGE_KEY, 'external');
    expect(tab.undoSaveSync(tab.getSnapshot().state).ok).toBe(false);
    expect(values.get(STORAGE_KEY)).toBe('external');
  });

  it('restores the previous undo if the next primary write fails', () => {
    const { tab, storage, preview, values, open } = setup();
    expect(tab.applySaveSync(preview).ok).toBe(true);
    const previous = values.get(UNDO_KEY);
    const second = payload(tab.getSnapshot().state);
    second.completedEntryIds = ['another'];
    storage.fail = STORAGE_KEY;
    expect(tab.applySaveSync(second).ok).toBe(false);
    expect(values.get(UNDO_KEY)).toEqual(previous);
    expect(open().getSnapshot().canUndo).toBe(true);
  });

  it('undo survives reload, remains profile bound and preserves other edits', () => {
    const { tab, preview, before, open, values } = setup();
    expect(tab.applySaveSync(preview).ok).toBe(true);
    const next = open();
    const synced = next.getSnapshot().state;
    expect(next.getSnapshot().canUndo).toBe(true);
    next.edit((s) => setActiveProfileInState(s, s.profiles[0].id));
    expect(next.getSnapshot().canUndo).toBe(false);
    expect(next.undoSaveSync(next.getSnapshot().state).ok).toBe(false);
    next.edit((s) => setEntryNoteInState(s, 'q', 'other'));
    next.edit((s) => toggleAccountAchievementInState(s, 'manual'));
    next.edit((s) => setActiveProfileInState(s, before.activeProfileId));
    expect(next.undoSaveSync(synced).ok).toBe(false);
    expect(next.undoSaveSync(next.getSnapshot().state).ok).toBe(true);
    const restored = open().getSnapshot();
    expect(restored.canUndo).toBe(false);
    expect(values.has(UNDO_KEY)).toBe(false);
    expect(getActiveProfile(restored.state)).toEqual(getActiveProfile(before));
    expect(restored.state.profiles[0].notes).toEqual({ q: 'other' });
    expect(restored.state.accountAchievements).toEqual({ manual: true });
  });

  it('does not discard later same-profile edits or offer a corrupt undo', () => {
    const { tab, preview, values, open } = setup();
    expect(tab.applySaveSync(preview).ok).toBe(true);
    const raw = values.get(UNDO_KEY)!;
    for (const invalid of ['{', '{}', JSON.stringify({ ...JSON.parse(raw), before: { name: 'x' } })]) {
      values.set(UNDO_KEY, invalid);
      const broken = open();
      expect(broken.getSnapshot().canUndo).toBe(false);
      expect(broken.undoSaveSync(broken.getSnapshot().state).ok).toBe(false);
    }
    values.set(UNDO_KEY, raw);
    tab.edit((s) => setEntryNoteInState(s, 'e', 'later'));
    expect(tab.undoSaveSync(tab.getSnapshot().state).ok).toBe(false);
    expect(getActiveProfile(open().getSnapshot().state).notes.e).toBe('later');
  });
});
