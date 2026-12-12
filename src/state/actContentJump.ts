import type { GrimoireEntry, SaveProfile, SpoilerLevel } from '../types/grimoire';
import {
  getEntryStatus, isEntryAchievableWithParty, matchesSpoilerSafeSearch, type EntryFilterState,
} from './selectors';

export function clearConflictingFilters(
  filters: EntryFilterState,
  target: GrimoireEntry,
  profile: SaveProfile,
  globalSpoilerMode: SpoilerLevel,
): EntryFilterState {
  const next = { ...filters };
  if (next.category !== 'all' && next.category !== target.category) {
    next.category = 'all';
  }
  if (next.region !== 'all' && next.region !== target.region) {
    next.region = 'all';
  }
  if (next.status !== 'all') {
    const status = getEntryStatus(profile, target.id);
    const matches =
      next.status === 'remaining' ? status === 'todo' : status === next.status;
    if (!matches) next.status = 'all';
  }
  if (next.requirement !== 'all' && !target.requirements.includes(next.requirement)) {
    next.requirement = 'all';
  }
  if (next.missableOnly && !target.missable) {
    next.missableOnly = false;
  }
  if (next.achievableOnly && !isEntryAchievableWithParty(target, profile)) {
    next.achievableOnly = false;
  }
  if (next.search && !matchesSpoilerSafeSearch(target, next.search, globalSpoilerMode)) {
    next.search = '';
  }
  return next;
}
