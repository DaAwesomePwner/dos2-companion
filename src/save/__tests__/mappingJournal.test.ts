import { describe, expect, it } from 'vitest';
import { ALL_ENTRIES, ENTRIES_BY_ID } from '../../data';
import { createDefaultProfile } from '../../state/profile/model';
import type { ParsedDos2Save, ParsedQuestEntry } from '../extractSaveData';
import { computeSaveSyncPlan, type SaveSyncPlan } from '../grimoireMapper';
import { journalQuest, makeSyntheticSave } from './mappingFixtures';

const completed = { closed: true, objectiveId: 'COMPLETION' };

function preview(quests: ParsedQuestEntry[], overrides: Partial<ParsedDos2Save> = {}) {
  const save = makeSyntheticSave({ quests, partySkills: [], partyTags: [], ownedItemStats: [], ...overrides });
  return computeSaveSyncPlan(save, createDefaultProfile(), ALL_ENTRIES);
}

function expectNoChanges(plan: SaveSyncPlan) {
  expect(plan.newlyCompleted).toEqual([]);
  expect(plan.inferredCompletions).toEqual([]);
  expect(plan.newlyMissed).toEqual([]);
  expect(plan.activeEntryIds).toEqual([]);
}

describe('journal evidence', () => {
  it('only credits the exact Devourer chapter even after the parent closes in Act IV', () => {
    const plan = preview([journalQuest('DevourerArmour', {
      ...completed, activatedStates: ['DEV01_FoundArmourPiece1'],
    })], { currentAct: 'act4' });
    expect(plan.newlyCompleted).toMatchObject([{ entryId: 'q-a1-a-hunger-from-beyond' }]);
    expect(plan.inferredCompletions).toEqual([]);
    expect(plan.newlyMissed).toEqual([]);
    expect(plan.activeEntryIds).toEqual([]);
  });

  it('never promotes vague prefixes, unrelated states, parent closure or act advancement', () => {
    expectNoChanges(preview([
      journalQuest('DevourerArmour', {
        ...completed, activatedStates: ['DEV01_FoundArmourPiece10', 'DEV02_Started', 'DEV03_'],
      }),
      journalQuest('ContaminationArmour', { ...completed, activatedStates: ['CON02_TroubledMagisterHelped'] }),
      journalQuest('FTJ_OriginSebille', { ...completed, activatedStates: ['Act2Start', 'Act4Start'] }),
      journalQuest('VultureArmour', completed),
      journalQuest('CoS_Main', completed),
      journalQuest('TUT_ShipMurder_Weapons', completed),
      journalQuest('GLO_SirLora', completed),
      journalQuest('FTJ_Voice'),
    ], { currentAct: 'act4' }));
  });

  it('cannot resolve a shared journal ID even when only one tracker entry is loaded', () => {
    const windego = journalQuest('ARX_Windego', completed);
    const plan = preview([windego], { currentAct: 'act4' });
    expectNoChanges(plan);
    expect(plan.unknown.map((c) => c.entryId).sort()).toEqual([
      'q-a4-mercy-is-power', 'q-a4-the-missing-prisoners',
    ]);
    const only = ENTRIES_BY_ID.get('q-a4-mercy-is-power')!;
    expectNoChanges(computeSaveSyncPlan(plan.save, plan.expectedProfile, [only]));
    const distinct = preview([windego, journalQuest('ARX_MercyIsPower', completed)], { currentAct: 'act4' });
    expect(distinct.newlyCompleted).toMatchObject([{ entryId: only.id }]);
  });

  it('does not pick a winning duplicate, merge aliases or infer from a child’s parent ID', () => {
    const plan = preview([
      journalQuest('FTJ_Escape'), journalQuest('FTJ_Escape', completed),
      journalQuest('FTJ_Buddy'), journalQuest('FTJ_Emmie', completed),
      journalQuest('Unmapped', { ...completed, parentId: 'FTJ_Elodi' }),
    ]);
    expectNoChanges(plan);
    expect(plan.unmappedJournalQuests).toEqual(['Unmapped']);
  });

  it.each([
    { ...completed, archived: true }, { ...completed, archived: null }, { closed: null },
    { closed: true, activatedStates: ['HasPotion'] }, { closed: true, objectiveId: 'FAILED' },
    { ...completed, activatedStates: ['HasPotion'] },
    { ...completed, activatedStates: ['QuestFailed'] }, { activatedStates: ['Failed'] },
  ])('leaves ambiguous and failed current quests unchanged (%j)', (flags) => {
    const plan = preview([journalQuest('RC_DF_PolyLovers', flags)]);
    expectNoChanges(plan);
    expect(plan.unknown).toMatchObject([{ confidence: 'unknown', reason: expect.any(String) }]);
    expect(plan.unknown[0]).not.toHaveProperty('to');
  });

  it('keeps contradictory outcomes uncertain even with a champion tag or an exact success state', () => {
    const plan = preview([
      journalQuest('RC_DW_Arena', { ...completed, activatedStates: ['ArenaChampion'] }),
      journalQuest('RC_DW_Arena', { closed: true, objectiveId: 'FAILED' }),
      journalQuest('FTJ_Elodi', { closed: true, objectiveId: 'FAILED', activatedStates: ['ElodiThanks'] }),
    ], { partyTags: ['CHAMPION_DW'] });
    expectNoChanges(plan);
    expect(plan.unknown).toHaveLength(2);
  });

  it('requires individual opt-in for chapter clues and explicit past-act failures', () => {
    const plan = preview([
      journalQuest('DevourerArmour', { activatedStates: ['DEV02_FoundArmourPiece2'] }),
      journalQuest('FTJ_Elodi', { closed: true, activatedStates: ['Failed'] }),
      journalQuest('FTJ_Teleporter'),
      journalQuest('FTJ_Escape', { closed: true, objectiveId: 'FAILED' }), // non-missable
    ]);
    expect(plan.newlyCompleted).toEqual([]);
    expect(plan.inferredCompletions).toMatchObject([{
      entryId: 'q-a2-a-hunger-from-beyond', confidence: 'inferred', defaultSelected: false, to: 'done',
    }]);
    expect(plan.newlyMissed).toMatchObject([{
      entryId: 'q-a1-the-shakedown', confidence: 'inferred', defaultSelected: false, to: 'missed',
    }]);
    const profile = createDefaultProfile();
    profile.entries = { 'q-a2-a-hunger-from-beyond': 'done', 'q-a1-the-shakedown': 'missed' };
    expectNoChanges(computeSaveSyncPlan(plan.save, profile, ALL_ENTRIES));
  });

  it('does not infer misses from empty or sparse journals or absent origin data', () => {
    const coverage = makeSyntheticSave().coverage;
    expectNoChanges(preview([], { currentAct: 'act4', coverage: { ...coverage, journal: 'empty' } }));
    expectNoChanges(preview([
      journalQuest('FTJ_OriginFane', { activatedStates: ['MetGratiana_Undead'] }),
      journalQuest('FTJ_OriginSebille', { activatedStates: ['RoostDead'] }),
      journalQuest('ARX_Main', completed),
    ], { mainCharacter: null, partyOrigins: [], coverage: { ...coverage, partyOrigins: false } }));
    expectNoChanges(preview([journalQuest('RC_DF_PolyLovers')], { currentAct: null }));
  });
});
