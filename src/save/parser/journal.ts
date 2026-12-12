import type { LsfDocument, LsfNode } from '../lsf';
import type { ParsedQuestEntry } from '../extractSaveData';
import { child, flag, text } from './fields';

function readQuest(doc: LsfDocument, accepted: LsfNode) {
  const id = text(doc.getAttrs(accepted).MapKey);
  const quest = child(child(accepted, 'MapValue'), 'Quest');
  if (!id || !quest) throw new Error('Unreadable journal quest.');
  const attrs = doc.getAttrs(quest);
  const closed = flag(attrs.QuestClosed);
  const archived = flag(attrs.Archived);
  if ((attrs.QuestClosed !== undefined && closed === null) ||
      (attrs.Archived !== undefined && archived === null)) {
    throw new Error('Invalid journal quest flags.');
  }
  const states = new Set<string>();
  for (const state of quest.children) {
    if (state.name !== 'ActivatedState') continue;
    const status = text(doc.getAttrs(state).Status);
    if (!status) throw new Error('Unreadable journal state.');
    states.add(status);
  }
  if (closed === null && archived === null && !states.size) {
    throw new Error('Missing journal quest status.');
  }
  const entry: ParsedQuestEntry = {
    id, closed, archived, activatedStates: [...states],
    objectiveId: text(attrs.ObjectiveID) ?? '',
    parentId: text(attrs.Parent) ?? '',
  };
  return { entry, character: attrs.Character };
}

interface PartyRecord {
  owner: string;
  entry: ParsedQuestEntry;
}

function consensus(records: PartyRecord[]): ParsedQuestEntry[] {
  const entries = records.map((r) => r.entry);
  if (entries.length === 1 || new Set(records.map((r) => r.owner)).size !== entries.length) {
    return entries;
  }

  // Use one member's actual history only if it contains
  // every observed state. Incomparable histories stay separate for the mapper.
  const longest = entries.reduce((a, b) => a.activatedStates.length >= b.activatedStates.length ? a : b);
  const states = new Set(longest.activatedStates);
  const agree = entries.every((q) => q.closed === longest.closed && q.archived === longest.archived &&
    q.objectiveId === longest.objectiveId && q.parentId === longest.parentId &&
    q.activatedStates.every((state) => states.has(state)));
  return agree ? [{ ...longest, activatedStates: [...states].sort() }] : entries;
}

export function extractQuests(doc: LsfDocument, owners: ReadonlySet<string> | null = null): ParsedQuestEntry[] {
  const root = child(doc.findRegion('Journal'), 'Quests');
  if (!root) throw new Error('Missing Journal or Quests section.');
  const anonymous: ParsedQuestEntry[] = [];
  const groups = new Map<string, PartyRecord[]>();
  const disputed = new Set<string>();
  let scoped = false;
  let count = 0;
  for (const list of root.children) {
    if (!list.children.length && !['AcceptedQuests', 'QuestList', 'Quests'].includes(list.name)) {
      throw new Error('Unrecognized journal list.');
    }
    const listCharacter = doc.getAttrs(list).Character;
    if (listCharacter !== undefined || list.name === 'Quests') scoped = true;
    const listOwner = text(listCharacter);
    for (const accepted of list.children) {
      // Count and validate stale and placeholder records before filtering.
      if (++count > 20_000) throw new Error('Too many journal quests.');
      const { entry, character } = readQuest(doc, accepted);
      if (character !== undefined) scoped = true;
      if (!scoped) {
        anonymous.push(entry);
        continue;
      }
      if (!owners) continue;

      const owner = character === undefined ? listOwner : text(character);
      if (listCharacter !== undefined && owner !== listOwner) {
        // Dropping just the disputed copy could make another member look conclusive.
        if ((listOwner && owners.has(listOwner)) || (owner && owners.has(owner))) {
          disputed.add(entry.id);
        }
        continue;
      }
      if (!owner || !owners.has(owner)) continue;
      const group = groups.get(entry.id) ?? [];
      group.push({ owner, entry });
      groups.set(entry.id, group);
    }
  }
  // Legacy journals have no ownership fields. Never deduplicate their IDs
  // or fall back to them when character-scoped records cannot be attributed.
  const entries = scoped
    ? [...groups].flatMap(([id, records]) => disputed.has(id) ? [] : consensus(records))
    : anonymous;
  return entries.sort((a, b) => a.id.localeCompare(b.id));
}
