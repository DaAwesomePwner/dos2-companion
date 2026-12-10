// The project ships no @types/node; these test-only Node imports are typed locally below.
// @ts-ignore -- resolved at runtime by vitest (Node)
import * as nodeFs from 'node:fs';
// @ts-ignore -- resolved at runtime by vitest (Node)
import * as nodePath from 'node:path';
import { describe, expect, it } from 'vitest';
import type { ActMapData, MapMarker } from '../../types/actMap';
import type { ActId } from '../../types/grimoire';
import type { TacticianDanger, TacticianLevelRange, TacticianPriority } from '../../types/tactician';
import { ENTRIES_BY_ID, REGIONS_BY_ACT } from '../index';
import {
  ACT_MAPS,
  ACT_MAPS_BY_ID,
  MAP_LEVEL_TIERS,
  MAP_MARKER_KINDS,
  MAP_MARKERS_BY_STEP_ID,
  getActMap,
} from '../maps';
import { TACTICIAN_ACT_GUIDES, TACTICIAN_STEPS_BY_ID } from '../tactician';

const EXPECTED_ACTS: ActId[] = ['act1', 'act2', 'act3', 'act4'];
const DANGERS: TacticianDanger[] = ['low', 'moderate', 'high', 'deadly'];
const PRIORITIES: TacticianPriority[] = ['essential', 'recommended', 'optional'];
const TERRAIN_KINDS = ['landmass', 'island', 'water-detail', 'river', 'road', 'cliff', 'forest', 'bridge', 'label'];
const MIN_MARKER_SEPARATION = 18;
const MIN_WAYPOINT_SEPARATION = 18;

/** Twist-bearing names that must never appear in always-visible map text. */
const SPOILER_NAMES =
  /\b(Mordus|Ryker|Alice|Alisceon|Advocate|Harbinger|Hannag|Jahan|Gwydian|Almira|Mihaly|Saheila|Aetera|Roost|Dallis|Isbeil|Braccus|Griff)\b/i;

const actNumber = (act: ActId): string => act.replace('act', '');
const completeMaps = (): ActMapData[] => ACT_MAPS.filter((map) => map.status === 'complete');
const EXPECTED_STEP_COUNTS: Record<ActId, number> = { act1: 44, act2: 41, act3: 19, act4: 27 };

function isValidRange(level: TacticianLevelRange, bounds: TacticianLevelRange): boolean {
  return (
    Number.isInteger(level.min) &&
    Number.isInteger(level.max) &&
    level.min <= level.max &&
    level.min >= bounds.min &&
    level.max <= bounds.max
  );
}

/** Extracts absolute coordinate pairs from an SVG path that only uses absolute M/L/Q/C/Z commands. */
function pathPoints(d: string): Array<[number, number]> {
  const numbers = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const points: Array<[number, number]> = [];
  for (let i = 0; i + 1 < numbers.length; i += 2) {
    points.push([numbers[i], numbers[i + 1]]);
  }
  return points;
}

function bbox(d: string) {
  const points = pathPoints(d);
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
}

type Pt = [number, number];

/** Samples an absolute M/L/Q/C/Z path into one dense polyline per subpath (curves flattened). */
function samplePath(d: string, samplesPerCurve = 16): Pt[] {
  const tokens = d.match(/[MLQCZ]|-?\d+(?:\.\d+)?/g) ?? [];
  const out: Pt[] = [];
  let cmd = '';
  let cur: Pt = [0, 0];
  let start: Pt = [0, 0];
  let i = 0;
  const num = () => Number(tokens[i++]);
  const pt = (): Pt => [num(), num()];
  while (i < tokens.length) {
    if (/[MLQCZ]/.test(tokens[i])) cmd = tokens[i++];
    if (cmd === 'Z') {
      cur = start;
      continue;
    }
    if (cmd === 'M' || cmd === 'L') {
      cur = pt();
      if (cmd === 'M') {
        start = cur;
        cmd = 'L';
      }
      out.push(cur);
    } else if (cmd === 'Q') {
      const c = pt();
      const e = pt();
      for (let k = 1; k <= samplesPerCurve; k += 1) {
        const t = k / samplesPerCurve;
        const u = 1 - t;
        out.push([u * u * cur[0] + 2 * u * t * c[0] + t * t * e[0], u * u * cur[1] + 2 * u * t * c[1] + t * t * e[1]]);
      }
      cur = e;
    } else if (cmd === 'C') {
      const c1 = pt();
      const c2 = pt();
      const e = pt();
      for (let k = 1; k <= samplesPerCurve; k += 1) {
        const t = k / samplesPerCurve;
        const u = 1 - t;
        out.push([
          u ** 3 * cur[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t ** 3 * e[0],
          u ** 3 * cur[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t ** 3 * e[1],
        ]);
      }
      cur = e;
    } else {
      throw new Error(`Unsupported path command "${cmd}" in ${d}`);
    }
  }
  return out;
}

/** Ray-casting point-in-polygon test (even-odd rule). */
function pointInPolygon(x: number, y: number, poly: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Mirrors `insetMapRegion` in MapCanvas: the inner map area of an inset frame. */
const strictlyInInsetRegion = (inset: { x: number; y: number; width: number; height: number }, x: number, y: number) =>
  x > inset.x + 4 && x < inset.x + inset.width - 4 && y > inset.y + 30 && y < inset.y + inset.height - 4;

const statSync = (nodeFs as unknown as {
  statSync: (file: string, options: { throwIfNoEntry: false }) => { isFile(): boolean; size: number } | undefined;
}).statSync;
const path = nodePath as unknown as { resolve: (...parts: string[]) => string; join: (...parts: string[]) => string; basename: (file: string) => string };
const MAPS_DIR = path.resolve((import.meta as unknown as { dirname: string }).dirname, '../../../public/maps');
const COORDINATE_FORMAT = /X:-?\d+.*Y:-?\d+/;

const distance = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

const insideViewBox = (map: ActMapData, x: number, y: number) =>
  x > 0 && x < map.viewBox.width && y > 0 && y < map.viewBox.height;

describe('Act map registry', () => {
  it('has exactly four acts in order, all complete', () => {
    expect(ACT_MAPS.map((map) => map.act)).toEqual(EXPECTED_ACTS);
    expect(ACT_MAPS.map((map) => map.status)).toEqual(['complete', 'complete', 'complete', 'complete']);
    expect(ACT_MAPS_BY_ID.size).toBe(EXPECTED_ACTS.length);
    for (const act of EXPECTED_ACTS) {
      expect(getActMap(act)).toBe(ACT_MAPS_BY_ID.get(act));
      expect(getActMap(act).act).toBe(act);
    }
  });

  it('matches act level ranges to the Tactician guides and uses a positive viewBox', () => {
    for (const map of ACT_MAPS) {
      const guide = TACTICIAN_ACT_GUIDES.find((candidate) => candidate.act === map.act);
      expect(guide, map.act).toBeDefined();
      expect(map.levelRange, map.act).toEqual(guide?.levelRange);
      expect(map.title.trim(), map.act).not.toBe('');
      expect(map.subtitle.trim(), map.act).not.toBe('');
      expect(map.description.trim(), map.act).not.toBe('');
      expect(map.viewBox.width, map.act).toBeGreaterThan(0);
      expect(map.viewBox.height, map.act).toBeGreaterThan(0);
    }
    for (const map of completeMaps()) {
      expect(map.viewBox.width >= 800 && map.viewBox.height >= 600, map.act).toBe(true);
    }
  });

  it('gives every complete map terrain (or a raster base map), zones, waypoints and markers', () => {
    expect(completeMaps().length).toBeGreaterThan(0);
    for (const map of completeMaps()) {
      expect(map.baseImage !== undefined || map.terrain.length > 0, map.act).toBe(true);
      expect(map.zones.length, map.act).toBeGreaterThan(0);
      expect(map.waypoints.length, map.act).toBeGreaterThan(0);
      expect(map.markers.length, map.act).toBeGreaterThan(0);
    }
  });

  it('has no coming-soon maps left', () => {
    expect(ACT_MAPS.filter((map) => map.status === 'coming_soon')).toEqual([]);
  });
});

describe('Act map structure', () => {
  it('uses unique, act-prefixed ids for zones, insets, waypoints, markers and terrain', () => {
    for (const map of ACT_MAPS) {
      const n = actNumber(map.act);
      const groups: Array<[string, string[]]> = [
        ['z', map.zones.map((zone) => zone.id)],
        ['in', map.insets.map((inset) => inset.id)],
        ['wp', map.waypoints.map((waypoint) => waypoint.id)],
        ['mk', map.markers.map((marker) => marker.id)],
        ['t', map.terrain.map((feature) => feature.id)],
      ];
      for (const [prefix, ids] of groups) {
        expect(new Set(ids).size, `${map.act} ${prefix}`).toBe(ids.length);
        const pattern = new RegExp(`^${prefix}-a${n}-[a-z0-9]+(?:-[a-z0-9]+)*$`);
        for (const id of ids) {
          expect(pattern.test(id), id).toBe(true);
        }
      }
    }
  });

  it('uses valid regions for each act and existing zone / inset references', () => {
    for (const map of ACT_MAPS) {
      const regionIds = new Set(REGIONS_BY_ACT[map.act].map((region) => region.id));
      const zonesById = new Map(map.zones.map((zone) => [zone.id, zone]));
      const insetsById = new Map(map.insets.map((inset) => [inset.id, inset]));

      for (const zone of map.zones) {
        expect(regionIds.has(zone.regionId), `${zone.id} → ${zone.regionId}`).toBe(true);
      }
      for (const waypoint of map.waypoints) {
        expect(zonesById.has(waypoint.zoneId), `${waypoint.id} → ${waypoint.zoneId}`).toBe(true);
        expect(zonesById.get(waypoint.zoneId)?.inset, waypoint.id).not.toBe(true);
      }
      for (const inset of map.insets) {
        const zone = zonesById.get(inset.zoneId);
        expect(zone, `${inset.id} → ${inset.zoneId}`).toBeDefined();
        expect(zone?.inset, inset.id).toBe(true);
      }
      for (const zone of map.zones.filter((candidate) => candidate.inset)) {
        expect(map.insets.filter((inset) => inset.zoneId === zone.id), zone.id).toHaveLength(1);
      }
      for (const marker of map.markers) {
        const zone = zonesById.get(marker.zoneId);
        expect(zone, `${marker.id} → ${marker.zoneId}`).toBeDefined();
        if (marker.insetId !== undefined) {
          const inset = insetsById.get(marker.insetId);
          expect(inset, `${marker.id} → ${marker.insetId}`).toBeDefined();
          expect(inset?.zoneId, marker.id).toBe(marker.zoneId);
        }
        // Markers in inset zones must say which inset frame they belong to, and vice versa.
        expect(marker.insetId !== undefined, marker.id).toBe(zone?.inset === true);
      }
    }
  });

  it('uses valid enums, act ids and integer level ranges inside the act range', () => {
    for (const map of ACT_MAPS) {
      for (const zone of map.zones) {
        expect(isValidRange(zone.level, map.levelRange), zone.id).toBe(true);
        expect(MAP_LEVEL_TIERS, zone.id).toContain(zone.tier);
      }
      for (const waypoint of map.waypoints) {
        expect(Number.isInteger(waypoint.level), waypoint.id).toBe(true);
        expect(waypoint.level, waypoint.id).toBeGreaterThanOrEqual(map.levelRange.min);
        expect(waypoint.level, waypoint.id).toBeLessThanOrEqual(map.levelRange.max);
      }
      for (const marker of map.markers) {
        expect(marker.act, marker.id).toBe(map.act);
        expect(isValidRange(marker.level, map.levelRange), marker.id).toBe(true);
        expect(MAP_MARKER_KINDS, marker.id).toContain(marker.kind);
        expect(DANGERS, marker.id).toContain(marker.danger);
        expect(PRIORITIES, marker.id).toContain(marker.priority);
      }
      for (const feature of map.terrain) {
        expect(TERRAIN_KINDS, feature.id).toContain(feature.kind);
      }
    }
  });

  it('never assigns a lower colour tier to a zone with a higher minimum level', () => {
    for (const map of completeMaps()) {
      for (const a of map.zones) {
        for (const b of map.zones) {
          if (a.level.min < b.level.min) {
            expect(MAP_LEVEL_TIERS.indexOf(a.tier), `${a.id} vs ${b.id}`).toBeLessThanOrEqual(
              MAP_LEVEL_TIERS.indexOf(b.tier),
            );
          }
        }
      }
    }
  });

  it('fills in always-visible text and keeps it free of twist-bearing names', () => {
    for (const map of ACT_MAPS) {
      const visible: Array<[string, string | undefined]> = [
        [`${map.act} title`, map.title],
        [`${map.act} subtitle`, map.subtitle],
        [`${map.act} description`, map.description],
        [`${map.act} baseImage`, map.baseImage?.src],
        ...map.zones.flatMap((zone): Array<[string, string | undefined]> => [
          [`${zone.id} name`, zone.name],
          [`${zone.id} shortName`, zone.shortName],
          [`${zone.id} summary`, zone.summary],
          [`${zone.id} warning`, zone.warning],
        ]),
        ...map.insets.flatMap((inset): Array<[string, string | undefined]> => [
          [`${inset.id} title`, inset.title],
          [`${inset.id} subtitle`, inset.subtitle],
          [`${inset.id} id`, inset.id],
          [`${inset.id} image`, inset.image],
        ]),
        ...map.waypoints.flatMap((waypoint): Array<[string, string | undefined]> => [
          [`${waypoint.id} name`, waypoint.name],
          [`${waypoint.id} note`, waypoint.note],
        ]),
        ...map.markers.flatMap((marker): Array<[string, string | undefined]> => [
          [`${marker.id} title`, marker.title],
          [`${marker.id} subtitle`, marker.subtitle],
          [`${marker.id} summary`, marker.summary],
        ]),
        ...map.terrain.flatMap((feature): Array<[string, string | undefined]> => [
          [`${feature.id} text`, feature.text],
          [`${feature.id} subtext`, feature.subtext],
        ]),
      ];
      for (const [label, text] of visible) {
        if (text === undefined) continue;
        expect(text.trim(), label).not.toBe('');
        expect(SPOILER_NAMES.test(text), `${label}: ${text}`).toBe(false);
      }
      for (const marker of map.markers) {
        if (marker.hint !== undefined) {
          expect(marker.hint.trim(), marker.id).not.toBe('');
        }
      }
    }
  });
});

describe('Act map Tactician and Grimoire links', () => {
  it('links every step marker to a real step with matching act, level, danger, priority, order and entries', () => {
    for (const map of ACT_MAPS) {
      for (const marker of map.markers.filter((candidate) => candidate.tacticianStepId !== undefined)) {
        const step = TACTICIAN_STEPS_BY_ID.get(marker.tacticianStepId as string);
        expect(step, `${marker.id} → ${marker.tacticianStepId}`).toBeDefined();
        if (!step) continue;
        expect(step.act, marker.id).toBe(map.act);
        expect(marker.level.min, marker.id).toBe(step.level.min);
        expect(marker.level.max, marker.id).toBe(step.level.max);
        expect(marker.danger, marker.id).toBe(step.danger);
        expect(marker.priority, marker.id).toBe(step.priority);
        expect(marker.order, marker.id).toBe(step.order);
        // Markers keep same-act entries only; cross-act reminders stay in the walkthrough step.
        expect(marker.entryIds, marker.id).toEqual(
          step.relatedEntryIds.filter((id) => ENTRIES_BY_ID.get(id)?.act === map.act),
        );
        expect(marker.title, marker.id).toBe(step.title);
        expect(marker.summary, marker.id).toBe(step.summary);
      }
      for (const marker of map.markers.filter((candidate) => candidate.tacticianStepId === undefined)) {
        expect(marker.order, marker.id).toBeUndefined();
      }
    }
  });

  it('covers every Tactician step of each act exactly once (131 in total)', () => {
    let total = 0;
    for (const map of ACT_MAPS) {
      const guide = TACTICIAN_ACT_GUIDES.find((candidate) => candidate.act === map.act);
      const stepIds = map.markers
        .map((marker) => marker.tacticianStepId)
        .filter((id): id is string => id !== undefined);
      const guideIds = (guide?.steps ?? []).map((step) => step.id);
      expect(guideIds, map.act).toHaveLength(EXPECTED_STEP_COUNTS[map.act]);
      expect(new Set(stepIds).size, map.act).toBe(stepIds.length);
      expect([...stepIds].sort(), map.act).toEqual([...guideIds].sort());
      total += stepIds.length;
    }
    expect(total).toBe(131);
  });

  it('keeps every act map rich but uncluttered', () => {
    for (const map of ACT_MAPS) {
      const stepCount = EXPECTED_STEP_COUNTS[map.act];
      expect(map.markers.length, map.act).toBeGreaterThanOrEqual(stepCount);
      expect(map.markers.length, map.act).toBeLessThanOrEqual(stepCount + 12);
    }
    const act2Count = getActMap('act2').markers.length;
    expect(act2Count).toBeGreaterThanOrEqual(44);
    expect(act2Count).toBeLessThanOrEqual(50);
  });

  it('indexes step markers by step id', () => {
    const stepMarkers = ACT_MAPS.flatMap((map) => map.markers).filter((marker) => marker.tacticianStepId);
    expect(MAP_MARKERS_BY_STEP_ID.size).toBe(stepMarkers.length);
    for (const marker of stepMarkers) {
      expect(MAP_MARKERS_BY_STEP_ID.get(marker.tacticianStepId as string)).toBe(marker);
    }
  });

  it('references only existing Grimoire entries from the same act', () => {
    for (const map of ACT_MAPS) {
      for (const marker of map.markers) {
        expect(new Set(marker.entryIds).size, marker.id).toBe(marker.entryIds.length);
        for (const entryId of marker.entryIds) {
          const entry = ENTRIES_BY_ID.get(entryId);
          expect(entry, `${marker.id} → ${entryId}`).toBeDefined();
          expect(entry?.act, `${marker.id} → ${entryId}`).toBe(map.act);
        }
      }
    }
  });

  it('gives standalone landmarks at least one Grimoire entry', () => {
    for (const map of completeMaps()) {
      for (const marker of map.markers.filter((candidate) => candidate.tacticianStepId === undefined)) {
        expect(marker.entryIds.length, marker.id).toBeGreaterThan(0);
      }
    }
  });
});

const RASTER_SRC = /^\.\/maps\/[a-z0-9-]+\.webp$/;

describe('Act map raster assets', () => {
  it('positions every raster base map inside the viewBox with a relative WebP path', () => {
    for (const map of ACT_MAPS) {
      const image = map.baseImage;
      if (!image) continue;
      expect(image.src, map.act).toMatch(RASTER_SRC);
      expect(image.width, map.act).toBeGreaterThan(0);
      expect(image.height, map.act).toBeGreaterThan(0);
      expect(image.x >= 0 && image.y >= 0, map.act).toBe(true);
      expect(image.x + image.width <= map.viewBox.width, map.act).toBe(true);
      expect(image.y + image.height <= map.viewBox.height, map.act).toBe(true);
    }
  });

  it('uses relative WebP paths for raster insets', () => {
    for (const map of ACT_MAPS) {
      for (const inset of map.insets) {
        if (inset.image !== undefined) expect(inset.image, inset.id).toMatch(RASTER_SRC);
      }
    }
  });
});

describe('Act map raster assets on disk', () => {
  const assetPath = (src: string) => path.join(MAPS_DIR, path.basename(src));
  const expectFile = (src: string, label: string) => {
    expect(src, label).toMatch(RASTER_SRC);
    const stats = statSync(assetPath(src), { throwIfNoEntry: false });
    expect(stats?.isFile(), `${label}: ${src} missing in public/maps`).toBe(true);
    expect(stats?.size ?? 0, `${label}: ${src} is empty`).toBeGreaterThan(0);
  };

  it('gives every complete act a base image that exists, non-empty, under public/maps', () => {
    for (const map of completeMaps()) {
      expect(map.baseImage, `${map.act} baseImage`).toBeDefined();
      expectFile(map.baseImage?.src as string, `${map.act} baseImage`);
    }
  });

  it('gives every inset an existing raster image and a positive inner map region', () => {
    for (const map of completeMaps()) {
      for (const inset of map.insets) {
        expect(inset.image, `${inset.id} image`).toBeDefined();
        expectFile(inset.image as string, inset.id);
        expect(inset.width > 8, `${inset.id} width`).toBe(true);
        expect(inset.height > 34, `${inset.id} height`).toBe(true);
      }
    }
  });
});

describe('Act map in-game coordinates', () => {
  it('formats every defined marker and waypoint coordinate as X:<int>, Y:<int>', () => {
    for (const map of ACT_MAPS) {
      for (const point of [...map.markers, ...map.waypoints]) {
        if (point.coordinates === undefined) continue;
        expect(point.coordinates, point.id).toMatch(COORDINATE_FORMAT);
      }
    }
  });

  it('populates coordinates on at least 70% of overworld markers in every complete act', () => {
    for (const map of completeMaps()) {
      const overworld = map.markers.filter((marker) => marker.insetId === undefined);
      expect(overworld.length, map.act).toBeGreaterThan(0);
      const withCoordinates = overworld.filter((marker) => marker.coordinates !== undefined);
      expect(
        withCoordinates.length / overworld.length,
        `${map.act}: ${withCoordinates.length}/${overworld.length} overworld markers have coordinates`,
      ).toBeGreaterThanOrEqual(0.7);
    }
  });
});

describe('Act map geometry', () => {
  it('places every marker, waypoint, label and inset strictly inside the viewBox', () => {
    for (const map of ACT_MAPS) {
      for (const point of [...map.markers, ...map.waypoints]) {
        expect(insideViewBox(map, point.x, point.y), `${point.id} (${point.x}, ${point.y})`).toBe(true);
      }
      for (const zone of map.zones) {
        expect(insideViewBox(map, zone.labelX, zone.labelY), `${zone.id} label`).toBe(true);
      }
      for (const inset of map.insets) {
        expect(inset.width, inset.id).toBeGreaterThan(0);
        expect(inset.height, inset.id).toBeGreaterThan(0);
        expect(insideViewBox(map, inset.x, inset.y), inset.id).toBe(true);
        expect(insideViewBox(map, inset.x + inset.width, inset.y + inset.height), inset.id).toBe(true);
        if (inset.anchorX !== undefined || inset.anchorY !== undefined) {
          expect(insideViewBox(map, inset.anchorX ?? -1, inset.anchorY ?? -1), `${inset.id} anchor`).toBe(true);
        }
      }
    }
  });

  it('draws zones and terrain with absolute path commands inside the viewBox', () => {
    for (const map of ACT_MAPS) {
      for (const zone of map.zones) {
        expect(zone.polygon, zone.id).toMatch(/^M [\d.\- MLQCZ]+$/);
        const box = bbox(zone.polygon);
        expect(box.minX > 0 && box.maxX < map.viewBox.width, zone.id).toBe(true);
        expect(box.minY > 0 && box.maxY < map.viewBox.height, zone.id).toBe(true);
      }
      for (const feature of map.terrain) {
        if (feature.kind === 'label') {
          expect(feature.text, feature.id).toBeDefined();
          expect(insideViewBox(map, feature.x ?? -1, feature.y ?? -1), feature.id).toBe(true);
          continue;
        }
        expect(feature.d, feature.id).toMatch(/^M [\d.\- MLQCZ]+$/);
        const box = bbox(feature.d as string);
        expect(box.minX >= 0 && box.maxX <= map.viewBox.width, feature.id).toBe(true);
        expect(box.minY >= 0 && box.maxY <= map.viewBox.height, feature.id).toBe(true);
      }
    }
  });

  it('keeps inset zones and their markers inside the inset frame, and overworld pins inside their zone', () => {
    for (const map of completeMaps()) {
      const zonesById = new Map(map.zones.map((zone) => [zone.id, zone]));
      const insetByZone = new Map(map.insets.map((inset) => [inset.zoneId, inset]));
      const inFrame = (zoneId: string, x: number, y: number) => {
        const inset = insetByZone.get(zoneId);
        return (
          inset !== undefined &&
          x > inset.x &&
          x < inset.x + inset.width &&
          y > inset.y &&
          y < inset.y + inset.height
        );
      };
      for (const zone of map.zones.filter((candidate) => candidate.inset)) {
        const box = bbox(zone.polygon);
        expect(inFrame(zone.id, box.minX, box.minY) && inFrame(zone.id, box.maxX, box.maxY), zone.id).toBe(true);
      }
      const pins: Array<{ id: string; zoneId: string; x: number; y: number }> = [...map.markers, ...map.waypoints];
      for (const pin of pins) {
        const zone = zonesById.get(pin.zoneId);
        if (!zone) continue;
        if (zone.inset) {
          expect(inFrame(zone.id, pin.x, pin.y), pin.id).toBe(true);
        } else {
          const box = bbox(zone.polygon);
          const inside = pin.x >= box.minX && pin.x <= box.maxX && pin.y >= box.minY && pin.y <= box.maxY;
          expect(inside, `${pin.id} (${pin.x}, ${pin.y}) outside ${zone.id}`).toBe(true);
        }
      }
    }
  });

  it('keeps every overworld marker and waypoint strictly inside its zone\'s true curved outline', () => {
    for (const map of completeMaps()) {
      const zonesById = new Map(map.zones.map((zone) => [zone.id, zone]));
      for (const pin of [...map.markers, ...map.waypoints]) {
        const zone = zonesById.get(pin.zoneId);
        if (!zone || zone.inset) continue;
        const outline = samplePath(zone.polygon);
        expect(outline.length, zone.id).toBeGreaterThan(2);
        expect(pointInPolygon(pin.x, pin.y, outline), `${pin.id} (${pin.x}, ${pin.y}) outside ${zone.id} outline`).toBe(
          true,
        );
      }
    }
  });

  it('keeps every inset zone outline and inset marker strictly inside the inset inner map region', () => {
    for (const map of completeMaps()) {
      const insetByZone = new Map(map.insets.map((inset) => [inset.zoneId, inset]));
      const insetById = new Map(map.insets.map((inset) => [inset.id, inset]));
      for (const zone of map.zones.filter((candidate) => candidate.inset)) {
        const inset = insetByZone.get(zone.id);
        expect(inset, zone.id).toBeDefined();
        if (!inset) continue;
        for (const [x, y] of samplePath(zone.polygon)) {
          expect(strictlyInInsetRegion(inset, x, y), `${zone.id} outline point (${x.toFixed(1)}, ${y.toFixed(1)})`).toBe(
            true,
          );
        }
      }
      for (const marker of map.markers.filter((candidate) => candidate.insetId !== undefined)) {
        const inset = insetById.get(marker.insetId as string);
        expect(inset, marker.id).toBeDefined();
        if (!inset) continue;
        expect(strictlyInInsetRegion(inset, marker.x, marker.y), `${marker.id} (${marker.x}, ${marker.y})`).toBe(true);
      }
    }
  });

  it(`keeps every pair of markers at least ${MIN_MARKER_SEPARATION} units apart`, () => {
    for (const map of ACT_MAPS) {
      const markers: MapMarker[] = map.markers;
      for (let i = 0; i < markers.length; i += 1) {
        for (let j = i + 1; j < markers.length; j += 1) {
          const gap = distance(markers[i], markers[j]);
          expect(gap, `${markers[i].id} ↔ ${markers[j].id} (${gap.toFixed(1)})`).toBeGreaterThanOrEqual(
            MIN_MARKER_SEPARATION,
          );
        }
      }
    }
  });

  it(`keeps every pair of waypoints at least ${MIN_WAYPOINT_SEPARATION} units apart`, () => {
    for (const map of ACT_MAPS) {
      for (let i = 0; i < map.waypoints.length; i += 1) {
        for (let j = i + 1; j < map.waypoints.length; j += 1) {
          const gap = distance(map.waypoints[i], map.waypoints[j]);
          expect(gap, `${map.waypoints[i].id} ↔ ${map.waypoints[j].id}`).toBeGreaterThanOrEqual(
            MIN_WAYPOINT_SEPARATION,
          );
        }
      }
    }
  });
});
