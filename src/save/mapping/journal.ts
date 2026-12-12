import type { CatalogEntry } from '../../data/catalogEntry';
import type { ParsedDos2Save, ParsedQuestEntry } from '../extractSaveData';
import { CONTEXT_ONLY_QUEST_IDS, QUEST_MAPPING_RULES, type QuestMappingRule } from '../dos2Mappings';
import { hasFailure, hasTerminalStates } from './questOutcomes';

export type Evidence =
  | { kind: 'done'; confidence: 'confirmed' | 'inferred'; reason: string }
  | { kind: 'missed'; confidence: 'inferred'; reason: string }
  | { kind: 'active'; confidence: 'confirmed'; reason: string }
  | { kind: 'unknown'; confidence: 'unknown'; reason: string };

function unknown(reason: string): Evidence {
  return { kind: 'unknown', confidence: 'unknown', reason };
}

// Count across the entire catalog, even if the caller loaded only one act.
const rules = new Map(QUEST_MAPPING_RULES.map((rule) => [rule.entryId, rule]));
const journalIds = new Set<string>();
const shared = new Set<string>();
for (const rule of QUEST_MAPPING_RULES) {
  for (const id of rule.questIds) {
    if (journalIds.has(id)) shared.add(id);
    journalIds.add(id);
  }
}

function classify(
  entry: CatalogEntry,
  rule: QuestMappingRule,
  quest: ParsedQuestEntry,
  current: boolean,
): Evidence {
  const { id, closed, archived, objectiveId, activatedStates } = quest;
  if (archived === null || closed === null) return unknown('Incomplete journal flags.');

  const chapter = shared.has(id) || Boolean(rule.inferredStates || rule.confirmedStates || rule.activeStates);
  const terminal = !chapter && closed && objectiveId === 'COMPLETION' && hasTerminalStates(quest);
  // Fort Joy records can be archived after leaving the island. Only accept
  // explicit outcomes from that earlier act, never an archived flag alone.
  if (archived && (current || entry.act !== 'act1' || !terminal)) {
    return unknown('Archived quest without a confirmed past outcome.');
  }

  // Only an explicit failure can suggest a miss. Less specific negative
  // signals veto success but do not by themselves establish an outcome.
  if (hasFailure(quest)) {
    const statuses = [objectiveId, ...activatedStates];
    if (!chapter && !current && entry.missable && closed && !hasTerminalStates(quest) &&
        statuses.some((s) => /^failed$/i.test(s)) && !statuses.some((s) => /complet|success/i.test(s))) {
      return { kind: 'missed', confidence: 'inferred', reason: 'Journal reports failure before the current act.' };
    }
    return unknown('Journal contains a possible failure or conflicting outcomes.');
  }

  const open = !closed && current && objectiveId !== 'COMPLETION';
  if (chapter) {
    if (rule.confirmedStates?.length && rule.confirmedStates.every((state) => activatedStates.includes(state))) {
      return { kind: 'done', confidence: 'confirmed', reason: 'Journal records the required milestones for this chapter.' };
    }
    if (rule.inferredStates?.some((state) => activatedStates.includes(state))) {
      return { kind: 'done', confidence: 'inferred', reason: 'Journal records a chapter milestone. Check the remaining objectives.' };
    }
    if (open && rule.activeStates?.some((state) => activatedStates.includes(state))) {
      return { kind: 'active', confidence: 'confirmed', reason: 'Open journal records progress in this chapter.' };
    }
    return unknown('No specific milestone distinguishes this chapter or shared quest.');
  }

  if (terminal) {
    return { kind: 'done', confidence: 'confirmed', reason: 'Closed journal records a successful quest outcome.' };
  }
  if (closed && objectiveId === 'COMPLETION' && !activatedStates.length) {
    return { kind: 'done', confidence: 'confirmed', reason: 'Journal records a closed quest with a completion objective.' };
  }
  if (closed && !objectiveId && !activatedStates.length) {
    return { kind: 'done', confidence: 'inferred', reason: 'Quest closed without an explicit outcome. Check whether it succeeded.' };
  }
  if (open) {
    return { kind: 'active', confidence: 'confirmed', reason: 'Open in the current journal.' };
  }
  return unknown('Journal does not establish an outcome for this act.');
}

export function indexJournal(save: ParsedDos2Save) {
  const quests = new Map<string, ParsedQuestEntry>();
  const duplicates = new Set<string>();
  const tags = new Set(save.partyTags);
  if (save.coverage.journal === 'populated') {
    for (const quest of save.quests) {
      if (quests.has(quest.id)) duplicates.add(quest.id);
      quests.set(quest.id, quest);
    }
  }

  function lookup(entry: CatalogEntry): Evidence | undefined {
    const rule = rules.get(entry.id);
    if (!rule) return;
    const matches = rule.questIds.filter((id) => quests.has(id));
    if (rule.doneIfTag && tags.has(rule.doneIfTag) &&
        matches.every((id) => !duplicates.has(id) && !hasFailure(quests.get(id)!))) {
      return { kind: 'done', confidence: 'confirmed', reason: 'Party has the arena champion tag.' };
    }

    if (!matches.length) return;
    if (!save.currentAct) return unknown('The save act is unknown.');
    // A distinct direct key can disambiguate a shared alias (e.g. Windego).
    const relevant = matches.filter((id) => !CONTEXT_ONLY_QUEST_IDS.has(id));
    if (!relevant.length) return unknown('Related journal record does not establish this objective.');
    const direct = relevant.filter((id) => !shared.has(id));
    const candidates = direct.length ? direct : relevant;
    if (candidates.length !== 1 || duplicates.has(candidates[0])) {
      return unknown('Multiple journal records could describe this quest.');
    }
    return classify(entry, rule, quests.get(candidates[0])!, entry.act === save.currentAct);
  }

  return {
    lookup,
    unmappedJournalQuests: [...quests.keys()].filter((id) => !journalIds.has(id) && !id.includes('_SUB')),
  };
}
