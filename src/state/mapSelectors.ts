import type { CatalogEntry } from '../data/catalogEntry';
import type { ActMapData, MapMarker, MapZone } from '../types/actMap';
import type { GrimoireEntry, SaveProfile, SpoilerLevel } from '../types/grimoire';
import type { TacticianLevelRange, TacticianStep } from '../types/tactician';
import { getEntryStatus } from './selectors';

/**
 * Pure selectors for the interactive act map. Spoiler Shield rules:
 * `hint`, `coordinates`, `sourceMaster` and `spoilerDetails` never reach display fields,
 * search or filters in Blind mode, and raw marker ids are never searchable.
 */

export type MapReadiness = 'all' | 'ready' | 'below' | 'above';

/** `all` without a party level, `ready` inside the range, `below` = party is over-levelled (cleanup), `above` = danger. */
export function getLevelReadiness(range: TacticianLevelRange, partyLevel: number | null): MapReadiness {
  if (partyLevel === null) return 'all';
  if (partyLevel > range.max) return 'below';
  if (partyLevel < range.min) return 'above';
  return 'ready';
}

/** How many levels above the party this zone/marker starts (0 when ready, cleanup, or no party level). */
export function getLevelWarningDelta(range: TacticianLevelRange, partyLevel: number | null): number {
  return partyLevel === null ? 0 : Math.max(0, range.min - partyLevel);
}

/** Inclusive integer list of the act's levels. */
export function getActLevelOptions(actMap: ActMapData): number[] {
  const { min, max } = actMap.levelRange;
  const options: number[] = [];
  for (let level = min; level <= max; level += 1) options.push(level);
  return options;
}

export interface MapFilterState {
  partyLevel: number | null;
  showZones: boolean;
  /** Covers 'boss' | 'fight'. */
  showFights: boolean;
  /** Covers 'quest' | 'hub' | 'prep'. */
  showQuestsAndHubs: boolean;
  showWaypoints: boolean;
  hideCompleted: boolean;
  missableOnly: boolean;
  /** Relics of Rivellon (all modes) + Source Masters (Hint+ only). */
  specialOnly: boolean;
  zoneId: string | null;
  search: string;
}

export const DEFAULT_MAP_FILTERS: MapFilterState = {
  partyLevel: null,
  showZones: true,
  showFights: true,
  showQuestsAndHubs: true,
  showWaypoints: true,
  hideCompleted: false,
  missableOnly: false,
  specialOnly: false,
  zoneId: null,
  search: '',
};

export function isMarkerDone(marker: MapMarker, profile: SaveProfile): boolean {
  if (marker.tacticianStepId) {
    return profile.tacticianProgress[marker.tacticianStepId] === true;
  }
  if (marker.entryIds.length > 0) {
    return marker.entryIds.every((id) => getEntryStatus(profile, id) === 'done');
  }
  return false;
}

export interface MarkerEntrySummary {
  entries: CatalogEntry[];
  done: number;
  total: number;
  missableCount: number;
  /** Missable entries still `todo`. */
  remainingMissableCount: number;
  hasMissable: boolean;
  hasRemainingMissable: boolean;
}

export function getMarkerEntrySummary(
  marker: MapMarker,
  profile: SaveProfile,
  entriesById: ReadonlyMap<string, CatalogEntry>,
): MarkerEntrySummary {
  const entries: CatalogEntry[] = [];
  for (const id of marker.entryIds) {
    const entry = entriesById.get(id);
    if (entry) entries.push(entry);
  }
  let done = 0;
  let missableCount = 0;
  let remainingMissableCount = 0;
  for (const entry of entries) {
    const status = getEntryStatus(profile, entry.id);
    if (status === 'done') done += 1;
    if (entry.missable) {
      missableCount += 1;
      if (status === 'todo') remainingMissableCount += 1;
    }
  }
  return {
    entries,
    done,
    total: entries.length,
    missableCount,
    remainingMissableCount,
    hasMissable: missableCount > 0,
    hasRemainingMissable: remainingMissableCount > 0,
  };
}

export interface VisibleMarkerDetails {
  hint: string | undefined;
  coordinates: string | undefined;
  sourceMaster: boolean;
  spoilerDetails: string[] | undefined;
  combatTips: string[];
}

export function getVisibleMarkerDetails(
  marker: MapMarker,
  spoilerMode: SpoilerLevel,
  linkedStep?: TacticianStep,
): VisibleMarkerDetails {
  const combatTips = linkedStep?.combatTips ?? [];
  if (spoilerMode === 'blind') {
    return { hint: undefined, coordinates: undefined, sourceMaster: false, spoilerDetails: undefined, combatTips };
  }
  const hasDetails = Boolean(linkedStep?.spoilerDetails && linkedStep.spoilerDetails.length > 0);
  return {
    hint: marker.hint ?? linkedStep?.hint,
    coordinates: marker.coordinates,
    sourceMaster: Boolean(marker.sourceMaster),
    spoilerDetails: spoilerMode === 'walkthrough' && hasDetails ? linkedStep?.spoilerDetails : undefined,
    combatTips,
  };
}

export function markerMatchesSearch(
  marker: MapMarker,
  query: string,
  spoilerMode: SpoilerLevel,
  entriesById: ReadonlyMap<string, CatalogEntry | GrimoireEntry>,
  stepsById: ReadonlyMap<string, TacticianStep>,
  zonesById: ReadonlyMap<string, MapZone>,
): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;

  const step = marker.tacticianStepId ? stepsById.get(marker.tacticianStepId) : undefined;
  const zone = zonesById.get(marker.zoneId);
  // Never includes marker.id.
  const parts: Array<string | undefined> = [
    marker.title,
    marker.subtitle,
    marker.summary,
    marker.kind,
    zone?.name,
    zone?.shortName,
    ...(step?.combatTips ?? []),
  ];

  if (spoilerMode !== 'blind') {
    const details = getVisibleMarkerDetails(marker, spoilerMode, step);
    parts.push(details.hint, details.coordinates);
    if (details.sourceMaster) parts.push('source master');
    // Only non-Blind text searches load the act's full linked entries.
    for (const id of marker.entryIds) {
      const entry = entriesById.get(id);
      if (!entry) continue;
      parts.push(entry.title);
      if ('hint' in entry) {
        parts.push(entry.hint, entry.coordinates);
        if (spoilerMode === 'walkthrough') parts.push(...entry.walkthrough);
      }
    }
    if (spoilerMode === 'walkthrough') {
      parts.push(...(details.spoilerDetails ?? []));
    }
  }

  return parts.some((part) => part !== undefined && part.toLowerCase().includes(needle));
}

const FIGHT_KINDS: ReadonlySet<MapMarker['kind']> = new Set(['boss', 'fight']);
const QUEST_HUB_KINDS: ReadonlySet<MapMarker['kind']> = new Set(['quest', 'hub', 'prep']);

/**
 * `filters.partyLevel` deliberately does not remove markers: higher-level danger markers
 * stay visible (dimmed by the UI) so players don't wander into them.
 */
export function filterMapMarkers(
  markers: readonly MapMarker[],
  filters: MapFilterState,
  profile: SaveProfile,
  spoilerMode: SpoilerLevel,
  entriesById: ReadonlyMap<string, CatalogEntry | GrimoireEntry>,
  stepsById: ReadonlyMap<string, TacticianStep>,
  zonesById: ReadonlyMap<string, MapZone>,
): MapMarker[] {
  return markers.filter((marker) => {
    if (!filters.showFights && FIGHT_KINDS.has(marker.kind)) return false;
    if (!filters.showQuestsAndHubs && QUEST_HUB_KINDS.has(marker.kind)) return false;
    if (filters.zoneId !== null && marker.zoneId !== filters.zoneId) return false;
    if (filters.hideCompleted && isMarkerDone(marker, profile)) return false;
    if (filters.missableOnly && !getMarkerEntrySummary(marker, profile, entriesById).hasMissable) return false;
    if (
      filters.specialOnly &&
      !(Boolean(marker.relicSet) || (spoilerMode !== 'blind' && Boolean(marker.sourceMaster)))
    ) {
      return false;
    }
    return markerMatchesSearch(marker, filters.search, spoilerMode, entriesById, stepsById, zonesById);
  });
}

export interface ZoneStats {
  total: number;
  done: number;
  percent: number;
  /** Markers in the zone whose own level range contains the party level. */
  readyCount: number;
  /** Readiness of the zone's own level range. */
  readiness: MapReadiness;
  warningDelta: number;
}

export function getZoneStats(
  zone: MapZone,
  markers: readonly MapMarker[],
  profile: SaveProfile,
  partyLevel: number | null,
): ZoneStats {
  const zoneMarkers = markers.filter((marker) => marker.zoneId === zone.id);
  const done = zoneMarkers.filter((marker) => isMarkerDone(marker, profile)).length;
  const readyCount = zoneMarkers.filter((marker) => getLevelReadiness(marker.level, partyLevel) === 'ready').length;
  return {
    total: zoneMarkers.length,
    done,
    percent: zoneMarkers.length === 0 ? 0 : Math.round((done / zoneMarkers.length) * 100),
    readyCount,
    readiness: getLevelReadiness(zone.level, partyLevel),
    warningDelta: getLevelWarningDelta(zone.level, partyLevel),
  };
}

export function sortMarkersByProgression(markers: readonly MapMarker[]): MapMarker[] {
  return [...markers].sort(
    (a, b) =>
      a.level.min - b.level.min ||
      a.level.max - b.level.max ||
      (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER) ||
      a.title.localeCompare(b.title),
  );
}

export interface LevelChecklistAll {
  mode: 'all';
  groups: Array<{ level: number; markers: MapMarker[] }>;
}

export interface LevelChecklistForLevel {
  mode: 'level';
  partyLevel: number;
  readyNow: MapMarker[];
  /** Over-levelled content that is still not done. */
  cleanupBelow: MapMarker[];
  nextUp: MapMarker[];
}

export type LevelChecklist = LevelChecklistAll | LevelChecklistForLevel;

export function getLevelChecklistGroups(
  markers: readonly MapMarker[],
  partyLevel: number | null,
  profile: SaveProfile,
): LevelChecklist {
  const sorted = sortMarkersByProgression(markers);
  if (partyLevel === null) {
    const byLevel = new Map<number, MapMarker[]>();
    for (const marker of sorted) {
      const bucket = byLevel.get(marker.level.min);
      if (bucket) bucket.push(marker);
      else byLevel.set(marker.level.min, [marker]);
    }
    const groups = [...byLevel.entries()]
      .sort(([a], [b]) => a - b)
      .map(([level, group]) => ({ level, markers: group }));
    return { mode: 'all', groups };
  }
  return {
    mode: 'level',
    partyLevel,
    readyNow: sorted.filter((marker) => getLevelReadiness(marker.level, partyLevel) === 'ready'),
    cleanupBelow: sorted.filter(
      (marker) => getLevelReadiness(marker.level, partyLevel) === 'below' && !isMarkerDone(marker, profile),
    ),
    nextUp: sorted.filter((marker) => marker.level.min === partyLevel + 1),
  };
}

export interface MapOverviewStats {
  totalMarkers: number;
  doneMarkers: number;
  percent: number;
  totalBosses: number;
  doneBosses: number;
  totalFights: number;
  doneFights: number;
}

export function getMapOverviewStats(actMap: ActMapData, profile: SaveProfile): MapOverviewStats {
  const { markers } = actMap;
  const count = (kind: MapMarker['kind'] | null) => {
    const subset = kind === null ? markers : markers.filter((marker) => marker.kind === kind);
    return { total: subset.length, done: subset.filter((marker) => isMarkerDone(marker, profile)).length };
  };
  const all = count(null);
  const bosses = count('boss');
  const fights = count('fight');
  return {
    totalMarkers: all.total,
    doneMarkers: all.done,
    percent: all.total === 0 ? 0 : Math.round((all.done / all.total) * 100),
    totalBosses: bosses.total,
    doneBosses: bosses.done,
    totalFights: fights.total,
    doneFights: fights.done,
  };
}
