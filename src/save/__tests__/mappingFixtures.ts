import type { ParsedDos2Save, ParsedQuestEntry } from '../extractSaveData';

export function journalQuest(id: string, overrides: Partial<ParsedQuestEntry> = {}): ParsedQuestEntry {
  return { id, closed: false, archived: false, objectiveId: '', parentId: '', activatedStates: [], ...overrides };
}

export function makeSyntheticSave(overrides: Partial<ParsedDos2Save> = {}): ParsedDos2Save {
  return {
    fileName: 'QuickSave_Test.lsv',
    saveTimeIso: '2026-12-11T17:39:17',
    gameVersion: '3.6.117.3735',
    currentLevel: 'RC_Main',
    currentAct: 'act2',
    visitedActs: ['act1', 'act2'],
    difficulty: 'tactician',
    isModded: false,
    enabledGiftBags: [],
    party: [
      {
        name: 'Sebille',
        origin: 'sebille',
        isAvatar: true,
        experience: 2_236_300,
        level: 15,
        xpPercentToNext: 56,
        maxSourcePoints: 3,
        tags: ['AVATAR', 'SCHOLAR', 'OUTLAW', 'REALLY_ELF', 'CHAMPION_FTJ'],
        hasPetPal: false,
        hasLoneWolf: false,
        learnedSkills: ['Target_Bless', 'Shout_SpiritVision'],
      },
      {
        name: 'The Red Prince',
        origin: 'red-prince',
        isAvatar: false,
        experience: 2_231_300,
        level: 15,
        xpPercentToNext: 55,
        maxSourcePoints: 3,
        tags: ['NOBLE', 'REALLY_LIZARD'],
        hasPetPal: true,
        hasLoneWolf: false,
        learnedSkills: ['Teleportation_FreeFall'],
      },
    ],
    mainCharacter: 'sebille',
    partyOrigins: ['sebille', 'red-prince'],
    partyLevel: 15,
    partyXpPercent: 56,
    loneWolf: false,
    partyRequirements: ['pet-pal', 'scholar', 'outlaw', 'noble', 'elf', 'lizard', 'source', 'bless', 'spirit-vision', 'teleport'],
    partyTags: ['AVATAR', 'SCHOLAR', 'OUTLAW', 'NOBLE', 'CHAMPION_FTJ'],
    partySkills: ['Target_Bless', 'Shout_SpiritVision', 'Teleportation_FreeFall'],
    quests: [
      {
        id: 'FTJ_Escape',
        closed: true,
        archived: false,
        objectiveId: 'COMPLETION',
        parentId: '',
        activatedStates: [],
      },
      {
        id: 'RC_DW_Arena',
        closed: true,
        archived: false,
        objectiveId: 'COMPLETION',
        parentId: '',
        activatedStates: [],
      },
      {
        id: 'RC_DF_PolyLovers',
        closed: false,
        archived: false,
        objectiveId: '',
        parentId: '',
        activatedStates: ['HasPotion'],
      },
      {
        // Multi-act origin quest for a companion NOT in the party
        id: 'FTJ_OriginFane',
        closed: false,
        archived: false,
        objectiveId: '',
        parentId: '',
        activatedStates: ['MetGratiana_Undead'],
      },
      {
        // Multi-act quest active in Act II should NOT mark Act III/IV chapters active
        id: 'DevourerArmour',
        closed: false,
        archived: false,
        objectiveId: '',
        parentId: '',
        activatedStates: ['DEV01_FoundArmourPiece1'],
      },
    ],
    ownedItemStats: [
      'ARM_UNIQUE_TeleportationGloves',
      'ARM_SETS_VultureHelmet',
      'ARM_SETS_DevourerBoots_Low',
    ],
    coverage: {
      journal: 'populated', giftBags: 'unavailable', partyOrigins: true,
      tags: true, skills: true, inventory: 'direct',
    },
    parseMs: 42,
    ...overrides,
  };
}
