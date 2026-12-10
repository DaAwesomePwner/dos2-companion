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
import { ACT2_TACTICIAN_GUIDE } from '../tactician/walkthrough/act2';

/*
 * Act II — Reaper’s Coast cartography (viewBox 1000 × 700, North = top).
 *
 * Layout follows the in-game chart: Bloodmoon Island across the Deathfog strait in the far
 * northwest, Cloisterwood below it, the Sawmill hills to the north-northeast, the Paradise Downs
 * plateau in the east-northeast, Driftwood and its fields in the south-centre, Reaper’s Bluffs
 * on the southwestern peninsula, Stonegarden east of the river and the Blackpits on the
 * southeastern coast. The Lady Vengeance and the Undertavern are drawn as inset frames.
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

// ---------------------------------------------------------------------------
// Outlines
// ---------------------------------------------------------------------------

const MAINLAND: Point[] = [
  [100, 200], [150, 190], [230, 192], [300, 186], [370, 188], [440, 184],
  [480, 165], [505, 118], [545, 82], [615, 70], [690, 76], [735, 108],
  [760, 138], [820, 146], [890, 150], [945, 170], [962, 240], [952, 320],
  [965, 400], [948, 480], [955, 545], [928, 592], [870, 604], [800, 594],
  [740, 580], [680, 568], [620, 566], [560, 572], [510, 580], [482, 606],
  [440, 618], [385, 616], [345, 604], [318, 586], [290, 562], [266, 556],
  [252, 580], [210, 596], [165, 606], [145, 632], [110, 644], [82, 620],
  [70, 570], [74, 510], [62, 450], [80, 390], [66, 320], [82, 250],
];

const BLOODMOON_ISLAND: Point[] = [
  [152, 98], [192, 48], [270, 30], [355, 34], [412, 64], [425, 112],
  [398, 156], [322, 166], [240, 164], [172, 145],
];

const RIVER: Point[] = [
  [466, 182], [478, 214], [490, 248], [506, 290], [518, 335],
  [523, 385], [520, 430], [512, 480], [508, 530], [505, 578],
];

// ---------------------------------------------------------------------------
// Terrain
// ---------------------------------------------------------------------------

const TERRAIN: MapTerrainFeature[] = [
  { id: 't-a2-mainland', kind: 'landmass', d: closedShape(MAINLAND) },
  { id: 't-a2-bloodmoon-island', kind: 'island', d: closedShape(BLOODMOON_ISLAND) },
  { id: 't-a2-bluffs-sea-stacks', kind: 'island', d: `${islet(44, 598, 9, 6)} ${islet(58, 652, 6, 4)}` },
  { id: 't-a2-eastern-skerries', kind: 'island', d: `${islet(980, 470, 7, 5)} ${islet(972, 588, 8, 5)}` },
  {
    id: 't-a2-deathfog-strait',
    kind: 'water-detail',
    d: openLine([[118, 186], [200, 180], [290, 176], [370, 180], [452, 176]]),
  },
  {
    id: 't-a2-southern-sea-waves',
    kind: 'water-detail',
    d: waves([[600, 640], [720, 630], [810, 655], [900, 628], [700, 690], [420, 660], [80, 680]]),
  },
  {
    id: 't-a2-open-sea-waves',
    kind: 'water-detail',
    d: waves([[20, 300], [24, 420], [470, 60], [440, 120], [780, 40], [880, 100], [966, 350], [960, 640]]),
  },
  { id: 't-a2-river', kind: 'river', d: openLine(RIVER) },
  {
    id: 't-a2-road-beach-driftwood',
    kind: 'road',
    d: openLine([[415, 598], [415, 560], [418, 530], [425, 500], [432, 470]]),
  },
  {
    id: 't-a2-road-driftwood-north',
    kind: 'road',
    d: openLine([[432, 470], [420, 430], [405, 390], [400, 352], [390, 310], [370, 280], [335, 240]]),
  },
  {
    id: 't-a2-road-west-bluffs',
    kind: 'road',
    d: openLine([[360, 472], [320, 470], [280, 488], [240, 505], [205, 530], [185, 556]]),
  },
  {
    id: 't-a2-road-east-stonegarden-blackpits',
    kind: 'road',
    d: openLine([
      [470, 465], [495, 440], [521, 420], [548, 430], [590, 442], [650, 432],
      [700, 412], [740, 398], [790, 410], [835, 420], [880, 432],
    ]),
  },
  {
    id: 't-a2-road-stonegarden-sawmill',
    kind: 'road',
    d: openLine([[600, 380], [605, 330], [615, 280], [620, 230], [625, 180]]),
  },
  {
    id: 't-a2-road-sawmill-paradise',
    kind: 'road',
    d: openLine([[660, 190], [715, 205], [765, 225], [800, 250]]),
  },
  {
    id: 't-a2-road-cloisterwood-east',
    kind: 'road',
    d: openLine([[335, 240], [380, 240], [430, 236], [480, 220], [530, 205], [575, 190]]),
  },
  {
    id: 't-a2-road-cloisterwood-west',
    kind: 'road',
    d: openLine([[335, 240], [280, 252], [230, 262], [180, 240], [150, 216]]),
  },
  {
    id: 't-a2-road-blackpits-mines',
    kind: 'road',
    d: openLine([[835, 420], [850, 460], [860, 500], [870, 522]]),
  },
  {
    id: 't-a2-road-to-strait',
    kind: 'road',
    d: openLine([[335, 240], [312, 218], [302, 196]]),
  },
  { id: 't-a2-bridge-raised-drawbridge', kind: 'bridge', d: 'M 509 417 L 533 423' },
  { id: 't-a2-bridge-southern-troll', kind: 'bridge', d: 'M 502 320 L 527 315' },
  { id: 't-a2-bridge-northern-troll', kind: 'bridge', d: 'M 467 223 L 492 216' },
  { id: 't-a2-bridge-broken', kind: 'bridge', d: 'M 298 166 L 300 175 M 303 182 L 305 192' },
  {
    id: 't-a2-cliff-northwest',
    kind: 'cliff',
    d: openLine([[106, 248], [116, 224], [134, 206], [162, 198]]),
  },
  {
    id: 't-a2-cliff-bluffs-west',
    kind: 'cliff',
    d: openLine([[86, 470], [80, 520], [80, 570], [90, 612]]),
  },
  {
    id: 't-a2-cliff-paradise-escarpment',
    kind: 'cliff',
    d: openLine([[724, 176], [716, 230], [716, 290], [730, 345]]),
  },
  {
    id: 't-a2-cliff-blackpits-mine-rim',
    kind: 'cliff',
    d: openLine([[852, 524], [872, 536], [898, 530], [912, 512]]),
  },
  {
    id: 't-a2-forest-cloisterwood',
    kind: 'forest',
    d: trees([
      [150, 262], [168, 280], [196, 292], [214, 230], [252, 220], [270, 238],
      [290, 214], [360, 262], [372, 214], [402, 232], [418, 270], [460, 282],
      [130, 238], [252, 288], [200, 210],
    ]),
  },
  {
    id: 't-a2-forest-sawmill-hills',
    kind: 'forest',
    d: trees([[548, 120], [566, 168], [600, 112], [680, 128], [690, 176], [656, 218], [548, 220]]),
  },
  {
    id: 't-a2-forest-bloodmoon',
    kind: 'forest',
    d: trees([[180, 122], [232, 64], [258, 140], [336, 64], [392, 132], [404, 90]]),
  },
  {
    id: 't-a2-forest-highlands',
    kind: 'forest',
    d: trees([[560, 270], [590, 300], [650, 280], [680, 320], [700, 262], [545, 330]]),
  },
  { id: 't-a2-label-title', kind: 'label', x: 650, y: 296, text: 'Reaper’s Coast', subtext: 'Mainland of Rivellon' },
  { id: 't-a2-label-southern-sea', kind: 'label', x: 820, y: 662, text: 'Southern Sea' },
  { id: 't-a2-label-western-sea', kind: 'label', x: 30, y: 380, text: 'Western Sea', rotation: -90 },
  { id: 't-a2-label-eastern-sea', kind: 'label', x: 982, y: 300, text: 'Eastern Sea', rotation: 90 },
  { id: 't-a2-label-strait', kind: 'label', x: 214, y: 182, text: 'Deathfog Strait' },
  { id: 't-a2-label-river', kind: 'label', x: 536, y: 300, text: 'River', rotation: 74 },
  { id: 't-a2-label-southern-bay', kind: 'label', x: 300, y: 600, text: 'Southern Bay' },
];

// ---------------------------------------------------------------------------
// Insets
// ---------------------------------------------------------------------------

const INSETS: MapInsetBox[] = [
  {
    id: 'in-a2-lady-vengeance',
    title: 'Lady Vengeance',
    subtitle: 'Your ship, moored in the southern bay',
    x: 172,
    y: 612,
    width: 170,
    height: 76,
    anchorX: 300,
    anchorY: 592,
    zoneId: 'z-a2-lady-vengeance',
  },
  {
    id: 'in-a2-undertavern',
    title: 'The Undertavern',
    subtitle: 'Beneath Driftwood',
    x: 505,
    y: 612,
    width: 165,
    height: 72,
    anchorX: 452,
    anchorY: 508,
    zoneId: 'z-a2-undertavern',
  },
];

// ---------------------------------------------------------------------------
// Zones
// ---------------------------------------------------------------------------

const ZONES: MapZone[] = [
  {
    id: 'z-a2-lady-vengeance',
    name: 'Lady Vengeance',
    shortName: 'Ship',
    regionId: 'lady-vengeance-act2',
    level: { min: 9, max: 9 },
    tier: 'tier-1',
    polygon: closedShape([[186, 650], [220, 642], [300, 642], [334, 656], [302, 672], [220, 676], [190, 666]]),
    labelX: 262,
    labelY: 684,
    summary:
      'Your mobile base: Magic Mirror respecs, crew vendors and a safe place to rest and plan between excursions.',
    inset: true,
  },
  {
    id: 'z-a2-landing-beach',
    name: 'Landing Beach & Wrecked Caravan',
    shortName: 'Beachhead',
    regionId: 'lady-vengeance-act2',
    level: { min: 9, max: 9 },
    tier: 'tier-1',
    polygon: closedShape([[345, 560], [380, 540], [430, 537], [470, 545], [478, 575], [455, 600], [405, 606], [360, 598]]),
    labelX: 398,
    labelY: 598,
    summary:
      'Where you come ashore. A stretch of sand and a road north to Driftwood, with one wrecked convoy on the way.',
  },
  {
    id: 'z-a2-driftwood',
    name: 'Driftwood Town',
    shortName: 'Driftwood',
    regionId: 'driftwood-town',
    level: { min: 9, max: 10 },
    tier: 'tier-2',
    polygon: closedShape([
      [340, 445], [380, 430], [440, 428], [478, 445], [482, 495],
      [470, 532], [425, 538], [378, 535], [345, 520], [334, 482],
    ]),
    labelX: 410,
    labelY: 437,
    summary:
      'The Magister-held port town: tavern, market, barracks, fisheries and docks. The hub for early Act II quests and vendors.',
  },
  {
    id: 'z-a2-undertavern',
    name: 'The Undertavern',
    shortName: 'Undertavern',
    regionId: 'driftwood-town',
    level: { min: 9, max: 11 },
    tier: 'tier-2',
    polygon: closedShape([[518, 652], [548, 640], [600, 638], [652, 646], [660, 664], [624, 678], [556, 680], [522, 670]]),
    labelX: 590,
    labelY: 681,
    summary: 'Driftwood’s criminal underworld beneath the town: smugglers, unusual offers and a fighting arena.',
    inset: true,
  },
  {
    id: 'z-a2-driftwood-fields',
    name: 'Driftwood Fields & Meadows',
    shortName: 'Driftwood Fields',
    regionId: 'driftwood-fields-west',
    level: { min: 10, max: 11 },
    tier: 'tier-3',
    polygon: closedShape([
      [245, 350], [285, 305], [360, 293], [440, 295], [500, 312], [517, 360],
      [516, 420], [500, 445], [480, 446], [440, 428], [380, 430], [338, 446],
      [332, 500], [298, 528], [266, 512], [252, 470],
    ]),
    labelX: 318,
    labelY: 330,
    summary:
      'Farmland and meadows ringing Driftwood: Pet Pal quests, a witch’s cottage, roadside trouble and the raised drawbridge east of town.',
    warning: 'The four seasonal statues near the Fields waypoint start a Level 14 fight once solved — leave them for later.',
  },
  {
    id: 'z-a2-reapers-bluffs',
    name: 'Reaper’s Bluffs & Wreckers’ Cave',
    shortName: 'Reaper’s Bluffs',
    regionId: 'wrecker-cave',
    level: { min: 11, max: 12 },
    tier: 'tier-4',
    polygon: closedShape([
      [95, 470], [150, 458], [215, 465], [255, 490], [262, 530], [250, 570],
      [205, 590], [160, 600], [140, 626], [108, 634], [86, 610], [80, 560], [82, 510],
    ]),
    labelX: 158,
    labelY: 476,
    summary:
      'Windswept southwestern cliffs above a long sea cave full of Voidwoken, with an ancient altar on the heights and a fog-shrouded wreck offshore.',
    warning: 'Wreckers’ Cave ends in one of the hardest early fights of the act — arrive at Level 11–12 with full consumables.',
  },
  {
    id: 'z-a2-stonegarden',
    name: 'Stonegarden Graveyard & Mansion',
    shortName: 'Stonegarden',
    regionId: 'stonegarden',
    level: { min: 11, max: 13 },
    tier: 'tier-4',
    polygon: closedShape([
      [530, 380], [590, 362], [660, 365], [718, 385], [725, 440],
      [712, 500], [660, 524], [590, 522], [540, 505], [526, 450],
    ]),
    labelX: 628,
    labelY: 512,
    summary: 'A sprawling graveyard of crypts, ghosts and buried treasure, overlooked by a noble’s mansion on the hill.',
    warning: 'The four hero sarcophagi wake Level 13–14 guardians, and the later return to the mansion is a Level 14–15 fight.',
  },
  {
    id: 'z-a2-cloisterwood',
    name: 'Cloisterwood',
    shortName: 'Cloisterwood',
    regionId: 'cloisterwood',
    level: { min: 12, max: 13 },
    tier: 'tier-5',
    polygon: closedShape([
      [122, 222], [180, 202], [270, 204], [350, 198], [440, 198], [482, 214],
      [502, 250], [498, 292], [440, 290], [360, 288], [285, 300], [240, 322],
      [180, 320], [130, 300], [112, 260],
    ]),
    labelX: 262,
    labelY: 312,
    summary:
      'Thick woods north of Driftwood that link every later region: an elven camp, traders, ruins, a demon hunter’s cabin and the troll bridges.',
    warning:
      'A Level 15 fire boss camps on the northwestern cliffs, and the northern troll bridge is far above the rest of Act II.',
  },
  {
    id: 'z-a2-blackpits',
    name: 'The Blackpits',
    shortName: 'Blackpits',
    regionId: 'blackpits',
    level: { min: 13, max: 14 },
    tier: 'tier-5',
    polygon: closedShape([
      [738, 372], [800, 360], [870, 365], [925, 385], [935, 450], [928, 520],
      [900, 560], [840, 570], [770, 560], [735, 520], [728, 450],
    ]),
    labelX: 840,
    labelY: 476,
    summary: 'Oil-soaked fields, a burning village, Paladin-held docks and an ancient mine on the southeastern coast.',
    warning:
      'The oil-field tower rescue and the Ancient Temple at the bottom of the mines are among the deadliest fights in Act II (Level 13–15).',
  },
  {
    id: 'z-a2-sawmill',
    name: 'Lone Wolf Sawmill',
    shortName: 'Sawmill',
    regionId: 'paradise-downs-sawmill',
    level: { min: 13, max: 14 },
    tier: 'tier-5',
    polygon: closedShape([[530, 130], [580, 100], [650, 92], [708, 110], [715, 170], [700, 225], [640, 236], [570, 232], [528, 200]]),
    labelX: 652,
    labelY: 118,
    summary: 'A fortified mercenary compound in the northern hills. You can get inside peacefully and pick when the fighting starts.',
  },
  {
    id: 'z-a2-paradise-downs',
    name: 'Paradise Downs',
    shortName: 'Paradise Downs',
    regionId: 'paradise-downs-sawmill',
    level: { min: 14, max: 15 },
    tier: 'tier-6',
    polygon: closedShape([
      [725, 180], [790, 162], [870, 166], [925, 185], [932, 260],
      [920, 330], [860, 352], [780, 350], [728, 320], [718, 250],
    ]),
    labelX: 830,
    labelY: 322,
    summary: 'A high eastern plateau of corrupted farmland, ruined farmhouses and Decay-heavy undead.',
    warning: 'A Level 15 boss holds the northeastern corner of the plateau.',
  },
  {
    id: 'z-a2-bloodmoon-island',
    name: 'Bloodmoon Island',
    shortName: 'Bloodmoon',
    regionId: 'bloodmoon-island',
    level: { min: 15, max: 16 },
    tier: 'tier-7',
    polygon: closedShape([
      [165, 100], [203, 58], [270, 42], [350, 45], [402, 72],
      [412, 113], [388, 148], [320, 156], [242, 154], [182, 136],
    ]),
    labelX: 286,
    labelY: 62,
    summary: 'A shadowed island across the Deathfog strait and the last region of Reaper’s Coast.',
    warning: 'Even the crossing is hazardous. Do not set foot here below Level 15.',
  },
];

// ---------------------------------------------------------------------------
// Waypoints
// ---------------------------------------------------------------------------

const WAYPOINTS: MapWaypoint[] = [
  { id: 'wp-a2-beachhead', name: 'Reaper’s Coast — Beachhead', zoneId: 'z-a2-landing-beach', x: 440, y: 556, level: 9, note: 'First waypoint after coming ashore.' },
  { id: 'wp-a2-driftwood-square', name: 'Driftwood — Square', zoneId: 'z-a2-driftwood', x: 440, y: 455, level: 9 },
  { id: 'wp-a2-driftwood-fields', name: 'Driftwood — Fields', zoneId: 'z-a2-driftwood-fields', x: 400, y: 350, level: 10 },
  { id: 'wp-a2-reapers-bluffs', name: 'Reaper’s Bluffs', zoneId: 'z-a2-reapers-bluffs', x: 230, y: 512, level: 11 },
  { id: 'wp-a2-wreckers-cave', name: 'Wreckers’ Cave', zoneId: 'z-a2-reapers-bluffs', x: 190, y: 576, level: 11, note: 'Inside the cave; unlocks once you reach it.' },
  { id: 'wp-a2-stonegarden', name: 'Stonegarden', zoneId: 'z-a2-stonegarden', x: 548, y: 440, level: 12 },
  { id: 'wp-a2-cloisterwood', name: 'Cloisterwood', zoneId: 'z-a2-cloisterwood', x: 290, y: 250, level: 12 },
  { id: 'wp-a2-elven-camp', name: 'Elven Camp / Sawmill Approach', zoneId: 'z-a2-cloisterwood', x: 455, y: 225, level: 13 },
  { id: 'wp-a2-paladin-bridgehead', name: 'Paladin Bridgehead', zoneId: 'z-a2-blackpits', x: 742, y: 386, level: 13 },
  { id: 'wp-a2-blackpits', name: 'Blackpits', zoneId: 'z-a2-blackpits', x: 830, y: 410, level: 13 },
  { id: 'wp-a2-blackpits-mines', name: 'Blackpits — Mines', zoneId: 'z-a2-blackpits', x: 848, y: 532, level: 14 },
  { id: 'wp-a2-paradise-downs', name: 'Paradise Downs', zoneId: 'z-a2-paradise-downs', x: 760, y: 230, level: 14 },
  { id: 'wp-a2-bloodmoon-island', name: 'Bloodmoon Island', zoneId: 'z-a2-bloodmoon-island', x: 250, y: 128, level: 15 },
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

const ACT2_STEPS = new Map(ACT2_TACTICIAN_GUIDE.steps.map((step) => [step.id, step]));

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
  const step = ACT2_STEPS.get(stepId);
  if (!step) {
    throw new Error(`Act II map references unknown Tactician step "${stepId}"`);
  }
  return {
    id: `mk-a2-${step.id.replace(/^ts-a2-/, '')}`,
    act: 'act2',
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

const SHIP = { zoneId: 'z-a2-lady-vengeance', insetId: 'in-a2-lady-vengeance' } as const;
const UNDERTAVERN = { zoneId: 'z-a2-undertavern', insetId: 'in-a2-undertavern' } as const;

const STEP_MARKERS: MapMarker[] = [
  stepMarker('ts-a2-lady-vengeance-setup', { ...SHIP, x: 232, y: 658 }),
  stepMarker('ts-a2-wrecked-caravan', { zoneId: 'z-a2-landing-beach', x: 415, y: 565 }),
  stepMarker('ts-a2-siva-gallows', { zoneId: 'z-a2-driftwood', x: 462, y: 472 }),
  stepMarker('ts-a2-spirit-vision-ritual', { zoneId: 'z-a2-driftwood', x: 360, y: 468 }),
  stepMarker('ts-a2-driftwood-town-quests', { zoneId: 'z-a2-driftwood', x: 428, y: 490, kind: 'hub' }),
  stepMarker('ts-a2-driftwood-vendors-crafting', { zoneId: 'z-a2-driftwood', x: 412, y: 516 }),
  stepMarker('ts-a2-undertavern', { ...UNDERTAVERN, x: 560, y: 660, kind: 'hub' }),
  stepMarker('ts-a2-driftwood-arena', { ...UNDERTAVERN, x: 622, y: 660 }),
  stepMarker('ts-a2-driftwood-fields', { zoneId: 'z-a2-driftwood-fields', x: 330, y: 376 }),
  stepMarker('ts-a2-eastern-bridge', { zoneId: 'z-a2-driftwood-fields', x: 498, y: 410 }),
  stepMarker('ts-a2-vulture-ritual', { zoneId: 'z-a2-reapers-bluffs', x: 200, y: 486, relicSet: 'vulture-set' }),
  stepMarker('ts-a2-wreckers-cave', { zoneId: 'z-a2-reapers-bluffs', x: 166, y: 545, underground: true }),
  stepMarker('ts-a2-wreckers-cave-boss', {
    zoneId: 'z-a2-reapers-bluffs',
    x: 132,
    y: 588,
    underground: true,
    sourceMaster: true,
  }),
  stepMarker('ts-a2-second-ritual', { zoneId: 'z-a2-driftwood', x: 385, y: 456 }),
  stepMarker('ts-a2-stonegarden-arrival', { zoneId: 'z-a2-stonegarden', x: 562, y: 472 }),
  stepMarker('ts-a2-stonegarden-mansion-visit', { zoneId: 'z-a2-stonegarden', x: 650, y: 394, sourceMaster: true }),
  stepMarker('ts-a2-stonegarden-graveyard-fights', { zoneId: 'z-a2-stonegarden', x: 612, y: 482 }),
  stepMarker('ts-a2-cloisterwood-camps', { zoneId: 'z-a2-cloisterwood', x: 438, y: 256, kind: 'hub' }),
  stepMarker('ts-a2-demon-hunter-cabin', { zoneId: 'z-a2-cloisterwood', x: 330, y: 220, sourceMaster: true }),
  stepMarker('ts-a2-cloisterwood-ruins-hannag', { zoneId: 'z-a2-cloisterwood', x: 228, y: 262, sourceMaster: true }),
  stepMarker('ts-a2-three-altars', { zoneId: 'z-a2-cloisterwood', x: 178, y: 240 }),
  stepMarker('ts-a2-heroes-rest', { zoneId: 'z-a2-stonegarden', x: 600, y: 438 }),
  stepMarker('ts-a2-contamination-fight', { zoneId: 'z-a2-cloisterwood', x: 398, y: 276, relicSet: 'contamination-set' }),
  stepMarker('ts-a2-paladin-bridgehead', { zoneId: 'z-a2-blackpits', x: 760, y: 414, kind: 'hub' }),
  stepMarker('ts-a2-blackpits-burning-house', { zoneId: 'z-a2-blackpits', x: 800, y: 452 }),
  stepMarker('ts-a2-blackpits-tower', { zoneId: 'z-a2-blackpits', x: 868, y: 420 }),
  stepMarker('ts-a2-sawmill', { zoneId: 'z-a2-sawmill', x: 622, y: 152, sourceMaster: true }),
  stepMarker('ts-a2-sawmill-undead-bounty', { zoneId: 'z-a2-sawmill', x: 576, y: 196 }),
  stepMarker('ts-a2-seasonal-trial', { zoneId: 'z-a2-driftwood-fields', x: 456, y: 346 }),
  stepMarker('ts-a2-blackpits-ancient-temple', {
    zoneId: 'z-a2-blackpits',
    x: 884,
    y: 502,
    underground: true,
    relicSet: 'swornbreaker',
  }),
  stepMarker('ts-a2-stonegarden-mansion-showdown', { zoneId: 'z-a2-stonegarden', x: 682, y: 414 }),
  stepMarker('ts-a2-paradise-downs', { zoneId: 'z-a2-paradise-downs', x: 792, y: 272, sourceMaster: true }),
  stepMarker('ts-a2-paradise-downs-boss', { zoneId: 'z-a2-paradise-downs', x: 896, y: 202 }),
  stepMarker('ts-a2-river-bridge-troll', { zoneId: 'z-a2-driftwood-fields', x: 488, y: 324 }),
  stepMarker('ts-a2-cloisterwood-cliff-witch', { zoneId: 'z-a2-cloisterwood', x: 152, y: 224 }),
  stepMarker('ts-a2-bloodmoon-crossing', { zoneId: 'z-a2-bloodmoon-island', x: 300, y: 140 }),
  stepMarker('ts-a2-bloodmoon-ancestor-tree', { zoneId: 'z-a2-bloodmoon-island', x: 300, y: 90 }),
  stepMarker('ts-a2-bloodmoon-vaults', { zoneId: 'z-a2-bloodmoon-island', x: 360, y: 112, underground: true }),
  stepMarker('ts-a2-bloodmoon-island-boss', { zoneId: 'z-a2-bloodmoon-island', x: 200, y: 100, sourceMaster: true }),
  stepMarker('ts-a2-source-mastery', { zoneId: 'z-a2-driftwood', x: 372, y: 492 }),
  stepMarker('ts-a2-leave-reapers-coast', { ...SHIP, x: 294, y: 658 }),
];

/** Curated landmarks that no Tactician step fronts directly. */
const LANDMARK_MARKERS: MapMarker[] = [
  {
    id: 'mk-a2-shoreline-lamp',
    act: 'act2',
    zoneId: 'z-a2-landing-beach',
    kind: 'quest',
    title: 'Something Half-Buried on the Shore',
    subtitle: 'Landing Beach — Western Sand',
    x: 366,
    y: 584,
    level: { min: 9, max: 16 },
    danger: 'moderate',
    priority: 'optional',
    entryIds: ['u-a2-djinns-scimitar', 'u-a2-djinns-gift'],
    summary:
      'Something glints in the sand not far from where you come ashore. What it leads to scales with your party, so it is worth a look at any level.',
    hint: 'Pick up the old lamp and give it a rub. A clever tongue earns a better bargain than a blade.',
  },
  {
    id: 'mk-a2-beached-shark',
    act: 'act2',
    zoneId: 'z-a2-landing-beach',
    kind: 'quest',
    title: 'The Beached Shark',
    subtitle: 'Driftwood Coast — Southern Shoreline',
    x: 452,
    y: 586,
    level: { min: 9, max: 10 },
    danger: 'low',
    priority: 'optional',
    entryIds: ['sec-a2-driftwood-beach-shark'],
    summary: 'A stranded sea creature lies dying on the sand below Driftwood. A short, memorable stop for Pet Pal characters.',
    hint: 'Someone nearby has lost something in the shallows. Check what the shark leaves behind.',
  },
  {
    id: 'mk-a2-ambushed-supply-cart',
    act: 'act2',
    zoneId: 'z-a2-driftwood-fields',
    kind: 'quest',
    title: 'Ambushed Supply Cart',
    subtitle: 'Driftwood Fields — Western Road',
    x: 292,
    y: 424,
    level: { min: 10, max: 11 },
    danger: 'low',
    priority: 'optional',
    entryIds: ['q-a2-aggressive-takeover', 'q-a2-red-ink-in-the-ledger'],
    summary:
      'A wrecked trader’s cart on the road west of Driftwood, tied to a merchant’s missing delivery in town. Look around before you report back.',
    hint: 'High Wits, a shovel and Spirit Vision each turn up something at the cart.',
  },
  {
    id: 'mk-a2-soot-stained-statue',
    act: 'act2',
    zoneId: 'z-a2-reapers-bluffs',
    kind: 'quest',
    title: 'The Soot-Stained Statue',
    subtitle: 'Reaper’s Bluffs — Clifftop Shrine',
    x: 112,
    y: 506,
    level: { min: 11, max: 12 },
    danger: 'moderate',
    priority: 'optional',
    entryIds: ['q-a2-the-burning-prophet'],
    summary: 'A blackened statue on the western bluffs, ringed by braziers that refuse to stay lit.',
    hint: 'Lighting the braziers one at a time will not work; they all need to burn at once.',
  },
  {
    id: 'mk-a2-fog-shrouded-wreck',
    act: 'act2',
    zoneId: 'z-a2-reapers-bluffs',
    kind: 'quest',
    title: 'Fog-Shrouded Shipwreck',
    subtitle: 'Reaper’s Bluffs — Western Shoreline',
    x: 98,
    y: 556,
    level: { min: 12, max: 12 },
    danger: 'high',
    priority: 'optional',
    entryIds: ['u-a2-captains-compass-amulet', 'q-a2-drowning-her-sorrows'],
    summary: 'A wreck off the western bluffs, choked with lethal fog. Living characters should not wander in unprepared.',
    hint: 'Teleportation, or a party member who does not need to breathe, reaches the wreck safely. A grieving captain in the Driftwood tavern knows this ship.',
  },
  {
    id: 'mk-a2-eternal-flames-relic',
    act: 'act2',
    zoneId: 'z-a2-stonegarden',
    kind: 'quest',
    title: 'Relic Lead by the Eternal Flames',
    subtitle: 'Stonegarden — Dragon Flame Statues',
    x: 684,
    y: 486,
    level: { min: 12, max: 12 },
    danger: 'low',
    priority: 'recommended',
    entryIds: ['q-a2-a-hunger-from-beyond', 'u-a2-devourers-steps', 'sec-a2-stonegarden-hidden-chests'],
    summary: 'A Relics of Rivellon trail from Act I continues in the corner of the graveyard beside the eternal dragon flames.',
    hint: 'A visitor ledger in the mansion mentions a shady digger. Search near the flames with Spirit Vision active.',
    relicSet: 'devourer-set',
  },
  {
    id: 'mk-a2-hunters-buried-cache',
    act: 'act2',
    zoneId: 'z-a2-stonegarden',
    kind: 'quest',
    title: 'Hunter’s Buried Cache',
    subtitle: 'Stonegarden — Outside the Northern Wall',
    x: 572,
    y: 406,
    level: { min: 12, max: 12 },
    danger: 'low',
    priority: 'optional',
    entryIds: ['u-a2-antler-bow'],
    summary: 'A patch of wildflowers outside the graveyard’s northern wall hides something worth digging for.',
    hint: 'Spirit Vision shows a spectral stag nearby; high Wits and a shovel do the rest.',
  },
];

export const ACT2_MAP: ActMapData = {
  act: 'act2',
  status: 'complete',
  title: 'Act II — Reaper’s Coast',
  subtitle: 'Driftwood, Stonegarden, Cloisterwood, the Blackpits, the Sawmill, Paradise Downs & Bloodmoon Island',
  description:
    'The open mainland of Reaper’s Coast, charted in rings of difficulty outward from Driftwood. Every Tactician walkthrough step has a pin, and zone colours track enemy level from the Level 9 beachhead to Level 16 on Bloodmoon Island.',
  levelRange: { ...ACT2_TACTICIAN_GUIDE.levelRange },
  viewBox: { width: 1000, height: 700 },
  terrain: TERRAIN,
  insets: INSETS,
  zones: ZONES,
  waypoints: WAYPOINTS,
  markers: [...STEP_MARKERS, ...LANDMARK_MARKERS],
};
