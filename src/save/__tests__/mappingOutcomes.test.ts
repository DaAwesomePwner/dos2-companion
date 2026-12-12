import { describe, expect, it } from 'vitest';
import { ALL_ENTRIES } from '../../data';
import { createDefaultProfile } from '../../state/profile/model';
import type { ParsedQuestEntry } from '../extractSaveData';
import { computeSaveSyncPlan } from '../grimoireMapper';
import { journalQuest, makeSyntheticSave } from './mappingFixtures';

function finished(id: string, ...activatedStates: string[]) {
  return journalQuest(id, { closed: true, objectiveId: 'COMPLETION', activatedStates });
}

function preview(...quests: ParsedQuestEntry[]) {
  const save = makeSyntheticSave({ quests, partyTags: [], partySkills: [], ownedItemStats: [] });
  return computeSaveSyncPlan(save, createDefaultProfile(), ALL_ENTRIES);
}

describe('closed journal histories', () => {
  it.each([
    ['RC_DW_ShadowOverDriftwood', 'shadow-over-driftwood', 'AbandonedHouse_Start', 'ShowedMordusAmuletToLohar'],
    ['RC_DW_WreckedCaravan', 'the-wrecked-caravan', 'ReportedCaravan', 'ToldMagisterVoidwoken'],
    ['RC_DW_FunnyMeat', 'missing-magisters', 'Cook_Killed', 'Cook_ReportedDead', 'Investigation_Over'],
    ['RC_DW_Arena', 'the-driftwood-arena', 'ArenaChampion', 'Treasury_Entered'],
    ['RC_DW_SpidersKiss', 'a-web-of-desire', 'Start', 'Completed'],
    ['RC_DU_HeroicRescue', 'they-shall-not-pass', 'KilledVoidwoken', 'MariLowBridge', 'MariThank'],
    ['RC_DF_PaladinCheckpoint', 'dark-dealings-in-the-blackpits', 'EnterOilrig', 'Finished'],
    ['RC_WC_TheDeadTrader', 'aggressive-takeover', 'KilledGarvan', 'CloseKilledGarvan'],
    ['RC_BF_CorneredSourcerer', 'window-of-opportunity', 'FoundSituation', 'ThankedSourcerer'],
    ['RC_WH_SeaGodStatue', 'the-burning-prophet', 'AllTorchesLit', 'Reward'],
    ['RC_GY_KillRyker', 'the-reluctant-servants', 'Started', 'Killed', 'Reported'],
    ['RC_GY_BuriedLizard', 'stranger-in-a-strange-land', 'BurnedLeg', 'LizardPoof'],
    ['RC_GY_Godslayer', 'all-in-the-family', 'HaveBothParts', 'GaveParts'],
    ['RC_OIL_Main', 'the-midnight-oil', 'EternalFight', 'EternalKilled'],
    ['RC_MIL_RescuingSaheila', 'the-elven-seer', 'RescuedSaheila', 'SaheilaThanks'],
    ['RC_BI_TheVaults', 'the-forgotten-and-the-damned', 'LocatedVaults', 'Completed'],
    ['RC_BI_TheVaults_SUBA', 'delusions-of-grandeur', 'GodwokenPersuasionFail', 'KilledGodwoken'],
    ['RC_BI_TheVaults_SUBB', 'silent-as-the-grave', 'KidMet', 'TookKid'],
    ['RC_BI_TheVaults_SUBC', 'bound-by-pain', 'AdventurerMet', 'SavedAdventurer'],
  ])('selects only the matching Act II quest for %s', (id, slug, ...states) => {
    const plan = preview(finished(id, ...states));
    expect(plan.newlyCompleted).toMatchObject([{
      entryId: 'q-a2-' + slug, confidence: 'confirmed', defaultSelected: true,
    }]);
    expect(plan.activeEntryIds).toEqual([]);
  });

  it('ignores unrelated records even alongside their former matches', () => {
    const plan = preview(
      finished('RC_BI_Druid'), finished('RC_GY_LizardSpeakingLizard'), finished('RC_DW_FishermanRing'),
      finished('RC_GY_RykersSpider'), finished('RC_OIL_FourthHouse'),
      journalQuest('RC_MIL_AvengingSaheila'), journalQuest('RC_MIL_ElfTest'),
      finished('RC_BI_TheVaults', 'Completed'), finished('RC_GY_BuriedLizard', 'BurnedLeg', 'LizardPoof'),
    );
    expect(plan.newlyCompleted.map((c) => c.entryId).sort()).toEqual([
      'q-a2-stranger-in-a-strange-land', 'q-a2-the-forgotten-and-the-damned',
    ]);
    expect(plan.activeEntryIds).toEqual([]);
    expect(plan.unknown).toEqual([]);
  });

  it.each([
    ['RC_OIL_ThirdHouse', 'RescuedSourcerer', 'SourcererDead', 'FamilyLeftSourcererDead'],
    ['RC_OIL_ThirdHouse', 'RescuedSourcerer', 'Reward', 'SourcererDead'],
    ['RC_BI_TheVaults_SUBC', 'DestroyedPillarsAdventurer', 'KilledAdventurer'],
    ['RC_BI_TheVaults_SUBA', 'GodwokenPersuasionFail', 'KilledGodwoken', 'Failed'],
    ['RC_DW_ShadowOverDriftwood', 'AbandonedHouse_QuestFailed', 'ShowedMordusAmuletToLohar'],
    ['RC_DW_ShadowOverDriftwood', 'Abandoned', 'ShowedMordusAmuletToLohar'],
    ['RC_DW_ShadowOverDriftwood', 'KilledBoss', 'MordusDropProof'],
    ['RC_DW_DwarvenCriminals', 'KilledJulian'],
    ['RC_BI_ThePresence', 'UnexpectedWelcome', 'LizardDemonDead'],
    ['RC_GY_RykersContract', 'FoundAtaraxianTablet', 'BetrayedByRyker', 'KilledRyker'],
    ['RC_GY_KillRyker', 'Killed'],
    ['RC_DF_PolyLovers', 'HasPotion', 'GavePotionTo000'],
    ['RC_DU_HeroicRescue', 'MariThankLater'],
    ['RC_DU_HeroicRescue', 'Completed'],
    ['RC_MIL_SelenHead', 'AteHead'],
  ])('leaves incomplete or conflicting %s histories unchanged', (id, ...states) => {
    const plan = preview(finished(id, ...states));
    expect(plan.unknown).toHaveLength(1);
    expect(plan.newlyCompleted).toEqual([]);
    expect(plan.inferredCompletions).toEqual([]);
    expect(plan.newlyMissed).toEqual([]);
    expect(plan.activeEntryIds).toEqual([]);
  });

  it('requires intact flags and a unique record with a completion objective', () => {
    const quest = finished('RC_DU_HeroicRescue', 'MariThank');
    for (const overrides of [{ archived: true }, { archived: null }, { closed: false }, { objectiveId: '' }]) {
      expect(preview({ ...quest, ...overrides }).newlyCompleted).toEqual([]);
    }
    expect(preview(quest, quest).newlyCompleted).toEqual([]);
  });

  it('accepts explicit past Act I outcomes, including archived successes only', () => {
    const plan = preview(
      finished('FTJ_Escape', 'StartEscape', 'EnterDunes'),
      { ...finished('FTJ_SW_HurtSeekers', 'Start', 'AllHealed'), archived: true },
      { ...finished('FTJ_Elodi', 'MetElodi'), archived: true },
      { ...finished('FTJ_Teleporter'), archived: true },
      finished('FTJ_SW_StuckHaunting', 'DestroyedGratianaJar'),
    );
    expect(plan.newlyCompleted.map((c) => c.entryId).sort()).toEqual(['q-a1-healing-touch', 'q-a1-the-escape']);
    expect(plan.unknown).toHaveLength(3);
  });
});

describe('open quests and cross-act milestones', () => {
  it.each([
    ['DevourerArmour', 'DEV02_FoundNoteRC', 'q-a2-a-hunger-from-beyond'],
    ['ContaminationArmour', 'CON02_MagisterBlackpits', 'q-a2-seed-of-power'],
  ])('tracks only open Act II clues for %s', (id, state, entry) => {
    expect(preview(journalQuest(id, { activatedStates: [state] })).activeEntryIds).toEqual([entry]);
    expect(preview(finished(id, state)).activeEntryIds).toEqual([]);
  });
  it.each([
    ['FTJ_COM_Ifan_SUBA', 'ifan'], ['FTJ_Ifan_DarkFaction_SUBA', 'ifan'],
    ['FTJ_COM_Sebille_SUBC', 'sebille'], ['FTJ_Ifan_DarkFaction_SUBB', ''],
  ])('offers only the matching origin milestone for %s', (id, origin) => {
    const save = preview(finished(id, 'RoostDead')).save;
    save.partyOrigins = ['ifan', 'sebille'];
    const plan = computeSaveSyncPlan(save, createDefaultProfile(), ALL_ENTRIES);
    expect(plan.inferredCompletions).toMatchObject(origin ? [{ entryId: 'q-a2-origin-' + origin, defaultSelected: false }] : []);
  });
  it('leaves archived quests in the current act unchanged', () => {
    const save = preview({ ...finished('FTJ_Escape', 'EnterDunes'), archived: true }).save;
    expect(computeSaveSyncPlan({ ...save, currentAct: 'act1' }, createDefaultProfile(), ALL_ENTRIES).newlyCompleted).toEqual([]);
  });
  it('tracks only the correct current objectives, including location names and shared quests', () => {
    const plan = preview(
      journalQuest('RC_DF_PaladinCheckpoint', { activatedStates: ['EnterBlackPits', 'MetJonathan'] }),
      journalQuest('RC_OIL_ThirdHouse', { activatedStates: ['SentHannag', 'FoundSourcerer'] }),
      journalQuest('RC_DW_ShadowOverDriftwood', { objectiveId: 'RC_DW_ShadowOverDriftwood_AbandonedHouse_Start' }),
      journalQuest('RC_BF_ThePresence', { activatedStates: ['ReportedKilledLizardDemon', 'GotTaskGetDemonsName'] }),
      journalQuest('DevourerArmour', { activatedStates: ['DEV01_FoundNoteFTJ'] }),
      journalQuest('VultureArmour', { activatedStates: ['VUL02_VultureCalm'] }),
    );
    expect(plan.activeEntryIds).toEqual([
      'q-a2-a-hunter-of-wicked-things', 'q-a2-dark-dealings-in-the-blackpits',
      'q-a2-keep-calm-and-carrion', 'q-a2-on-the-ropes', 'q-a2-shadow-over-driftwood',
    ]);
    expect(plan.newlyCompleted).toEqual([]);
  });

  it('confirms crafting and the full Devourer milestone without crediting other chapters', () => {
    const plan = preview(
      finished('VultureArmour', 'VUL01_AfterReadingBook1', 'VUL02_ArmourCrafted'),
      journalQuest('DevourerArmour', { activatedStates: ['DEV02_ExperiencedVision', 'DEV02_FoundArmourPiece2'] }),
      journalQuest('ContaminationArmour', { activatedStates: ['CON02_PickedUpSproutedArmour'] }),
    );
    expect(plan.newlyCompleted.map((c) => c.entryId).sort()).toEqual([
      'q-a2-a-hunger-from-beyond', 'q-a2-keep-calm-and-carrion',
    ]);
    expect(plan.inferredCompletions).toMatchObject([
      { entryId: 'q-a1-keep-calm-and-carrion', defaultSelected: false },
      { entryId: 'q-a2-seed-of-power', defaultSelected: false },
    ]);
  });
});
