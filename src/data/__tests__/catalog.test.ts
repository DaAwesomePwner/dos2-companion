import { describe, expect, it } from 'vitest';
import { ALL_ENTRIES, MULTI_ACT_SETS } from '../index';
import { ACHIEVEMENT_IDS, CATALOG, CATALOG_BY_ID } from '../catalog';
import { createDefaultProfile, validateAccountState } from '../../state/profileStore';
import { groupEntriesByMultiActSet } from '../../state/selectors';
import { makeSyntheticSave } from '../../save/__tests__/mappingFixtures';
import { computeSaveSyncPlan } from '../../save/grimoireMapper';

describe('campaign catalog', () => {
  it('keeps the source order and only the fields used outside an act', () => {
    expect(CATALOG_BY_ID.size).toBe(ALL_ENTRIES.length);
    expect(CATALOG).toEqual(ALL_ENTRIES.map((entry) => ({
      id: entry.id, title: entry.title, subtitle: entry.subtitle, region: entry.region,
      act: entry.act, category: entry.category, multiActSet: entry.multiActSet,
      missable: entry.missable, originLock: entry.originLock, originMainOnly: entry.originMainOnly,
    })));
    for (const entry of ALL_ENTRIES) {
      expect(CATALOG_BY_ID.get(entry.id)?.title).toBe(entry.title);
    }
  });

  it('recovers all 97 achievements from legacy profiles and respects account overrides', () => {
    const achievements = ALL_ENTRIES.filter((entry) => entry.category === 'achievement');
    expect(ACHIEVEMENT_IDS).toEqual(new Set(achievements.map((entry) => entry.id)));
    expect(ACHIEVEMENT_IDS.size).toBe(97);
    const entries = Object.fromEntries(ALL_ENTRIES.map((entry) => [entry.id, 'done']));
    const profiles = [{ name: 'Legacy', entries }];
    const restored = validateAccountState({ profiles }, ACHIEVEMENT_IDS);
    if (!restored.ok) throw new Error(restored.error);
    expect(new Set(Object.keys(restored.state.accountAchievements))).toEqual(ACHIEVEMENT_IDS);
    const manual = validateAccountState({ profiles, accountAchievements: {} }, ACHIEVEMENT_IDS);
    if (!manual.ok) throw new Error(manual.error);
    expect(manual.state.accountAchievements).toEqual({});
  });

  it('groups the same relic pieces across acts with identical progress and order', () => {
    const profile = createDefaultProfile();
    for (const entry of ALL_ENTRIES) if (entry.act === 'act2') profile.entries[entry.id] = 'done';
    const groups = (entries: typeof CATALOG) =>
      groupEntriesByMultiActSet(entries, MULTI_ACT_SETS, profile)
        .map(({ entries, ...stats }) => ({ ...stats, ids: entries.map((entry) => entry.id) }));
    expect(groups(CATALOG)).toEqual(groups(ALL_ENTRIES));
  });

  it.each(['act1', 'act2', 'act3', 'act4'] as const)('produces the same save plan for %s', (currentAct) => {
    const profile = createDefaultProfile();
    const save = makeSyntheticSave({ currentAct });
    expect(computeSaveSyncPlan(save, profile, CATALOG)).toEqual(computeSaveSyncPlan(save, profile, ALL_ENTRIES));
  });
});
