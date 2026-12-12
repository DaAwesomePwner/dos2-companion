import type { CatalogEntry } from '../data/catalogEntry';
import type {
  ActId,
  CutoffMetadata,
  EntryCategory,
  EntryStatus,
  GrimoireEntry,
  MultiActSetMetadata,
  OriginCharacter,
  RegionId,
  RequirementTag,
  SaveProfile,
  SpoilerLevel,
} from '../types/grimoire';
import { ALL_REGIONS, ORIGIN_CHARACTERS, REQUIREMENT_LABELS } from '../data/meta';

export const CATEGORY_ORDER: EntryCategory[] = [
  'quest',
  'unique-item',
  'achievement',
  'skill',
  'collectable',
  'secret',
];

export const SPOILER_RANK: Record<SpoilerLevel, number> = {
  blind: 0,
  hint: 1,
  walkthrough: 2,
};

export interface EntryFilterState {
  search: string;
  category: EntryCategory | 'all';
  region: RegionId | 'all';
  status: EntryStatus | 'all' | 'remaining';
  requirement: RequirementTag | 'all';
  missableOnly: boolean;
  achievableOnly: boolean;
}

export const DEFAULT_FILTERS: EntryFilterState = {
  search: '',
  category: 'all',
  region: 'all',
  status: 'all',
  requirement: 'all',
  missableOnly: false,
  achievableOnly: false,
};

export interface CompletionistRank {
  title: string;
  tagline: string;
  tier: number;
}

export interface CategoryProgress {
  category: EntryCategory;
  total: number;
  done: number;
  missed: number;
  skipped: number;
  remaining: number;
  percent: number;
}

export interface ProgressStats {
  total: number;
  done: number;
  missed: number;
  skipped: number;
  remaining: number;
  percent: number;
  rank: CompletionistRank;
  byCategory: Record<EntryCategory, CategoryProgress>;
  achievements: {
    saveDone: number;
    saveTotal: number;
    accountDone: number;
    accountTotal: number;
  };
}

export interface CutoffGroup {
  cutoff: CutoffMetadata;
  entries: GrimoireEntry[];
  total: number;
  done: number;
  missed: number;
  skipped: number;
  remaining: number;
  percent: number;
}

export interface MultiActSetGroup {
  set: MultiActSetMetadata;
  entries: CatalogEntry[];
  done: number;
  total: number;
  percent: number;
}

const ACT_ORDER: Record<ActId, number> = {
  act1: 1,
  act2: 2,
  act3: 3,
  act4: 4,
};

const REGION_ORDER_MAP = new Map<RegionId, number>(
  ALL_REGIONS.map((region) => [region.id, ACT_ORDER[region.act] * 100 + region.order]),
);

const REGION_NAME_MAP = new Map<RegionId, string>(
  ALL_REGIONS.map((region) => [region.id, region.name]),
);

const ORIGIN_NAME_MAP = new Map<OriginCharacter, string>(
  ORIGIN_CHARACTERS.map((origin) => [origin.id, origin.name]),
);

export function getRegionName(regionId: RegionId): string {
  return REGION_NAME_MAP.get(regionId) ?? regionId;
}

export function getOriginName(originId: OriginCharacter): string {
  return ORIGIN_NAME_MAP.get(originId) ?? originId;
}

export function getEntryStatus(profile: SaveProfile, entryId: string): EntryStatus {
  return profile.entries[entryId] ?? 'todo';
}

export function getEffectiveSpoilerLevel(
  globalMode: SpoilerLevel,
  entryRevealed?: SpoilerLevel,
): SpoilerLevel {
  const local = entryRevealed ?? 'blind';
  return SPOILER_RANK[local] >= SPOILER_RANK[globalMode] ? local : globalMode;
}

export function canRehideEntry(
  globalMode: SpoilerLevel,
  entryRevealed?: SpoilerLevel,
): boolean {
  const local = entryRevealed ?? 'blind';
  return SPOILER_RANK[local] > SPOILER_RANK[globalMode];
}

export function shouldShowGiftBagWarning(profile: SaveProfile): boolean {
  return profile.giftBagsEnabled && !profile.scriptExtenderAchievements;
}

export function isEntryAchievableWithParty(
  entry: GrimoireEntry,
  profile: SaveProfile,
): boolean {
  if (!entry.originLock || entry.originLock.length === 0) {
    return true;
  }
  if (entry.originMainOnly) {
    return entry.originLock.includes(profile.mainCharacter);
  }
  const activeParty = new Set<OriginCharacter>([profile.mainCharacter, ...profile.party]);
  return entry.originLock.some((origin) => activeParty.has(origin));
}

export function getOriginLockReason(
  entry: GrimoireEntry,
  profile: SaveProfile,
): string | null {
  if (!entry.originLock || entry.originLock.length === 0) return null;
  if (isEntryAchievableWithParty(entry, profile)) return null;

  const names = entry.originLock.map((id) => getOriginName(id)).join(' or ');
  return entry.originMainOnly
    ? `Requires ${names} as Main Character`
    : `Requires ${names} in party`;
}

export function matchesSpoilerSafeSearch(
  entry: GrimoireEntry,
  rawQuery: string,
  globalSpoilerMode: SpoilerLevel,
): boolean {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return true;

  const reqLabels = entry.requirements
    .map((req) => `${req} ${REQUIREMENT_LABELS[req] ?? ''}`)
    .join(' ');
  const blindHaystack = [
    entry.title,
    entry.subtitle,
    entry.subCategory,
    entry.region,
    getRegionName(entry.region),
    reqLabels,
  ]
    .join(' ')
    .toLowerCase();

  if (blindHaystack.includes(query)) return true;

  if (globalSpoilerMode === 'blind') {
    return false;
  }

  const hintHaystack = [entry.hint, entry.coordinates ?? ''].join(' ').toLowerCase();
  if (hintHaystack.includes(query)) return true;

  if (globalSpoilerMode === 'hint') {
    return false;
  }

  const walkthroughHaystack = [
    entry.walkthrough.join(' '),
    entry.statsOrReward ?? '',
    entry.deNotes ?? '',
  ]
    .join(' ')
    .toLowerCase();

  return walkthroughHaystack.includes(query);
}

export function filterEntries(
  entries: GrimoireEntry[],
  profile: SaveProfile,
  filters: EntryFilterState,
  globalSpoilerMode: SpoilerLevel,
): GrimoireEntry[] {
  return entries
    .filter((entry) => {
      if (filters.category !== 'all' && entry.category !== filters.category) {
        return false;
      }
      if (filters.region !== 'all' && entry.region !== filters.region) {
        return false;
      }
      if (filters.status !== 'all') {
        const status = getEntryStatus(profile, entry.id);
        if (filters.status === 'remaining') {
          if (status !== 'todo') return false;
        } else if (status !== filters.status) {
          return false;
        }
      }
      if (filters.requirement !== 'all' && !entry.requirements.includes(filters.requirement)) {
        return false;
      }
      if (filters.missableOnly && !entry.missable) {
        return false;
      }
      if (filters.achievableOnly && !isEntryAchievableWithParty(entry, profile)) {
        return false;
      }
      if (!matchesSpoilerSafeSearch(entry, filters.search, globalSpoilerMode)) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      const regionA = REGION_ORDER_MAP.get(a.region) ?? 999;
      const regionB = REGION_ORDER_MAP.get(b.region) ?? 999;
      if (regionA !== regionB) return regionA - regionB;
      return 0;
    });
}

/**
 * Rank shown for any act's completion percent. Titles are asserted by existing tests;
 * taglines stay act-agnostic so Acts II–IV never show Act I-specific copy.
 */
export function getCompletionistRank(percent: number): CompletionistRank {
  if (percent >= 95) {
    return {
      title: 'Ascendant Completionist',
      tagline: 'Not a relic, secret, or whisper in all of Rivellon escaped your gaze.',
      tier: 5,
    };
  }
  if (percent >= 70) {
    return {
      title: 'Godwoken',
      tagline: 'Source bends to your will across every ruin and hidden alcove.',
      tier: 4,
    };
  }
  if (percent >= 40) {
    return {
      title: 'Seeker Champion',
      tagline: 'Your seal marks half the Grimoire — Rivellon’s deeper mysteries beckon.',
      tier: 3,
    };
  }
  if (percent >= 15) {
    return {
      title: 'Fort Joy Fugitive',
      tagline: 'Charting hidden paths and claiming the first secrets of this chapter.',
      tier: 2,
    };
  }
  return {
    title: 'Collared Sourcerer',
    tagline: 'Your journey begins — the Grimoire’s pages await your seal.',
    tier: 1,
  };
}

export function computeProgressStats(
  entries: GrimoireEntry[],
  profile: SaveProfile,
  accountAchievements: Record<string, boolean>,
): ProgressStats {
  const byCategory = {} as Record<EntryCategory, CategoryProgress>;
  for (const category of CATEGORY_ORDER) {
    byCategory[category] = {
      category,
      total: 0,
      done: 0,
      missed: 0,
      skipped: 0,
      remaining: 0,
      percent: 0,
    };
  }

  let done = 0;
  let missed = 0;
  let skipped = 0;
  let remaining = 0;
  let achSaveDone = 0;
  let achTotal = 0;
  let achAccountDone = 0;

  for (const entry of entries) {
    const status = getEntryStatus(profile, entry.id);
    const bucket = byCategory[entry.category];
    bucket.total += 1;

    if (status === 'done') {
      done += 1;
      bucket.done += 1;
    } else if (status === 'missed') {
      missed += 1;
      bucket.missed += 1;
    } else if (status === 'skipped') {
      skipped += 1;
      bucket.skipped += 1;
    } else {
      remaining += 1;
      bucket.remaining += 1;
    }

    if (entry.category === 'achievement') {
      achTotal += 1;
      if (status === 'done') achSaveDone += 1;
      if (accountAchievements[entry.id] === true) {
        achAccountDone += 1;
      }
    }
  }

  for (const category of CATEGORY_ORDER) {
    const bucket = byCategory[category];
    bucket.percent = bucket.total > 0 ? Math.round((bucket.done / bucket.total) * 100) : 0;
  }

  const total = entries.length;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;

  return {
    total,
    done,
    missed,
    skipped,
    remaining,
    percent,
    rank: getCompletionistRank(percent),
    byCategory,
    achievements: {
      saveDone: achSaveDone,
      saveTotal: achTotal,
      accountDone: achAccountDone,
      accountTotal: achTotal,
    },
  };
}

export function groupEntriesByCutoff(
  entries: GrimoireEntry[],
  cutoffs: CutoffMetadata[],
  profile: SaveProfile,
): CutoffGroup[] {
  const ordered = [...cutoffs].sort((a, b) => a.order - b.order);

  return ordered.map((cutoff) => {
    const matching = entries
      .filter((entry) => entry.cutoff === cutoff.id)
      .sort((a, b) => {
        const regionA = REGION_ORDER_MAP.get(a.region) ?? 999;
        const regionB = REGION_ORDER_MAP.get(b.region) ?? 999;
        return regionA - regionB;
      });

    let done = 0;
    let missed = 0;
    let skipped = 0;
    let remaining = 0;

    for (const entry of matching) {
      const status = getEntryStatus(profile, entry.id);
      if (status === 'done') done += 1;
      else if (status === 'missed') missed += 1;
      else if (status === 'skipped') skipped += 1;
      else remaining += 1;
    }

    const total = matching.length;
    const percent = total > 0 ? Math.round((done / total) * 100) : 0;

    return {
      cutoff,
      entries: matching,
      total,
      done,
      missed,
      skipped,
      remaining,
      percent,
    };
  });
}

export function groupEntriesByMultiActSet(
  entries: readonly CatalogEntry[],
  sets: MultiActSetMetadata[],
  profile: SaveProfile,
): MultiActSetGroup[] {
  return sets.map((set) => {
    const matching = entries
      .filter((entry) => entry.multiActSet === set.id)
      .sort((a, b) => {
        const regionA = REGION_ORDER_MAP.get(a.region) ?? 999;
        const regionB = REGION_ORDER_MAP.get(b.region) ?? 999;
        return regionA - regionB;
      });

    const done = matching.filter(
      (entry) => getEntryStatus(profile, entry.id) === 'done',
    ).length;
    const total = matching.length;
    const percent = total > 0 ? Math.round((done / total) * 100) : 0;

    return {
      set,
      entries: matching,
      done,
      total,
      percent,
    };
  });
}

export function countActiveFilters(filters: EntryFilterState): number {
  let count = 0;
  if (filters.search.trim().length > 0) count += 1;
  if (filters.category !== 'all') count += 1;
  if (filters.region !== 'all') count += 1;
  if (filters.status !== 'all') count += 1;
  if (filters.requirement !== 'all') count += 1;
  if (filters.missableOnly) count += 1;
  if (filters.achievableOnly) count += 1;
  return count;
}
