import type { GrimoireEntry } from '../../types/grimoire';
import type { ParsedDos2Save, ParsedQuestEntry } from '../extractSaveData';
import { CONTEXT_ONLY_QUEST_IDS, QUEST_MAPPING_RULES, type QuestMappingRule } from '../dos2Mappings';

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
  entry: GrimoireEntry,
  rule: QuestMappingRule,
  quest: ParsedQuestEntry,
  current: boolean,
): Evidence {
  const { id, closed, archived, objectiveId, activatedStates } = quest;
  if (archived !== false || closed === null) {
    return unknown('Archived quest or incomplete journal flags.');
  }

  // Only an explicit failure can suggest a miss. Less specific negative
  // signals veto success but do not by themselves establish an outcome.
  const statuses = [objectiveId, ...activatedStates];
  const chapter = shared.has(id) || Boolean(rule.inferredStates || rule.confirmedStates);
  const hasFailure = statuses.some((s) => /fail|abandon|cancel|unsuccessful|abort|incomplete/i.test(s));
  if (hasFailure) {
    if (!chapter && !current && entry.missable && closed &&
        statuses.some((s) => /^failed$/i.test(s)) && !statuses.some((s) => /complet|success/i.test(s))) {
      return { kind: 'missed', confidence: 'inferred', reason: 'Journal reports failure before the current act.' };
    }
    return unknown('Journal contains a possible failure or conflicting outcomes.');
  }

  if (chapter) {
    if (rule.confirmedStates?.some((state) => activatedStates.includes(state))) {
      return { kind: 'done', confidence: 'confirmed', reason: 'Journal records the required piece for this chapter.' };
    }
    if (rule.inferredStates?.some((state) => activatedStates.includes(state))) {
      return { kind: 'done', confidence: 'inferred', reason: 'Journal records a chapter milestone. Check the remaining objectives.' };
    }
    return unknown('No specific milestone distinguishes this chapter or shared quest.');
  }

  if (closed && objectiveId === 'COMPLETION' && !activatedStates.length) {
    return { kind: 'done', confidence: 'confirmed', reason: 'Journal records a closed quest with a completion objective.' };
  }
  if (closed && !objectiveId && !activatedStates.length) {
    return { kind: 'done', confidence: 'inferred', reason: 'Quest closed without an explicit outcome. Check whether it succeeded.' };
  }
  if (!closed && current && objectiveId !== 'COMPLETION') {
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

  function lookup(entry: GrimoireEntry): Evidence | undefined {
    const rule = rules.get(entry.id);
    if (!rule) return;
    if (rule.doneIfTag && tags.has(rule.doneIfTag)) {
      return { kind: 'done', confidence: 'confirmed', reason: 'Party has the arena champion tag.' };
    }

    const matches = rule.questIds.filter((id) => quests.has(id));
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
