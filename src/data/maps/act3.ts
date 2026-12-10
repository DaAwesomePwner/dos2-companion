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
import { ACT3_TACTICIAN_GUIDE } from '../tactician/walkthrough/act3';

/*
 * Act III — The Nameless Isle cartography (viewBox 1000 × 700, North = top).
 *
 * The Lady Vengeance drops anchor on the southwestern beach below the Temple of Rhalic. The
 * temples of Duna and Amadia sit on the elevated western ruins and sea cliffs, the Elven Temple
 * of Tir-Cendelius holds the island’s heart, and the lizard temple of Zorl-Stissa runs along the
 * volcanic ridge to the south. The flooded temple of Vrogir lies on the northwestern coast, the
 * hidden cavern in the northern cliffs, and the smoking eastern peak guards the Lunar Gate. A lava
 * channel splits the southern ridge from the peak. Xantezza’s pocket realm, the Academy halls and
 * the Arena of the One are drawn as inset frames.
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

/** Small conifer glyphs for forest stippling. */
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

/** Rough ellipse ring, for crater rims and basins. */
const ring = (cx: number, cy: number, rx: number, ry: number): string =>
  closedShape([
    [cx - rx, cy],
    [cx - rx * 0.7, cy - ry * 0.75],
    [cx, cy - ry],
    [cx + rx * 0.75, cy - ry * 0.7],
    [cx + rx, cy + ry * 0.05],
    [cx + rx * 0.65, cy + ry * 0.75],
    [cx - rx * 0.05, cy + ry],
    [cx - rx * 0.7, cy + ry * 0.7],
  ]);

// ---------------------------------------------------------------------------
// Outlines
// ---------------------------------------------------------------------------

const NAMELESS_ISLE: Point[] = [
  [110, 500], [84, 468], [72, 410], [80, 350], [74, 290], [84, 228],
  [104, 176], [134, 128], [184, 88], [256, 62], [330, 50], [356, 62],
  [368, 98], [378, 64], [420, 54], [500, 42], [580, 50], [652, 62], [724, 74], [792, 98], [852, 132],
  [898, 182], [928, 246], [940, 318], [928, 388], [900, 446], [852, 488],
  [786, 508], [712, 504], [648, 512], [622, 500], [606, 482], [592, 500], [560, 516], [500, 506],
  [440, 514], [372, 506], [304, 514], [236, 506], [170, 514],
];

const LAVA_CHANNEL: Point[] = [[648, 360], [622, 400], [608, 440], [606, 476]];

// ---------------------------------------------------------------------------
// Terrain
// ---------------------------------------------------------------------------

const TERRAIN: MapTerrainFeature[] = [
  { id: 't-a3-nameless-isle', kind: 'landmass', d: closedShape(NAMELESS_ISLE) },
  { id: 't-a3-amadia-floating-isles', kind: 'island', d: `${islet(58, 284, 9, 6)} ${islet(46, 314, 7, 5)}` },
  { id: 't-a3-northern-sea-stacks', kind: 'island', d: `${islet(640, 34, 8, 5)} ${islet(888, 128, 7, 5)}` },
  { id: 't-a3-southeastern-lava-isles', kind: 'island', d: `${islet(936, 470, 8, 5)} ${islet(956, 442, 6, 4)}` },
  {
    id: 't-a3-drowned-basin',
    kind: 'water-detail',
    d: ring(196, 122, 34, 18),
  },
  {
    id: 't-a3-northern-sea-waves',
    kind: 'water-detail',
    d: waves([[40, 44], [150, 30], [420, 22], [560, 20], [860, 64], [952, 118]]),
  },
  {
    id: 't-a3-open-sea-waves',
    kind: 'water-detail',
    d: waves([[16, 200], [22, 520], [956, 220], [960, 380], [944, 520], [180, 532], [420, 532], [700, 528]]),
  },
  {
    id: 't-a3-southern-sea-waves',
    kind: 'water-detail',
    d: waves([[290, 604], [450, 600], [300, 676], [440, 688]]),
  },
  { id: 't-a3-lava-channel', kind: 'river', d: openLine(LAVA_CHANNEL) },
  { id: 't-a3-vrogir-waterfall', kind: 'river', d: openLine([[214, 74], [212, 88], [208, 102]]) },
  {
    id: 't-a3-road-beach-rhalic',
    kind: 'road',
    d: openLine([[150, 470], [180, 440], [215, 410], [262, 372]]),
  },
  {
    id: 't-a3-road-rhalic-elven-temple',
    kind: 'road',
    d: openLine([[262, 372], [310, 345], [360, 320], [400, 300]]),
  },
  {
    id: 't-a3-road-rhalic-duna',
    kind: 'road',
    d: openLine([[262, 372], [272, 330], [270, 296], [270, 268]]),
  },
  {
    id: 't-a3-road-duna-amadia',
    kind: 'road',
    d: openLine([[270, 268], [226, 282], [192, 300], [160, 306]]),
  },
  {
    id: 't-a3-road-rhalic-zorl-stissa',
    kind: 'road',
    d: openLine([[262, 372], [320, 412], [380, 456]]),
  },
  {
    id: 't-a3-road-elven-temple-vrogir',
    kind: 'road',
    d: openLine([[400, 300], [382, 252], [344, 210], [300, 176], [256, 152]]),
  },
  {
    id: 't-a3-road-elven-temple-cavern',
    kind: 'road',
    d: openLine([[432, 240], [454, 200], [466, 162], [468, 132]]),
  },
  {
    id: 't-a3-road-elven-temple-lunar-gate',
    kind: 'road',
    d: openLine([[400, 300], [480, 292], [560, 286], [640, 296], [712, 318]]),
  },
  {
    id: 't-a3-road-zorl-stissa-lunar-gate',
    kind: 'road',
    d: openLine([[380, 456], [460, 440], [540, 428], [600, 424], [650, 390], [712, 318]]),
  },
  {
    id: 't-a3-road-lunar-shrine',
    kind: 'road',
    d: openLine([[712, 318], [702, 282], [700, 245]]),
  },
  { id: 't-a3-bridge-lava-channel', kind: 'bridge', d: 'M 604 404 L 628 422' },
  { id: 't-a3-cliff-volcanic-crater', kind: 'cliff', d: ring(800, 180, 40, 28) },
  {
    id: 't-a3-cliff-northern-sea-cliffs',
    kind: 'cliff',
    d: openLine([[380, 76], [450, 68], [520, 62], [580, 70]]),
  },
  {
    id: 't-a3-cliff-western-sea-cliffs',
    kind: 'cliff',
    d: openLine([[90, 232], [84, 280], [90, 326]]),
  },
  {
    id: 't-a3-cliff-lava-ridge',
    kind: 'cliff',
    d: openLine([[350, 382], [420, 372], [500, 380], [570, 372]]),
  },
  {
    id: 't-a3-cliff-elven-terrace',
    kind: 'cliff',
    d: openLine([[420, 232], [450, 222], [482, 232]]),
  },
  {
    id: 't-a3-cliff-southern-lava-flow',
    kind: 'cliff',
    d: openLine([[832, 202], [848, 238], [858, 284]]),
  },
  {
    id: 't-a3-cliff-eastern-escarpment',
    kind: 'cliff',
    d: openLine([[884, 300], [892, 352], [878, 404]]),
  },
  {
    id: 't-a3-forest-sacred-grove',
    kind: 'forest',
    d: trees([[340, 222], [360, 290], [380, 216], [520, 220], [540, 300], [560, 240], [500, 314], [340, 316], [570, 320]]),
  },
  {
    id: 't-a3-forest-western-shores',
    kind: 'forest',
    d: trees([[130, 364], [162, 350], [290, 470], [250, 482], [200, 452]]),
  },
  {
    id: 't-a3-forest-western-ruins',
    kind: 'forest',
    d: trees([[124, 232], [154, 218], [292, 222], [290, 312], [214, 216]]),
  },
  {
    id: 't-a3-forest-northwestern-groves',
    kind: 'forest',
    d: trees([[300, 104], [334, 124], [160, 164], [182, 174]]),
  },
  {
    id: 't-a3-forest-northern-pines',
    kind: 'forest',
    d: trees([[396, 142], [420, 170], [560, 92], [576, 142], [516, 172]]),
  },
  {
    id: 't-a3-forest-eastern-slopes',
    kind: 'forest',
    d: trees([[640, 120], [660, 200], [740, 446], [700, 462], [860, 400], [876, 332]]),
  },
  { id: 't-a3-label-title', kind: 'label', x: 392, y: 566, text: 'The Nameless Isle', subtext: 'Isle of the Seven' },
  { id: 't-a3-label-southern-sea', kind: 'label', x: 392, y: 640, text: 'Southern Sea' },
  { id: 't-a3-label-northern-sea', kind: 'label', x: 740, y: 40, text: 'Northern Sea' },
  { id: 't-a3-label-western-sea', kind: 'label', x: 30, y: 430, text: 'Western Sea', rotation: -90 },
  { id: 't-a3-label-eastern-sea', kind: 'label', x: 972, y: 300, text: 'Eastern Sea', rotation: 90 },
  { id: 't-a3-label-volcanic-peak', kind: 'label', x: 800, y: 184, text: 'Volcanic Peak' },
  { id: 't-a3-label-lava-field', kind: 'label', x: 862, y: 262, text: 'Lava Field' },
  { id: 't-a3-label-lava-channel', kind: 'label', x: 652, y: 468, text: 'Lava Channel', rotation: 75 },
  { id: 't-a3-label-floating-ruins', kind: 'label', x: 52, y: 262, text: 'Floating Ruins' },
];

// ---------------------------------------------------------------------------
// Insets
// ---------------------------------------------------------------------------

const INSETS: MapInsetBox[] = [
  {
    id: 'in-a3-imp-pocket',
    title: 'Xantezza’s Pocket Realm',
    subtitle: 'Through a stolen ruby by the coastal imp shrine',
    x: 24,
    y: 552,
    width: 240,
    height: 124,
    anchorX: 92,
    anchorY: 214,
    zoneId: 'z-a3-imp-pocket-realm',
  },
  {
    id: 'in-a3-academy',
    title: 'The Academy of the Seven',
    subtitle: 'Beyond the Lunar Gate',
    x: 520,
    y: 545,
    width: 265,
    height: 130,
    anchorX: 748,
    anchorY: 318,
    zoneId: 'z-a3-academy-halls',
  },
  {
    id: 'in-a3-arena',
    title: 'Arena of the One',
    subtitle: 'Deep within the Academy — no return',
    x: 800,
    y: 545,
    width: 176,
    height: 130,
    zoneId: 'z-a3-arena-of-the-one',
  },
];

// ---------------------------------------------------------------------------
// Zones
// ---------------------------------------------------------------------------

const ZONES: MapZone[] = [
  {
    id: 'z-a3-western-shores',
    name: 'Western Shores & Temple of Rhalic',
    shortName: 'Western Shores',
    regionId: 'nameless-isle-coast',
    level: { min: 16, max: 16 },
    tier: 'tier-1',
    polygon: closedShape([
      [92, 348], [140, 338], [196, 344], [246, 336], [298, 350], [312, 392], [304, 430],
      [312, 466], [290, 496], [236, 490], [182, 500], [128, 494], [96, 466], [86, 420],
    ]),
    labelX: 200,
    labelY: 484,
    summary:
      'Where the Lady Vengeance drops anchor: a sandy southwestern beach, a ruined human temple inland and the roads that fan out across the island.',
    warning: 'Several factions are already fighting at the temple ruins. Expect a hard Level 16 fight within minutes of landing.',
  },
  {
    id: 'z-a3-duna-amadia',
    name: 'Temples of Duna & Amadia',
    shortName: 'Duna & Amadia',
    regionId: 'temples-of-the-seven',
    level: { min: 16, max: 17 },
    tier: 'tier-2',
    polygon: closedShape([
      [104, 210], [150, 196], [206, 204], [256, 194], [300, 210], [306, 252], [296, 290],
      [304, 324], [250, 330], [196, 322], [140, 330], [94, 324], [86, 270],
    ]),
    labelX: 200,
    labelY: 210,
    summary:
      'Elevated western ruins: a dwarven sanctuary kept by a silent watcher, and a temple of floating platforms above the sea cliffs.',
    warning: 'The floating temple is all narrow platforms. Bring jump and teleport skills before you climb up.',
  },
  {
    id: 'z-a3-elven-temple',
    name: 'Elven Temple of Tir-Cendelius',
    shortName: 'Elven Temple',
    regionId: 'temples-of-the-seven',
    level: { min: 16, max: 17 },
    tier: 'tier-2',
    polygon: closedShape([
      [318, 204], [366, 196], [420, 204], [480, 194], [540, 202], [586, 210], [596, 256], [588, 300],
      [582, 336], [520, 340], [462, 332], [404, 340], [340, 334], [314, 300], [322, 252],
    ]),
    labelX: 500,
    labelY: 326,
    summary:
      'A terraced elven temple wrapped around a sacred grove at the heart of the island. Old grudges come to a head on its upper terrace.',
  },
  {
    id: 'z-a3-lizard-temple',
    name: 'Temple of Zorl-Stissa & Lava Ridge',
    shortName: 'Zorl-Stissa',
    regionId: 'temples-of-the-seven',
    level: { min: 16, max: 17 },
    tier: 'tier-3',
    polygon: closedShape([
      [328, 352], [380, 348], [436, 356], [494, 348], [552, 356], [590, 372], [594, 420], [588, 462],
      [576, 494], [520, 500], [460, 494], [400, 502], [344, 496], [326, 458], [320, 404],
    ]),
    labelX: 452,
    labelY: 492,
    summary:
      'A lizard temple on the volcanic ridge south of the island’s heart, with a faction camp beside it and a small cave in the rocks.',
    warning: 'Talk to everyone in the camp before starting trouble — several companion quests run through it.',
  },
  {
    id: 'z-a3-imp-pocket-realm',
    name: 'Xantezza’s Imp Pocket Realm',
    shortName: 'Imp Realm',
    regionId: 'temples-of-the-seven',
    level: { min: 16, max: 17 },
    tier: 'tier-3',
    polygon: closedShape([
      [40, 598], [90, 582], [160, 578], [226, 586], [250, 610],
      [238, 640], [176, 652], [100, 652], [50, 640],
    ]),
    labelX: 144,
    labelY: 668,
    summary: 'A timed puzzle dimension reached through a stolen gem. Read every lever and valve before you touch it.',
    warning: 'One of the controls in here ends the run instantly. Save before you go in.',
    inset: true,
  },
  {
    id: 'z-a3-drowned-temple',
    name: 'Flooded Temple & Shadow Terrace',
    shortName: 'Flooded Temple',
    regionId: 'black-ring-camp',
    level: { min: 17, max: 17 },
    tier: 'tier-4',
    polygon: closedShape([
      [128, 162], [146, 128], [196, 96], [256, 78], [310, 70], [348, 80], [356, 118],
      [350, 150], [356, 184], [300, 190], [246, 182], [196, 190], [148, 184],
    ]),
    labelX: 190,
    labelY: 178,
    summary:
      'The northwestern coast: a temple of Vrogir half-drowned by cultists below a waterfall, sea caves in the cliffs and a quiet terrace where a rival camp makes its case.',
    warning: 'Level 17 cultist casters fight here on electrified water. Do not arrive under Level 17.',
  },
  {
    id: 'z-a3-sallow-cavern',
    name: 'Hidden Northern Cavern',
    shortName: 'Northern Cavern',
    regionId: 'sallow-mans-camp',
    level: { min: 17, max: 17 },
    tier: 'tier-5',
    polygon: closedShape([
      [384, 76], [436, 68], [500, 64], [552, 70], [590, 84], [600, 124], [588, 164],
      [548, 184], [496, 178], [440, 188], [396, 180], [378, 148], [382, 108],
    ]),
    labelX: 480,
    labelY: 172,
    summary:
      'Northern cliffs that hide more than they show. A troll watches the approach, and the way in cannot be seen with the naked eye.',
    warning: 'One of the deadliest faction fights on the island can break out here. Save before every conversation.',
  },
  {
    id: 'z-a3-lunar-gate',
    name: 'Lunar Gate & Volcanic Peak',
    shortName: 'Lunar Gate',
    regionId: 'the-academy',
    level: { min: 17, max: 17 },
    tier: 'tier-5',
    polygon: closedShape([
      [614, 84], [672, 82], [736, 98], [800, 112], [846, 140], [882, 186], [904, 244],
      [916, 316], [900, 384], [870, 436], [818, 470], [754, 486], [690, 480], [640, 486],
      [626, 450], [636, 396], [614, 350], [610, 290], [618, 230], [606, 160],
    ]),
    labelX: 790,
    labelY: 456,
    summary: 'The smoking eastern peak: a crater rim, open lava fields and the sealed Lunar Gate into the Academy.',
    warning:
      'Entering the Academy — by either way in — settles the island’s faction war and closes several outer-island quests.',
  },
  {
    id: 'z-a3-academy-halls',
    name: 'The Academy of the Seven',
    shortName: 'Academy',
    regionId: 'the-academy',
    level: { min: 17, max: 18 },
    tier: 'tier-6',
    polygon: closedShape([
      [536, 590], [580, 572], [660, 566], [740, 572], [772, 596],
      [764, 634], [700, 650], [610, 652], [548, 638],
    ]),
    labelX: 652,
    labelY: 666,
    summary: 'Halls of the old school behind the Lunar Gate: spirit teachers, a library of puzzles and a locked trial chamber.',
    warning: 'Once you are inside, the outer-island faction quests are settled for good.',
    inset: true,
  },
  {
    id: 'z-a3-arena-of-the-one',
    name: 'Arena of the One',
    shortName: 'Arena',
    regionId: 'arena-of-the-one',
    level: { min: 18, max: 18 },
    tier: 'tier-7',
    polygon: closedShape([
      [818, 610], [838, 578], [888, 566], [938, 578], [958, 610], [938, 642], [888, 652], [838, 642],
    ]),
    labelX: 888,
    labelY: 666,
    summary: 'The final contest of Act III, fought for the right to ascend.',
    warning: 'Entering ends Act III and locks the Nameless Isle permanently. Finish everything else first.',
    inset: true,
  },
];

// ---------------------------------------------------------------------------
// Waypoints
// ---------------------------------------------------------------------------

const WAYPOINTS: MapWaypoint[] = [
  { id: 'wp-a3-beach', name: 'Nameless Isle — Beach', zoneId: 'z-a3-western-shores', x: 150, y: 470, level: 16, note: 'First waypoint after coming ashore.' },
  { id: 'wp-a3-temple-of-rhalic', name: 'Temple of Rhalic', zoneId: 'z-a3-western-shores', x: 262, y: 372, level: 16 },
  { id: 'wp-a3-temple-of-duna', name: 'Temple of Duna', zoneId: 'z-a3-duna-amadia', x: 270, y: 268, level: 16 },
  { id: 'wp-a3-temple-of-amadia', name: 'Temple of Amadia', zoneId: 'z-a3-duna-amadia', x: 160, y: 306, level: 16, note: 'Reaching the floating temple itself takes some climbing.' },
  { id: 'wp-a3-temple-of-tir-cendelius', name: 'Temple of Tir-Cendelius', zoneId: 'z-a3-elven-temple', x: 400, y: 300, level: 16 },
  { id: 'wp-a3-temple-of-zorl-stissa', name: 'Temple of Zorl-Stissa', zoneId: 'z-a3-lizard-temple', x: 380, y: 456, level: 16 },
  { id: 'wp-a3-temple-of-vrogir', name: 'Temple of Vrogir', zoneId: 'z-a3-drowned-temple', x: 256, y: 152, level: 17 },
  { id: 'wp-a3-lunar-shrine', name: 'Lunar Shrine', zoneId: 'z-a3-lunar-gate', x: 700, y: 245, level: 17 },
  { id: 'wp-a3-academy-entrance', name: 'The Academy — Entrance', zoneId: 'z-a3-lunar-gate', x: 712, y: 318, level: 17, note: 'At the Lunar Gate; only useful once the way in is open.' },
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

const ACT3_STEPS = new Map(ACT3_TACTICIAN_GUIDE.steps.map((step) => [step.id, step]));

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
  const step = ACT3_STEPS.get(stepId);
  if (!step) {
    throw new Error(`Act III map references unknown Tactician step "${stepId}"`);
  }
  return {
    id: `mk-a3-${step.id.replace(/^ts-a3-/, '')}`,
    act: 'act3',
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
    entryIds: [...step.relatedEntryIds],
    summary: step.summary,
    ...(step.hint !== undefined ? { hint: step.hint } : {}),
    ...(pin.sourceMaster ? { sourceMaster: true } : {}),
    ...(pin.relicSet ? { relicSet: pin.relicSet } : {}),
    ...(pin.underground ? { underground: true } : {}),
    ...(pin.insetId ? { insetId: pin.insetId } : {}),
  };
}

const IMP_REALM = { zoneId: 'z-a3-imp-pocket-realm', insetId: 'in-a3-imp-pocket' } as const;
const ACADEMY = { zoneId: 'z-a3-academy-halls', insetId: 'in-a3-academy' } as const;
const ARENA = { zoneId: 'z-a3-arena-of-the-one', insetId: 'in-a3-arena' } as const;

const STEP_MARKERS: MapMarker[] = [
  stepMarker('ts-a3-landing-skirmish', { zoneId: 'z-a3-western-shores', x: 232, y: 398 }),
  stepMarker('ts-a3-level16-shopping', { zoneId: 'z-a3-western-shores', x: 114, y: 440 }),
  stepMarker('ts-a3-familiar-face', { zoneId: 'z-a3-western-shores', x: 282, y: 432 }),
  stepMarker('ts-a3-seven-altars', { zoneId: 'z-a3-duna-amadia', x: 186, y: 262 }),
  stepMarker('ts-a3-elven-temple-standoff', { zoneId: 'z-a3-elven-temple', x: 452, y: 250 }),
  stepMarker('ts-a3-temple-of-duna', { zoneId: 'z-a3-duna-amadia', x: 240, y: 236 }),
  stepMarker('ts-a3-temple-of-amadia', { zoneId: 'z-a3-duna-amadia', x: 120, y: 300 }),
  stepMarker('ts-a3-temple-of-zorl-stissa', { zoneId: 'z-a3-lizard-temple', x: 440, y: 418, kind: 'hub' }),
  stepMarker('ts-a3-imp-pocket-realm', { ...IMP_REALM, x: 96, y: 614 }),
  stepMarker('ts-a3-drowned-temple', { zoneId: 'z-a3-drowned-temple', x: 210, y: 120 }),
  stepMarker('ts-a3-sallow-man-cavern', { zoneId: 'z-a3-sallow-cavern', x: 468, y: 112, underground: true }),
  stepMarker('ts-a3-faction-bounties', { zoneId: 'z-a3-sallow-cavern', x: 540, y: 142 }),
  stepMarker('ts-a3-mother-tree', { zoneId: 'z-a3-drowned-temple', x: 322, y: 160 }),
  stepMarker('ts-a3-island-secrets', { zoneId: 'z-a3-western-shores', x: 118, y: 392 }),
  stepMarker('ts-a3-lunar-gate', { zoneId: 'z-a3-lunar-gate', x: 748, y: 292 }),
  stepMarker('ts-a3-academy-lessons', { ...ACADEMY, x: 574, y: 610, kind: 'hub' }),
  stepMarker('ts-a3-proving-ground', { ...ACADEMY, x: 650, y: 598, relicSet: 'swornbreaker' }),
  stepMarker('ts-a3-before-the-arena', { ...ACADEMY, x: 726, y: 614 }),
  stepMarker('ts-a3-arena-of-the-one', { ...ARENA, x: 888, y: 610 }),
];

/** Curated landmarks that no Tactician step fronts directly. */
const LANDMARK_MARKERS: MapMarker[] = [
  {
    id: 'mk-a3-rhalic-altar-remains',
    act: 'act3',
    zoneId: 'z-a3-western-shores',
    kind: 'quest',
    title: 'Remains by the Altar of Rhalic',
    subtitle: 'Temple of Rhalic — Altar Grounds',
    x: 205,
    y: 362,
    level: { min: 16, max: 16 },
    danger: 'low',
    priority: 'optional',
    entryIds: ['u-a3-paladin-searles-arm', 'sk-a3-corpse-eater-skills'],
    summary: 'Grisly remains near the human altar are worth a closer look once the fighting around the temple dies down.',
    hint: 'An Elf, or anyone wearing an elven face, can learn something new from what is left here.',
  },
  {
    id: 'mk-a3-murky-sea-cave',
    act: 'act3',
    zoneId: 'z-a3-drowned-temple',
    kind: 'fight',
    title: 'Murky Sea Cave',
    subtitle: 'Northwestern Coast — Cliffside Cave',
    x: 290,
    y: 86,
    level: { min: 16, max: 17 },
    danger: 'high',
    priority: 'optional',
    entryIds: ['u-a3-eternal-stormblade', 'col-a3-eternal-artefacts'],
    coordinates: 'X:247, Y:966',
    summary: 'A cave in the northern sea cliffs guarded by ancient sentinels. A rare blade rests inside.',
    hint: 'Bring Wits and jump skills, and check the chest near the sentinels for a crafting relic too.',
    underground: true,
  },
  {
    id: 'mk-a3-dragon-carving',
    act: 'act3',
    zoneId: 'z-a3-lizard-temple',
    kind: 'quest',
    title: 'Dragon Carving in the Volcanic Cave',
    subtitle: 'Temple of Zorl-Stissa — Nearby Cave',
    x: 526,
    y: 462,
    level: { min: 16, max: 17 },
    danger: 'moderate',
    priority: 'recommended',
    entryIds: ['u-a3-devourers-eminence', 'q-a3-a-hunger-from-beyond-act3'],
    coordinates: 'X:180, Y:688',
    summary:
      'A Relics of Rivellon trail continues in a small volcanic cave near the lizard temple. Missing this piece breaks the set later on.',
    hint: 'Read the ancient inscription beneath the carved jaws. A Flame Rune is the key, and a fallen cultist nearby carries one.',
    relicSet: 'devourer-set',
    underground: true,
  },
  {
    id: 'mk-a3-cavern-war-room',
    act: 'act3',
    zoneId: 'z-a3-sallow-cavern',
    kind: 'quest',
    title: 'Sealed Chamber Deep in the Cavern',
    subtitle: 'Hidden Northern Cavern — Inner Chamber',
    x: 414,
    y: 88,
    level: { min: 17, max: 17 },
    danger: 'high',
    priority: 'recommended',
    entryIds: ['u-a3-haft-of-the-swornbreaker', 'q-a3-the-key-to-freedom'],
    summary:
      'A sealed chamber deep inside the hidden cavern holds part of a legendary weapon. Claim it before you enter the Academy.',
    hint: 'A second illusory wall hides it. Whatever revealed the cavern entrance works here too.',
    relicSet: 'swornbreaker',
    underground: true,
  },
  {
    id: 'mk-a3-buried-hatch',
    act: 'act3',
    zoneId: 'z-a3-lunar-gate',
    kind: 'quest',
    title: 'Buried Hatch Beyond the Lava Field',
    subtitle: 'Volcanic Peak — Northeastern Lava Field',
    x: 858,
    y: 196,
    level: { min: 17, max: 17 },
    danger: 'moderate',
    priority: 'optional',
    entryIds: ['sec-a3-secret-rear-academy-entrance', 'ach-a3-serious-academic'],
    coordinates: 'X:378, Y:693',
    summary:
      'Stepping stones across a lava field on the far side of the peak lead to a second way into the Academy. Using it has the same consequences as the main gate.',
    hint: 'Jump skills, 18+ Wits and a shovel. Save before you climb down.',
  },
  {
    id: 'mk-a3-altar-of-xantezza',
    act: 'act3',
    zoneId: 'z-a3-imp-pocket-realm',
    kind: 'quest',
    title: 'Altar of Xantezza',
    subtitle: 'Imp Pocket Realm — Inner Sanctum',
    x: 196,
    y: 614,
    level: { min: 16, max: 17 },
    danger: 'moderate',
    priority: 'optional',
    entryIds: ['ach-a3-the-seven-altars', 'col-a3-seven-altars-prayers'],
    summary:
      'One of the seven altars is not on the island at all but inside the pocket realm, and it is the one most often missed.',
    hint: 'Save before you pray here, and read the altar’s offer carefully before you accept it.',
    insetId: 'in-a3-imp-pocket',
  },
];

export const ACT3_MAP: ActMapData = {
  act: 'act3',
  status: 'complete',
  title: 'Act III — The Nameless Isle',
  subtitle: 'Temples of the Seven, the Hidden Cavern, the Flooded Temple, the Lunar Gate & the Academy',
  description:
    'The Nameless Isle charted from the southwestern landing beach to the volcanic eastern peak, with the imp pocket realm, the Academy halls and the Arena drawn as insets. Every Tactician walkthrough step has a pin, and zone colours track enemy level from Level 16 on the shore to Level 18 in the Arena.',
  levelRange: { ...ACT3_TACTICIAN_GUIDE.levelRange },
  viewBox: { width: 1000, height: 700 },
  terrain: TERRAIN,
  insets: INSETS,
  zones: ZONES,
  waypoints: WAYPOINTS,
  markers: [...STEP_MARKERS, ...LANDMARK_MARKERS],
};
