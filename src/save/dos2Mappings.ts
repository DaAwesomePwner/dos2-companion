/**
 * Declarative mapping tables linking Divinity: Original Sin 2 — Definitive Edition
 * internal identifiers (Journal Quest IDs, ActivatedState tokens, Item Stats, Skill MapKeys,
 * and Character Tags) to Rivellon Completionist Grimoire entry IDs.
 */

export interface QuestMappingRule {
  entryId: string;
  questIds: string[];
  /** All listed states are required. Shared journal IDs alone never establish a chapter. */
  confirmedStates?: string[];
  /** Evidence that an open shared record is tracking this chapter. */
  activeStates?: string[];
  /** Relevant chapter milestones which may represent only part of the tracker objective. */
  inferredStates?: string[];
  doneIfTag?: string;
}

/** Related records with narrower or broader scope than the tracker objective. */
export const CONTEXT_ONLY_QUEST_IDS = new Set([
  'TUT_ShipMurder_Weapons', // One shipboard objective, not the whole prologue.
  'GLO_SirLora', // Campaign companion record, not the Act IV finale.
]);

export const QUEST_MAPPING_RULES: QuestMappingRule[] = [
  // =========================================================================
  // ACT I — THE MERRYWEATHER, FORT JOY, HOLLOW MARSHES & LADY VENGEANCE
  // =========================================================================
  { entryId: 'q-a1-troubled-waters', questIds: ['TUT_ShipMurder', 'TUT_ShipMurder_Weapons'] },
  { entryId: 'q-a1-death-belowdecks', questIds: ['TUT_ShipInvestigation'] },
  { entryId: 'q-a1-the-voices', questIds: ['FTJ_Voice'] },
  { entryId: 'q-a1-the-collar', questIds: ['RC_FTJ_SourceCollar', 'FTJ_SourceCollar'] },
  { entryId: 'q-a1-withermoores-soul-jar', questIds: ['RC_FTJ_SoulJar', 'FTJ_SoulJar'] },
  { entryId: 'q-a1-the-tribe-of-saheila', questIds: ['FTJ_SaheilaFate'] },
  { entryId: 'q-a1-seed-of-power', questIds: ['ContaminationArmour'] },
  {
    entryId: 'q-a1-origin-red-prince',
    questIds: ['FTJ_OriginRedPrince', 'FTJ_COM_RedPrince'],
    inferredStates: ['Bahara', 'Stingtail'],
  },
  {
    entryId: 'q-a1-origin-fane',
    questIds: ['FTJ_OriginFane', 'FTJ_COM_Fane'],
    inferredStates: ['MetGratiana_Undead'],
  },
  {
    entryId: 'q-a1-origin-beast',
    questIds: ['FTJ_OriginBeast', 'FTJ_COM_Beast'],
    inferredStates: ['ShipmentDeathFog'],
  },
  { entryId: 'q-a1-the-escape', questIds: ['FTJ_Escape'] },
  { entryId: 'q-a1-signs-of-resistance', questIds: ['FTJ_Seeker'] },
  { entryId: 'q-a1-the-shakedown', questIds: ['FTJ_Elodi'] },
  { entryId: 'q-a1-the-imprisoned-elf', questIds: ['RC_FTJ_OlgoSaheila', 'FTJ_OlgoSaheila'] },
  { entryId: 'q-a1-the-murderous-gheist', questIds: ['RC_FTJ_MurderousGheist', 'FTJ_MurderousGheist'] },
  { entryId: 'q-a1-the-teleporter', questIds: ['FTJ_Teleporter'] },
  { entryId: 'q-a1-finding-emmie', questIds: ['FTJ_Buddy', 'FTJ_Emmie'] },
  { entryId: 'q-a1-the-arena-of-fort-joy', questIds: ['FTJ_Arena'], doneIfTag: 'CHAMPION_FTJ' },
  {
    entryId: 'q-a1-origin-sebille',
    questIds: ['FTJ_OriginSebille', 'FTJ_COM_Sebille'],
    inferredStates: ['Zaleskar', 'Stingtail'],
  },
  {
    entryId: 'q-a1-origin-ifan',
    questIds: ['FTJ_COM_Ifan', 'FTJ_Ifan_DarkFaction'],
    inferredStates: ['AfterAlexandarFight', 'AlexandarKilled', 'Zaleskar'],
  },
  {
    entryId: 'q-a1-origin-lohse',
    questIds: ['FTJ_OriginLohse', 'FTJ_COM_Lohse'],
    inferredStates: ['Saheila_Lives', 'Saheila_Dead'],
  },
  { entryId: 'q-a1-nothing-but-childs-play', questIds: ['FTJ_HideAndSeek', 'FTJ_Mody'] },
  {
    entryId: 'q-a1-keep-calm-and-carrion',
    questIds: ['VultureArmour'],
    // The book can be read after leaving Fort Joy.
    inferredStates: ['VUL01_AfterReadingBook1'],
  },
  { entryId: 'q-a1-escape-from-reapers-eye', questIds: ['FTJ_Escape_Island'] },
  { entryId: 'q-a1-the-burning-pigs', questIds: ['FTJ_SW_CursedPig'] },
  { entryId: 'q-a1-the-purged-dragon', questIds: ['FTJ_SW_PurgedDragon'] },
  { entryId: 'q-a1-artefacts-of-the-tyrant', questIds: ['FTJ_SW_Tyrant'] },
  { entryId: 'q-a1-threads-of-a-curse', questIds: ['CaptainArmour'] },
  { entryId: 'q-a1-the-vault-of-braccus-rex', questIds: ['FTJ_SW_Illusionist'] },
  { entryId: 'q-a1-the-cursed-ring', questIds: ['FTJ_SW_CursedRing'] },
  { entryId: 'q-a1-the-armoury', questIds: ['FTJ_SW_BraccusArmory'] },
  { entryId: 'q-a1-the-gargoyles-maze', questIds: ['FTJ_SW_UndeadTowerMaze'] },
  { entryId: 'q-a1-a-fate-worse-than-death', questIds: ['FTJ_SW_Necromancers'] },
  {
    entryId: 'q-a1-a-hunger-from-beyond',
    questIds: ['DevourerArmour'],
    confirmedStates: ['DEV01_FoundArmourPiece1'],
    inferredStates: ['DEV01_ExperiencedVision'],
  },
  { entryId: 'q-a1-healing-touch', questIds: ['FTJ_SW_HurtSeekers'] },
  { entryId: 'q-a1-the-eternal-worshipper', questIds: ['FTJ_SW_StuckHaunting'] },
  { entryId: 'q-a1-most-dangerous-when-cornered', questIds: ['FTJ_SW_BatteredAndCornered'] },
  { entryId: 'q-a1-the-shriekers', questIds: ['FTJ_SW_Shriekers'] },
  { entryId: 'q-a1-call-to-arms', questIds: ['FTJ_SW_CallToArms'] },
  { entryId: 'q-a1-lady-o-war', questIds: ['LV_Main'] },
  { entryId: 'q-a1-to-the-hall-of-echoes', questIds: ['LV_HoE_Main'] },

  // =========================================================================
  // ACT II — REAPER'S COAST
  // =========================================================================
  { entryId: 'q-a2-powerful-awakening', questIds: ['RC_DW_Meistr'] },
  { entryId: 'q-a2-the-nameless-isle', questIds: ['RC_Main', 'CoS_Main'] },
  { entryId: 'q-a2-the-wrecked-caravan', questIds: ['RC_DW_WreckedCaravan'] },
  { entryId: 'q-a2-shadow-over-driftwood', questIds: ['RC_DW_ShadowOverDriftwood'] },
  { entryId: 'q-a2-the-law-of-the-order', questIds: ['RC_DW_DwarvenCriminals'] },
  { entryId: 'q-a2-missing-magisters', questIds: ['RC_DW_FunnyMeat'] },
  { entryId: 'q-a2-the-driftwood-arena', questIds: ['RC_DW_Arena'], doneIfTag: 'CHAMPION_DW' },
  { entryId: 'q-a2-a-web-of-desire', questIds: ['RC_DW_SpidersKiss'] },
  { entryId: 'q-a2-love-has-a-price', questIds: ['RC_DW_SurpriseDate'] },
  { entryId: 'q-a2-aggressive-takeover', questIds: ['RC_WC_TheDeadTrader'] },
  { entryId: 'q-a2-strange-cargo', questIds: ['RC_DW_Higba', 'RC_DW_StrangeCargo'] },
  { entryId: 'q-a2-red-ink-in-the-ledger', questIds: ['RC_DW_RedInk', 'RC_DW_TavernDebt'] },
  { entryId: 'q-a2-the-snoozing-adventurer', questIds: ['RC_DW_SnoozingAdventurer', 'RC_DW_Drunk'] },
  { entryId: 'q-a2-a-man-and-his-dog', questIds: ['RC_DW_Beggar'] },
  { entryId: 'q-a2-hide-and-seek', questIds: ['RC_DW_HideAndSeek', 'RC_DW_Shark'] },
  { entryId: 'q-a2-a-taste-of-freedom', questIds: ['RC_DW_SourceLich'] },
  { entryId: 'q-a2-they-shall-not-pass', questIds: ['RC_DU_HeroicRescue'] },
  { entryId: 'q-a2-counting-your-chickens', questIds: ['RC_DF_CountingChickens', 'RC_DW_CountingChickens', 'RC_DF_Chicken'] },
  { entryId: 'q-a2-treated-like-cattle', questIds: ['RC_DF_PolyLovers'] },
  { entryId: 'q-a2-the-ugly-little-bird', questIds: ['RC_GY_UglyBird'] },
  { entryId: 'q-a2-a-trial-for-all-seasons', questIds: ['RC_DF_FourSeasons', 'RC_BF_FourSeasons', 'RC_FourSeasons'] },
  {
    entryId: 'q-a2-keep-calm-and-carrion',
    questIds: ['VultureArmour'],
    confirmedStates: ['VUL02_ArmourCrafted'],
    activeStates: ['VUL02_VultureAppearNoBook', 'VUL02_VultureCalm'],
  },
  { entryId: 'q-a2-the-burning-prophet', questIds: ['RC_WH_SeaGodStatue'] },
  { entryId: 'q-a2-origin-beast', questIds: ['FTJ_OriginBeast', 'RC_ARX_TheImperialDwarves'] },
  { entryId: 'q-a2-a-generous-offer', questIds: ['RC_GY_RykersContract'] },
  { entryId: 'q-a2-all-in-the-family', questIds: ['RC_GY_Godslayer'] },
  { entryId: 'q-a2-the-reluctant-servants', questIds: ['RC_GY_KillRyker'] },
  { entryId: 'q-a2-heroes-rest', questIds: ['RC_GY_MemorialOfHeroes'] },
  { entryId: 'q-a2-an-existential-crisis', questIds: ['RC_GY_Crispin', 'RC_GY_ExistentialCrisis'] },
  { entryId: 'q-a2-stranger-in-a-strange-land', questIds: ['RC_GY_BuriedLizard'] },
  { entryId: 'q-a2-a-danger-to-herself-and-others', questIds: ['RC_GY_PurgedDaughter'] },
  {
    entryId: 'q-a2-a-hunger-from-beyond',
    questIds: ['DevourerArmour'],
    confirmedStates: ['DEV02_FoundArmourPiece2', 'DEV02_ExperiencedVision'],
    inferredStates: ['DEV02_FoundArmourPiece2'],
    activeStates: ['DEV02_FoundNoteRC', 'DEV02_SpiritRequest2'],
  },
  { entryId: 'q-a2-on-the-ropes', questIds: ['RC_OIL_ThirdHouse'] },
  { entryId: 'q-a2-window-of-opportunity', questIds: ['RC_BF_CorneredSourcerer'] },
  {
    entryId: 'q-a2-a-hunter-of-wicked-things',
    questIds: ['RC_BF_ThePresence'],
    inferredStates: ['ReportedToJahan', 'JahanComplete'],
    activeStates: [
      'FoundDemonHunter', 'GotTaskKillLizardDemon', 'KilledLizardDemon',
      'ReportedKilledLizardDemon', 'GotTaskGetDemonsName', 'FoundOutDemonsName',
    ],
  },
  { entryId: 'q-a2-eithne-the-trader', questIds: ['RC_DF_UndeadTrader'] },
  { entryId: 'q-a2-burial-rites', questIds: ['RC_MIL_ElvenBurial'] },
  {
    entryId: 'q-a2-seed-of-power',
    questIds: ['ContaminationArmour'],
    inferredStates: ['CON02_Complete', 'CON02_PickedUpSproutedArmour'],
    activeStates: ['CON02_MagisterBlackpits', 'CON02_ScionInCamp_HasntMet'],
  },
  {
    entryId: 'q-a2-origin-lohse',
    questIds: ['FTJ_OriginLohse', 'FTJ_COM_Lohse'],
    inferredStates: ['JahanQuestPart1Done', 'JahanToldSameDemon'],
  },
  { entryId: 'q-a2-dark-dealings-in-the-blackpits', questIds: ['RC_DF_PaladinCheckpoint'] },
  { entryId: 'q-a2-the-midnight-oil', questIds: ['RC_OIL_Main'] },
  {
    entryId: 'q-a2-origin-fane',
    questIds: ['FTJ_OriginFane'],
    inferredStates: ['Aetera'],
  },
  { entryId: 'q-a2-unlikely-lovers', questIds: ['RC_FL_BrokenPromises'] },
  { entryId: 'q-a2-almiras-request', questIds: ['RC_FL_TabletForAlmira'] },
  { entryId: 'q-a2-burying-the-past', questIds: ['RC_FL_GarethFarm'] },
  { entryId: 'q-a2-the-elven-seer', questIds: ['RC_MIL_RescuingSaheila'] },
  { entryId: 'q-a2-finders-fee', questIds: ['RC_MIL_SelenHead'] },
  {
    entryId: 'q-a2-origin-red-prince',
    questIds: ['FTJ_COM_RedPrince_Princess', 'FTJ_COM_RedPrince_HouseOfShadows'],
    inferredStates: ['RedPrincessMate'],
  },
  {
    entryId: 'q-a2-origin-sebille',
    questIds: ['FTJ_OriginSebille', 'FTJ_OriginSebille_SUBC', 'FTJ_COM_Sebille', 'FTJ_COM_Sebille_SUBC'],
    inferredStates: ['RoostDead'],
  },
  {
    entryId: 'q-a2-origin-ifan',
    questIds: ['FTJ_Ifan_DarkFaction', 'FTJ_Ifan_DarkFaction_SUBA', 'FTJ_COM_Ifan_SUBA'],
    inferredStates: ['RoostDead'],
  },
  { entryId: 'q-a2-the-secrets-of-bloodmoon-island', questIds: ['RC_BI_TheTruth'] },
  { entryId: 'q-a2-the-advocate', questIds: ['RC_BI_ThePresence'] },
  { entryId: 'q-a2-the-forgotten-and-the-damned', questIds: ['RC_BI_TheVaults'] },
  { entryId: 'q-a2-bound-by-pain', questIds: ['RC_BI_TheVaults_SUBC'] },
  { entryId: 'q-a2-silent-as-the-grave', questIds: ['RC_BI_TheVaults_SUBB'] },
  { entryId: 'q-a2-delusions-of-grandeur', questIds: ['RC_BI_TheVaults_SUBA'] },

  // =========================================================================
  // ACT III — THE NAMELESS ISLE
  // =========================================================================
  { entryId: 'q-a3-the-nameless-isle', questIds: ['CoS_Main', 'CoS_CouncilOfSeven'] },
  { entryId: 'q-a3-invaders', questIds: ['CoS_Invaders', 'CoS_BlackRing'] },
  { entryId: 'q-a3-a-familiar-face', questIds: ['CoS_Delorus', 'CoS_FamiliarFace'] },
  { entryId: 'q-a3-origin-beast', questIds: ['FTJ_OriginBeast'] },
  { entryId: 'q-a3-up-in-the-clouds', questIds: ['CoS_UpInTheClouds', 'CoS_Vrogir'] },
  { entryId: 'q-a3-the-watchers-mercy', questIds: ['CoS_WatchersMercy', 'CoS_KnightOfDuna'] },
  { entryId: 'q-a3-running-like-clockwork', questIds: ['CoS_ImpPocket', 'CoS_Xantezza'] },
  { entryId: 'q-a3-a-hunger-from-beyond-act3', questIds: ['DevourerArmour'] },
  { entryId: 'q-a3-seeking-revenge', questIds: ['CoS_Gareth', 'CoS_SeekingRevenge'] },
  { entryId: 'q-a3-an-unlikely-patron', questIds: ['CoS_Alexandar', 'CoS_UnlikelyPatron'] },
  { entryId: 'q-a3-origin-ifan', questIds: ['FTJ_Ifan_DarkFaction'] },
  { entryId: 'q-a3-the-sallow-man', questIds: ['CoS_SallowMan'] },
  { entryId: 'q-a3-thinning-the-herd', questIds: ['CoS_ThinningTheHerd', 'CoS_BlackRingCamp'] },
  { entryId: 'q-a3-the-key-to-freedom', questIds: ['CoS_KeyToFreedom', 'CoS_EternalArbiter'] },
  { entryId: 'q-a3-the-drowned-temple', questIds: ['CoS_DrownedTemple', 'CoS_Rhalic'] },
  { entryId: 'q-a3-the-mother-tree', questIds: ['CoS_MotherTree'] },
  {
    entryId: 'q-a3-origin-sebille',
    questIds: ['FTJ_OriginSebille'],
    inferredStates: ['MotherTree', 'ShadowPrinceDead'],
  },
  {
    entryId: 'q-a3-origin-red-prince',
    questIds: ['FTJ_OriginRedPrince'],
    inferredStates: ['ShadowPrince'],
  },
  { entryId: 'q-a3-the-academy', questIds: ['CoS_Academy'] },
  { entryId: 'q-a3-the-covenant', questIds: ['CoS_Covenant'] },
  { entryId: 'q-a3-unscholarly-pursuits', questIds: ['CoS_UnscholarlyPursuits', 'CoS_AcademyArena'] },
  { entryId: 'q-a3-proving-ground', questIds: ['CoS_ProvingGround'] },
  { entryId: 'q-a3-origin-fane', questIds: ['FTJ_OriginFane'] },
  { entryId: 'q-a3-origin-lohse', questIds: ['FTJ_OriginLohse'] },
  { entryId: 'q-a3-the-arena-of-the-one', questIds: ['CoS_ArenaOfTheOne', 'CoS_Wellspring'] },

  // =========================================================================
  // ACT IV — ARX & EPILOGUE
  // =========================================================================
  { entryId: 'q-a4-the-hammer-falls', questIds: ['ARX_Main', 'ARX_TheHammerFalls'] },
  { entryId: 'q-a4-the-kraken', questIds: ['ARX_Harbour', 'ARX_Kraken'] },
  { entryId: 'q-a4-loic-the-immaculate', questIds: ['ARX_Outskirts_Loic'] },
  { entryId: 'q-a4-all-in-the-family', questIds: ['ARX_Tarquin', 'ARX_Anathema'] },
  { entryId: 'q-a4-almiras-request', questIds: ['ARX_Almira'] },
  { entryId: 'q-a4-burying-the-past', questIds: ['ARX_Gareth'] },
  { entryId: 'q-a4-the-promise', questIds: ['ARX_ThePromise', 'ARX_Sworn'] },
  { entryId: 'q-a4-sir-lora', questIds: ['ARX_SirLora', 'GLO_SirLora'] },
  { entryId: 'q-a4-silence-broken', questIds: ['ARX_SilenceBroken', 'ARX_Barracks'] },
  { entryId: 'q-a4-last-stand-of-the-magisters', questIds: ['ARX_LastStandOfTheMagisters', 'ARX_Magisters'] },
  { entryId: 'q-a4-the-missing-prisoners', questIds: ['ARX_MissingPrisoners', 'ARX_Windego'] },
  { entryId: 'q-a4-mercy-is-power', questIds: ['ARX_MercyIsPower', 'ARX_Windego'] },
  { entryId: 'q-a4-blood-dowry', questIds: ['ARX_BloodDowry', 'ARX_Cathedral'] },
  { entryId: 'q-a4-a-craftsman-of-dreams-and-nightmares', questIds: ['ARX_Toymaker', 'ARX_Sanders'] },
  { entryId: 'q-a4-what-a-fuss-to-have-wrought', questIds: ['ARX_School', 'ARX_VoidwokenSchool'] },
  { entryId: 'q-a4-the-vault-of-linder-kemm', questIds: ['ARX_KemmsVault', 'ARX_VaultOfLinderKemm'] },
  { entryId: 'q-a4-finding-lord-arhu', questIds: ['ARX_LordArhu', 'ARX_FindingArhu'] },
  { entryId: 'q-a4-old-means-gold', questIds: ['ARX_OldMeansGold', 'ARX_Antiques'] },
  { entryId: 'q-a4-the-secrets-of-the-dwarves', questIds: ['ARX_TheImperialDwarves', 'RC_ARX_TheImperialDwarves'] },
  { entryId: 'q-a4-origin-beast', questIds: ['ARX_OriginBeast', 'FTJ_OriginBeast'] },
  { entryId: 'q-a4-past-mistakes', questIds: ['ARX_PastMistakes', 'ARX_Isbeil'] },
  { entryId: 'q-a4-thieves-guild-arx', questIds: ['ARX_ThievesGuild'] },
  { entryId: 'q-a4-the-consulate', questIds: ['ARX_Consulate', 'ARX_LizardConsulate'] },
  { entryId: 'q-a4-origin-red-prince', questIds: ['ARX_OriginRedPrince', 'FTJ_OriginRedPrince'] },
  { entryId: 'q-a4-a-hunger-from-beyond', questIds: ['DevourerArmour'] },
  { entryId: 'q-a4-seed-of-power', questIds: ['ContaminationArmour'] },
  { entryId: 'q-a4-the-doctors-orders', questIds: ['ARX_TheDoctor'] },
  { entryId: 'q-a4-origin-lohse', questIds: ['ARX_OriginLohse', 'FTJ_OriginLohse'] },
  { entryId: 'q-a4-a-hunter-of-wicked-things', questIds: ['ARX_Jahan', 'RC_BF_ThePresence'] },
  { entryId: 'q-a4-the-path-of-blood', questIds: ['ARX_PathOfBlood', 'ARX_Cathedral_PathOfBlood'] },
  { entryId: 'q-a4-end-times', questIds: ['ARX_EndTimes', 'ARX_LuciansTomb'] },
  { entryId: 'q-a4-epilogue', questIds: ['ARX_Epilogue', 'END_Epilogue'] },
  { entryId: 'q-a4-origin-fane', questIds: ['ARX_OriginFane', 'FTJ_OriginFane'] },
  { entryId: 'q-a4-origin-ifan', questIds: ['ARX_OriginIfan', 'FTJ_Ifan_DarkFaction'] },
  { entryId: 'q-a4-origin-sebille', questIds: ['ARX_OriginSebille', 'FTJ_OriginSebille'] },
];

/**
 * DOS2:DE Item `Stats` ID (lowercased) → Grimoire unique item / relic / collectable ID.
 */
export const ITEM_STATS_TO_ENTRY_ID: Record<string, string> = {
  // Act I — Tyrant's Set
  arm_unique_braccusarmor_lowerbody: 'u-a1-tyrants-stride',
  arm_unique_braccusarmor_legs: 'u-a1-tracks-of-the-tyrant',
  arm_unique_braccusarmor_upperbody: 'u-a1-heart-of-the-tyrant',
  arm_unique_braccushelmet: 'u-a1-corrupted-tyrants-helm',
  arm_unique_braccushelmet_cured: 'u-a1-corrupted-tyrants-helm',
  arm_unique_braccusarmor_arms: 'u-a1-hands-of-the-tyrant',
  arm_unique_braccuscursedring: 'u-a1-band-of-braccus',

  // Act I — Captain's Set (Relics of Rivellon)
  arm_sets_casanovahelmet: 'u-a1-captains-jaunty-hat',
  arm_sets_casanovashirt: 'u-a1-captains-charismatic-coat',
  arm_sets_casanovaboots: 'u-a1-captains-dextrous-heels',

  // Act I — Devourer & Contamination pieces
  arm_sets_devourergloves_low: 'u-a1-devourers-claws',
  arm_sets_devourergloves: 'u-a1-devourers-claws',
  arm_sets_contaminationboots_low: 'u-a1-boots-of-contamination',
  arm_sets_contaminationboots_mid: 'u-a1-boots-of-contamination',
  arm_sets_contaminationboots: 'u-a1-boots-of-contamination',
  arm_sets_contaminationlegs_low: 'u-a1-greaves-of-contamination',
  arm_sets_contaminationlegs_mid: 'u-a1-greaves-of-contamination',
  arm_sets_contaminationlegs: 'u-a1-greaves-of-contamination',

  // Act I — Notable Unique Gear
  arm_unique_teleportationgloves: 'u-a1-gloves-of-teleportation',
  arm_unique_saheilasignet: 'u-a1-saheilas-crest',
  arm_unique_hildurs_plate_upperbody: 'u-a1-hildurs-plate',
  arm_unique_airrobe: 'u-a1-gawins-robe',
  arm_unique_salamanderring_int: 'u-a1-ring-of-intelligence',
  arm_unique_salamanderhelmet_str: 'u-a1-mask-of-strength',
  arm_unique_astartes_tears_ring: 'u-a1-astartes-tears',
  wpn_ftj_unique_braccustorch: 'u-a1-the-illuminator',
  ftj_radeka_wand: 'u-a1-radekas-thorn',
  quest_faceripper: 'col-a1-face-ripper',

  // Act II — Vulture Set (Relics of Rivellon)
  arm_sets_vulturehelmet: 'u-a2-vultures-mask',
  arm_sets_vulturearmor: 'u-a2-vultures-mantle',
  arm_sets_vulturegloves: 'u-a2-vultures-claws',
  arm_sets_vulturelegs: 'u-a2-vultures-legs',
  arm_sets_vultureboots: 'u-a2-vultures-talons',

  // Act II — Devourer & Contamination pieces
  arm_sets_devourerboots_low: 'u-a2-devourers-steps',
  arm_sets_devourerboots: 'u-a2-devourers-steps',
  arm_sets_contaminationgloves: 'u-a2-gauntlets-of-contamination',
  arm_sets_contaminationarmor: 'u-a2-cuirass-of-contamination',

  // Act II — Notable Unique Gear & Quest Artefacts
  quest_ataraxiantablet_promiseinfo: 'u-a2-ancient-stone-tablet',
  quest_godslayer_shaft: 'u-a2-unusual-artefact',
  quest_godslayer_shard: 'u-a2-unusual-blade',
  wpn_rc_unique_djinnsscimitar: 'u-a2-djinns-scimitar',
  wpn_rc_unique_loharssourcehammer: 'u-a2-lohars-two-handed-source-hammer',
  wpn_rc_unique_lohardagger: 'u-a2-fancy-dagger',
  quest_resurrection_idol: 'u-a2-glowing-idol-of-rebirth',
  quest_resurrection_idol_inert: 'u-a2-glowing-idol-of-rebirth',
  wpn_rc_dw_unique_smugglingcrossbow: 'u-a2-soulforged-crossbow',
  wpn_rc_dw_unique_smugglingsword: 'u-a2-soulforged-blade',
  wpn_rc_unique_sourcecrossbow: 'u-a2-deadeyes-signature-crossbow',
  wpn_rc_unique_ifanscrossbow: 'u-a2-assassins-bow',
  arm_unique_captainscompass: 'u-a2-captains-compass-amulet',
  wpn_rc_gy_unique_brittlespear: 'u-a2-brittle-spear',
  arm_unique_rc_bi_destroyer_gloves: 'u-a2-the-destroyers-gloves',
  arm_unique_rc_heavyupperbody: 'u-a2-stonecrusher-armour',
  wpn_rc_unique_loversquarrel: 'u-a2-terrorbite',

  // Act III & IV — Devourer, Contamination & Swornbreaker
  arm_sets_devourerlegs: 'u-a3-devourers-eminence',
  arm_sets_devourerarmor: 'u-a4-devourers-heart',
  arm_sets_devourerhelmet: 'u-a4-devourers-maw',
  arm_sets_contaminationhelmet: 'u-a4-helm-of-contamination',
  wpn_unique_swornbreaker: 'u-a3-swornbreaker',
  wpn_unique_anathema: 'u-a4-anathema',
};

/**
 * DOS2:DE Skill `MapKey` (lowercased) → Grimoire skill entry ID.
 */
export const SKILL_KEY_TO_ENTRY_ID: Record<string, string> = {
  // Act I quest & crafted skills
  target_bless: 'sk-a1-bless',
  summon_cat: 'sk-a1-summon-cat-familiar',
  target_purge: 'sk-a1-purge',
  shout_shapeshift_elf: 'sk-a1-shapeshift',
  shout_shapeshift_human: 'sk-a1-shapeshift',
  shout_shapeshift_dwarf: 'sk-a1-shapeshift',
  shout_shapeshift_lizard: 'sk-a1-shapeshift',
  target_corpseexplosion: 'sk-a1-corpse-explosion',
  projectile_deploytrap: 'sk-a1-throw-explosive-trap',
  shout_sparkingswings: 'sk-a1-sparking-swings',
  rain_blood: 'sk-a1-blood-rain',
  shout_venomcoating: 'sk-a1-venom-coating',
  target_vacuumtouch: 'sk-a1-vacuum-touch',
  target_cleansewounds: 'sk-a1-cleanse-wounds',
  shout_bleedfire: 'sk-a1-bleed-fire',
  projectile_dustthrow: 'sk-a1-throw-dust',
  shout_breathingbubble: 'sk-a1-breathing-bubble',
  shout_oilycarapace: 'sk-a1-oily-carapace',
  target_vampirichunger: 'sk-a1-vampiric-hunger',
  target_sabotage: 'sk-a1-sabotage',
  shout_healingtears: 'sk-a1-healing-tears',
  target_corrosivetouch: 'sk-a1-corrosive-touch',

  // Act II quest & crafted skills
  shout_spiritvision: 'sk-a2-spirit-vision',
  target_sourcevampirism: 'sk-a2-source-vampirism',
  summon_condor: 'sk-a2-summon-condor',
  shout_innerdemon: 'sk-a2-summon-inner-demon',
  shout_masscorpseexplosion: 'sk-a2-mass-corpse-explosion',
  projectile_deploymasstraps: 'sk-a2-deploy-mass-traps',
  shout_masterofsparks: 'sk-a2-master-of-sparks',
  storm_blood: 'sk-a2-blood-storm',
  projectile_dustblast: 'sk-a2-dust-blast',
  shout_masscleansewounds: 'sk-a2-mass-cleanse-wounds',
  shout_massbreathingbubbles: 'sk-a2-mass-breathing-bubbles',
  shout_massoilycarapace: 'sk-a2-mass-oily-carapace',
  shout_vacuumaura: 'sk-a2-vacuum-aura',
  shout_venomousaura: 'sk-a2-venomous-aura',
  shout_masssabotage: 'sk-a2-mass-sabotage',
  shout_evasiveaura: 'sk-a2-evasive-aura',
  shout_vampirichungeraura: 'sk-a2-vampiric-hunger-aura',
  cone_corrosivespray: 'sk-a2-corrosive-spray',
  shout_flamingskin: 'sk-a2-elemental-skins',
  shout_iceskin: 'sk-a2-elemental-skins',
  shout_jellyfishskin: 'sk-a2-elemental-skins',
  shout_poisonousskin: 'sk-a2-elemental-skins',

  // Act III
  target_curse: 'sk-a3-curse',
};
