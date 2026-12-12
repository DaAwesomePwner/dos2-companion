import { describe, expect, it } from 'vitest';
import type { GrimoireEntry } from '../../types/grimoire';
import { ACT1_CUTOFFS, MULTI_ACT_SETS } from '../../data/meta';
import {
  createInitialState,
  createProfileInState,
  deleteProfileInState,
  duplicateProfileInState,
  exportGrimoireStateJson,
  getActiveProfile,
  importGrimoireStateJson,
  loadGrimoireState,
  normalizeParty,
  resetTacticianProgressInState,
  saveGrimoireState,
  setActiveProfileInState,
  setEntryNoteInState,
  setEntryRevealedInState,
  setEntryStatusInState,
  setGlobalSpoilerModeInState,
  setTacticianStepsInState,
  STATE_VERSION,
  STORAGE_KEY,
  toggleAccountAchievementInState,
  toggleEntryDoneInState,
  toggleTacticianStepInState,
  updateProfileInState,
  type StorageLike,
} from '../profileStore';
import {
  canRehideEntry,
  computeProgressStats,
  DEFAULT_FILTERS,
  filterEntries,
  getCompletionistRank,
  getEffectiveSpoilerLevel,
  getOriginLockReason,
  groupEntriesByCutoff,
  groupEntriesByMultiActSet,
  isEntryAchievableWithParty,
  matchesSpoilerSafeSearch,
  shouldShowGiftBagWarning,
} from '../selectors';

const FIXTURE_ENTRIES: GrimoireEntry[] = [
  {
    id: 'q-a1-black-cat',
    title: 'The Black Cat',
    subtitle: 'Side Quest — Fort Joy Companion',
    act: 'act1',
    region: 'fort-joy-ghetto',
    category: 'quest',
    subCategory: 'Side Quest',
    missable: true,
    cutoff: 'escape-fort-joy',
    missableWarning: 'Keep the cat away from Fort Joy gate archers before escaping.',
    requirements: ['pet-pal'],
    coordinates: 'X:195, Y:220',
    statsOrReward: 'Summon Cat Familiar skill',
    hint: 'A stray feline near the front gates follows your party until you leave the fort.',
    walkthrough: [
      'Avoid walking near the Magister archers at the main gate while the cat follows you.',
      'Escort the cat safely outside Fort Joy walls into the Hollow Marshes.',
    ],
    deNotes: 'Nine Lives Gift Bag upgrades the cat into a whistle-summonable follower.',
    relatedIds: ['sk-a1-cat-familiar'],
  },
  {
    id: 'u-a1-tyrant-helm',
    title: 'Tyrant’s Helm',
    subtitle: 'Unique Helmet • Level 5',
    act: 'act1',
    region: 'braccus-vault-armory',
    category: 'unique-item',
    subCategory: 'Artefacts of the Tyrant',
    missable: true,
    cutoff: 'leave-reapers-eye',
    requirements: ['source', 'bless'],
    coordinates: 'X:510, Y:640',
    statsOrReward: 'Purge skill + Warm immunity when full set is worn',
    hint: 'Hidden past a sealed door inside the ruined armory.',
    walkthrough: ['Bless the lever inside Braccus’s Decrepit Ruins and claim the helmet.'],
    relatedIds: ['q-a1-black-cat'],
    multiActSet: 'tyrants-set',
  },
  {
    id: 'ach-a1-hammered',
    title: 'Hammered',
    subtitle: 'Steam Achievement — Lady Vengeance / Gate Ambush',
    act: 'act1',
    region: 'lady-vengeance-act1',
    category: 'achievement',
    subCategory: 'Combat Achievement',
    missable: true,
    cutoff: 'lady-vengeance-battle',
    missableWarning: 'Missable if Dallis retreats without taking enough damage.',
    requirements: ['combat', 'telekinesis'],
    statsOrReward: 'Official Steam Achievement: Make Dallis retreat at Fort Joy or on the Lady Vengeance',
    hint: 'Force Dallis to flee during either the Fort Joy gate standoff or the naval ambush.',
    walkthrough: ['Focus fire on Dallis or Alexander during the encounter until she transforms and flees.'],
    relatedIds: [],
  },
  {
    id: 'ach-a1-sebille-scar',
    title: 'The Dreamer’s Needle',
    subtitle: 'Steam Achievement — Origin Story',
    act: 'act1',
    region: 'fort-joy-beach',
    category: 'achievement',
    subCategory: 'Origin Achievement',
    missable: true,
    cutoff: 'leave-reapers-eye',
    requirements: ['origin-only'],
    originLock: ['sebille'],
    originMainOnly: true,
    hint: 'Confront Stingtail while playing directly as Sebille.',
    walkthrough: ['Speak to Stingtail as Avatar Sebille and resolve the dialogue.'],
    relatedIds: [],
  },
  {
    id: 'q-a1-fane-mask',
    title: 'Fane’s Stolen Face',
    subtitle: 'Origin Quest — Fane',
    act: 'act1',
    region: 'fort-joy-dungeon',
    category: 'quest',
    subCategory: 'Origin Quest',
    missable: false,
    cutoff: 'none',
    requirements: ['origin-only', 'combat'],
    originLock: ['fane'],
    hint: 'Search the flensing room beneath Fort Joy for a familiar artefact.',
    walkthrough: ['Defeat Kniles or sneak behind him to recover the Face Ripper.'],
    relatedIds: [],
  },
  {
    id: 'sec-a1-merryweather-chest',
    title: 'Magister’s Locked Trunk',
    subtitle: 'Tutorial Secret — Ship Hold',
    act: 'act1',
    region: 'merryweather',
    category: 'secret',
    subCategory: 'Hidden Loot',
    missable: true,
    cutoff: 'leave-merryweather',
    requirements: ['thievery'],
    hint: 'Check the locked side cabin before ascending to the deck.',
    walkthrough: ['Grab the key from the nearby table and loot the trunk before the Kraken strikes.'],
    relatedIds: [],
  },
];

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

describe('profileStore persistence & CRUD', () => {
  it('creates starter Fort Joy Playthrough and falls back safely on missing/corrupt/throwing storage', () => {
    const emptyState = loadGrimoireState(null);
    expect(emptyState.profiles).toHaveLength(1);
    expect(emptyState.profiles[0].name).toBe('Fort Joy Playthrough');
    expect(emptyState.globalSpoilerMode).toBe('blind');

    const corruptStorage = createMemoryStorage({ [STORAGE_KEY]: '{not-valid-json' });
    const recovered = loadGrimoireState(corruptStorage);
    expect(recovered.profiles).toHaveLength(1);
    expect(recovered.profiles[0].name).toBe('Fort Joy Playthrough');

    const throwingStorage: StorageLike = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(loadGrimoireState(throwingStorage).profiles).toHaveLength(1);
    expect(saveGrimoireState(emptyState, throwingStorage)).toBe(false);
  });

  it('persists and reloads state cleanly through versioned storage', () => {
    const storage = createMemoryStorage();
    let state = createInitialState();
    state = setGlobalSpoilerModeInState(state, 'hint');
    state = setEntryStatusInState(state, 'q-a1-black-cat', 'done');
    state = setEntryNoteInState(state, 'q-a1-black-cat', 'Saved cat near western ladder');

    expect(saveGrimoireState(state, storage)).toBe(true);
    const reloaded = loadGrimoireState(storage);
    expect(reloaded.globalSpoilerMode).toBe('hint');
    const active = getActiveProfile(reloaded);
    expect(active.entries['q-a1-black-cat']).toBe('done');
    expect(active.notes['q-a1-black-cat']).toBe('Saved cat near western ladder');
  });

  it('supports profile create, edit, Lone Wolf party clamping, duplicate, switch, and delete protection', () => {
    let state = createInitialState();
    const firstId = state.activeProfileId;

    // Cannot delete the last remaining profile
    const afterRefusedDelete = deleteProfileInState(state, firstId);
    expect(afterRefusedDelete.profiles).toHaveLength(1);

    // Create a Lone Wolf profile — party must clamp to 2 including mainCharacter
    state = createProfileInState(state, {
      name: 'Honour Duo',
      difficulty: 'honour',
      loneWolf: true,
      mainCharacter: 'fane',
      party: ['sebille', 'lohse', 'ifan'],
      giftBagsEnabled: true,
      enabledGiftBags: ['endless-runner', 'fort-joy-magic-mirror'],
    });
    expect(state.profiles).toHaveLength(2);
    const duo = getActiveProfile(state);
    expect(duo.name).toBe('Honour Duo');
    expect(duo.party).toEqual(['fane', 'sebille']);
    expect(shouldShowGiftBagWarning(duo)).toBe(true);

    // Acknowledge Script Extender dismisses Gift Bag warning
    state = updateProfileInState(state, duo.id, { scriptExtenderAchievements: true });
    expect(shouldShowGiftBagWarning(getActiveProfile(state))).toBe(false);

    // Mark entry and duplicate profile — deep clones progress
    state = setEntryStatusInState(state, 'q-a1-black-cat', 'missed');
    state = duplicateProfileInState(state, duo.id);
    expect(state.profiles).toHaveLength(3);
    const copy = getActiveProfile(state);
    expect(copy.name).toBe('Honour Duo (Copy)');
    expect(copy.id).not.toBe(duo.id);
    expect(copy.entries['q-a1-black-cat']).toBe('missed');

    // Switching and deleting active profile selects first remaining profile
    state = setActiveProfileInState(state, copy.id);
    state = deleteProfileInState(state, copy.id);
    expect(state.profiles).toHaveLength(2);
    expect(state.activeProfileId).toBe(firstId);
  });

  it('normalizes party composition properly for standard and Lone Wolf runs', () => {
    expect(normalizeParty('lohse', ['fane', 'lohse', 'sebille', 'ifan', 'beast'], false)).toEqual([
      'lohse',
      'fane',
      'sebille',
      'ifan',
    ]);
    expect(normalizeParty('red-prince', ['fane', 'sebille'], true)).toEqual(['red-prince', 'fane']);
  });
});

describe('JSON import/export validation', () => {
  it('round-trips full account state JSON and syncs achievement entries', () => {
    let state = createInitialState();
    state = setEntryStatusInState(state, 'ach-a1-hammered', 'done', true);
    state = setEntryNoteInState(state, 'u-a1-tyrant-helm', 'Give to Red Prince');

    const json = exportGrimoireStateJson(state);
    const fresh = createInitialState();
    const achievementIds = new Set(['ach-a1-hammered', 'ach-a1-sebille-scar']);
    const result = importGrimoireStateJson(fresh, json, achievementIds);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.state.profiles).toHaveLength(1);
      expect(result.state.accountAchievements['ach-a1-hammered']).toBe(true);
      expect(getActiveProfile(result.state).notes['u-a1-tyrant-helm']).toBe('Give to Red Prince');
    }
  });

  it('imports a single SaveProfile JSON and rejects malformed payloads with friendly errors', () => {
    const base = createInitialState();
    const singleProfileJson = JSON.stringify({
      name: 'Imported Tactician',
      difficulty: 'tactician',
      mainCharacter: 'sebille',
      party: ['sebille', 'fane'],
      entries: { 'ach-a1-sebille-scar': 'done' },
    });

    const singleRes = importGrimoireStateJson(
      base,
      singleProfileJson,
      new Set(['ach-a1-sebille-scar']),
    );
    expect(singleRes.ok).toBe(true);
    if (singleRes.ok) {
      expect(singleRes.state.profiles).toHaveLength(2);
      expect(getActiveProfile(singleRes.state).name).toBe('Imported Tactician');
      expect(singleRes.state.accountAchievements['ach-a1-sebille-scar']).toBe(true);
    }

    expect(importGrimoireStateJson(base, '').ok).toBe(false);
    expect(importGrimoireStateJson(base, '{bad json').ok).toBe(false);
    expect(importGrimoireStateJson(base, '[]').ok).toBe(false);
    expect(importGrimoireStateJson(base, '{"profiles":[]}').ok).toBe(false);
    expect(importGrimoireStateJson(base, '{"hello":"world"}').ok).toBe(false);
  });

  it('strips prototype and Object.prototype keys from all sanitized maps on import', () => {
    const base = createInitialState();
    const rawMalicious = `{
      "version": 1,
      "activeProfileId": "p1",
      "globalSpoilerMode": "blind",
      "accountAchievements": {
        "__proto__": true,
        "constructor": true,
        "prototype": true,
        "hasOwnProperty": true,
        "toString": true,
        "valueOf": true,
        "ach-a1-hammered": true
      },
      "profiles": [
        {
          "id": "p1",
          "name": "Sanitized Run",
          "enabledGiftBags": ["endless-runner"],
          "entries": {
            "__proto__": "done",
            "constructor": "done",
            "prototype": "done",
            "hasOwnProperty": "done",
            "toString": "missed",
            "valueOf": "skipped",
            "q-a1-black-cat": "done"
          },
          "notes": {
            "__proto__": "bad",
            "constructor": "bad",
            "prototype": "bad",
            "hasOwnProperty": "bad",
            "toString": "bad",
            "valueOf": "bad",
            "q-a1-black-cat": "kept note"
          },
          "revealed": {
            "__proto__": "hint",
            "constructor": "walkthrough",
            "prototype": "hint",
            "hasOwnProperty": "hint",
            "toString": "walkthrough",
            "valueOf": "hint",
            "q-a1-black-cat": "hint"
          }
        }
      ]
    }`;

    const res = importGrimoireStateJson(base, rawMalicious);
    expect(res.ok).toBe(true);
    if (res.ok) {
      const profile = getActiveProfile(res.state);
      const unsafeKeys = ['__proto__', 'constructor', 'prototype', 'hasOwnProperty', 'toString', 'valueOf'];
      const maps = [profile.entries, profile.notes, profile.revealed, res.state.accountAchievements];

      for (const map of maps) {
        for (const key of unsafeKeys) {
          expect(Object.prototype.hasOwnProperty.call(map, key)).toBe(false);
        }
      }

      expect(profile.entries['q-a1-black-cat']).toBe('done');
      expect(profile.notes['q-a1-black-cat']).toBe('kept note');
      expect(profile.revealed['q-a1-black-cat']).toBe('hint');
      expect(res.state.accountAchievements['ach-a1-hammered']).toBe(true);
      // Also verifies sanitizeProfile defaults giftBagsEnabled to true when enabledGiftBags is non-empty
      expect(profile.giftBagsEnabled).toBe(true);
    }
  });
});

describe('Tactician walkthrough progress (schema v2)', () => {
  const v1Profile = {
    id: 'legacy-1',
    name: 'Legacy Honour Run',
    createdAt: '2025-01-02T03:04:05.000Z',
    updatedAt: '2025-02-03T04:05:06.000Z',
    difficulty: 'honour',
    loneWolf: true,
    mainCharacter: 'fane',
    party: ['fane', 'sebille'],
    giftBagsEnabled: true,
    enabledGiftBags: ['endless-runner'],
    scriptExtenderAchievements: true,
    currentAct: 'act2',
    entries: { 'q-a1-black-cat': 'done', 'u-a1-tyrant-helm': 'missed' },
    notes: { 'q-a1-black-cat': 'Saved the cat' },
    revealed: { 'q-a1-black-cat': 'hint' },
  };
  const v1State = {
    version: 1,
    profiles: [v1Profile],
    activeProfileId: 'legacy-1',
    globalSpoilerMode: 'walkthrough',
    accountAchievements: { 'ach-a1-hammered': true },
  };

  it('uses schema version 2 and the unchanged storage key', () => {
    expect(STATE_VERSION).toBe(2);
    expect(STORAGE_KEY).toBe('dos2-grimoire-v1');
    const state = createInitialState();
    expect(state.version).toBe(2);
    expect(getActiveProfile(state).tacticianProgress).toEqual({});
  });

  it('migrates a v1 localStorage save without tacticianProgress with zero data loss', () => {
    const storage = createMemoryStorage({ [STORAGE_KEY]: JSON.stringify(v1State) });
    const loaded = loadGrimoireState(storage);

    expect(loaded.version).toBe(2);
    expect(loaded.activeProfileId).toBe('legacy-1');
    expect(loaded.globalSpoilerMode).toBe('walkthrough');
    expect(loaded.accountAchievements).toEqual({ 'ach-a1-hammered': true });
    expect(loaded.profiles).toHaveLength(1);
    expect(loaded.profiles[0]).toEqual({ ...v1Profile, tacticianProgress: {} });
  });

  it('imports a v1 JSON backup and fills in empty Tactician progress', () => {
    const res = importGrimoireStateJson(createInitialState(), JSON.stringify(v1State));
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.state.version).toBe(2);
      expect(res.state.profiles[0]).toEqual({ ...v1Profile, tacticianProgress: {} });
    }
  });

  it('round-trips v2 progress through storage and JSON export/import', () => {
    let state = createInitialState();
    const id = state.activeProfileId;
    state = setTacticianStepsInState(state, id, ['ts-a1-beach-turtles', 'ts-a1-ghetto-griff'], true);

    const storage = createMemoryStorage();
    saveGrimoireState(state, storage);
    expect(getActiveProfile(loadGrimoireState(storage)).tacticianProgress).toEqual({
      'ts-a1-beach-turtles': true,
      'ts-a1-ghetto-griff': true,
    });

    const json = exportGrimoireStateJson(state);
    expect(JSON.parse(json).version).toBe(2);
    const res = importGrimoireStateJson(createInitialState(), json);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(getActiveProfile(res.state).tacticianProgress).toEqual({
        'ts-a1-beach-turtles': true,
        'ts-a1-ghetto-griff': true,
      });
    }

    const single = importGrimoireStateJson(
      createInitialState(),
      JSON.stringify(getActiveProfile(state)),
    );
    expect(single.ok).toBe(true);
    if (single.ok) {
      expect(getActiveProfile(single.state).tacticianProgress['ts-a1-beach-turtles']).toBe(true);
    }
  });

  it('migrates unversioned profiles and rejects unsupported or malformed versions', () => {
    for (const version of [undefined, 1, 2, 3, 'two']) {
      const res = importGrimoireStateJson(
        createInitialState(),
        JSON.stringify({
          ...v1State,
          version,
          profiles: [{ ...v1Profile, tacticianProgress: { 'ts-a1-beach-turtles': true } }],
        }),
      );
      if (version === 3 || version === 'two') {
        expect(res).toMatchObject({ ok: false, error: expect.stringMatching(/version/i) });
        continue;
      }
      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.state.version).toBe(2);
        expect(res.state.profiles[0].tacticianProgress).toEqual({ 'ts-a1-beach-turtles': true });
      }
    }
  });

  it('sanitizes malformed tacticianProgress instead of failing', () => {
    const longKey = 'x'.repeat(129);
    const okKey = 'y'.repeat(128);
    const junkProgress = `{
      "ts-a1-beach-turtles": true,
      "ts-false": false,
      "ts-string": "true",
      "ts-number": 1,
      "ts-null": null,
      "ts-object": {},
      "__proto__": true,
      "constructor": true,
      "toString": true,
      "${longKey}": true,
      "${okKey}": true,
      "": true
    }`;
    const raw = `{
      "version": 2,
      "activeProfileId": "p1",
      "profiles": [
        { "id": "p1", "name": "Junk", "tacticianProgress": ${junkProgress} },
        { "id": "p2", "name": "Array", "tacticianProgress": ["ts-a1-beach-turtles"] },
        { "id": "p3", "name": "String", "tacticianProgress": "all" },
        { "id": "p4", "name": "Null", "tacticianProgress": null }
      ]
    }`;

    const res = importGrimoireStateJson(createInitialState(), raw);
    expect(res.ok).toBe(true);
    if (res.ok) {
      const [p1, p2, p3, p4] = res.state.profiles;
      expect(p1.tacticianProgress).toEqual({ 'ts-a1-beach-turtles': true, [okKey]: true });
      expect(Object.prototype.hasOwnProperty.call(p1.tacticianProgress, '__proto__')).toBe(false);
      expect(p2.tacticianProgress).toEqual({});
      expect(p3.tacticianProgress).toEqual({});
      expect(p4.tacticianProgress).toEqual({});
    }
  });

  it('toggles a step on and off, deleting the key when unchecked, and bumps updatedAt', () => {
    let state = createInitialState();
    const id = state.activeProfileId;
    state = {
      ...state,
      profiles: state.profiles.map((p) => ({ ...p, updatedAt: '2000-01-01T00:00:00.000Z' })),
    };

    state = toggleTacticianStepInState(state, id, 'ts-a1-beach-turtles');
    expect(getActiveProfile(state).tacticianProgress).toEqual({ 'ts-a1-beach-turtles': true });
    expect(getActiveProfile(state).updatedAt).not.toBe('2000-01-01T00:00:00.000Z');

    state = toggleTacticianStepInState(state, id, 'ts-a1-beach-turtles');
    expect(getActiveProfile(state).tacticianProgress).toEqual({});
    expect('ts-a1-beach-turtles' in getActiveProfile(state).tacticianProgress).toBe(false);

    expect(toggleTacticianStepInState(state, 'no-such-profile', 'ts-a1-beach-turtles')).toBe(state);
    expect(setTacticianStepsInState(state, 'no-such-profile', ['a'], true)).toBe(state);
    expect(resetTacticianProgressInState(state, 'no-such-profile')).toBe(state);
  });

  it('rejects unsafe, empty, and over-long step ids without touching state', () => {
    const state = createInitialState();
    const id = state.activeProfileId;
    const badIds = ['__proto__', '', 'z'.repeat(129)];

    for (const bad of badIds) {
      expect(toggleTacticianStepInState(state, id, bad)).toBe(state);
    }
    expect(setTacticianStepsInState(state, id, badIds, true)).toBe(state);

    const mixed = setTacticianStepsInState(state, id, [...badIds, 'ts-a1-beach-turtles'], true);
    const progress = getActiveProfile(mixed).tacticianProgress;
    expect(progress).toEqual({ 'ts-a1-beach-turtles': true });
    for (const bad of badIds) {
      expect(Object.prototype.hasOwnProperty.call(progress, bad)).toBe(false);
    }
  });

  it('bumps updatedAt on bulk/reset changes and returns the same state reference on no-ops', () => {
    const stale = '2000-01-01T00:00:00.000Z';
    const withStale = (s: ReturnType<typeof createInitialState>) => ({
      ...s,
      profiles: s.profiles.map((p) => ({ ...p, updatedAt: stale })),
    });
    let state = withStale(createInitialState());
    const id = state.activeProfileId;

    // No-ops on empty progress
    expect(setTacticianStepsInState(state, id, [], true)).toBe(state);
    expect(setTacticianStepsInState(state, id, ['ts-a1-beach-turtles'], false)).toBe(state);
    expect(resetTacticianProgressInState(state, id)).toBe(state);
    expect(resetTacticianProgressInState(state, id, ['ts-a1-beach-turtles'])).toBe(state);

    state = setTacticianStepsInState(state, id, ['ts-a1-beach-turtles'], true);
    expect(getActiveProfile(state).updatedAt).not.toBe(stale);

    // Marking an already-done step is a no-op
    state = withStale(state);
    expect(setTacticianStepsInState(state, id, ['ts-a1-beach-turtles'], true)).toBe(state);

    const afterSelectiveReset = resetTacticianProgressInState(state, id, ['ts-a1-beach-turtles']);
    expect(afterSelectiveReset).not.toBe(state);
    expect(getActiveProfile(afterSelectiveReset).updatedAt).not.toBe(stale);

    const afterFullReset = resetTacticianProgressInState(state, id);
    expect(getActiveProfile(afterFullReset).tacticianProgress).toEqual({});
    expect(getActiveProfile(afterFullReset).updatedAt).not.toBe(stale);
  });

  it('recognises a single-profile import that only carries tacticianProgress', () => {
    const res = importGrimoireStateJson(
      createInitialState(),
      JSON.stringify({ name: 'Guide Only', tacticianProgress: { 'ts-a1-beach-turtles': true } }),
    );
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.state.profiles).toHaveLength(2);
      expect(getActiveProfile(res.state).name).toBe('Guide Only');
      expect(getActiveProfile(res.state).tacticianProgress).toEqual({ 'ts-a1-beach-turtles': true });
    }
  });

  it('bulk-marks, bulk-unmarks, and resets all or selected steps for one profile only', () => {
    let state = createInitialState();
    const firstId = state.activeProfileId;
    state = createProfileInState(state, { name: 'Second Run' });
    const secondId = state.activeProfileId;

    const act1 = ['ts-a1-beach-turtles', 'ts-a1-ghetto-griff', 'ts-a1-magisters'];
    state = setTacticianStepsInState(state, firstId, act1, true);
    state = setTacticianStepsInState(state, secondId, ['ts-a2-driftwood'], true);

    const first = () => state.profiles.find((p) => p.id === firstId)!;
    const second = () => state.profiles.find((p) => p.id === secondId)!;
    expect(Object.keys(first().tacticianProgress).sort()).toEqual([...act1].sort());

    state = setTacticianStepsInState(state, firstId, ['ts-a1-ghetto-griff'], false);
    expect(first().tacticianProgress).toEqual({
      'ts-a1-beach-turtles': true,
      'ts-a1-magisters': true,
    });

    state = resetTacticianProgressInState(state, firstId, ['ts-a1-magisters']);
    expect(first().tacticianProgress).toEqual({ 'ts-a1-beach-turtles': true });

    state = resetTacticianProgressInState(state, firstId);
    expect(first().tacticianProgress).toEqual({});
    expect(second().tacticianProgress).toEqual({ 'ts-a2-driftwood': true });
  });

  it('duplicates progress as an independent deep copy', () => {
    let state = createInitialState();
    const sourceId = state.activeProfileId;
    state = toggleTacticianStepInState(state, sourceId, 'ts-a1-beach-turtles');
    state = duplicateProfileInState(state, sourceId);
    const copyId = state.activeProfileId;

    const source = state.profiles.find((p) => p.id === sourceId)!;
    const copy = state.profiles.find((p) => p.id === copyId)!;
    expect(copy.tacticianProgress).toEqual({ 'ts-a1-beach-turtles': true });
    expect(copy.tacticianProgress).not.toBe(source.tacticianProgress);

    state = toggleTacticianStepInState(state, copyId, 'ts-a1-ghetto-griff');
    state = toggleTacticianStepInState(state, copyId, 'ts-a1-beach-turtles');
    expect(state.profiles.find((p) => p.id === sourceId)!.tacticianProgress).toEqual({
      'ts-a1-beach-turtles': true,
    });
    expect(state.profiles.find((p) => p.id === copyId)!.tacticianProgress).toEqual({
      'ts-a1-ghetto-griff': true,
    });

    state = deleteProfileInState(state, copyId);
    expect(getActiveProfile(state).tacticianProgress).toEqual({ 'ts-a1-beach-turtles': true });
  });
});

describe('3-stage Spoiler Shield & spoiler-safe search', () => {
  it('resolves effective spoiler level as max(global, entry) and computes re-hide eligibility', () => {
    expect(getEffectiveSpoilerLevel('blind', undefined)).toBe('blind');
    expect(getEffectiveSpoilerLevel('blind', 'hint')).toBe('hint');
    expect(getEffectiveSpoilerLevel('blind', 'walkthrough')).toBe('walkthrough');
    expect(getEffectiveSpoilerLevel('hint', 'blind')).toBe('hint');
    expect(getEffectiveSpoilerLevel('hint', 'walkthrough')).toBe('walkthrough');
    expect(getEffectiveSpoilerLevel('walkthrough', 'blind')).toBe('walkthrough');

    expect(canRehideEntry('blind', 'blind')).toBe(false);
    expect(canRehideEntry('blind', 'hint')).toBe(true);
    expect(canRehideEntry('hint', 'hint')).toBe(false);
    expect(canRehideEntry('hint', 'walkthrough')).toBe(true);
    expect(canRehideEntry('walkthrough', 'walkthrough')).toBe(false);

    let state = createInitialState();
    state = setEntryRevealedInState(state, 'q-a1-black-cat', 'hint');
    expect(getActiveProfile(state).revealed['q-a1-black-cat']).toBe('hint');
    state = setEntryRevealedInState(state, 'q-a1-black-cat', 'blind');
    expect(getActiveProfile(state).revealed['q-a1-black-cat']).toBeUndefined();
  });

  it('prevents Blind search from leaking hidden hint/walkthrough/DE-note keywords', () => {
    const cat = FIXTURE_ENTRIES[0];

    // Visible in Blind mode: title, subtitle, region, requirements
    expect(matchesSpoilerSafeSearch(cat, 'Black Cat', 'blind')).toBe(true);
    expect(matchesSpoilerSafeSearch(cat, 'Pet Pal', 'blind')).toBe(true);
    expect(matchesSpoilerSafeSearch(cat, 'Ghetto', 'blind')).toBe(true);

    // Hidden in Blind mode: hint ("feline"), coordinates ("X:195"), walkthrough ("Escort"), deNotes ("Nine Lives")
    expect(matchesSpoilerSafeSearch(cat, 'feline', 'blind')).toBe(false);
    expect(matchesSpoilerSafeSearch(cat, 'X:195', 'blind')).toBe(false);
    expect(matchesSpoilerSafeSearch(cat, 'Escort', 'blind')).toBe(false);
    expect(matchesSpoilerSafeSearch(cat, 'Nine Lives', 'blind')).toBe(false);

    // Hint mode reveals hint + coordinates, still hides walkthrough + deNotes
    expect(matchesSpoilerSafeSearch(cat, 'feline', 'hint')).toBe(true);
    expect(matchesSpoilerSafeSearch(cat, 'X:195', 'hint')).toBe(true);
    expect(matchesSpoilerSafeSearch(cat, 'Nine Lives', 'hint')).toBe(false);

    // Walkthrough mode searches everything
    expect(matchesSpoilerSafeSearch(cat, 'Nine Lives', 'walkthrough')).toBe(true);
    expect(matchesSpoilerSafeSearch(cat, 'Summon Cat Familiar', 'walkthrough')).toBe(true);
  });
});

describe('party achievability, PONR grouping, relics & account-wide achievements', () => {
  it('filters entries by Origin party membership and originMainOnly constraints', () => {
    let state = createInitialState();
    // Default party: custom (main), fane, lohse, sebille
    const profile = getActiveProfile(state);

    const faneQuest = FIXTURE_ENTRIES.find((e) => e.id === 'q-a1-fane-mask')!;
    const sebilleMainAch = FIXTURE_ENTRIES.find((e) => e.id === 'ach-a1-sebille-scar')!;

    // Fane is a companion -> achievable
    expect(isEntryAchievableWithParty(faneQuest, profile)).toBe(true);
    expect(getOriginLockReason(faneQuest, profile)).toBeNull();

    // Sebille is only a companion, but ach-a1-sebille-scar has originMainOnly: true
    expect(isEntryAchievableWithParty(sebilleMainAch, profile)).toBe(false);
    expect(getOriginLockReason(sebilleMainAch, profile)).toContain('Main Character');

    const achievableOnly = filterEntries(
      FIXTURE_ENTRIES,
      profile,
      { ...DEFAULT_FILTERS, achievableOnly: true },
      'blind',
    );
    expect(achievableOnly.some((e) => e.id === 'q-a1-fane-mask')).toBe(true);
    expect(achievableOnly.some((e) => e.id === 'ach-a1-sebille-scar')).toBe(false);

    // Switching mainCharacter to Sebille unlocks ach-a1-sebille-scar
    state = updateProfileInState(state, profile.id, { mainCharacter: 'sebille' });
    expect(isEntryAchievableWithParty(sebilleMainAch, getActiveProfile(state))).toBe(true);
  });

  it('groups entries into all 4 Act I Points of No Return in order', () => {
    let state = createInitialState();
    state = setEntryStatusInState(state, 'sec-a1-merryweather-chest', 'done');
    const profile = getActiveProfile(state);

    const groups = groupEntriesByCutoff(FIXTURE_ENTRIES, ACT1_CUTOFFS, profile);
    expect(groups).toHaveLength(4);
    expect(groups.map((g) => g.cutoff.id)).toEqual([
      'leave-merryweather',
      'escape-fort-joy',
      'leave-reapers-eye',
      'lady-vengeance-battle',
    ]);

    const merryweather = groups[0];
    expect(merryweather.total).toBe(1);
    expect(merryweather.done).toBe(1);
    expect(merryweather.remaining).toBe(0);
    expect(merryweather.percent).toBe(100);

    const reapersEye = groups[2];
    expect(reapersEye.total).toBe(2);
    expect(reapersEye.remaining).toBe(2);
  });

  it('groups Multi-Act Relics & Sets and handles empty sets gracefully', () => {
    let state = createInitialState();
    state = setEntryStatusInState(state, 'u-a1-tyrant-helm', 'done');
    const setGroups = groupEntriesByMultiActSet(
      FIXTURE_ENTRIES,
      MULTI_ACT_SETS,
      getActiveProfile(state),
    );
    expect(setGroups).toHaveLength(MULTI_ACT_SETS.length);

    const tyrant = setGroups.find((g) => g.set.id === 'tyrants-set')!;
    expect(tyrant.total).toBe(1);
    expect(tyrant.done).toBe(1);
    expect(tyrant.percent).toBe(100);

    const swornbreaker = setGroups.find((g) => g.set.id === 'swornbreaker')!;
    expect(swornbreaker.total).toBe(0);
    expect(swornbreaker.percent).toBe(0);
  });

  it('syncs Steam achievements across profiles and computes completionist rank safely', () => {
    let state = createInitialState();
    state = toggleEntryDoneInState(state, 'ach-a1-hammered', true);
    expect(state.accountAchievements['ach-a1-hammered']).toBe(true);

    // Create a second fresh save profile — saveDone is 0, accountDone remains 1
    state = createProfileInState(state, { name: 'Second Run' });
    const statsSecondRun = computeProgressStats(
      FIXTURE_ENTRIES,
      getActiveProfile(state),
      state.accountAchievements,
    );
    expect(statsSecondRun.achievements.saveDone).toBe(0);
    expect(statsSecondRun.achievements.accountDone).toBe(1);
    expect(statsSecondRun.achievements.accountTotal).toBe(2);

    // Manual toggle of account achievement works both ways
    state = toggleAccountAchievementInState(state, 'ach-a1-sebille-scar', true);
    expect(state.accountAchievements['ach-a1-sebille-scar']).toBe(true);
    state = toggleAccountAchievementInState(state, 'ach-a1-hammered', false);
    expect(state.accountAchievements['ach-a1-hammered']).toBeUndefined();

    // Empty entries safety (no NaN)
    const emptyStats = computeProgressStats([], getActiveProfile(state), {});
    expect(emptyStats.percent).toBe(0);
    expect(emptyStats.rank.title).toBe('Collared Sourcerer');

    expect(getCompletionistRank(25).title).toBe('Fort Joy Fugitive');
    expect(getCompletionistRank(50).title).toBe('Seeker Champion');
    expect(getCompletionistRank(80).title).toBe('Godwoken');
    expect(getCompletionistRank(98).title).toBe('Ascendant Completionist');
  });

  it('allows toggling account-wide Steam achievement off while active profile entry stays done', () => {
    let state = createInitialState();
    state = setEntryStatusInState(state, 'ach-a1-hammered', 'done', true);

    expect(getActiveProfile(state).entries['ach-a1-hammered']).toBe('done');
    expect(state.accountAchievements['ach-a1-hammered']).toBe(true);
    expect(
      computeProgressStats(FIXTURE_ENTRIES, getActiveProfile(state), state.accountAchievements)
        .achievements,
    ).toEqual({
      saveDone: 1,
      saveTotal: 2,
      accountDone: 1,
      accountTotal: 2,
    });

    // User played with Gift Bags (Steam disabled) and unchecks Account-Wide Steam status
    state = toggleAccountAchievementInState(state, 'ach-a1-hammered');
    expect(getActiveProfile(state).entries['ach-a1-hammered']).toBe('done');
    expect(state.accountAchievements['ach-a1-hammered']).toBeUndefined();

    const statsAfterUncheck = computeProgressStats(
      FIXTURE_ENTRIES,
      getActiveProfile(state),
      state.accountAchievements,
    );
    expect(statsAfterUncheck.achievements).toEqual({
      saveDone: 1,
      saveTotal: 2,
      accountDone: 0,
      accountTotal: 2,
    });
  });
});
