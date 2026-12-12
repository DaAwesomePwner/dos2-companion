import type {
  ActId,
  DifficultyMode,
  GiftBagId,
  OriginCharacter,
  RequirementTag,
} from '../types/grimoire';
import { parseLsf } from './lsf';
import { parseLspkArchive } from './lspk';
import { DecodeBudget } from './parser/limits';
import { extractMeta, detectVisitedActs } from './parser/meta';
import { extractParty, partySummary } from './parser/party';
import { extractOwnedItemStats, extractQuests } from './parser/progress';

export { experienceToLevel, DOS2_LEVEL_XP_THRESHOLDS } from './parser/party';
export { levelNameToAct } from './parser/meta';

export interface ParsedPartyMember {
  name: string;
  origin: OriginCharacter | null;
  isAvatar: boolean | null;
  experience: number;
  level: number;
  xpPercentToNext: number;
  maxSourcePoints: number | null;
  tags: string[];
  hasPetPal: boolean | null;
  hasLoneWolf: boolean | null;
  learnedSkills: string[];
}

export interface ParsedQuestEntry {
  id: string;
  closed: boolean | null;
  archived: boolean | null;
  objectiveId: string;
  parentId: string;
  activatedStates: string[];
}

export interface ParsedDos2Save {
  fileName: string;
  saveTimeIso: string | null;
  gameVersion: string | null;
  currentLevel: string | null;
  currentAct: ActId | null;
  visitedActs: ActId[];
  difficulty: DifficultyMode | null;
  isModded: boolean | null;
  enabledGiftBags: GiftBagId[];
  party: ParsedPartyMember[];
  mainCharacter: OriginCharacter | null;
  partyOrigins: OriginCharacter[];
  partyLevel: number;
  partyXpPercent: number;
  loneWolf: boolean | null;
  partyRequirements: RequirementTag[];
  partyTags: string[];
  partySkills: string[];
  quests: ParsedQuestEntry[];
  ownedItemStats: string[];
  /** null settings are unknown. Collections contain positive observations only.
   * Never infer missed quests from absence, even in a populated journal.
   * A partial mod list cannot establish which Gift Bags are disabled. */
  coverage: {
    journal: 'empty' | 'populated';
    giftBags: 'unavailable' | 'empty' | 'partial';
    partyOrigins: boolean;
    tags: boolean;
    skills: boolean;
    inventory: 'direct' | 'unavailable';
  };
  parseMs: number;
}

export async function parseDos2SaveBuffer(
  buffer: ArrayBuffer,
  fileName: string,
): Promise<ParsedDos2Save> {
  const start = performance.now();
  const budget = new DecodeBudget();
  const archive = parseLspkArchive(buffer, budget);
  const visitedActs = detectVisitedActs(archive.listFiles());
  const { meta, giftBags } = extractMeta(
    await parseLsf(await archive.extractFile('meta.lsf'), budget), visitedActs,
  );
  const globals = await parseLsf(await archive.extractFile('globals.lsf'), budget);
  const { party, tags, skills, journalOwners } = extractParty(globals);
  const quests = extractQuests(globals, journalOwners);
  const owned = extractOwnedItemStats(globals);
  return {
    fileName, ...meta, visitedActs, party,
    ...partySummary(party, meta.enabledGiftBags.includes('animal-empathy')),
    quests, ownedItemStats: owned ?? [],
    coverage: {
      journal: quests.length ? 'populated' : 'empty',
      giftBags, tags, skills,
      partyOrigins: party.every((m) => m.origin !== null),
      inventory: owned ? 'direct' : 'unavailable',
    },
    parseMs: Math.round(performance.now() - start),
  };
}
