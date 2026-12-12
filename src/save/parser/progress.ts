import type { LsfDocument } from '../lsf';
import type { ParsedQuestEntry } from '../extractSaveData';
import { child, flag, text } from './fields';

export function extractQuests(doc: LsfDocument): ParsedQuestEntry[] {
  const root = child(doc.findRegion('Journal'), 'Quests');
  if (!root) throw new Error('Missing Journal or Quests section.');
  const entries = new Map<string, Omit<ParsedQuestEntry, 'activatedStates'> & { states: Set<string> }>();
  for (const list of root.children) {
    // An empty Quests node is valid. Do not silently treat an unfamiliar
    // record layout inside it as an empty journal.
    if (!list.children.length && !['AcceptedQuests', 'QuestList'].includes(list.name)) {
      throw new Error('Unrecognized journal list.');
    }
    for (const accepted of list.children) {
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
      const previous = entries.get(id);
      if (previous) {
        for (const status of states) previous.states.add(status);
        if (closed || previous.closed === null) previous.closed = closed;
        if (archived || previous.archived === null) previous.archived = archived;
      } else {
        if (entries.size >= 20_000) throw new Error('Too many journal quests.');
        entries.set(id, {
          id, closed, archived, states,
          objectiveId: text(attrs.ObjectiveID) ?? '',
          parentId: text(attrs.Parent) ?? '',
        });
      }
    }
  }
  return [...entries.values()]
    .map(({ states, ...entry }) => ({ ...entry, activatedStates: [...states] }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

function handle(value: unknown) {
  const id = text(value);
  if (!id || id === '-1' || id === '18446744073709551615' ||
      /^(?:0+|f{16})$/i.test(id) || id.trim() !== id) return null;
  return id;
}

export function extractOwnedItemStats(doc: LsfDocument) {
  const handles = new Set<string>();
  for (const group of doc.findRegion('PartyManager')?.children ?? []) {
    if (group.name !== 'Party') continue;
    for (const player of child(group, 'Players')?.children ?? []) {
      const id = handle(doc.getAttrs(player).Handle);
      if (id) handles.add(id);
    }
  }
  const items = child(child(doc.findRegion('Items'), 'ItemFactory'), 'Items');
  if (!items || !handles.size) return null;

  // Only a current party owner counts. OriginalOwnerCharacter is historical,
  // and Parent alone cannot distinguish a backpack from a world container.
  const owned = new Set<string>();
  for (const item of items.children) {
    const attrs = doc.getAttrs(item);
    const owner = handle(attrs.owner ?? attrs.Owner);
    if (!owner || !handles.has(owner)) continue;
    const stat = text(attrs.Stats);
    if (stat && !stat.startsWith('_')) owned.add(stat);
  }
  return [...owned].sort();
}
