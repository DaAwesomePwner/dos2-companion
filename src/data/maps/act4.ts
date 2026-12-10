import type {
  ActMapData,
  MapInsetBox,
  MapMarker,
  MapMarkerKind,
  MapTerrainFeature,
  MapWaypoint,
  MapZone,
} from '../../types/actMap';
import type { MultiActSetId } from '../../types/grimoire';
import type { TacticianStepKind } from '../../types/tactician';
import { ACT4_ENTRIES } from '../act4';
import { ACT4_TACTICIAN_GUIDE } from '../tactician/walkthrough/act4';

/*
 * Act IV — Arx & Epilogue cartography (viewBox 1000 × 700, North = top).
 *
 * Layout follows the in-game chart: the Outskirts and the ruined camps fill the southern bank,
 * with the harbour bay and its broken piers on the southeastern coast. The besieged bridge
 * crosses the river moat north into the walled capital: Arx Square and the barracks in the
 * centre, the Lizard Consulate on the western shore, the noble estate and its gardens in the
 * northwest, the Black House on the eastern avenues and the Cathedral on the northern summit.
 * The sewers beneath the city and the tomb beneath the Cathedral are drawn as inset frames.
 */

type Point = readonly [number, number];

const round = (value: number): number => Math.round(value * 10) / 10;
const fmt = ([x, y]: Point): string => `${round(x)} ${round(y)}`;

/** Catmull-Rom spline through `points`, emitted as absolute cubic Béziers. */
function smoothPath(points: readonly Point[], closed: boolean): string {
  const count = points.length;
  const at = (index: number): Point => {
    if (closed) return points[(index + count) % count];
    return points[Math.min(Math.max(index, 0), count - 1)];
  };
  const segments = closed ? count : count - 1;
  let d = `M ${fmt(points[0])}`;
  for (let i = 0; i < segments; i += 1) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const c1: Point = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Point = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${fmt(c1)} ${fmt(c2)} ${fmt(p2)}`;
  }
  return closed ? `${d} Z` : d;
}

const closedShape = (points: readonly Point[]): string => smoothPath(points, true);
const openLine = (points: readonly Point[]): string => smoothPath(points, false);

/** Small conifer glyphs for woods and gardens. */
const trees = (points: readonly Point[]): string =>
  points.map(([x, y]) => `M ${x - 4} ${y + 3} L ${x} ${y - 6} L ${x + 4} ${y + 3}`).join(' ');

/** Short wave glyphs for open water. */
const waves = (points: readonly Point[]): string =>
  points
    .map(([x, y]) => `M ${x} ${y} Q ${x + 6} ${y - 4} ${x + 12} ${y} Q ${x + 18} ${y + 4} ${x + 24} ${y}`)
    .join(' ');

/** Tiny closed rock / islet outline. */
const islet = (cx: number, cy: number, rx: number, ry: number): string =>
  closedShape([
    [cx - rx, cy],
    [cx - rx * 0.4, cy - ry],
    [cx + rx * 0.5, cy - ry * 0.8],
    [cx + rx, cy + ry * 0.1],
    [cx + rx * 0.3, cy + ry],
    [cx - rx * 0.6, cy + ry * 0.8],
  ]);

// ---------------------------------------------------------------------------
// Outlines
// ---------------------------------------------------------------------------

const MAINLAND: Point[] = [
  [92, 62], [160, 38], [300, 28], [460, 22], [620, 26], [760, 36], [880, 52],
  [930, 96], [940, 180], [926, 260], [938, 330], [946, 376], [916, 394],
  [884, 410], [874, 448], [892, 484], [936, 500], [928, 526], [860, 534],
  [700, 528], [540, 532], [380, 528], [220, 532], [100, 524], [72, 480],
  [80, 420], [66, 360], [78, 300], [64, 230], [80, 150], [72, 100],
];

const RIVER_MOAT: Point[] = [
  [66, 352], [200, 357], [330, 351], [470, 359], [600, 353], [740, 357], [860, 350], [942, 346],
];

// ---------------------------------------------------------------------------
// Terrain
// ---------------------------------------------------------------------------

const TERRAIN: MapTerrainFeature[] = [
  { id: 't-a4-mainland', kind: 'landmass', d: closedShape(MAINLAND) },
  { id: 't-a4-western-wreck-rocks', kind: 'island', d: `${islet(50, 296, 8, 5)} ${islet(42, 330, 5, 4)}` },
  { id: 't-a4-harbour-skerries', kind: 'island', d: `${islet(970, 430, 8, 5)} ${islet(962, 470, 6, 4)}` },
  {
    id: 't-a4-southern-sea-waves',
    kind: 'water-detail',
    d: waves([[400, 560], [470, 600], [540, 570], [420, 650], [520, 664], [580, 630]]),
  },
  {
    id: 't-a4-open-sea-waves',
    kind: 'water-detail',
    d: waves([[14, 200], [20, 420], [10, 500], [130, 12], [700, 8], [956, 200], [958, 300], [960, 520]]),
  },
  {
    id: 't-a4-harbour-bay-ripples',
    kind: 'water-detail',
    d: waves([[900, 424], [904, 464]]),
  },
  { id: 't-a4-river-moat', kind: 'river', d: openLine(RIVER_MOAT) },
  {
    id: 't-a4-canal-consulate',
    kind: 'river',
    d: openLine([[86, 240], [120, 236], [150, 242]]),
  },
  // City walls along the moat, broken by the bridge gate, and the Cathedral summit cliffs.
  { id: 't-a4-city-wall-west', kind: 'cliff', d: openLine([[96, 340], [210, 344], [330, 340], [446, 346]]) },
  { id: 't-a4-city-wall-east', kind: 'cliff', d: openLine([[494, 346], [620, 341], [760, 344], [900, 338]]) },
  {
    id: 't-a4-cathedral-summit-cliffs',
    kind: 'cliff',
    d: openLine([[392, 166], [450, 170], [510, 174]]),
  },
  {
    id: 't-a4-cathedral-summit-cliffs-east',
    kind: 'cliff',
    d: openLine([[530, 174], [600, 168], [646, 150], [656, 110]]),
  },
  {
    id: 't-a4-northern-sea-cliffs',
    kind: 'cliff',
    d: openLine([[150, 44], [300, 34], [460, 28], [620, 32], [760, 42]]),
  },
  {
    id: 't-a4-outskirts-ridge',
    kind: 'cliff',
    d: openLine([[640, 400], [680, 414], [730, 412], [780, 420]]),
  },
  { id: 't-a4-bridge-paladin', kind: 'bridge', d: 'M 470 338 L 470 380' },
  { id: 't-a4-bridge-cathedral', kind: 'bridge', d: 'M 520 164 L 520 186' },
  { id: 't-a4-harbour-piers', kind: 'bridge', d: 'M 874 426 L 904 422 M 878 462 L 908 468 M 880 444 L 898 444' },
  {
    id: 't-a4-road-crash-site-bridge',
    kind: 'road',
    d: openLine([[566, 468], [530, 444], [492, 414], [470, 382]]),
  },
  {
    id: 't-a4-road-outskirts-harbour',
    kind: 'road',
    d: openLine([[566, 468], [650, 462], [760, 458], [872, 444]]),
  },
  {
    id: 't-a4-road-outskirts-west',
    kind: 'road',
    d: openLine([[470, 400], [380, 428], [280, 444], [200, 448]]),
  },
  {
    id: 't-a4-road-gate-square',
    kind: 'road',
    d: openLine([[470, 338], [476, 300], [490, 262]]),
  },
  {
    id: 't-a4-avenue-cathedral',
    kind: 'road',
    d: openLine([[490, 262], [504, 224], [520, 186]]),
  },
  {
    id: 't-a4-avenue-estate',
    kind: 'road',
    d: openLine([[490, 262], [420, 222], [360, 180], [310, 140]]),
  },
  {
    id: 't-a4-avenue-consulate',
    kind: 'road',
    d: openLine([[490, 262], [400, 272], [300, 266], [220, 258]]),
  },
  {
    id: 't-a4-avenue-black-house',
    kind: 'road',
    d: openLine([[490, 262], [580, 240], [660, 212], [740, 180], [796, 146]]),
  },
  {
    id: 't-a4-forest-estate-gardens',
    kind: 'forest',
    d: trees([[176, 116], [166, 160], [228, 172], [268, 150], [330, 72], [372, 120]]),
  },
  {
    id: 't-a4-forest-outskirts-woods',
    kind: 'forest',
    d: trees([[120, 420], [140, 480], [250, 410], [300, 480], [400, 492], [680, 490], [740, 494], [820, 400]]),
  },
  {
    id: 't-a4-forest-eastern-gardens',
    kind: 'forest',
    d: trees([[700, 92], [840, 96], [850, 240], [690, 240]]),
  },
  { id: 't-a4-label-title', kind: 'label', x: 300, y: 478, text: 'Arx', subtext: 'Capital of the Divine Order' },
  { id: 't-a4-label-southern-sea', kind: 'label', x: 494, y: 616, text: 'Southern Sea' },
  { id: 't-a4-label-western-sea', kind: 'label', x: 30, y: 420, text: 'Western Sea', rotation: -90 },
  { id: 't-a4-label-eastern-sea', kind: 'label', x: 972, y: 250, text: 'Eastern Sea', rotation: 90 },
  { id: 't-a4-label-moat', kind: 'label', x: 240, y: 368, text: 'River Moat' },
  { id: 't-a4-label-harbour', kind: 'label', x: 918, y: 512, text: 'Harbour' },
];

// ---------------------------------------------------------------------------
// Insets
// ---------------------------------------------------------------------------

const INSETS: MapInsetBox[] = [
  {
    id: 'in-a4-sewers',
    title: 'Arx Sewers & Underworld',
    subtitle: 'Tunnels beneath the city',
    x: 24,
    y: 540,
    width: 350,
    height: 136,
    anchorX: 360,
    anchorY: 318,
    zoneId: 'z-a4-sewers',
  },
  {
    id: 'in-a4-lucians-tomb',
    title: 'Lucian’s Tomb & Epilogue',
    subtitle: 'Beneath the Cathedral of the Divine',
    x: 615,
    y: 540,
    width: 360,
    height: 136,
    anchorX: 648,
    anchorY: 118,
    zoneId: 'z-a4-lucians-tomb',
  },
];

// ---------------------------------------------------------------------------
// Zones
// ---------------------------------------------------------------------------

const ZONES: MapZone[] = [
  {
    id: 'z-a4-outskirts',
    name: 'Arx Outskirts & Harbour',
    shortName: 'Outskirts',
    regionId: 'arx-outskirts',
    level: { min: 18, max: 20 },
    tier: 'tier-1',
    polygon: closedShape([
      [92, 396], [180, 382], [300, 386], [420, 378], [520, 376], [640, 384],
      [760, 380], [862, 392], [906, 420], [912, 470], [870, 506], [740, 514],
      [600, 508], [460, 514], [320, 510], [190, 514], [108, 496], [84, 448],
    ]),
    labelX: 640,
    labelY: 500,
    summary:
      'The southern bank outside the walls: where you arrive, the besieged bridge into the city, the harbour piers to the east and ruined camps to the west.',
    warning: 'A fog-wrapped camp in the western Outskirts is a Level 20 fight, and the harbour waters hide something enormous.',
  },
  {
    id: 'z-a4-city',
    name: 'City of Arx — Square, Barracks & Toymaker',
    shortName: 'Arx City',
    regionId: 'arx-city',
    level: { min: 18, max: 19 },
    tier: 'tier-2',
    polygon: closedShape([
      [340, 186], [400, 178], [520, 190], [640, 176], [652, 222],
      [650, 290], [624, 332], [540, 340], [440, 340], [360, 332], [336, 280],
    ]),
    labelX: 590,
    labelY: 198,
    summary:
      'The heart of the capital: the market square and its vendors, the occupied barracks by the moat, a toy shop facing the Cathedral and townhouses full of quests.',
    warning: 'The toy shop attic is a Level 19 fight; stock up on consumables before you climb the stairs.',
  },
  {
    id: 'z-a4-consulate',
    name: 'Cursed Lizard Consulate',
    shortName: 'Consulate',
    regionId: 'arx-sewers-consulate',
    level: { min: 19, max: 19 },
    tier: 'tier-3',
    polygon: closedShape([
      [110, 214], [160, 198], [240, 200], [310, 212], [322, 260],
      [312, 306], [260, 326], [180, 330], [122, 310], [100, 262],
    ]),
    labelX: 212,
    labelY: 320,
    summary: 'A burning diplomatic compound on the western shore of the city, with a wrecked ship on the beach behind it.',
    warning: 'The fires inside never go out and some enemies refuse to stay dead. Bring fire resistance and surface control.',
  },
  {
    id: 'z-a4-kemm-estate',
    name: 'Northwestern Estate, Gardens & Vault',
    shortName: 'Estate',
    regionId: 'kemms-mansion-vault',
    level: { min: 19, max: 20 },
    tier: 'tier-4',
    polygon: closedShape([
      [150, 96], [200, 62], [280, 52], [360, 62], [388, 100],
      [380, 158], [340, 180], [260, 186], [190, 178], [156, 140],
    ]),
    labelX: 290,
    labelY: 178,
    summary:
      'A grand mansion and walled gardens in the northwest of the city, with a tea salon, visiting traders and a vault below the grounds.',
    warning: 'The vault fights are Level 19, and what waits deepest beneath the estate is a Level 20 boss.',
  },
  {
    id: 'z-a4-eastern-quarter',
    name: 'Eastern Arx — The Black House',
    shortName: 'Black House',
    regionId: 'doctors-house',
    level: { min: 19, max: 20 },
    tier: 'tier-5',
    polygon: closedShape([
      [668, 80], [740, 64], [820, 74], [860, 120], [866, 200],
      [852, 280], [810, 322], [730, 330], [672, 300], [662, 200],
    ]),
    labelX: 780,
    labelY: 314,
    summary: 'Quiet eastern avenues around a shuttered house that the locals avoid. Expect trouble in the streets.',
    warning: 'The Black House holds one of the hardest Level 20 fights in the game. Arrive fully geared.',
  },
  {
    id: 'z-a4-cathedral',
    name: 'Cathedral of the Divine',
    shortName: 'Cathedral',
    regionId: 'path-of-blood-tomb',
    level: { min: 20, max: 20 },
    tier: 'tier-6',
    polygon: closedShape([
      [400, 62], [460, 40], [540, 38], [610, 52], [640, 90],
      [630, 140], [580, 156], [510, 160], [440, 156], [398, 130],
    ]),
    labelX: 520,
    labelY: 146,
    summary: 'The great Cathedral on the northern summit, reached by a bridge from the square. Pilgrims gather in its halls.',
    warning: 'The way beneath the Cathedral leads to the final dungeon. Finish everything in the city first.',
  },
  {
    id: 'z-a4-sewers',
    name: 'Arx Sewers & Underworld',
    shortName: 'Sewers',
    regionId: 'arx-sewers-consulate',
    level: { min: 19, max: 20 },
    tier: 'tier-5',
    polygon: closedShape([
      [44, 594], [84, 576], [180, 574], [300, 576], [352, 592],
      [358, 626], [330, 648], [200, 652], [80, 650], [42, 630],
    ]),
    labelX: 200,
    labelY: 664,
    summary: 'Flooded tunnels under the city: a hideout for thieves and orphans, hidden laboratories and sealed chambers.',
    warning: 'Several sealed rooms down here hold Level 19–20 bosses. Do not wander deeper than you are ready for.',
    inset: true,
  },
  {
    id: 'z-a4-lucians-tomb',
    name: 'Lucian’s Tomb & Epilogue',
    shortName: 'Tomb',
    regionId: 'path-of-blood-tomb',
    level: { min: 20, max: 21 },
    tier: 'tier-7',
    polygon: closedShape([
      [634, 594], [680, 576], [800, 574], [930, 578], [962, 600],
      [958, 632], [920, 650], [790, 654], [670, 650], [636, 628],
    ]),
    labelX: 795,
    labelY: 666,
    summary: 'The crypt beneath the Cathedral: puzzle chambers, the final battle and the voyage’s end aboard your ship.',
    warning: 'Dropping through the final hatch is one way. There is no return to the city afterwards.',
    inset: true,
  },
];

// ---------------------------------------------------------------------------
// Waypoints
// ---------------------------------------------------------------------------

const WAYPOINTS: MapWaypoint[] = [
  { id: 'wp-a4-outskirts', name: 'Arx — Outskirts', zoneId: 'z-a4-outskirts', x: 560, y: 422, level: 18, note: 'First waypoint after you arrive.' },
  { id: 'wp-a4-harbour', name: 'Arx — Harbour', zoneId: 'z-a4-outskirts', x: 852, y: 486, level: 18 },
  { id: 'wp-a4-city-square', name: 'Arx — City Square', zoneId: 'z-a4-city', x: 456, y: 290, level: 18 },
  { id: 'wp-a4-sewers', name: 'Arx — Sewers', zoneId: 'z-a4-city', x: 392, y: 304, level: 19, note: 'Unlocks once you find the way down.' },
  { id: 'wp-a4-consulate', name: 'Arx — Lizard Consulate', zoneId: 'z-a4-consulate', x: 270, y: 282, level: 19 },
  { id: 'wp-a4-estate', name: 'Arx — Northwestern Estate', zoneId: 'z-a4-kemm-estate', x: 350, y: 140, level: 19 },
  { id: 'wp-a4-cathedral', name: 'Arx — Cathedral', zoneId: 'z-a4-cathedral', x: 470, y: 72, level: 20 },
  {
    id: 'wp-a4-lucians-tomb',
    name: 'Lucian’s Tomb',
    zoneId: 'z-a4-cathedral',
    x: 574,
    y: 68,
    level: 20,
    note: 'Inside the crypt beneath the Cathedral; unlocks once you descend.',
  },
];

// ---------------------------------------------------------------------------
// Markers
// ---------------------------------------------------------------------------

const STEP_KIND_TO_MARKER: Record<TacticianStepKind, MapMarkerKind> = {
  route: 'quest',
  fight: 'fight',
  boss: 'boss',
  prep: 'prep',
};

const ACT4_STEPS = new Map(ACT4_TACTICIAN_GUIDE.steps.map((step) => [step.id, step]));

/** Map pins only link Act IV Grimoire entries; cross-act references stay on the Tactician step. */
const ACT4_ENTRY_IDS = new Set(ACT4_ENTRIES.map((entry) => entry.id));

interface StepPin {
  zoneId: string;
  x: number;
  y: number;
  kind?: MapMarkerKind;
  sourceMaster?: boolean;
  relicSet?: MultiActSetId;
  underground?: boolean;
  insetId?: string;
}

/** Projects a Tactician step onto the map; title, level, danger, priority, order and entries come from the step. */
function stepMarker(stepId: string, pin: StepPin): MapMarker {
  const step = ACT4_STEPS.get(stepId);
  if (!step) {
    throw new Error(`Act IV map references unknown Tactician step "${stepId}"`);
  }
  return {
    id: `mk-a4-${step.id.replace(/^ts-a4-/, '')}`,
    act: 'act4',
    zoneId: pin.zoneId,
    kind: pin.kind ?? STEP_KIND_TO_MARKER[step.kind],
    title: step.title,
    subtitle: step.area,
    x: pin.x,
    y: pin.y,
    level: { ...step.level },
    danger: step.danger,
    priority: step.priority,
    order: step.order,
    tacticianStepId: step.id,
    entryIds: step.relatedEntryIds.filter((entryId) => ACT4_ENTRY_IDS.has(entryId)),
    summary: step.summary,
    ...(step.hint !== undefined ? { hint: step.hint } : {}),
    ...(pin.sourceMaster ? { sourceMaster: true } : {}),
    ...(pin.relicSet ? { relicSet: pin.relicSet } : {}),
    ...(pin.underground ? { underground: true } : {}),
    ...(pin.insetId ? { insetId: pin.insetId } : {}),
  };
}

const OUTSKIRTS = { zoneId: 'z-a4-outskirts' } as const;
const CITY = { zoneId: 'z-a4-city' } as const;
const CONSULATE = { zoneId: 'z-a4-consulate' } as const;
const ESTATE = { zoneId: 'z-a4-kemm-estate' } as const;
const EASTERN = { zoneId: 'z-a4-eastern-quarter' } as const;
const CATHEDRAL = { zoneId: 'z-a4-cathedral' } as const;
const SEWERS = { zoneId: 'z-a4-sewers', insetId: 'in-a4-sewers', underground: true } as const;
const TOMB = { zoneId: 'z-a4-lucians-tomb', insetId: 'in-a4-lucians-tomb' } as const;

const STEP_MARKERS: MapMarker[] = [
  stepMarker('ts-a4-crash-site', { ...OUTSKIRTS, x: 566, y: 468, kind: 'hub' }),
  stepMarker('ts-a4-bridge-siege', { ...OUTSKIRTS, x: 470, y: 398 }),
  stepMarker('ts-a4-harbour-kraken', { ...OUTSKIRTS, x: 888, y: 446 }),
  stepMarker('ts-a4-arx-city-arrival', { ...CITY, x: 490, y: 258, kind: 'hub' }),
  stepMarker('ts-a4-magister-barracks', { ...CITY, x: 602, y: 306 }),
  stepMarker('ts-a4-barracks-prison', { ...CITY, x: 624, y: 262, underground: true }),
  stepMarker('ts-a4-blood-dowry', { ...CITY, x: 404, y: 236 }),
  stepMarker('ts-a4-toymaker', { ...CITY, x: 504, y: 206 }),
  stepMarker('ts-a4-silence-broken', { ...OUTSKIRTS, x: 782, y: 478 }),
  stepMarker('ts-a4-sewers-thieves-guild', { ...SEWERS, x: 130, y: 590, kind: 'hub' }),
  stepMarker('ts-a4-sewers-boss', { ...SEWERS, x: 182, y: 626 }),
  stepMarker('ts-a4-burning-consulate', { ...CONSULATE, x: 206, y: 254 }),
  stepMarker('ts-a4-spore-laboratory', { ...SEWERS, x: 246, y: 596, relicSet: 'contamination-set' }),
  stepMarker('ts-a4-estate-tea-salon', { ...ESTATE, x: 312, y: 100 }),
  stepMarker('ts-a4-estate-vault', { ...ESTATE, x: 240, y: 118, underground: true }),
  stepMarker('ts-a4-estate-vault-boss', { ...ESTATE, x: 188, y: 92, underground: true }),
  stepMarker('ts-a4-sealed-sewer-cage', { ...SEWERS, x: 72, y: 610 }),
  stepMarker('ts-a4-street-ambushes', { ...EASTERN, x: 700, y: 290 }),
  stepMarker('ts-a4-devourer-realm', { ...CONSULATE, x: 264, y: 230, relicSet: 'devourer-set' }),
  stepMarker('ts-a4-misty-camp', { ...OUTSKIRTS, x: 196, y: 446 }),
  stepMarker('ts-a4-candle-realm', { ...EASTERN, x: 736, y: 196 }),
  stepMarker('ts-a4-black-house-boss', { ...EASTERN, x: 800, y: 140 }),
  stepMarker('ts-a4-path-of-blood', { ...CATHEDRAL, x: 520, y: 98 }),
  stepMarker('ts-a4-tomb-puzzles', { ...TOMB, x: 674, y: 606, underground: true }),
  stepMarker('ts-a4-final-prep', { ...TOMB, x: 752, y: 626, underground: true }),
  stepMarker('ts-a4-final-boss', { ...TOMB, x: 842, y: 600, underground: true }),
  stepMarker('ts-a4-epilogue', { ...TOMB, x: 928, y: 622 }),
];

/** Curated landmarks that no Tactician step fronts directly. */
const LANDMARK_MARKERS: MapMarker[] = [
  {
    id: 'mk-a4-outskirts-faithful-trail',
    act: 'act4',
    zoneId: 'z-a4-outskirts',
    kind: 'quest',
    title: 'Trader’s Camp & the Cliff Trail',
    subtitle: 'Arx Outskirts — Path to the Harbour',
    x: 700,
    y: 436,
    level: { min: 18, max: 18 },
    danger: 'low',
    priority: 'optional',
    entryIds: ['u-a4-breeches-of-the-faithful', 'u-a4-band-of-the-faithful'],
    summary:
      'A travelling merchant camps outside the walls, and the narrow trail down to the harbour is littered with old bones worth a second look.',
    hint: 'Both are early pieces of a nine-part set that is completed inside the city. Search the bone piles along the cliff path.',
  },
  {
    id: 'mk-a4-consulate-shipwreck',
    act: 'act4',
    zoneId: 'z-a4-consulate',
    kind: 'quest',
    title: 'The Wreck Behind the Consulate',
    subtitle: 'Lizard Consulate — Western Shoreline',
    x: 124,
    y: 290,
    level: { min: 19, max: 19 },
    danger: 'moderate',
    priority: 'recommended',
    entryIds: ['u-a4-devourers-heart', 'q-a4-a-hunger-from-beyond'],
    summary: 'A broken vessel lies on the beach behind the Consulate grounds. A relic trail from earlier acts continues here.',
    hint: 'Explore the ruined backyard and the shoreline beyond the compound. The last relic piece waits in a noble’s vault.',
    relicSet: 'devourer-set',
  },
  {
    id: 'mk-a4-waterside-hatch',
    act: 'act4',
    zoneId: 'z-a4-city',
    kind: 'quest',
    title: 'Hatch at the Water’s Edge',
    subtitle: 'City of Arx — Behind the Barracks',
    x: 560,
    y: 330,
    level: { min: 19, max: 19 },
    danger: 'high',
    priority: 'optional',
    entryIds: ['q-a4-seed-of-power', 'u-a4-helm-of-contamination'],
    summary: 'A concealed hatch near the moat leads down into a forgotten workshop. Another relic trail from earlier acts ends below.',
    hint: 'Search along the water behind the eastern side of the barracks. Bring Poison resistance for what grows down there.',
    relicSet: 'contamination-set',
  },
  {
    id: 'mk-a4-vault-covenant-blade',
    act: 'act4',
    zoneId: 'z-a4-kemm-estate',
    kind: 'quest',
    title: 'A Blade Locked in the Vault',
    subtitle: 'Northwestern Arx — Inner Vault Sanctum',
    x: 206,
    y: 150,
    level: { min: 19, max: 19 },
    danger: 'high',
    priority: 'recommended',
    entryIds: ['u-a4-kemms-swornbreaker', 'col-a4-swornbreaker-spare-uses', 'u-a4-devourers-maw'],
    summary: 'A guarded inner chamber of the estate vault keeps a rare blade and another relic piece among its treasures.',
    hint: 'The artwork puzzle hides the inner sanctum. Think carefully about who needs the blade before you spend it.',
    relicSet: 'swornbreaker',
    underground: true,
  },
  {
    id: 'mk-a4-elven-trader',
    act: 'act4',
    zoneId: 'z-a4-cathedral',
    kind: 'prep',
    title: 'The Solitary Elven Trader',
    subtitle: 'Cathedral of the Divine — Southeastern Corner',
    x: 606,
    y: 128,
    level: { min: 19, max: 20 },
    danger: 'low',
    priority: 'recommended',
    entryIds: [
      'sk-a4-unarmed-elf-source-body-parts',
      'u-a4-truthseeker',
      'u-a4-divine-spark',
      'u-a4-three-sisters',
      'u-a4-into-thin-air',
      'u-a4-rancour',
      'u-a4-shattergrasp',
      'u-a4-soft-touch',
    ],
    summary: 'A quiet merchant outside the Cathedral walls sells some of the strongest weapons and gloves in Arx.',
    hint: 'Elven characters should also check the unusual wares on offer — they teach powerful Source skills.',
  },
  {
    id: 'mk-a4-cathedral-pilgrims',
    act: 'act4',
    zoneId: 'z-a4-cathedral',
    kind: 'quest',
    title: 'Pilgrims & the Cathedral Treasures',
    subtitle: 'Cathedral of the Divine — Halls & Eastern Quarters',
    x: 448,
    y: 116,
    level: { min: 20, max: 20 },
    danger: 'low',
    priority: 'optional',
    entryIds: ['u-a4-mantle-of-the-faithful', 'u-a4-falone', 'u-a4-lucians-divine-staff', 'u-a4-domoh-dumora'],
    summary: 'Pilgrims trade inside the Cathedral, and its galleries and private quarters hold unique gear for the careful looter.',
    hint: 'Inspect the angel statue in the southeastern gallery, and the balcony of the eastern bedroom.',
  },
];

export const ACT4_MAP: ActMapData = {
  act: 'act4',
  status: 'complete',
  title: 'Act IV — Arx & Epilogue',
  subtitle: 'Outskirts & Harbour, City of Arx, Consulate, Estate, Black House, Cathedral, Sewers & Tomb',
  description:
    'The walled capital and its outskirts, charted by threat from the Level 18 crash site across the bridge to the Level 20 Cathedral. Every Tactician walkthrough step has a pin, and the sewers and the tomb beneath the Cathedral are drawn as insets.',
  levelRange: { ...ACT4_TACTICIAN_GUIDE.levelRange },
  viewBox: { width: 1000, height: 700 },
  terrain: TERRAIN,
  insets: INSETS,
  zones: ZONES,
  waypoints: WAYPOINTS,
  markers: [...STEP_MARKERS, ...LANDMARK_MARKERS],
};
