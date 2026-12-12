import type { ActId, EntryCategory, GrimoireEntry, SaveProfile, SpoilerLevel } from '../types/grimoire';
import { CATEGORY_ORDER, DEFAULT_FILTERS, filterEntries, getEntryStatus, type EntryFilterState } from './selectors';

export const ACT_LABELS: Record<ActId, string> = {
  act1: 'Act I', act2: 'Act II', act3: 'Act III', act4: 'Act IV',
};

export const REMAINING_FILTERS: EntryFilterState = { ...DEFAULT_FILTERS, status: 'remaining' };

export function getReferenceResults(
  entries: GrimoireEntry[],
  profile: SaveProfile,
  filters: EntryFilterState,
  spoilerMode: SpoilerLevel,
) {
  // Each count predicts what clicking that control would show. Apply shared
  // criteria (including spoiler-safe search) once, before counting either axis.
  const candidates = filterEntries(entries, profile, { ...filters, status: 'all', category: 'all' }, spoilerMode);
  const categories = Object.fromEntries(['all', ...CATEGORY_ORDER].map(id => [id, 0])) as
    Record<EntryCategory | 'all', number>;
  const statuses = { all: 0, remaining: 0, done: 0, missed: 0, skipped: 0 };
  let remainingMissables = 0;
  const filteredEntries = candidates.filter(entry => {
    const status = getEntryStatus(profile, entry.id);
    const matchCategory = filters.category === 'all' || filters.category === entry.category;
    const matchStatus = filters.status === 'all' || filters.status === status ||
      (filters.status === 'remaining' && status === 'todo');
    if (matchCategory) {
      statuses.all++;
      statuses[status === 'todo' ? 'remaining' : status]++;
      if (status === 'todo' && entry.missable) remainingMissables++;
    }
    if (matchStatus) {
      categories.all++;
      categories[entry.category]++;
    }
    return matchStatus && matchCategory;
  });
  return { filteredEntries, categories, statuses, remainingMissables };
}

export type ReferenceResults = ReturnType<typeof getReferenceResults>;

export interface ReferenceView {
  profileId: string;
  savedAct: ActId;
  indexOpen: boolean;
  selectedAct: ActId;
  activeTab: 'quest-book' | 'advisor' | 'ponr' | 'relics';
  savedFilters: EntryFilterState;
  scrollRequest: { entryId: string } | null;
  highlightedEntryId: string | null;
}

/** Switching saves discards transient UI even if both saves share the same act.
 * A jump changes selectedAct only, so ordinary progress edits leave it intact. */
export function followProfile(profile: SaveProfile, previous?: ReferenceView): ReferenceView {
  const { id: profileId, currentAct: savedAct } = profile;
  if (previous?.profileId === profileId) {
    if (previous.savedAct === savedAct) return previous;
    return {
      ...previous, savedAct, selectedAct: savedAct, indexOpen: false, scrollRequest: null, highlightedEntryId: null,
      savedFilters: { ...previous.savedFilters, region: 'all' },
    };
  }
  return {
    profileId, savedAct, selectedAct: savedAct, indexOpen: false, activeTab: 'quest-book',
    savedFilters: REMAINING_FILTERS, scrollRequest: null, highlightedEntryId: null,
  };
}
