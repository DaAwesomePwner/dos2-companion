import { describe, expect, it, vi } from 'vitest';
import {
  createInitialState,
  duplicateProfileInState,
  exportGrimoireStateJson,
  getActiveProfile,
  importGrimoireStateJson,
  readGrimoireState,
  setEntryStatusInState,
  toggleAccountAchievementInState,
  updateProfileInState,
} from '../profileStore';

const ids = new Set(['earned', 'other']);
const profile = { id: 'p1', name: 'Run', entries: { earned: 'done', quest: 'done' } };

function restore(raw: unknown) {
  return importGrimoireStateJson(createInitialState(), JSON.stringify(raw), ids);
}

function restoredState(raw: unknown) {
  const result = restore(raw);
  if (!result.ok) throw new Error(result.error);
  return result.state;
}

describe('backup validation', () => {
  it.each([0, -1, 1.5, 3, '2', null, false, [], {}])('rejects an explicit version %j', (version) => {
    for (const raw of [{ profiles: [profile], version }, { ...profile, version }]) {
      expect(restore(raw)).toMatchObject({ ok: false, error: expect.stringMatching(/version/i) });
    }
  });

  it.each([null, 12, [], {}, { name: '  ' }])('rejects the whole list for invalid profile %j', (bad) => {
    const raw = JSON.stringify({ version: 2, profiles: [profile, bad, profile] });
    const result = importGrimoireStateJson(createInitialState(), raw);
    expect(result).toMatchObject({ ok: false, error: expect.stringMatching(/profile 2 of 3/i) });
    const storage = { getItem: () => raw, setItem: vi.fn() };
    expect(readGrimoireState(storage)).toMatchObject({ status: 'invalid', raw });
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it('distinguishes missing, inaccessible, corrupt, future and valid stored backups', () => {
    const read = (raw: string | null) => readGrimoireState({ getItem: () => raw, setItem: vi.fn() });
    expect(read(null).status).toBe('empty');
    expect(readGrimoireState(null).status).toBe('unavailable');
    expect(readGrimoireState({
      getItem: () => { throw new Error('unavailable'); },
      setItem: vi.fn(),
    }).status).toBe('unavailable');
    for (const raw of ['', '{', JSON.stringify({ version: 5, profiles: [profile] })]) {
      expect(read(raw)).toMatchObject({ status: 'invalid', raw });
    }
    expect(read(JSON.stringify({ version: 1, profiles: [profile] }))).toMatchObject({
      status: 'loaded',
      state: { version: 2, profiles: [{ ...profile, tacticianProgress: {} }] },
    });
  });

  it('retains all profiles with duplicate ids and chooses a valid active profile', () => {
    const state = restoredState({ profiles: [profile, profile], activeProfileId: 'missing' });
    expect(new Set(state.profiles.map((p) => p.id)).size).toBe(2);
    expect(state.activeProfileId).toBe(profile.id);
  });
});

describe('account achievement choices', () => {
  it('keeps an explicit uncheck after exporting and restoring a completed achievement', () => {
    const done = setEntryStatusInState(createInitialState(), 'earned', 'done', true);
    const off = toggleAccountAchievementInState(done, 'earned', false);
    const result = importGrimoireStateJson(done, exportGrimoireStateJson(off), ids);
    expect(result).toMatchObject({ ok: true, state: off });
    expect(restoredState({ profiles: [profile], accountAchievements: { other: true } })
      .accountAchievements).toEqual({ other: true });
  });

  it('derives only completed achievements when the account map is absent', () => {
    const profiles = [profile, { name: 'Second', entries: { other: 'done' } }];
    expect(restoredState({ version: 1, profiles }).accountAchievements)
      .toEqual({ earned: true, other: true });
    const legacy = { getItem: () => JSON.stringify({ profiles }), setItem: vi.fn() };
    expect(readGrimoireState(legacy, ids)).toMatchObject({
      status: 'loaded',
      state: { accountAchievements: { earned: true, other: true } },
    });
    expect(restoredState({ profiles, accountAchievements: {} }).accountAchievements).toEqual({});
    expect(restore({ profiles, accountAchievements: null })).toMatchObject({ ok: false });
  });

  it('appends single profiles with a unique id, preserving existing unlocks and merging earned ones', () => {
    const base = toggleAccountAchievementInState(createInitialState(), 'other', true);
    const raw = JSON.stringify({ ...profile, id: base.activeProfileId });
    const result = importGrimoireStateJson(base, raw, ids);
    if (!result.ok) throw new Error(result.error);
    expect(result.state.profiles[0]).toBe(base.profiles[0]);
    expect(result.state.activeProfileId).not.toBe(base.activeProfileId);
    expect(getActiveProfile(result.state).name).toBe(profile.name);
    expect(result.state.accountAchievements).toEqual({ other: true, earned: true });
    expect(base.accountAchievements).toEqual({ other: true });
  });
});

describe('optional save sync metadata', () => {
  const sync = { fileName: 'Test.lsv', syncedAt: '2026-12-01T02:00:00.000Z' };

  it('sanitizes, persists and deep copies telemetry independently of the selected act', () => {
    const saveSync = {
      ...sync,
      importedAct: 'act3',
      partyLevel: 17,
      partyXpPercent: 104,
      partyRequirements: ['pet-pal', 'unknown', 'pet-pal'],
      activeEntryIds: ['quest', '__proto__', 'quest', 'constructor', 'toString', 'prototype', 3],
    };
    const imported = restoredState({ ...profile, saveSync });
    const state = updateProfileInState(imported, imported.activeProfileId, { currentAct: 'act4' });
    const expected = {
      ...saveSync,
      saveTimeIso: null,
      partyXpPercent: 100,
      partyRequirements: ['pet-pal'],
      activeEntryIds: ['quest'],
    };
    const source = getActiveProfile(state).saveSync;
    expect(source).toEqual(expected);
    const copy = getActiveProfile(duplicateProfileInState(state, state.activeProfileId)).saveSync;
    expect(copy).toEqual(source);
    expect(copy).not.toBe(source);
    expect(copy?.partyRequirements).not.toBe(source?.partyRequirements);
    expect(copy?.activeEntryIds).not.toBe(source?.activeEntryIds);
    expect(getActiveProfile(restoredState(state))).toMatchObject({ currentAct: 'act4', saveSync: expected });
    const loaded = readGrimoireState({ getItem: () => exportGrimoireStateJson(state), setItem: vi.fn() });
    expect(loaded).toMatchObject({ status: 'loaded', state });
  });

  it('leaves legacy act and invalid or missing levels unknown and drops incomplete metadata', () => {
    for (const partyLevel of [undefined, null, 0, -1, 31, 1.2, '17']) {
      const saveSync = { ...sync, partyLevel, importedAct: partyLevel && 'invalid' };
      const restored = getActiveProfile(restoredState({ ...profile, currentAct: 'act2', saveSync }));
      expect(restored.saveSync).toMatchObject(sync);
      expect(restored.saveSync?.partyLevel).toBeUndefined();
      expect(restored.saveSync?.importedAct).toBeUndefined();
    }
    for (const saveSync of [undefined, null, {}, { ...sync, fileName: ' ' }, { ...sync, syncedAt: '' }]) {
      expect(getActiveProfile(restoredState({ ...profile, saveSync })).saveSync).toBeUndefined();
    }
  });
});
