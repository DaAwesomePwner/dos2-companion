import type { ParsedQuestEntry } from '../extractSaveData';

// COMPLETION is also used when an objective becomes impossible. For records
// with a history, require every listed state on the exact journal ID. The
// history is cumulative, so an earlier rescue can coexist with a later death.
const terminalStates: Record<string, string[]> = {
  TUT_ShipMurder: ['Rescued'],
  TUT_ShipInvestigation: ['AfterWindego'],
  RC_FTJ_SourceCollar: ['EndSourceCollar'],
  RC_FTJ_SoulJar: ['DestroyedSJ'],
  FTJ_SaheilaFate: ['SaheilaAlive', 'FoundElf'],
  FTJ_Escape: ['EnterDunes'],
  FTJ_Elodi: ['ElodiThanks'],
  RC_FTJ_OlgoSaheila: ['SaheilaThanks'],
  RC_FTJ_MurderousGheist: ['YarrowReunited'],
  FTJ_Teleporter: ['PuzzleStart', 'End'],
  FTJ_Arena: ['Fought_Arena_Won'],
  FTJ_Escape_Island: ['EscapeLadyVengeance'],
  FTJ_SW_CursedPig: ['BlessedAllPigs', 'CuredPigAmadia'],
  FTJ_SW_PurgedDragon: ['UnpurgedDragon'],
  FTJ_SW_Tyrant: ['FoundAll'],
  CaptainArmour: ['CAS00_COMPLETION'],
  FTJ_SW_Illusionist: ['DestroyIllusionistJar'],
  FTJ_SW_BraccusArmory: ['OpenRaanaarArmory'],
  FTJ_SW_UndeadTowerMaze: ['EndMaze'],
  FTJ_SW_Necromancers: ['DestroyedSoulJars'],
  FTJ_SW_HurtSeekers: ['AllHealed'],
  FTJ_SW_BatteredAndCornered: ['FreedCorneredPaladin'],
  FTJ_SW_Shriekers: ['Destroy_Shrieker'],
  LV_Main: ['DallisAssault_End'],
  LV_HoE_Main: ['EndAct'],

  RC_DW_WreckedCaravan: ['ReportedCaravan'],
  RC_DW_ShadowOverDriftwood: ['ShowedMordusAmuletToLohar'],
  RC_DW_FunnyMeat: ['Investigation_Over'],
  RC_DW_Arena: ['ArenaChampion'],
  RC_DW_SpidersKiss: ['Completed'],
  RC_DW_SurpriseDate: ['Lovrik_DeathRevenge'],
  RC_WC_TheDeadTrader: ['CloseKilledGarvan'],
  RC_DW_Beggar: ['HelpedDog', 'ExtortedBeggar'],
  RC_DW_SourceLich: ['CacheShown'],
  RC_DU_HeroicRescue: ['MariThank'],
  RC_DF_PolyLovers: ['SavedCows'],
  RC_GY_UglyBird: ['FoundEgg'],
  RC_WH_SeaGodStatue: ['AllTorchesLit', 'Reward'],
  RC_GY_RykersContract: ['DeliveredAtaraxianTablet', 'KilledRyker'],
  RC_GY_Godslayer: ['GaveParts'],
  RC_GY_KillRyker: ['Killed', 'Reported'],
  RC_GY_MemorialOfHeroes: ['GraveyardChest', 'SawmillChest', 'OilfieldChest', 'FarmlandsChest'],
  RC_GY_BuriedLizard: ['BurnedLeg', 'LizardPoof'],
  RC_GY_PurgedDaughter: ['ToldHealerOfLife'],
  RC_OIL_ThirdHouse: ['RescuedSourcerer', 'Reward'],
  RC_BF_CorneredSourcerer: ['ThankedSourcerer'],
  RC_MIL_ElvenBurial: ['PerformedRitual_Well'],
  RC_DF_PaladinCheckpoint: ['Finished'],
  RC_OIL_Main: ['EternalKilled'],
  RC_FL_GarethFarm: ['ConvincedReturn'],
  RC_MIL_RescuingSaheila: ['SaheilaThanks'],
  RC_BI_TheVaults: ['Completed'],
  RC_BI_TheVaults_SUBA: ['KilledGodwoken'],
  RC_BI_TheVaults_SUBB: ['TookKid'],
  RC_BI_TheVaults_SUBC: ['SavedAdventurer'],
};

export function hasTerminalStates({ id, activatedStates }: ParsedQuestEntry) {
  return terminalStates[id]?.every((state) => activatedStates.includes(state)) ?? false;
}

const contraryStates: Record<string, string[]> = {
  FTJ_SW_BatteredAndCornered: ['PaladinDead', 'MurderedPaladin'],
  RC_DU_HeroicRescue: ['MariDead'],
  RC_OIL_ThirdHouse: ['SourcererDead', 'FamilyLeftSourcererDead', 'NoReward'],
  RC_BI_TheVaults_SUBC: ['KilledAdventurer'],
  RC_DF_PolyLovers: ['CowsAreDead', 'CowsFled'],
  RC_MIL_RescuingSaheila: ['SaheilaDead', 'ToldSaheilaDead'],
  RC_DF_PaladinCheckpoint: ['PaladinDead'],
};

export function hasFailure({ id, activatedStates, objectiveId }: ParsedQuestEntry) {
  const negative = /fail|abandon|cancel|unsuccessful|abort|incomplete|closeleft/i;
  return [objectiveId, ...activatedStates].some((token) => {
    const state = token.startsWith(id + '_') ? token.slice(id.length + 1) : token;
    // A failed persuasion leads to the required fight in this vault.
    if (id === 'RC_BI_TheVaults_SUBA' && state === 'GodwokenPersuasionFail' &&
        activatedStates.includes('KilledGodwoken')) return false;
    // AbandonedHouse is a location. Still inspect the rest of the token.
    const status = id === 'RC_DW_ShadowOverDriftwood' ? state.replace(/^AbandonedHouse_/, '') : state;
    return negative.test(status) || contraryStates[id]?.includes(state);
  });
}
