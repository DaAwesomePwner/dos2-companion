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
import { ACT1_TACTICIAN_GUIDE } from '../tactician/walkthrough/act1';

/*
 * Act I — Fort Joy & Reaper’s Eye cartography (viewBox 1000 × 700, North = top).
 *
 * Layout follows the in-game chart of Reaper’s Eye: the landing beach, Hidden Alcove and Elf
 * Cavern wrap the western coast; Fort Joy sits just inland with the ghetto in its southern half
 * and the upper keep and Magister docks to the north. East of the ruined bridge the Hollow
 * Marshes spread across the centre of the island, with the Dark Cavern ruins to the north, the
 * Sanctuary of Amadia to the south, Gargoyle’s Maze on the southeastern headland and the
 * Abandoned Camp and harbour on the northeastern peninsula. The Merryweather, the Fort Joy
 * dungeon and the Lady Vengeance are drawn as inset frames along the southern sea.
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

/** Tiny closed rock / islet / pool outline. */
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

const REAPERS_EYE: Point[] = [
  [68, 120], [100, 78], [170, 58], [250, 60], [330, 72], [400, 58], [470, 62],
  [540, 48], [620, 42], [700, 52], [760, 48], [830, 62], [890, 72], [930, 108],
  [948, 170], [940, 240], [950, 310], [935, 380], [922, 440], [925, 490], [890, 522],
  [820, 526], [740, 528], [660, 520], [590, 526], [520, 524], [450, 522], [380, 512],
  [300, 520], [230, 524], [160, 522], [100, 512], [66, 475], [56, 400], [64, 330],
  [54, 260], [62, 190],
];

/** Ravine east of Fort Joy, crossed by the ruined bridge and draining into the marsh. */
const RAVINE: Point[] = [
  [498, 50], [501, 110], [500, 180], [482, 232], [452, 272], [432, 320], [426, 368],
];

// ---------------------------------------------------------------------------
// Terrain
// ---------------------------------------------------------------------------

const TERRAIN: MapTerrainFeature[] = [
  { id: 't-a1-reapers-eye', kind: 'landmass', d: closedShape(REAPERS_EYE) },
  {
    id: 't-a1-western-rocks',
    kind: 'island',
    d: `${islet(36, 210, 8, 5)} ${islet(40, 452, 9, 6)} ${islet(118, 40, 7, 4)}`,
  },
  { id: 't-a1-eastern-skerries', kind: 'island', d: `${islet(972, 216, 7, 5)} ${islet(958, 516, 8, 5)}` },
  {
    id: 't-a1-marsh-pools',
    kind: 'water-detail',
    d: [
      islet(600, 312, 16, 8),
      islet(690, 262, 13, 7),
      islet(540, 282, 10, 6),
      islet(760, 318, 12, 7),
      islet(660, 335, 9, 5),
    ].join(' '),
  },
  {
    id: 't-a1-northern-sea-waves',
    kind: 'water-detail',
    d: waves([[180, 30], [420, 30], [520, 20], [700, 24], [820, 30]]),
  },
  {
    id: 't-a1-open-sea-waves',
    kind: 'water-detail',
    d: waves([[14, 150], [12, 300], [16, 520], [960, 380], [962, 450], [290, 540], [560, 540], [660, 690], [690, 560]]),
  },
  { id: 't-a1-ravine', kind: 'river', d: openLine(RAVINE) },
  {
    id: 't-a1-marsh-channel-west',
    kind: 'river',
    d: openLine([[426, 368], [470, 340], [520, 336], [570, 318], [600, 312]]),
  },
  {
    id: 't-a1-marsh-channel-east',
    kind: 'river',
    d: openLine([[600, 312], [650, 290], [690, 262], [730, 290], [760, 318], [800, 350], [830, 396]]),
  },
  {
    id: 't-a1-road-beach-gate',
    kind: 'road',
    d: openLine([[150, 452], [190, 430], [225, 410], [250, 398]]),
  },
  {
    id: 't-a1-road-fort-bridge',
    kind: 'road',
    d: openLine([[440, 214], [462, 236], [478, 246], [495, 262], [512, 280]]),
  },
  {
    id: 't-a1-road-marsh-sanctuary',
    kind: 'road',
    d: openLine([[512, 280], [520, 310], [510, 350], [500, 390], [490, 420]]),
  },
  {
    id: 't-a1-road-marsh-east',
    kind: 'road',
    d: openLine([[512, 280], [560, 262], [620, 248], [680, 230], [740, 222], [800, 232], [850, 240]]),
  },
  {
    id: 't-a1-road-sanctuary-maze',
    kind: 'road',
    d: openLine([[520, 430], [580, 420], [640, 418], [690, 430], [720, 448]]),
  },
  {
    id: 't-a1-road-camp-harbour',
    kind: 'road',
    d: openLine([[850, 240], [870, 280], [890, 312], [912, 330]]),
  },
  {
    id: 't-a1-road-marsh-north',
    kind: 'road',
    d: openLine([[680, 230], [700, 200], [720, 160], [745, 125]]),
  },
  { id: 't-a1-bridge-ruined', kind: 'bridge', d: 'M 468 236 L 476 243 M 482 249 L 492 258' },
  { id: 't-a1-bridge-marsh-boardwalk', kind: 'bridge', d: 'M 590 300 L 612 324' },
  {
    id: 't-a1-cliff-fort-joy-walls',
    kind: 'cliff',
    d: closedShape([
      [256, 140], [330, 108], [420, 90], [474, 96], [486, 142], [478, 200], [440, 238],
      [404, 262], [406, 330], [400, 420], [374, 458], [320, 466], [282, 452], [250, 418],
      [240, 360], [246, 300], [258, 258], [250, 200],
    ]),
  },
  {
    id: 't-a1-cliff-keep-inner-wall',
    kind: 'cliff',
    d: openLine([[250, 254], [300, 250], [350, 252], [404, 258]]),
  },
  {
    id: 't-a1-cliff-western-ridge',
    kind: 'cliff',
    d: openLine([[212, 140], [196, 190], [194, 250], [200, 320]]),
  },
  {
    id: 't-a1-cliff-southeastern-headland',
    kind: 'cliff',
    d: openLine([[880, 404], [906, 440], [912, 476], [892, 506]]),
  },
  {
    id: 't-a1-cliff-dark-cavern-rim',
    kind: 'cliff',
    d: openLine([[520, 110], [560, 84], [630, 80], [668, 98]]),
  },
  {
    id: 't-a1-forest-western-coast',
    kind: 'forest',
    d: trees([[160, 200], [176, 250], [150, 270], [176, 330], [140, 360], [90, 410], [232, 470]]),
  },
  {
    id: 't-a1-forest-marsh-woods',
    kind: 'forest',
    d: trees([
      [560, 232], [585, 222], [630, 236], [655, 216], [710, 290], [740, 260], [780, 280],
      [560, 380], [540, 402], [620, 450], [640, 470], [790, 360], [680, 420],
    ]),
  },
  {
    id: 't-a1-forest-northeast',
    kind: 'forest',
    d: trees([[700, 140], [810, 180], [900, 200], [840, 300], [905, 240]]),
  },
  { id: 't-a1-label-title', kind: 'label', x: 300, y: 26, text: 'Reaper’s Eye', subtext: 'Fort Joy Island' },
  { id: 't-a1-label-fort-joy', kind: 'label', x: 362, y: 256, text: 'Fort Joy' },
  { id: 't-a1-label-hollow-marshes', kind: 'label', x: 748, y: 238, text: 'Hollow Marshes' },
  { id: 't-a1-label-eastern-harbour', kind: 'label', x: 972, y: 330, text: 'Eastern Harbour', rotation: 90 },
  { id: 't-a1-label-western-sea', kind: 'label', x: 28, y: 330, text: 'Western Sea', rotation: -90 },
  { id: 't-a1-label-northern-sea', kind: 'label', x: 640, y: 24, text: 'Northern Sea' },
  { id: 't-a1-label-southern-sea', kind: 'label', x: 683, y: 616, text: 'Southern Sea', rotation: -90 },
];

// ---------------------------------------------------------------------------
// Insets
// ---------------------------------------------------------------------------

const INSETS: MapInsetBox[] = [
  {
    id: 'in-a1-merryweather',
    title: 'The Hold (Merryweather)',
    subtitle: 'Prison ship off the southwestern coast',
    x: 24,
    y: 555,
    width: 250,
    height: 122,
    anchorX: 90,
    anchorY: 500,
    zoneId: 'z-a1-merryweather',
  },
  {
    id: 'in-a1-fort-joy-dungeon',
    title: 'Fort Joy Dungeon & Ancient Passage',
    subtitle: 'Beneath the ghetto and the keep',
    x: 300,
    y: 555,
    width: 340,
    height: 122,
    anchorX: 300,
    anchorY: 295,
    zoneId: 'z-a1-fort-joy-dungeon',
  },
  {
    id: 'in-a1-lady-vengeance',
    title: 'Lady Vengeance (Act I → II)',
    subtitle: 'Warship moored in the eastern harbour',
    x: 725,
    y: 555,
    width: 250,
    height: 122,
    anchorX: 924,
    anchorY: 152,
    zoneId: 'z-a1-lady-vengeance',
  },
];

// ---------------------------------------------------------------------------
// Zones
// ---------------------------------------------------------------------------

const ZONES: MapZone[] = [
  {
    id: 'z-a1-merryweather',
    name: 'The Hold (Merryweather)',
    shortName: 'Merryweather',
    regionId: 'merryweather',
    level: { min: 1, max: 2 },
    tier: 'tier-1',
    polygon: closedShape([[40, 612], [70, 598], [150, 594], [230, 598], [262, 614], [236, 638], [150, 646], [66, 640]]),
    labelX: 150,
    labelY: 664,
    summary: 'The prison ship carrying you to Fort Joy: the tutorial, your first conversations and your first fights.',
    inset: true,
  },
  {
    id: 'z-a1-beach',
    name: 'Fort Joy — Western Beach & Cavern',
    shortName: 'Beach & Cavern',
    regionId: 'fort-joy-beach',
    level: { min: 2, max: 4 },
    tier: 'tier-1',
    polygon: closedShape([
      [84, 122], [118, 84], [180, 70], [250, 74], [262, 104], [240, 128], [214, 150],
      [200, 200], [202, 270], [208, 340], [222, 400], [248, 440], [270, 470], [262, 505],
      [200, 512], [130, 505], [88, 470], [74, 400], [82, 330], [72, 260], [80, 190],
    ]),
    labelX: 158,
    labelY: 168,
    summary:
      'The western shore around Fort Joy: the landing beach, a hidden alcove, rocky coves, a shipwreck and the cavern where the elves shelter.',
    warning: 'The shipwreck crocodiles hit far harder than their Level 3–4 suggests — bring a full party.',
  },
  {
    id: 'z-a1-ghetto',
    name: 'Fort Joy — Ghetto & Arena',
    shortName: 'Ghetto',
    regionId: 'fort-joy-ghetto',
    level: { min: 2, max: 5 },
    tier: 'tier-2',
    polygon: closedShape([
      [268, 268], [320, 258], [385, 262], [408, 300], [410, 360], [402, 420],
      [378, 462], [320, 470], [280, 458], [248, 420], [236, 360], [244, 305],
    ]),
    labelX: 335,
    labelY: 455,
    summary:
      'The walled prison camp at the heart of Fort Joy: the front gate, the square, traders, a camp kitchen and an underground arena.',
    warning: 'The arena and the camp-kitchen gang are Level 4–5 fights. Finish the peaceful quests first.',
  },
  {
    id: 'z-a1-fort-joy-dungeon',
    name: 'Fort Joy Dungeon & Ancient Passage',
    shortName: 'Dungeon',
    regionId: 'fort-joy-dungeon',
    level: { min: 4, max: 5 },
    tier: 'tier-3',
    polygon: closedShape([
      [315, 600], [360, 590], [450, 594], [540, 588], [620, 598],
      [628, 630], [590, 646], [480, 644], [380, 648], [322, 638],
    ]),
    labelX: 470,
    labelY: 664,
    summary:
      'Cells, kennels, torture rooms and caves beneath Fort Joy, plus an ancient passage under the square and an underground dock.',
    warning: 'Most rooms here are Level 4–5 Tactician fights. Arrive at Level 4 with your Level 4 gear.',
    inset: true,
  },
  {
    id: 'z-a1-castle',
    name: 'Fort Joy — Upper Keep & Harbour',
    shortName: 'Upper Keep',
    regionId: 'fort-joy-castle',
    level: { min: 5, max: 6 },
    tier: 'tier-4',
    polygon: closedShape([
      [262, 128], [330, 100], [420, 82], [478, 88], [494, 140], [486, 200],
      [446, 244], [385, 248], [300, 244], [258, 210], [250, 165],
    ]),
    labelX: 300,
    labelY: 215,
    summary: 'The Magister battlements of Fort Joy: the keep’s great hall, the courtyard and the northern docks.',
    warning: 'Open fighting in the keep or on the docks pulls in many Level 5–6 Magisters at once.',
  },
  {
    id: 'z-a1-sanctuary',
    name: 'Sanctuary of Amadia & Ruined Castle',
    shortName: 'Sanctuary',
    regionId: 'seekers-camp',
    level: { min: 5, max: 6 },
    tier: 'tier-4',
    polygon: closedShape([
      [430, 404], [490, 392], [560, 396], [630, 400], [650, 440],
      [640, 490], [580, 510], [500, 512], [440, 500], [420, 450],
    ]),
    labelX: 540,
    labelY: 490,
    summary: 'A hidden Seeker refuge south of the marshes where you can heal, trade and plan the assault on the harbour.',
    warning: 'A Magister squad holds the ruined castle at Level 5–6 — arrive rested.',
  },
  {
    id: 'z-a1-hollow-marshes',
    name: 'Hollow Marshes',
    shortName: 'Hollow Marshes',
    regionId: 'hollow-marshes',
    level: { min: 5, max: 8 },
    tier: 'tier-5',
    polygon: closedShape([
      [505, 222], [560, 210], [640, 214], [700, 196], [705, 130], [728, 80], [790, 72],
      [812, 120], [808, 200], [805, 290], [790, 350], [740, 378], [660, 372], [600, 366],
      [540, 364], [470, 352], [440, 320], [460, 265],
    ]),
    labelX: 630,
    labelY: 352,
    summary:
      'The swamps beyond Fort Joy’s ruined bridge: roads full of Voidwoken and undead, a witch’s cave and an icy northern shore.',
    warning: 'The northern shore and the witch’s cave hold deadly Level 7–8 fights. Talk first and fight later.',
  },
  {
    id: 'z-a1-braccus-vault',
    name: 'Dark Cavern & Sealed Armoury',
    shortName: 'Dark Cavern',
    regionId: 'braccus-vault-armory',
    level: { min: 6, max: 7 },
    tier: 'tier-5',
    polygon: closedShape([
      [518, 96], [565, 68], [640, 62], [680, 78], [686, 130],
      [676, 182], [625, 194], [562, 192], [512, 180], [504, 135],
    ]),
    labelX: 610,
    labelY: 170,
    summary: 'Old ruins in the northern marsh hiding a trapped cavern vault and a sealed armoury cellar.',
    warning: 'The vault ends in a Level 6–7 boss fight among traps. Bring fire resistance and healing.',
  },
  {
    id: 'z-a1-gargoyle-maze',
    name: 'Gargoyle’s Maze & Cliff Tower',
    shortName: 'Gargoyle’s Maze',
    regionId: 'gargoyle-maze',
    level: { min: 6, max: 8 },
    tier: 'tier-6',
    polygon: closedShape([
      [668, 412], [740, 404], [810, 400], [880, 410], [908, 455],
      [885, 500], [810, 510], [730, 512], [675, 495], [655, 450],
    ]),
    labelX: 812,
    labelY: 494,
    summary: 'A statue-guarded maze on the southeastern headland, with a cursed tower on the cliffs beyond it.',
    warning: 'The tower beyond the maze holds Level 7–8 undead. It is optional and best left until late in the act.',
  },
  {
    id: 'z-a1-abandoned-camp',
    name: 'Abandoned Camp & Harbour Assault',
    shortName: 'Abandoned Camp',
    regionId: 'seekers-camp',
    level: { min: 7, max: 9 },
    tier: 'tier-7',
    polygon: closedShape([
      [835, 100], [880, 92], [915, 125], [930, 190], [925, 260], [930, 320],
      [905, 380], [845, 385], [818, 330], [822, 250], [826, 170],
    ]),
    labelX: 868,
    labelY: 368,
    summary:
      'The northeastern peninsula: a deserted camp, a barricaded road and the Magister harbour where the act’s last battle on land is fought.',
    warning: 'The harbour assault is a deadly Level 8–9 fight. Clear the barricade and hit Level 8 first.',
  },
  {
    id: 'z-a1-lady-vengeance',
    name: 'Lady Vengeance (Act I → II)',
    shortName: 'Lady Vengeance',
    regionId: 'lady-vengeance-act1',
    level: { min: 8, max: 9 },
    tier: 'tier-7',
    polygon: closedShape([[742, 612], [775, 598], [860, 594], [935, 598], [962, 614], [935, 638], [860, 646], [770, 640]]),
    labelX: 850,
    labelY: 664,
    summary: 'The warship that carries you off Reaper’s Eye: your last chance to finalise the party and respec.',
    warning: 'Setting sail starts a deadly Level 9 battle. Prepare fully before giving the order.',
    inset: true,
  },
];

// ---------------------------------------------------------------------------
// Waypoints
// ---------------------------------------------------------------------------

const WAYPOINTS: MapWaypoint[] = [
  { id: 'wp-a1-fort-joy-beach', name: 'Fort Joy — Beach', zoneId: 'z-a1-beach', x: 178, y: 430, level: 2, note: 'First waypoint after you wash ashore.' },
  { id: 'wp-a1-fort-joy-square', name: 'Fort Joy — Square', zoneId: 'z-a1-ghetto', x: 320, y: 392, level: 3 },
  { id: 'wp-a1-fort-joy-harbour', name: 'Fort Joy — Harbour', zoneId: 'z-a1-castle', x: 395, y: 122, level: 5, note: 'On the fort’s northern docks.' },
  { id: 'wp-a1-hollow-marshes-bridge', name: 'Hollow Marshes — Bridge', zoneId: 'z-a1-hollow-marshes', x: 480, y: 290, level: 5, note: 'Just across the ruined bridge east of Fort Joy.' },
  { id: 'wp-a1-hollow-marshes-swamp', name: 'Hollow Marshes — Swamp', zoneId: 'z-a1-hollow-marshes', x: 700, y: 320, level: 6 },
  { id: 'wp-a1-sanctuary-of-amadia', name: 'Sanctuary of Amadia', zoneId: 'z-a1-sanctuary', x: 470, y: 470, level: 5 },
  { id: 'wp-a1-gargoyles-maze', name: 'Gargoyle’s Maze', zoneId: 'z-a1-gargoyle-maze', x: 680, y: 450, level: 6 },
  { id: 'wp-a1-dragon-beach', name: 'Hollow Marshes — Dragon Beach', zoneId: 'z-a1-hollow-marshes', x: 785, y: 95, level: 7 },
  { id: 'wp-a1-abandoned-camp', name: 'Abandoned Camp', zoneId: 'z-a1-abandoned-camp', x: 875, y: 322, level: 7 },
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

const ACT1_STEPS = new Map(ACT1_TACTICIAN_GUIDE.steps.map((step) => [step.id, step]));

interface StepPin {
  zoneId: string;
  x: number;
  y: number;
  kind?: MapMarkerKind;
  /** Spoiler-safe replacement for the step's area when it names a hidden character. */
  subtitle?: string;
  sourceMaster?: boolean;
  relicSet?: MultiActSetId;
  underground?: boolean;
  insetId?: string;
}

/** Projects a Tactician step onto the map; title, level, danger, priority, order and entries come from the step. */
function stepMarker(stepId: string, pin: StepPin): MapMarker {
  const step = ACT1_STEPS.get(stepId);
  if (!step) {
    throw new Error(`Act I map references unknown Tactician step "${stepId}"`);
  }
  return {
    id: `mk-a1-${step.id.replace(/^ts-a1-/, '')}`,
    act: 'act1',
    zoneId: pin.zoneId,
    kind: pin.kind ?? STEP_KIND_TO_MARKER[step.kind],
    title: step.title,
    subtitle: pin.subtitle ?? step.area,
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

const SHIP = { zoneId: 'z-a1-merryweather', insetId: 'in-a1-merryweather' } as const;
const DUNGEON = { zoneId: 'z-a1-fort-joy-dungeon', insetId: 'in-a1-fort-joy-dungeon', underground: true } as const;
const VENGEANCE = { zoneId: 'z-a1-lady-vengeance', insetId: 'in-a1-lady-vengeance' } as const;
const BEACH = { zoneId: 'z-a1-beach' } as const;
const GHETTO = { zoneId: 'z-a1-ghetto' } as const;
const CASTLE = { zoneId: 'z-a1-castle' } as const;
const MARSHES = { zoneId: 'z-a1-hollow-marshes' } as const;

const STEP_MARKERS: MapMarker[] = [
  // The Merryweather
  stepMarker('ts-a1-merryweather-registration', { ...SHIP, x: 85, y: 618 }),
  stepMarker('ts-a1-merryweather-deck-voidwoken', { ...SHIP, x: 150, y: 614 }),
  stepMarker('ts-a1-merryweather-sinking-ship', { ...SHIP, x: 215, y: 620 }),
  // Western beach & cavern
  stepMarker('ts-a1-beach-landing', { ...BEACH, x: 130, y: 440 }),
  stepMarker('ts-a1-recruit-origins', { ...BEACH, x: 160, y: 380 }),
  stepMarker('ts-a1-hidden-alcove', { ...BEACH, x: 128, y: 110 }),
  stepMarker('ts-a1-beach-turtles', { ...BEACH, x: 205, y: 96, relicSet: 'contamination-set' }),
  // Fort Joy ghetto
  stepMarker('ts-a1-fort-joy-gate', { ...GHETTO, x: 258, y: 395 }),
  stepMarker('ts-a1-ghetto-shakedown', { ...GHETTO, x: 290, y: 420 }),
  stepMarker('ts-a1-ghetto-quest-hub', { ...GHETTO, x: 330, y: 350, kind: 'hub' }),
  stepMarker('ts-a1-elf-cavern', { ...BEACH, x: 122, y: 215, underground: true }),
  stepMarker('ts-a1-stingtail-oranges', { ...GHETTO, x: 270, y: 330 }),
  stepMarker('ts-a1-migo-peaceful', { ...BEACH, x: 215, y: 488 }),
  stepMarker('ts-a1-crocodiles', { ...BEACH, x: 100, y: 330 }),
  stepMarker('ts-a1-frogs', { ...BEACH, x: 96, y: 258, underground: true }),
  stepMarker('ts-a1-level-four-shopping', { ...GHETTO, x: 372, y: 322 }),
  stepMarker('ts-a1-griff-gang', { ...GHETTO, x: 372, y: 418 }),
  stepMarker('ts-a1-arena', { ...GHETTO, x: 385, y: 380, underground: true }),
  // Fort Joy dungeon (inset)
  stepMarker('ts-a1-ancient-passage-soul-jar', { ...DUNGEON, x: 345, y: 615, relicSet: 'tyrants-set' }),
  stepMarker('ts-a1-dungeon-kennels', { ...DUNGEON, x: 400, y: 626 }),
  stepMarker('ts-a1-houndmaster', { ...DUNGEON, x: 455, y: 612 }),
  stepMarker('ts-a1-fire-slugs', { ...DUNGEON, x: 510, y: 626 }),
  stepMarker('ts-a1-kniles', { ...DUNGEON, x: 560, y: 612 }),
  stepMarker('ts-a1-dungeon-boat-dock', { ...DUNGEON, x: 610, y: 624 }),
  // Gate, keep & harbour
  stepMarker('ts-a1-gate-commanders', { ...GHETTO, x: 262, y: 365 }),
  stepMarker('ts-a1-orivand', { ...CASTLE, x: 330, y: 170 }),
  stepMarker('ts-a1-harbour-interrogation', { ...CASTLE, x: 440, y: 115 }),
  stepMarker('ts-a1-escape-fort-joy', { ...CASTLE, x: 450, y: 205 }),
  // Sanctuary & Hollow Marshes
  stepMarker('ts-a1-sanctuary-arrival', { zoneId: 'z-a1-sanctuary', x: 500, y: 440, kind: 'hub' }),
  stepMarker('ts-a1-marsh-voidwoken-undead', { ...MARSHES, x: 530, y: 320 }),
  stepMarker('ts-a1-ruined-castle-skirmish', { zoneId: 'z-a1-braccus-vault', x: 545, y: 118 }),
  stepMarker('ts-a1-voidwoken-deep-dweller', { ...MARSHES, x: 650, y: 290 }),
  stepMarker('ts-a1-braccus-vault', {
    zoneId: 'z-a1-braccus-vault',
    x: 600,
    y: 120,
    subtitle: 'Hollow Marshes — Dark Cavern Vault',
    underground: true,
    relicSet: 'tyrants-set',
  }),
  stepMarker('ts-a1-armoury', {
    zoneId: 'z-a1-braccus-vault',
    x: 550,
    y: 160,
    underground: true,
    relicSet: 'tyrants-set',
  }),
  stepMarker('ts-a1-burning-pigs', { ...MARSHES, x: 575, y: 345 }),
  stepMarker('ts-a1-slane-meet', { ...MARSHES, x: 745, y: 100 }),
  stepMarker('ts-a1-gargoyle-maze', { zoneId: 'z-a1-gargoyle-maze', x: 735, y: 478 }),
  stepMarker('ts-a1-radeka', { ...MARSHES, x: 740, y: 170, underground: true }),
  stepMarker('ts-a1-braccus-tower', {
    zoneId: 'z-a1-gargoyle-maze',
    x: 850,
    y: 450,
    subtitle: 'Hollow Marshes — Tower Beyond the Maze',
    relicSet: 'devourer-set',
  }),
  stepMarker('ts-a1-slane-choice', { ...MARSHES, x: 780, y: 135 }),
  // Abandoned camp & harbour
  stepMarker('ts-a1-shriekers', { zoneId: 'z-a1-abandoned-camp', x: 876, y: 232 }),
  stepMarker('ts-a1-alexandar', { zoneId: 'z-a1-abandoned-camp', x: 888, y: 134 }),
  // Lady Vengeance (inset)
  stepMarker('ts-a1-lady-vengeance-prep', { ...VENGEANCE, x: 815, y: 618 }),
  stepMarker('ts-a1-lady-vengeance-departure', { ...VENGEANCE, x: 905, y: 618 }),
];

/** Curated landmarks that no Tactician step fronts directly. */
const LANDMARK_MARKERS: MapMarker[] = [
  {
    id: 'mk-a1-ruined-bridge-trader',
    act: 'act1',
    zoneId: 'z-a1-hollow-marshes',
    kind: 'hub',
    title: 'Undead Trader at the Ruined Bridge',
    subtitle: 'Hollow Marshes — East End of the Ruined Bridge',
    x: 512,
    y: 255,
    level: { min: 5, max: 6 },
    danger: 'low',
    priority: 'optional',
    entryIds: ['u-a1-commander-of-the-tides', 'u-a1-shadows-eye'],
    summary:
      'A lone merchant has set up shop just past the broken bridge outside Fort Joy. His unique stock scales to your level the first time you trade.',
    hint: 'Hold off opening his trade window until you are close to Level 6 so his staff scales up; a certain mercenary in your party has unfinished business with him.',
  },
  {
    id: 'mk-a1-orphaned-bear-cub',
    act: 'act1',
    zoneId: 'z-a1-hollow-marshes',
    kind: 'quest',
    title: 'Orphaned Bear Cub',
    subtitle: 'Hollow Marshes — Central Woods',
    x: 600,
    y: 250,
    level: { min: 5, max: 6 },
    danger: 'low',
    priority: 'optional',
    entryIds: ['sec-a1-hollow-marshes-bear-cub'],
    summary: 'A young animal in distress in a woodland clearing of the central marsh. A short, memorable stop for Pet Pal characters.',
    hint: 'Bring a Pet Pal character and choose the gentle, encouraging words.',
  },
  {
    id: 'mk-a1-shattered-watchtower',
    act: 'act1',
    zoneId: 'z-a1-abandoned-camp',
    kind: 'quest',
    title: 'Shattered Coastal Watchtower',
    subtitle: 'Northeastern Coast — Broken Tower',
    x: 848,
    y: 182,
    level: { min: 6, max: 7 },
    danger: 'low',
    priority: 'optional',
    entryIds: ['u-a1-tracks-of-the-tyrant', 'q-a1-artefacts-of-the-tyrant'],
    summary: 'A ruined watchtower on the northeastern shore with something stranded high inside it, out of walking reach.',
    hint: 'Bring a teleport or jump skill to reach the fallen soldier inside the tower.',
    relicSet: 'tyrants-set',
  },
  {
    id: 'mk-a1-buried-pirate-stash',
    act: 'act1',
    zoneId: 'z-a1-abandoned-camp',
    kind: 'quest',
    title: 'Buried Pirate Stash',
    subtitle: 'Northeastern Coast — Near the Abandoned Camp',
    x: 848,
    y: 282,
    level: { min: 7, max: 8 },
    danger: 'moderate',
    priority: 'optional',
    entryIds: ['u-a1-captains-dextrous-heels', 'q-a1-threads-of-a-curse'],
    summary: 'A Relics of Rivellon trail along the island’s coast ends with a locked chest buried near the abandoned camp.',
    hint: 'Bring a shovel, lockpicks and good Wits, and be ready for company if the chest’s old owner is still around.',
    relicSet: 'captains-set',
  },
];

export const ACT1_MAP: ActMapData = {
  act: 'act1',
  status: 'complete',
  title: 'Act I — Fort Joy & Reaper’s Eye',
  subtitle: 'The Merryweather, Fort Joy, the Hollow Marshes, Gargoyle’s Maze & the Lady Vengeance',
  description:
    'The island of Reaper’s Eye, charted outward from the Fort Joy landing beach to the far end of the Hollow Marshes. Every Tactician walkthrough step has a pin, and zone colours track enemy level from Level 1 aboard the prison ship to Level 9 for the act’s finale.',
  levelRange: { ...ACT1_TACTICIAN_GUIDE.levelRange },
  viewBox: { width: 1000, height: 700 },
  terrain: TERRAIN,
  insets: INSETS,
  zones: ZONES,
  waypoints: WAYPOINTS,
  markers: [...STEP_MARKERS, ...LANDMARK_MARKERS],
};
