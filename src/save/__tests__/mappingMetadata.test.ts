import { describe, expect, it } from 'vitest';
import { ALL_ENTRIES } from '../../data';
import { createDefaultProfile } from '../../state/profile/model';
import { buildSaveSyncMetadata, computeSaveSyncPlan } from '../grimoireMapper';
import { makeSyntheticSave } from './mappingFixtures';

const profile = createDefaultProfile({ enabledGiftBags: ['nine-lives'], scriptExtenderAchievements: true });
const { coverage } = makeSyntheticSave();
const syncedAt = '2026-12-11T19:00:00Z';

describe('save metadata', () => {
  it('stamps positive observations independently from navigation, omitting protected settings', () => {
    const plan = computeSaveSyncPlan(makeSyntheticSave(), profile, ALL_ENTRIES);
    expect(plan.profileMetaPatch).toEqual({
      currentAct: 'act2', difficulty: 'tactician', loneWolf: false,
      mainCharacter: 'sebille', party: ['sebille', 'red-prince'],
    });
    expect(buildSaveSyncMetadata(plan, syncedAt)).toEqual({
      fileName: plan.save.fileName, syncedAt, saveTimeIso: plan.save.saveTimeIso, importedAct: 'act2',
      partyLevel: 15, partyXpPercent: 56, partyRequirements: plan.save.partyRequirements,
      activeEntryIds: ['q-a2-treated-like-cattle'],
    });
    expect(profile.currentAct).toBe('act1');
  });

  it('does not substitute profile, visited act or default settings for unknown values', () => {
    const save = makeSyntheticSave({
      difficulty: null, mainCharacter: null, currentAct: null, currentLevel: null, loneWolf: null,
      isModded: null, party: [], partyOrigins: [], partyLevel: 0, partyRequirements: [],
      partySkills: [], partyTags: [], quests: [],
      coverage: { partyOrigins: false, giftBags: 'empty', journal: 'empty', inventory: 'unavailable',
        skills: false, tags: false },
    });
    const plan = computeSaveSyncPlan(save, profile, ALL_ENTRIES);
    expect(plan.profileMetaPatch).toEqual({});
    expect(plan.newlyCompleted).toEqual([]);
    const meta = buildSaveSyncMetadata(plan, syncedAt);
    expect(meta).not.toHaveProperty('importedAct');
    expect(meta).not.toHaveProperty('partyLevel');
    expect(meta.partyRequirements).toEqual([]);
    expect(meta.activeEntryIds).toEqual([]);
  });

  it('merges positive Gift Bags and avoids implicit roster truncation on partial data', () => {
    const save = makeSyntheticSave({
      enabledGiftBags: ['animal-empathy', 'nine-lives'], loneWolf: true, partyOrigins: ['sebille'],
      coverage: { ...coverage, giftBags: 'partial', partyOrigins: false },
    });
    expect(computeSaveSyncPlan(save, profile, ALL_ENTRIES).profileMetaPatch).toEqual({
      difficulty: 'tactician', currentAct: 'act2', giftBagsEnabled: true,
      enabledGiftBags: ['nine-lives', 'animal-empathy'],
    });
    expect(profile.enabledGiftBags).toEqual(['nine-lives']);
  });

  it('retains positive observations with partial tag/skill coverage, excluding future acts', () => {
    const save = makeSyntheticSave({
      currentAct: 'act1', quests: [], coverage: { ...coverage, tags: false, skills: false },
    });
    expect(computeSaveSyncPlan(save, profile, ALL_ENTRIES).newlyCompleted.map((c) => c.entryId).sort())
      .toEqual(['q-a1-the-arena-of-fort-joy', 'sk-a1-bless', 'u-a1-gloves-of-teleportation']);
  });

  it('requires the full skill group and distinguishes the inert idol from the glowing one', () => {
    const save = makeSyntheticSave({
      partySkills: ['Shout_FlamingSkin'], ownedItemStats: ['Quest_Resurrection_Idol_Inert'],
      partyTags: [], quests: [],
    });
    const plan = computeSaveSyncPlan(save, profile, ALL_ENTRIES);
    expect(plan.newlyCompleted).toEqual([]);
    expect(plan.unknown).toHaveLength(2);
    save.partySkills.push('Shout_IceSkin', 'Shout_JellyfishSkin', 'Shout_PoisonousSkin');
    save.ownedItemStats.push('Quest_Resurrection_Idol');
    expect(computeSaveSyncPlan(save, profile, ALL_ENTRIES).newlyCompleted.map((c) => c.entryId).sort())
      .toEqual(['sk-a2-elemental-skins', 'u-a2-glowing-idol-of-rebirth']);
  });
});
