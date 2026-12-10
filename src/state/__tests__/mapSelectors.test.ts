import { describe, expect, it } from 'vitest';
import type { ActMapData, MapMarker, MapZone } from '../../types/actMap';
import type { EntryStatus, GrimoireEntry, SaveProfile } from '../../types/grimoire';
import type { TacticianStep } from '../../types/tactician';
import { ENTRIES_BY_ID } from '../../data';
import { ACT2_MAP, ACT1_MAP } from '../../data/maps';
import { TACTICIAN_STEPS_BY_ID } from '../../data/tactician';
import { createDefaultProfile } from '../profileStore';
import {
  DEFAULT_MAP_FILTERS,
  filterMapMarkers,
  getActLevelOptions,
  getLevelChecklistGroups,
  getLevelReadiness,
  getLevelWarningDelta,
  getMapOverviewStats,
  getMarkerEntrySummary,
  getVisibleMarkerDetails,
  getZoneStats,
  isMarkerDone,
  markerMatchesSearch,
  sortMarkersByProgression,
  type MapFilterState,
} from '../mapSelectors';

function makeProfile(
  entries: Record<string, EntryStatus> = {},
  tacticianProgress: Record<string, boolean> = {},
): SaveProfile {
  return { ...createDefaultProfile({ name: 'Test' }), entries, tacticianProgress };
}

function makeMarker(overrides: Partial<MapMarker> & { id: string }): MapMarker {
  return {
    act: 'act2',
    zoneId: 'z-a',
    kind: 'fight',
    title: `Title ${overrides.id}`,
    subtitle: 'Subtitle',
    x: 0,
    y: 0,
    level: { min: 10, max: 11 },
    danger: 'moderate',
    priority: 'recommended',
    entryIds: [],
    summary: 'Summary',
    ...overrides,
  };
}

function makeZone(overrides: Partial<MapZone> & { id: string }): MapZone {
  return {
    name: 'Zone Name',
    shortName: 'ZN',
    regionId: 'reapers-coast',
    level: { min: 10, max: 12 },
    tier: 'tier-2',
    polygon: 'M0 0Z',
    labelX: 0,
    labelY: 0,
    summary: 'Zone summary',
    ...overrides,
  } as MapZone;
}

function makeStep(overrides: Partial<TacticianStep> & { id: string }): TacticianStep {
  return {
    act: 'act2',
    order: 1,
    kind: 'fight',
    title: 'Step',
    area: 'Area',
    level: { min: 10, max: 11 },
    danger: 'moderate',
    priority: 'recommended',
    summary: 'Summary',
    combatTips: [],
    relatedEntryIds: [],
    ...overrides,
  };
}

function makeEntry(overrides: Partial<GrimoireEntry> & { id: string }): GrimoireEntry {
  return {
    title: `Entry ${overrides.id}`,
    subtitle: 'Sub',
    act: 'act2',
    region: 'reapers-coast',
    category: 'quest',
    subCategory: 'Side Quest',
    missable: false,
    requirements: [],
    hint: 'entry hint',
    walkthrough: ['entry walkthrough'],
    relatedIds: [],
    ...overrides,
  } as GrimoireEntry;
}

const profile = makeProfile();
const noSteps = new Map<string, TacticianStep>();

describe('getLevelReadiness / getLevelWarningDelta', () => {
  const range = { min: 10, max: 12 };

  it('returns all when no party level is set', () => {
    expect(getLevelReadiness(range, null)).toBe('all');
    expect(getLevelWarningDelta(range, null)).toBe(0);
  });

  it('is ready inside the inclusive range', () => {
    expect(getLevelReadiness(range, 10)).toBe('ready');
    expect(getLevelReadiness(range, 11)).toBe('ready');
    expect(getLevelReadiness(range, 12)).toBe('ready');
    expect(getLevelWarningDelta(range, 11)).toBe(0);
  });

  it('is below (cleanup) when the party out-levels the range', () => {
    expect(getLevelReadiness(range, 13)).toBe('below');
    expect(getLevelWarningDelta(range, 13)).toBe(0);
  });

  it('is above (danger) when the party is under-levelled, with a delta', () => {
    expect(getLevelReadiness(range, 9)).toBe('above');
    expect(getLevelWarningDelta(range, 9)).toBe(1);
    expect(getLevelWarningDelta(range, 7)).toBe(3);
  });
});

describe('getActLevelOptions', () => {
  it('lists every level in the act inclusively', () => {
    expect(getActLevelOptions(ACT2_MAP)).toEqual([9, 10, 11, 12, 13, 14, 15, 16]);
  });

  it('works for a single-level range', () => {
    const map = { ...ACT2_MAP, levelRange: { min: 5, max: 5 } } as ActMapData;
    expect(getActLevelOptions(map)).toEqual([5]);
  });
});

describe('DEFAULT_MAP_FILTERS', () => {
  it('matches the documented defaults', () => {
    expect(DEFAULT_MAP_FILTERS).toEqual({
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
    });
  });
});

describe('isMarkerDone', () => {
  it('uses tactician progress when the marker has a step id', () => {
    const marker = makeMarker({ id: 'a', tacticianStepId: 'ts-a2-x', entryIds: ['e1'] });
    expect(isMarkerDone(marker, makeProfile({ e1: 'done' }, {}))).toBe(false);
    expect(isMarkerDone(marker, makeProfile({}, { 'ts-a2-x': true }))).toBe(true);
    expect(isMarkerDone(marker, makeProfile({}, { 'ts-a2-x': false }))).toBe(false);
  });

  it('requires every entry done for entry-backed markers', () => {
    const marker = makeMarker({ id: 'a', entryIds: ['e1', 'e2'] });
    expect(isMarkerDone(marker, makeProfile({ e1: 'done' }))).toBe(false);
    expect(isMarkerDone(marker, makeProfile({ e1: 'done', e2: 'skipped' }))).toBe(false);
    expect(isMarkerDone(marker, makeProfile({ e1: 'done', e2: 'done' }))).toBe(true);
  });

  it('is false with neither a step nor entries', () => {
    expect(isMarkerDone(makeMarker({ id: 'a' }), profile)).toBe(false);
  });
});

describe('getMarkerEntrySummary', () => {
  const entries = new Map(
    [
      makeEntry({ id: 'e1', missable: true }),
      makeEntry({ id: 'e2', missable: true }),
      makeEntry({ id: 'e3' }),
    ].map((e) => [e.id, e]),
  );

  it('counts done, missable and remaining missable entries', () => {
    const marker = makeMarker({ id: 'a', entryIds: ['e1', 'e2', 'e3'] });
    const summary = getMarkerEntrySummary(marker, makeProfile({ e1: 'done', e3: 'done', e2: 'todo' }), entries);
    expect(summary.entries.map((e) => e.id)).toEqual(['e1', 'e2', 'e3']);
    expect(summary).toMatchObject({
      done: 2,
      total: 3,
      missableCount: 2,
      remainingMissableCount: 1,
      hasMissable: true,
      hasRemainingMissable: true,
    });
  });

  it('does not count missed missable entries as remaining', () => {
    const marker = makeMarker({ id: 'a', entryIds: ['e1', 'e2'] });
    const summary = getMarkerEntrySummary(marker, makeProfile({ e1: 'missed', e2: 'done' }), entries);
    expect(summary.remainingMissableCount).toBe(0);
    expect(summary.hasRemainingMissable).toBe(false);
    expect(summary.hasMissable).toBe(true);
  });

  it('ignores unknown ids and handles markers without entries', () => {
    const summary = getMarkerEntrySummary(makeMarker({ id: 'a', entryIds: ['nope'] }), profile, entries);
    expect(summary).toMatchObject({ entries: [], total: 0, done: 0, hasMissable: false });
  });
});

describe('getVisibleMarkerDetails', () => {
  const marker = makeMarker({
    id: 'a',
    hint: 'marker hint',
    coordinates: 'X:1, Y:2',
    sourceMaster: true,
  });
  const step = makeStep({
    id: 'ts-a2-x',
    hint: 'step hint',
    combatTips: ['tip one'],
    spoilerDetails: ['secret plot'],
  });

  it('hides everything spoilery in blind mode but keeps combat tips', () => {
    expect(getVisibleMarkerDetails(marker, 'blind', step)).toEqual({
      hint: undefined,
      coordinates: undefined,
      sourceMaster: false,
      spoilerDetails: undefined,
      combatTips: ['tip one'],
    });
    expect(getVisibleMarkerDetails(marker, 'blind').combatTips).toEqual([]);
  });

  it('reveals hint, coordinates and source master at hint, but not spoiler details', () => {
    expect(getVisibleMarkerDetails(marker, 'hint', step)).toEqual({
      hint: 'marker hint',
      coordinates: 'X:1, Y:2',
      sourceMaster: true,
      spoilerDetails: undefined,
      combatTips: ['tip one'],
    });
  });

  it('falls back to the linked step hint and a false source master', () => {
    const bare = makeMarker({ id: 'b' });
    const details = getVisibleMarkerDetails(bare, 'hint', step);
    expect(details.hint).toBe('step hint');
    expect(details.sourceMaster).toBe(false);
    expect(details.coordinates).toBeUndefined();
  });

  it('reveals spoiler details at walkthrough only', () => {
    expect(getVisibleMarkerDetails(marker, 'walkthrough', step).spoilerDetails).toEqual(['secret plot']);
    expect(getVisibleMarkerDetails(marker, 'walkthrough').spoilerDetails).toBeUndefined();
  });
});

describe('markerMatchesSearch', () => {
  const zone = makeZone({ id: 'z-a', name: 'Driftwood Shore', shortName: 'DWS' });
  const zones = new Map([[zone.id, zone]]);
  const entry = makeEntry({
    id: 'e1',
    title: 'Lost Amulet',
    hint: 'entryhintword',
    coordinates: 'X:99, Y:98',
    walkthrough: ['entrywalkthroughword'],
  });
  const entries = new Map([[entry.id, entry]]);
  const step = makeStep({
    id: 'ts-a2-x',
    combatTips: ['kite the archers'],
    hint: 'stephintword',
    spoilerDetails: ['the traitor is plotname'],
  });
  const steps = new Map([[step.id, step]]);
  const marker = makeMarker({
    id: 'mk-a2-secret-id',
    kind: 'boss',
    title: 'Gate Fight',
    subtitle: 'Old Quay',
    summary: 'A tough brawl',
    zoneId: 'z-a',
    tacticianStepId: 'ts-a2-x',
    entryIds: ['e1'],
    hint: 'markerhintword',
    coordinates: 'X:12, Y:34',
    sourceMaster: true,
  });
  const search = (q: string, mode: 'blind' | 'hint' | 'walkthrough') =>
    markerMatchesSearch(marker, q, mode, entries, steps, zones);

  it('matches everything for an empty or whitespace query', () => {
    expect(search('', 'blind')).toBe(true);
    expect(search('   ', 'blind')).toBe(true);
  });

  it('searches always-visible fields case-insensitively in blind mode', () => {
    for (const q of ['gate fight', 'OLD QUAY', 'tough brawl', 'boss', 'driftwood shore', 'dws', 'kite the']) {
      expect(search(q, 'blind')).toBe(true);
    }
    expect(search('  gate  ', 'blind')).toBe(true);
  });

  it('never matches the raw marker id', () => {
    for (const mode of ['blind', 'hint', 'walkthrough'] as const) {
      expect(search('mk-a2-secret-id', mode)).toBe(false);
      expect(search('secret-id', mode)).toBe(false);
    }
  });

  it('does not leak hint-tier text in blind mode', () => {
    for (const q of ['markerhintword', 'stephintword', 'x:12', 'source master', 'lost amulet', 'entryhintword', 'x:99']) {
      expect(search(q, 'blind')).toBe(false);
    }
  });

  it('does not leak walkthrough-tier text in blind mode', () => {
    expect(search('plotname', 'blind')).toBe(false);
    expect(search('entrywalkthroughword', 'blind')).toBe(false);
  });

  it('searches hint-tier text at hint but not walkthrough-tier text', () => {
    for (const q of ['markerhintword', 'x:12', 'source master', 'lost amulet', 'entryhintword', 'x:99']) {
      expect(search(q, 'hint')).toBe(true);
    }
    expect(search('plotname', 'hint')).toBe(false);
    expect(search('entrywalkthroughword', 'hint')).toBe(false);
  });

  it('searches everything at walkthrough', () => {
    expect(search('plotname', 'walkthrough')).toBe(true);
    expect(search('entrywalkthroughword', 'walkthrough')).toBe(true);
    expect(search('markerhintword', 'walkthrough')).toBe(true);
  });

  it('only matches "source master" when the marker is one', () => {
    const plain = { ...marker, sourceMaster: undefined };
    expect(markerMatchesSearch(plain, 'source master', 'hint', entries, steps, zones)).toBe(false);
  });

  it('finds the real Wreckers’ Cave boss only through visible tiers', () => {
    const boss = ACT2_MAP.markers.find((m) => m.id === 'mk-a2-wreckers-cave-boss')!;
    const zonesById = new Map(ACT2_MAP.zones.map((z) => [z.id, z]));
    const run = (q: string, mode: 'blind' | 'hint' | 'walkthrough') =>
      markerMatchesSearch(boss, q, mode, ENTRIES_BY_ID, TACTICIAN_STEPS_BY_ID, zonesById);
    expect(run('source master', 'blind')).toBe(false);
    expect(run('source master', 'hint')).toBe(true);
    expect(run('undertavern', 'blind')).toBe(false);
    expect(run('undertavern', 'hint')).toBe(true);
    expect(run('mordus', 'blind')).toBe(false);
    expect(run('mordus', 'hint')).toBe(true);
    expect(run('akaim', 'blind')).toBe(false);
    expect(run('akaim', 'hint')).toBe(false);
    expect(run('akaim', 'walkthrough')).toBe(true);
    expect(run('mk-a2-wreckers', 'walkthrough')).toBe(false);
  });
});

describe('filterMapMarkers', () => {
  const zone = makeZone({ id: 'z-a', name: 'Alpha' });
  const zones = new Map([[zone.id, zone]]);
  const entries = new Map(
    [makeEntry({ id: 'e-miss', missable: true }), makeEntry({ id: 'e-ok' })].map((e) => [e.id, e]),
  );
  const markers = [
    makeMarker({ id: 'boss', kind: 'boss', title: 'Boss', level: { min: 15, max: 16 } }),
    makeMarker({ id: 'fight', kind: 'fight', title: 'Fight', zoneId: 'z-b' }),
    makeMarker({ id: 'quest', kind: 'quest', title: 'Quest', entryIds: ['e-miss'] }),
    makeMarker({ id: 'hub', kind: 'hub', title: 'Hub', entryIds: ['e-ok'] }),
    makeMarker({ id: 'prep', kind: 'prep', title: 'Prep', relicSet: 'vulture-set' }),
    makeMarker({ id: 'sm', kind: 'fight', title: 'Master', sourceMaster: true }),
  ];
  const run = (
    overrides: Partial<MapFilterState>,
    prof: SaveProfile = profile,
    mode: 'blind' | 'hint' | 'walkthrough' = 'blind',
  ) =>
    filterMapMarkers(markers, { ...DEFAULT_MAP_FILTERS, ...overrides }, prof, mode, entries, noSteps, zones).map(
      (m) => m.id,
    );

  it('returns everything with default filters', () => {
    expect(run({})).toEqual(['boss', 'fight', 'quest', 'hub', 'prep', 'sm']);
  });

  it('hides fights (boss + fight) with showFights=false', () => {
    expect(run({ showFights: false })).toEqual(['quest', 'hub', 'prep']);
  });

  it('hides quests, hubs and prep with showQuestsAndHubs=false', () => {
    expect(run({ showQuestsAndHubs: false })).toEqual(['boss', 'fight', 'sm']);
  });

  it('filters by zone', () => {
    expect(run({ zoneId: 'z-b' })).toEqual(['fight']);
  });

  it('does not filter by party level (danger markers stay visible)', () => {
    expect(run({ partyLevel: 9 })).toEqual(run({}));
    expect(run({ partyLevel: 20 })).toEqual(run({}));
  });

  it('ignores showZones and showWaypoints', () => {
    expect(run({ showZones: false, showWaypoints: false })).toEqual(run({}));
  });

  it('hides completed markers', () => {
    const done = makeProfile({ 'e-ok': 'done', 'e-miss': 'todo' });
    expect(run({ hideCompleted: true }, done)).toEqual(['boss', 'fight', 'quest', 'prep', 'sm']);
  });

  it('keeps only markers with missable entries', () => {
    expect(run({ missableOnly: true })).toEqual(['quest']);
  });

  it('specialOnly shows relics always, Source Masters only at hint+', () => {
    expect(run({ specialOnly: true }, profile, 'blind')).toEqual(['prep']);
    expect(run({ specialOnly: true }, profile, 'hint')).toEqual(['prep', 'sm']);
    expect(run({ specialOnly: true }, profile, 'walkthrough')).toEqual(['prep', 'sm']);
  });

  it('applies search together with other filters', () => {
    expect(run({ search: 'hub' })).toEqual(['hub']);
    expect(run({ search: 'e', showFights: false, missableOnly: true })).toEqual(['quest']);
  });

  it('does not reveal source masters via search or specialOnly in blind mode', () => {
    expect(run({ search: 'source master' }, profile, 'blind')).toEqual([]);
    expect(run({ search: 'source master' }, profile, 'hint')).toEqual(['sm']);
  });

  it('works on real Act II data: 7 source masters at hint, 0 special-only source masters in blind', () => {
    const zonesById = new Map(ACT2_MAP.zones.map((z) => [z.id, z]));
    const only = (mode: 'blind' | 'hint') =>
      filterMapMarkers(
        ACT2_MAP.markers,
        { ...DEFAULT_MAP_FILTERS, specialOnly: true },
        profile,
        mode,
        ENTRIES_BY_ID,
        TACTICIAN_STEPS_BY_ID,
        zonesById,
      );
    expect(only('blind').every((m) => m.relicSet)).toBe(true);
    expect(only('blind')).toHaveLength(ACT2_MAP.markers.filter((m) => m.relicSet).length);
    expect(only('hint')).toHaveLength(ACT2_MAP.markers.filter((m) => m.relicSet || m.sourceMaster).length);
  });
});

describe('getZoneStats', () => {
  const zone = makeZone({ id: 'z-a', level: { min: 10, max: 12 } });
  const markers = [
    makeMarker({ id: 'a', zoneId: 'z-a', tacticianStepId: 'ts-1', level: { min: 10, max: 11 } }),
    makeMarker({ id: 'b', zoneId: 'z-a', tacticianStepId: 'ts-2', level: { min: 12, max: 13 } }),
    makeMarker({ id: 'c', zoneId: 'z-a', level: { min: 11, max: 12 } }),
    makeMarker({ id: 'd', zoneId: 'z-other', tacticianStepId: 'ts-3' }),
  ];
  const prof = makeProfile({}, { 'ts-1': true, 'ts-3': true });

  it('counts only the zone’s markers', () => {
    const stats = getZoneStats(zone, markers, prof, null);
    expect(stats).toEqual({ total: 3, done: 1, percent: 33, readyCount: 0, readiness: 'all', warningDelta: 0 });
  });

  it('reports readiness, ready markers and warning delta for a party level', () => {
    expect(getZoneStats(zone, markers, prof, 11)).toMatchObject({ readyCount: 2, readiness: 'ready', warningDelta: 0 });
    expect(getZoneStats(zone, markers, prof, 8)).toMatchObject({ readyCount: 0, readiness: 'above', warningDelta: 2 });
    expect(getZoneStats(zone, markers, prof, 14)).toMatchObject({ readyCount: 0, readiness: 'below', warningDelta: 0 });
  });

  it('handles empty zones', () => {
    expect(getZoneStats(makeZone({ id: 'z-empty' }), markers, prof, null)).toMatchObject({ total: 0, done: 0, percent: 0 });
  });
});

describe('sortMarkersByProgression', () => {
  it('sorts by level.min, level.max, order, then title and does not mutate the input', () => {
    const input = [
      makeMarker({ id: 'e', title: 'Zeta', level: { min: 10, max: 11 } }),
      makeMarker({ id: 'd', title: 'Alpha', level: { min: 10, max: 11 } }),
      makeMarker({ id: 'c', title: 'Late', level: { min: 10, max: 11 }, order: 5 }),
      makeMarker({ id: 'b', title: 'Early', level: { min: 10, max: 11 }, order: 2 }),
      makeMarker({ id: 'a2', title: 'Narrow', level: { min: 10, max: 10 } }),
      makeMarker({ id: 'a1', title: 'Low', level: { min: 9, max: 16 } }),
    ];
    const snapshot = input.map((m) => m.id);
    expect(sortMarkersByProgression(input).map((m) => m.id)).toEqual(['a1', 'a2', 'b', 'c', 'd', 'e']);
    expect(input.map((m) => m.id)).toEqual(snapshot);
  });

  it('is stable for equal keys', () => {
    const input = [makeMarker({ id: 'x', title: 'Same' }), makeMarker({ id: 'y', title: 'Same' })];
    expect(sortMarkersByProgression(input).map((m) => m.id)).toEqual(['x', 'y']);
  });
});

describe('getLevelChecklistGroups', () => {
  const markers = [
    makeMarker({ id: 'l12', level: { min: 12, max: 13 }, title: 'L12' }),
    makeMarker({ id: 'l10', level: { min: 10, max: 11 }, title: 'L10', tacticianStepId: 'ts-10' }),
    makeMarker({ id: 'l9', level: { min: 9, max: 9 }, title: 'L9', tacticianStepId: 'ts-9' }),
    makeMarker({ id: 'l10b', level: { min: 10, max: 12 }, title: 'L10b' }),
  ];

  it('groups by min level ascending when no party level is set', () => {
    const result = getLevelChecklistGroups(markers, null, profile);
    expect(result.mode).toBe('all');
    if (result.mode !== 'all') throw new Error('unreachable');
    expect(result.groups.map((g) => [g.level, g.markers.map((m) => m.id)])).toEqual([
      [9, ['l9']],
      [10, ['l10', 'l10b']],
      [12, ['l12']],
    ]);
  });

  it('splits into ready / cleanup / next up for a party level', () => {
    const result = getLevelChecklistGroups(markers, 11, makeProfile({}, { 'ts-9': true }));
    if (result.mode !== 'level') throw new Error('expected level mode');
    expect(result.partyLevel).toBe(11);
    expect(result.readyNow.map((m) => m.id)).toEqual(['l10', 'l10b']);
    expect(result.cleanupBelow.map((m) => m.id)).toEqual([]);
    expect(result.nextUp.map((m) => m.id)).toEqual(['l12']);
  });

  it('keeps unfinished over-levelled markers in cleanup and drops finished ones', () => {
    const open = getLevelChecklistGroups(markers, 12, profile);
    if (open.mode !== 'level') throw new Error('expected level mode');
    expect(open.cleanupBelow.map((m) => m.id)).toEqual(['l9', 'l10']);
    const finished = getLevelChecklistGroups(markers, 12, makeProfile({}, { 'ts-9': true }));
    if (finished.mode !== 'level') throw new Error('expected level mode');
    expect(finished.cleanupBelow.map((m) => m.id)).toEqual(['l10']);
    const allDone = getLevelChecklistGroups(markers, 12, makeProfile({}, { 'ts-9': true, 'ts-10': true }));
    if (allDone.mode !== 'level') throw new Error('expected level mode');
    expect(allDone.cleanupBelow).toEqual([]);
  });

  it('works on the real Act II data for null and specific levels', () => {
    const all = getLevelChecklistGroups(ACT2_MAP.markers, null, profile);
    if (all.mode !== 'all') throw new Error('expected all mode');
    const levels = all.groups.map((g) => g.level);
    expect(levels).toEqual([...levels].sort((a, b) => a - b));
    expect(all.groups.reduce((n, g) => n + g.markers.length, 0)).toBe(ACT2_MAP.markers.length);
    expect(all.groups.every((g) => g.markers.every((m) => m.level.min === g.level))).toBe(true);

    const at12 = getLevelChecklistGroups(ACT2_MAP.markers, 12, profile);
    if (at12.mode !== 'level') throw new Error('expected level mode');
    expect(at12.readyNow.length).toBeGreaterThan(0);
    expect(at12.readyNow.every((m) => m.level.min <= 12 && m.level.max >= 12)).toBe(true);
    expect(at12.cleanupBelow.every((m) => m.level.max < 12)).toBe(true);
    expect(at12.nextUp.every((m) => m.level.min === 13)).toBe(true);
    expect(at12.nextUp.length).toBeGreaterThan(0);
  });

  it('returns an empty all-mode result for no markers', () => {
    expect(getLevelChecklistGroups([], null, profile)).toEqual({ mode: 'all', groups: [] });
  });
});

describe('getMapOverviewStats', () => {
  it('computes totals, bosses and fights against real Act II data', () => {
    const bosses = ACT2_MAP.markers.filter((m) => m.kind === 'boss');
    const fights = ACT2_MAP.markers.filter((m) => m.kind === 'fight');
    const none = getMapOverviewStats(ACT2_MAP, profile);
    expect(none).toEqual({
      totalMarkers: ACT2_MAP.markers.length,
      doneMarkers: 0,
      percent: 0,
      totalBosses: bosses.length,
      doneBosses: 0,
      totalFights: fights.length,
      doneFights: 0,
    });

    const progress: Record<string, boolean> = {};
    for (const m of [...bosses, fights[0]]) progress[m.tacticianStepId!] = true;
    const some = getMapOverviewStats(ACT2_MAP, makeProfile({}, progress));
    expect(some).toMatchObject({
      doneMarkers: bosses.length + 1,
      doneBosses: bosses.length,
      doneFights: 1,
      percent: Math.round(((bosses.length + 1) / ACT2_MAP.markers.length) * 100),
    });
  });

  it('is all zero for an act with no markers', () => {
    expect(getMapOverviewStats({ ...ACT1_MAP, markers: [] }, profile)).toEqual({
      totalMarkers: 0,
      doneMarkers: 0,
      percent: 0,
      totalBosses: 0,
      doneBosses: 0,
      totalFights: 0,
      doneFights: 0,
    });
  });
});
