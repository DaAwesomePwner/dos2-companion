import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ActMapData } from '../../../types/actMap';
import type { SaveProfile, SpoilerLevel } from '../../../types/grimoire';
import { ACT1_MAP, ACT2_MAP, ACT3_MAP, ACT4_MAP, ACT_MAPS } from '../../../data/maps';
import { TACTICIAN_STEPS_BY_ID } from '../../../data/tactician';
import { ENTRIES_BY_ID } from '../../../data';
import { createInitialState, getActiveProfile } from '../../../state/profileStore';
import { ActMapView, ActMapViewBody, type ActMapViewProps } from '../ActMapView';
import { MapCanvas, MAX_SCALE, MIN_SCALE, clampView, insetClipId, zoomAround, type MapCanvasProps } from '../MapCanvas';

const noop = () => {};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

function makeProps(
  spoilerMode: SpoilerLevel,
  overrides: Partial<ActMapViewProps> = {},
  profileOverrides: Partial<SaveProfile> = {},
): ActMapViewProps {
  const profile: SaveProfile = { ...getActiveProfile(createInitialState()), ...profileOverrides };
  return {
    profile,
    spoilerMode,
    selectedAct: 'act2',
    onSelectAct: noop,
    onToggleStep: noop,
    onToggleEntryDone: noop,
    onJumpToEntry: noop,
    onJumpToTactician: noop,
    ...overrides,
  };
}

function render(spoilerMode: SpoilerLevel, overrides: Partial<ActMapViewProps> = {}, profileOverrides: Partial<SaveProfile> = {}) {
  return renderToStaticMarkup(<ActMapView {...makeProps(spoilerMode, overrides, profileOverrides)} />);
}

const SPOILER_NAMES = ['Mordus', 'Ryker', 'Alice', 'Advocate', 'Hannag', 'Dallis', 'Braccus', 'Isbeil', 'Harbinger'];
const ALL_MAPS = [ACT1_MAP, ACT2_MAP, ACT3_MAP, ACT4_MAP];
const HANNAG_MARKER = ACT2_MAP.markers.find((marker) => marker.id === 'mk-a2-cloisterwood-ruins-hannag')!;
const stepFor = (markerId: string) => {
  const marker = ACT_MAPS.flatMap((map) => map.markers).find((m) => m.id === markerId)!;
  return marker.tacticianStepId ? TACTICIAN_STEPS_BY_ID.get(marker.tacticianStepId) : undefined;
};

/** A step-backed Source Master marker with hint, spoiler details and linked entries. */
const RICH_MARKER = ACT2_MAP.markers.find((marker) => {
  const step = marker.tacticianStepId ? TACTICIAN_STEPS_BY_ID.get(marker.tacticianStepId) : undefined;
  return marker.sourceMaster && marker.hint && step?.spoilerDetails?.length && marker.entryIds.length > 0;
})!;

/** Always-visible (spoiler-safe) map text; an entry title already inside it is not a leak. */
const publicMapText = (map: ActMapData) =>
  [
    ...map.markers.flatMap((marker) => [marker.title, marker.subtitle, marker.summary]),
    // Blind inspectors also show each step's combat tips.
    ...map.markers.flatMap((marker) => {
      const step = marker.tacticianStepId ? TACTICIAN_STEPS_BY_ID.get(marker.tacticianStepId) : undefined;
      return step?.combatTips ?? [];
    }),
    ...map.zones.flatMap((zone) => [zone.name, zone.summary, zone.warning ?? '']),
    ...map.waypoints.flatMap((waypoint) => [waypoint.name, waypoint.note ?? '']),
    ...map.insets.flatMap((inset) => [inset.title, inset.subtitle ?? '']),
    ...map.terrain.flatMap((feature) => [feature.text ?? '', feature.subtext ?? '']),
    map.title,
    map.subtitle,
    map.description,
  ].join('\n');

/** Every string the Blind Spoiler Shield must keep out of the markup. */
function blindForbiddenStrings(map: ActMapData = ACT2_MAP): string[] {
  const forbidden = new Set<string>();
  const publicText = publicMapText(map);
  for (const marker of map.markers) {
    forbidden.add(marker.id);
    if (marker.tacticianStepId) forbidden.add(marker.tacticianStepId);
    if (marker.hint) forbidden.add(escapeHtml(marker.hint));
    if (marker.coordinates) forbidden.add(escapeHtml(marker.coordinates));
    const step = marker.tacticianStepId ? TACTICIAN_STEPS_BY_ID.get(marker.tacticianStepId) : undefined;
    if (step?.hint) forbidden.add(escapeHtml(step.hint));
    for (const detail of step?.spoilerDetails ?? []) forbidden.add(escapeHtml(detail));
    for (const entryId of marker.entryIds) {
      forbidden.add(entryId);
      const entry = ENTRIES_BY_ID.get(entryId);
      if (entry && !publicText.includes(entry.title)) forbidden.add(escapeHtml(entry.title));
    }
  }
  return [...forbidden];
}

function expectBlindSafe(html: string, map: ActMapData = ACT2_MAP) {
  for (const name of SPOILER_NAMES) expect(html, name).not.toMatch(new RegExp(`\\b${name}\\b`, 'i'));
  for (const text of blindForbiddenStrings(map)) expect(html, text).not.toContain(text);
  expect(html).not.toMatch(/mk-a[1-4]-/);
  // Some step summaries mention Source Masters in general; the per-pin badge and filter label must not.
  expect(html).not.toContain('map-source-master-badge');
  expect(html).not.toContain('Relics &amp; Source Masters');
}

describe('ActMapView — Act II map', () => {
  it('renders the SVG map, every zone, waypoint and marker, the controls bar and the level checklist', () => {
    const html = render('blind');
    expect(html).toContain(`viewBox="0 0 ${ACT2_MAP.viewBox.width} ${ACT2_MAP.viewBox.height}"`);
    expect(html).toContain(escapeHtml(ACT2_MAP.title));
    for (const zone of ACT2_MAP.zones) {
      expect(html).toContain(escapeHtml(zone.name));
      expect(html).toContain(escapeHtml(zone.shortName));
    }
    for (const waypoint of ACT2_MAP.waypoints) expect(html).toContain(`Waypoint: ${escapeHtml(waypoint.name)}`);
    expect(html.match(/data-marker-kind="/g)?.length).toBe(ACT2_MAP.markers.length);
    for (const inset of ACT2_MAP.insets) expect(html).toContain(escapeHtml(inset.title));

    // Controls bar
    expect(html).toContain('Party Level');
    expect(html).toContain('All Levels');
    for (let level = ACT2_MAP.levelRange.min; level <= ACT2_MAP.levelRange.max; level += 1) {
      expect(html).toContain(`>Lv ${level}</button>`);
    }
    for (const label of ['Zone Levels', 'Fights &amp; Bosses', 'Quests &amp; Hubs', 'Waypoints', 'Hide Completed', 'Missables Only']) {
      expect(html).toContain(label);
    }
    expect(html).not.toContain('Reset Filters');

    // Checklist (All Levels mode) and header stats
    expect(html).toContain('Act Progression by Level');
    expect(html).toContain(`0/${ACT2_MAP.markers.length}`);
    expect(html).toContain('Bosses');
    expect(html).toContain('Fights');
  });

  it('renders act tabs with level ranges and no Soon pills', () => {
    const html = render('blind');
    for (const label of ['Act I', 'Act II', 'Act III', 'Act IV']) expect(html).toContain(`>${label}</span>`);
    expect(html).not.toContain('act-map-tab__soon');
    expect(html).not.toContain('>Soon<');
    expect(html).toContain('aria-selected="true"');
  });
});

describe.each(ALL_MAPS.map((map) => [map.act, map] as const))('ActMapView — %s live map', (act, map) => {
  it('renders the live SVG canvas, zones, waypoints, markers, controls bar and level checklist', () => {
    const html = render('blind', { selectedAct: act });
    expect(html).toContain('<svg class="map-canvas__svg"');
    expect(html).toContain(`viewBox="0 0 ${map.viewBox.width} ${map.viewBox.height}"`);
    expect(html).toContain(escapeHtml(map.title));
    expect(html).not.toContain('The Cartographers Are Still at Work');
    expect(html).not.toContain('act-map-tab__soon');
    for (const zone of map.zones) {
      expect(html).toContain(escapeHtml(zone.name));
      expect(html).toContain(escapeHtml(zone.shortName));
    }
    for (const waypoint of map.waypoints) expect(html).toContain(`Waypoint: ${escapeHtml(waypoint.name)}`);
    expect(html.match(/data-marker-kind="/g)?.length).toBe(map.markers.length);
    for (const inset of map.insets) expect(html).toContain(escapeHtml(inset.title));
    expect(html).toContain('Party Level');
    expect(html).toContain('All Levels');
    for (let level = map.levelRange.min; level <= map.levelRange.max; level += 1) {
      expect(html).toContain(`>Lv ${level}</button>`);
    }
    expect(html).toContain('Act Progression by Level');
    expect(html).toContain(`0/${map.markers.length}`);
  });

  it('renders the raster base image and raster canvas class, with no coordinates in Blind mode', () => {
    const html = render('blind', { selectedAct: act });
    expect(map.baseImage, act).toBeDefined();
    expect(html).toContain('map-canvas--raster');
    expect(html).toContain('<image class="map-canvas__base-image"');
    expect(html).toContain(`href="${map.baseImage!.src}"`);
    for (const point of [...map.markers, ...map.waypoints]) {
      if (point.coordinates) expect(html, point.id).not.toContain(escapeHtml(point.coordinates));
    }
    expect(html).not.toMatch(/X:-?\d+.*Y:-?\d+/);
  });

  it('keeps the Blind Spoiler Shield intact on the overview and every marker inspector', () => {
    const overview = render('blind', { selectedAct: act });
    for (const marker of map.markers) expect(overview).toContain(escapeHtml(marker.title));
    expectBlindSafe(overview, map);
    expect(overview).not.toContain('Source Master');
    for (const marker of map.markers) {
      const html = render('blind', { selectedAct: act, initialSelectedMarkerId: marker.id });
      expect(html).toContain(escapeHtml(marker.summary));
      expectBlindSafe(html, map);
    }
    for (const zone of map.zones) {
      expectBlindSafe(render('blind', { selectedAct: act, initialSelectedZoneId: zone.id }), map);
    }
  });
});

describe('ActMapView — Blind Spoiler Shield', () => {
  it('has a rich Source Master marker to test against', () => {
    expect(RICH_MARKER).toBeDefined();
    expect(HANNAG_MARKER).toBeDefined();
  });

  it('renders spoiler-safe titles and summaries but no hints, details, entry titles or raw ids', () => {
    const html = render('blind');
    for (const marker of ACT2_MAP.markers) expect(html).toContain(escapeHtml(marker.title));
    expectBlindSafe(html);
    expect(html).not.toContain('Source Master');
    expect(html).toContain('Relics Only');
  });

  it('keeps every marker inspector spoiler-safe in Blind, with linked entries behind an opt-in', () => {
    for (const marker of ACT2_MAP.markers) {
      const html = render('blind', { initialSelectedMarkerId: marker.id });
      expect(html).toContain(escapeHtml(marker.summary));
      const step = stepFor(marker.id);
      for (const tip of step?.combatTips ?? []) expect(html).toContain(escapeHtml(tip));
      expectBlindSafe(html);
      if (marker.entryIds.length > 0) {
        const count = marker.entryIds.length;
        expect(html).toContain(
          `Show ${count} linked Grimoire ${count === 1 ? 'entry' : 'entries'} (may contain spoilers)`,
        );
      }
    }
  });

  it('keeps the Hannag marker and zone inspectors free of its id and name', () => {
    const markerHtml = render('blind', { initialSelectedMarkerId: HANNAG_MARKER.id });
    expect(markerHtml).toContain(escapeHtml(HANNAG_MARKER.title));
    expect(markerHtml).toContain('Spoiler Shield active');
    expectBlindSafe(markerHtml);
    const zoneHtml = render('blind', { initialSelectedZoneId: HANNAG_MARKER.zoneId });
    expectBlindSafe(zoneHtml);
  });
});

describe('ActMapView — Hint and Full Walkthrough', () => {
  it('Hint reveals the hint, Source Master badge and linked Grimoire entries, but not spoiler details', () => {
    const html = render('hint', { initialSelectedMarkerId: RICH_MARKER.id });
    const step = stepFor(RICH_MARKER.id)!;
    expect(html).toContain(escapeHtml(RICH_MARKER.hint!));
    expect(html).toContain('map-source-master-badge');
    expect(html).toContain('Relics &amp; Source Masters');
    for (const entryId of RICH_MARKER.entryIds) {
      expect(html).toContain(escapeHtml(ENTRIES_BY_ID.get(entryId)!.title));
    }
    expect(html).toContain('Open in Grimoire');
    expect(html).not.toContain('(may contain spoilers)');
    for (const detail of step.spoilerDetails!) expect(html).not.toContain(escapeHtml(detail));
    expect(html).toContain('Full walkthrough details are hidden at Hint level.');
  });

  it('Full Walkthrough reveals spoiler details', () => {
    const html = render('walkthrough', { initialSelectedMarkerId: RICH_MARKER.id });
    const step = stepFor(RICH_MARKER.id)!;
    expect(html).toContain(escapeHtml(RICH_MARKER.hint!));
    for (const detail of step.spoilerDetails!) expect(html).toContain(escapeHtml(detail));
    expect(html).toContain('Full Walkthrough');
  });

  it('still never exposes raw marker ids in DOM attributes', () => {
    for (const mode of ['hint', 'walkthrough'] as const) {
      const html = render(mode, { initialSelectedMarkerId: HANNAG_MARKER.id });
      expect(html).not.toContain('mk-a2-');
    }
  });
});

describe('ActMapView — party level readiness', () => {
  it('renders the Level 11 checklist sections and readiness attributes', () => {
    const html = render('blind', { initialPartyLevel: 11 });
    expect(html).toContain('What to Do at Level 11');
    expect(html).toContain('Ready Now');
    expect(html).toContain('Next Up');
    expect(html).toContain('Opens up at Level 12.');
    expect(html).toContain('Remaining Cleanup');
    expect(html).toContain('aria-pressed="true" aria-label="Party level 11"');
    for (const readiness of ['ready', 'below', 'above']) {
      expect(html).toContain(`data-readiness="${readiness}"`);
    }
    expect(html).not.toContain('data-readiness="all"');
    expect(html).toContain('map-zone__danger');
    expect(html).toContain('At Lv 11');
    expectBlindSafe(html);
  });

  it('shows completed pins with the cleared state', () => {
    const marker = ACT2_MAP.markers.find((m) => m.tacticianStepId)!;
    const html = render(
      'blind',
      { initialSelectedMarkerId: marker.id },
      { tacticianProgress: { [marker.tacticianStepId!]: true } },
    );
    expect(html).toContain('data-done="true"');
    expect(html).toContain('map-complete--done');
    expect(html).toContain(`1/${ACT2_MAP.markers.length}`);
  });
});

describe('ActMapView — inspectors', () => {
  const zone = ACT2_MAP.zones.find((z) => z.warning)!;

  for (const mode of ['blind', 'walkthrough'] as const) {
    it(`renders the marker inspector in ${mode}`, () => {
      const html = render(mode, { initialSelectedMarkerId: RICH_MARKER.id });
      expect(html).toContain('Back to level checklist');
      expect(html).toContain(escapeHtml(RICH_MARKER.title));
      expect(html).toContain(escapeHtml(RICH_MARKER.summary));
      expect(html).toContain('Mark as cleared');
      expect(html).toContain('Open in Tactician Guide');
      expect(html).toContain('map-marker--selected');
      expect(html).not.toContain('Act Progression by Level');
    });

    it(`renders the zone inspector in ${mode}`, () => {
      const html = render(mode, { initialSelectedZoneId: zone.id });
      expect(html).toContain(escapeHtml(zone.summary));
      expect(html).toContain(escapeHtml(zone.warning!));
      expect(html).toContain('Filter map to this zone');
      expect(html).toContain('Pins in this zone');
      expect(html).toContain('map-zone--selected');
      for (const marker of ACT2_MAP.markers.filter((m) => m.zoneId === zone.id)) {
        expect(html).toContain(escapeHtml(marker.title));
      }
      if (mode === 'blind') expectBlindSafe(html);
    });
  }

  it('ignores unknown initial selections', () => {
    const html = render('blind', { initialSelectedMarkerId: 'mk-a2-nope', initialSelectedZoneId: 'z-a2-nope' });
    expect(html).toContain('Act Progression by Level');
  });
});

describe('ActMapView per-profile state isolation', () => {
  it('keys the stateful body by profile id', () => {
    const elementA = ActMapView(makeProps('blind', {}, { id: 'profile-a' }));
    const elementB = ActMapView(makeProps('blind', {}, { id: 'profile-b' }));
    expect(elementA.type).toBe(ActMapViewBody);
    expect(elementA.key).toBe('profile-a');
    expect(elementB.key).toBe('profile-b');
  });
});

describe('MapCanvas — raster base maps and insets', () => {
  /** Act II re-dressed as a raster map, with every inset given its own clipped minimap. */
  const RASTER_MAP: ActMapData = {
    ...ACT2_MAP,
    baseImage: {
      src: './maps/act2-test-base.webp',
      x: 0,
      y: 0,
      width: ACT2_MAP.viewBox.width,
      height: ACT2_MAP.viewBox.height,
    },
    terrain: [
      { id: 't-a2-test-landmass', kind: 'landmass', d: 'M 50 50 L 950 50 L 950 700 L 50 700 Z' },
      { id: 't-a2-test-label', kind: 'label', x: 500, y: 350, text: 'Reaper’s Coast' },
    ],
    insets: ACT2_MAP.insets.map((inset) => ({ ...inset, image: `./maps/${inset.id}.webp` })),
  };

  function renderCanvas(actMap: ActMapData, overrides: Partial<MapCanvasProps> = {}) {
    const props: MapCanvasProps = {
      actMap,
      markers: actMap.markers,
      profile: getActiveProfile(createInitialState()),
      spoilerMode: 'blind',
      entriesById: ENTRIES_BY_ID,
      partyLevel: null,
      showZones: true,
      showWaypoints: true,
      focusZoneId: null,
      selectedMarkerId: null,
      selectedZoneId: null,
      onSelectMarker: noop,
      onSelectZone: noop,
      onClearSelection: noop,
      ...overrides,
    };
    return renderToStaticMarkup(<MapCanvas {...props} />);
  }

  it('keeps legacy maps purely vector, with schematic terrain and no raster images', () => {
    // Act II stripped back to a schematic map: no raster base or insets, one landmass outline.
    const { baseImage: _base, ...vectorAct2 } = ACT2_MAP;
    const legacyMap: ActMapData = {
      ...vectorAct2,
      terrain: [{ id: 't-a2-test-landmass', kind: 'landmass', d: 'M 50 50 L 950 50 L 950 700 L 50 700 Z' }],
      insets: ACT2_MAP.insets.map(({ image: _image, ...inset }) => inset),
    };
    const html = renderCanvas(legacyMap);
    expect(html).not.toContain('map-canvas--raster');
    expect(html).not.toContain('<image');
    expect(html).not.toContain('<clipPath');
    expect(html).toContain('class="map-terrain map-terrain--landmass"');
    expect(html).toContain('fill="url(#act-map-ocean)"');
  });

  it('draws the base image behind the grid, zones, waypoints and markers', () => {
    const html = renderCanvas(RASTER_MAP);
    expect(html).toContain('class="map-canvas map-canvas--raster"');
    const base = RASTER_MAP.baseImage!;
    expect(html).toContain(
      `<image class="map-canvas__base-image" href="${base.src}" x="${base.x}" y="${base.y}" width="${base.width}" height="${base.height}" preserveAspectRatio="xMidYMid meet" pointer-events="none"></image>`,
    );
    const baseAt = html.indexOf('map-canvas__base-image');
    expect(baseAt).toBeGreaterThan(html.indexOf('class="map-canvas__world"'));
    expect(baseAt).toBeLessThan(html.indexOf('class="map-canvas__grid"'));
    expect(baseAt).toBeLessThan(html.indexOf('class="map-canvas__zones"'));
    expect(baseAt).toBeLessThan(html.indexOf('class="map-canvas__waypoints"'));
    expect(baseAt).toBeLessThan(html.indexOf('class="map-canvas__markers"'));
    expect(html).toContain('fill="#04070d"');
    expect(html).not.toContain('url(#act-map-ocean)');
  });

  it('skips schematic terrain shapes but keeps labels on raster maps', () => {
    const html = renderCanvas(RASTER_MAP);
    expect(RASTER_MAP.terrain.some((candidate) => candidate.kind === 'landmass')).toBe(true);
    expect(html).not.toContain('class="map-terrain ');
    expect(html).not.toContain('M 50 50 L 950 50');
    const labels = RASTER_MAP.terrain.filter((candidate) => candidate.kind === 'label');
    expect(labels.length).toBeGreaterThan(0);
    for (const feature of labels) {
      expect(html).toContain(escapeHtml(feature.text!));
    }
    expect(html.match(/data-marker-kind="/g)?.length).toBe(RASTER_MAP.markers.length);
  });

  it('syncs the svg aspect-ratio style to non-10:7 map viewBoxes', () => {
    const html = renderCanvas({ ...RASTER_MAP, viewBox: { width: 1000, height: 1000 } });
    expect(html).toContain('style="aspect-ratio:1000 / 1000"');
  });

  it('clips each raster inset to its inner map region, under the inset zone', () => {
    const html = renderCanvas(RASTER_MAP);
    for (const inset of RASTER_MAP.insets) {
      const clipId = insetClipId(inset);
      expect(clipId).toBe(`map-inset-clip-${inset.id}`);
      const region = `x="${inset.x + 4}" y="${inset.y + 30}" width="${inset.width - 8}" height="${inset.height - 34}"`;
      expect(html).toContain(`<clipPath id="${clipId}"><rect ${region} rx="3"></rect></clipPath>`);
      expect(html).toContain(
        `<image class="map-inset__image" href="${inset.image}" ${region} preserveAspectRatio="xMidYMid meet" clip-path="url(#${clipId})"></image>`,
      );
      const zone = RASTER_MAP.zones.find((candidate) => candidate.id === inset.zoneId)!;
      const imageAt = html.indexOf(`href="${inset.image}"`);
      expect(imageAt).toBeLessThan(html.indexOf(`aria-label="${escapeHtml(zone.name)},`));
    }
  });

  it('keeps raster maps inside the Blind Spoiler Shield', () => {
    const html = renderCanvas(RASTER_MAP);
    expectBlindSafe(html, RASTER_MAP);
    expect(html).not.toMatch(/ts-a[1-4]-/);
  });

  it('clamps zoom to 6×', () => {
    expect(MAX_SCALE).toBe(6);
    const { width, height } = RASTER_MAP.viewBox;
    expect(clampView({ scale: 12, tx: 0, ty: 0 }, width, height).scale).toBe(MAX_SCALE);
    expect(clampView({ scale: 0.2, tx: 0, ty: 0 }, width, height).scale).toBe(MIN_SCALE);
    const zoomed = zoomAround({ scale: 5, tx: 0, ty: 0 }, 5 * 1.4, width / 2, height / 2, width, height);
    expect(zoomed.scale).toBe(MAX_SCALE);
    expect(zoomed.tx).toBeLessThanOrEqual(0);
    expect(zoomed.tx).toBeGreaterThanOrEqual(width - width * MAX_SCALE);
    expect(zoomAround({ scale: 4, tx: 0, ty: 0 }, 5, 0, 0, width, height).scale).toBe(5);
  });
});
