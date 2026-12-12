import { describe, expect, it } from 'vitest';
import { ALL_ENTRIES, ENTRIES_BY_ID } from '../../data';
import { createInitialState, getActiveProfile } from '../../state/profileStore';
import { parseDos2SaveBuffer } from '../extractSaveData';
import { buildSave } from './fixtures/save';
import { makeSyntheticSave } from './mappingFixtures';
import {
  ITEM_STATS_TO_ENTRY_ID,
  QUEST_MAPPING_RULES,
  SKILL_KEY_TO_ENTRY_ID,
} from '../dos2Mappings';
import { computeSaveSyncPlan } from '../grimoireMapper';

describe('DOS2 save mapping integrity', () => {
  it('every mapped quest, item, and skill entryId exists in ALL_ENTRIES', () => {
    const missingQuests = QUEST_MAPPING_RULES.filter((r) => !ENTRIES_BY_ID.has(r.entryId)).map(
      (r) => r.entryId,
    );
    const missingItems = Object.values(ITEM_STATS_TO_ENTRY_ID).filter(
      (id) => !ENTRIES_BY_ID.has(id),
    );
    const missingSkills = Object.values(SKILL_KEY_TO_ENTRY_ID).filter(
      (id) => !ENTRIES_BY_ID.has(id),
    );

    expect(missingQuests).toEqual([]);
    expect(missingItems).toEqual([]);
    expect(missingSkills).toEqual([]);
  });
});

describe('computeSaveSyncPlan', () => {
  it('maps quests, items, skills, and tags while filtering out future acts & non-party origins', () => {
    const state = createInitialState();
    const profile = getActiveProfile(state);
    const plan = computeSaveSyncPlan(makeSyntheticSave(), profile, ALL_ENTRIES);

    const doneIds = new Set(plan.newlyCompleted.map((c) => c.entryId));
    expect(doneIds.has('q-a1-the-escape')).toBe(true);
    expect(doneIds.has('q-a1-the-arena-of-fort-joy')).toBe(true); // via CHAMPION_FTJ tag
    expect(doneIds.has('q-a2-the-driftwood-arena')).toBe(true);
    expect(doneIds.has('u-a1-gloves-of-teleportation')).toBe(true);
    expect(doneIds.has('u-a2-vultures-mask')).toBe(true);
    expect(doneIds.has('u-a2-devourers-steps')).toBe(true);
    expect(doneIds.has('sk-a1-bless')).toBe(true);
    expect(doneIds.has('sk-a2-spirit-vision')).toBe(true);

    // Active Act II quest tracked
    expect(plan.activeEntryIds).toContain('q-a2-treated-like-cattle');
    // Non-party origin (Fane) and future Act III/IV chapters excluded
    expect(plan.activeEntryIds).not.toContain('q-a2-origin-fane');
    expect(plan.activeEntryIds).not.toContain('q-a3-a-hunger-from-beyond-act3');
    expect(plan.activeEntryIds).not.toContain('q-a4-a-hunger-from-beyond');
  });

  it('uses the parser’s direct ownership and learned skills without assuming a closed quest succeeded', async () => {
    const save = await parseDos2SaveBuffer(buildSave(), 'Synthetic.lsv');
    const profile = getActiveProfile(createInitialState());
    const plan = computeSaveSyncPlan(save, profile, ALL_ENTRIES);
    expect(plan.newlyCompleted.map((c) => c.entryId).sort()).toEqual([
      'sk-a1-bless', 'u-a1-gloves-of-teleportation',
    ]);
    expect(plan.inferredCompletions).toMatchObject([
      { entryId: 'q-a1-the-escape', confidence: 'inferred', defaultSelected: false },
    ]);
    expect(plan.newlyMissed).toEqual([]);
    expect(plan.activeEntryIds).toEqual(['q-a2-treated-like-cattle']);
  });

  it('captures the exact profile revision and leaves manual data and Steam flags unchanged', () => {
    const state = createInitialState();
    const profile = getActiveProfile(state);
    profile.entries = {
      'u-a1-gloves-of-teleportation': 'skipped', 'q-a2-treated-like-cattle': 'done',
      'sk-a1-bless': 'done', 'q-a1-the-escape': 'missed',
    };
    profile.notes['q-a2-the-driftwood-arena'] = 'Beat blindfolded';
    profile.revealed['q-a2-the-driftwood-arena'] = 'hint';
    state.accountAchievements = { manual: true };
    const save = makeSyntheticSave();
    const original = structuredClone({ state, save });
    const plan = computeSaveSyncPlan(save, profile, ALL_ENTRIES);
    expect(plan.profileId).toBe(profile.id);
    expect(plan.expectedProfile).toBe(profile);
    expect(plan.newlyCompleted).toContainEqual(expect.objectContaining({
      entryId: 'q-a1-the-escape', from: 'missed', to: 'done',
    }));
    for (const change of plan.newlyCompleted) {
      expect(change).toMatchObject({ confidence: 'confirmed', defaultSelected: true });
      expect(change.reason.length).toBeGreaterThan(0);
      expect(['skipped', 'done']).not.toContain(profile.entries[change.entryId]);
      expect(change.category).not.toBe('achievement');
    }
    expect(plan.activeEntryIds).toEqual([]);
    expect({ state, save }).toEqual(original);
    expect(computeSaveSyncPlan(save, profile, ALL_ENTRIES)).toEqual(plan);

    const entries = { ...profile.entries };
    for (const change of plan.newlyCompleted) entries[change.entryId] = change.to;
    const again = computeSaveSyncPlan(save, { ...profile, entries }, ALL_ENTRIES);
    expect(again.newlyCompleted).toEqual([]);
    expect(again.totalDetectedDone).toBe(plan.totalDetectedDone);
  });
});
