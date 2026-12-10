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
 * Act III — The Nameless Isle (viewBox 1000 × 820, North = top).
 *
 * The exact in-game minimap (`act3-nameless-isle.webp`, 1600 × 1713) fills the left 766 units;
 * every zone, waypoint and pin below is traced onto it. The Lady Vengeance moors off the
 * north-northwest coast and the landing beach waypoint is on the mid-west shore. The Temple of
 * Rhalic holds the island's dead centre with Xantezza's ruined shrine just north of it; the
 * flooded Temple of Vrogir sits in the northwest with a cultist camp on the north coast beside it,
 * the elven Temple of Tir-Cendelius fills the northeast canopy and the hidden cavern lies east of
 * Rhalic on the road to the Lunar Gate. Amadia's floating temple is in the
 * southwest, Zorl-Stissa on the far south coast and Duna in the southeast, with the Lunar Gate and
 * the Academy on the far east and the lava fields in the far southeast. The imp pocket realm, the
 * Academy halls and the Arena of the One are stacked as raster insets in the right-hand column.
 */

type Point = readonly [number, number];

const round = (value: number): number => Math.round(value * 10) / 10;
const fmt = ([x, y]: Point): string => `${round(x)} ${round(y)}`;

/** Closed Catmull-Rom spline through `points`, emitted as absolute cubic Béziers. */
function closedShape(points: readonly Point[]): string {
  const count = points.length;
  const at = (index: number): Point => points[(index + count) % count];
  let d = `M ${fmt(points[0])}`;
  for (let i = 0; i < count; i += 1) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const c1: Point = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Point = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${fmt(c1)} ${fmt(c2)} ${fmt(p2)}`;
  }
  return `${d} Z`;
}

// ---------------------------------------------------------------------------
// Terrain — the raster base map already shows the island, so only a ship label is added.
// ---------------------------------------------------------------------------

const TERRAIN: MapTerrainFeature[] = [
  { id: 't-a3-label-lady-vengeance', kind: 'label', x: 292, y: 52, text: 'Lady Vengeance' },
];

// ---------------------------------------------------------------------------
// Insets — right-hand column, below the compass rose
// ---------------------------------------------------------------------------

const INSETS: MapInsetBox[] = [
  {
    id: 'in-a3-imp-pocket',
    title: 'Xantezza’s Pocket Realm',
    subtitle: 'Through a stolen ruby at the ruined imp shrine',
    x: 774,
    y: 118,
    width: 216,
    height: 214,
    anchorX: 374,
    anchorY: 228,
    zoneId: 'z-a3-imp-pocket-realm',
    image: './maps/in-a3-imp-pocket.webp',
  },
  {
    id: 'in-a3-academy',
    title: 'The Academy of the Seven',
    subtitle: 'Beyond the Lunar Gate',
    x: 774,
    y: 346,
    width: 216,
    height: 244,
    anchorX: 656,
    anchorY: 408,
    zoneId: 'z-a3-academy-halls',
    image: './maps/in-a3-academy.webp',
  },
  {
    id: 'in-a3-arena',
    title: 'Arena of the One',
    subtitle: 'Deep within the Academy — no return',
    x: 774,
    y: 604,
    width: 216,
    height: 202,
    zoneId: 'z-a3-arena-of-the-one',
    image: './maps/in-a3-arena.webp',
  },
];

// ---------------------------------------------------------------------------
// Zones
// ---------------------------------------------------------------------------

const ZONES: MapZone[] = [
  {
    id: 'z-a3-western-shores',
    name: 'The Beach & Temple of Rhalic',
    shortName: 'Beach & Rhalic',
    regionId: 'nameless-isle-coast',
    level: { min: 16, max: 16 },
    tier: 'tier-1',
    polygon: closedShape([
      [102, 352], [160, 340], [230, 344], [290, 332], [302, 276], [316, 222], [372, 210], [428, 214],
      [438, 258], [446, 304], [462, 338], [476, 380], [474, 444], [462, 484], [410, 494], [340, 494],
      [270, 492], [200, 492], [140, 484], [106, 452], [94, 402],
    ]),
    labelX: 250,
    labelY: 462,
    summary:
      'The landing beach on the mid-west shore and the island’s ruined heart: a human temple in the dead centre, an old imp shrine just north of it and roads fanning out to every other temple.',
    warning: 'Several factions are already fighting at the central temple ruins. Expect a hard Level 16 fight within minutes of landing.',
  },
  {
    id: 'z-a3-amadia',
    name: 'Temple of Amadia',
    shortName: 'Amadia',
    regionId: 'temples-of-the-seven',
    level: { min: 16, max: 17 },
    tier: 'tier-2',
    polygon: closedShape([
      [142, 508], [210, 502], [278, 506], [310, 532], [312, 590], [298, 638], [248, 654], [190, 650],
      [146, 628], [128, 582], [130, 534],
    ]),
    labelX: 226,
    labelY: 628,
    summary: 'A temple of floating platforms above the southwestern cliffs and the lava below.',
    warning: 'The floating temple is all narrow platforms. Bring jump and teleport skills before you climb up.',
  },
  {
    id: 'z-a3-duna',
    name: 'Temple of Duna',
    shortName: 'Duna',
    regionId: 'temples-of-the-seven',
    level: { min: 16, max: 17 },
    tier: 'tier-2',
    polygon: closedShape([
      [502, 508], [562, 504], [628, 502], [664, 522], [668, 570], [648, 608], [590, 620], [532, 614],
      [500, 588], [494, 544],
    ]),
    labelX: 560,
    labelY: 600,
    summary: 'A dwarven sanctuary in the southeast, kept by a silent hooded watcher above the lava streams.',
  },
  {
    id: 'z-a3-elven-temple',
    name: 'Elven Temple of Tir-Cendelius',
    shortName: 'Elven Temple',
    regionId: 'temples-of-the-seven',
    level: { min: 16, max: 17 },
    tier: 'tier-2',
    polygon: closedShape([
      [452, 114], [500, 98], [560, 94], [620, 102], [660, 130], [668, 190], [660, 258], [638, 310],
      [580, 330], [520, 332], [476, 324], [460, 280], [452, 222], [444, 162],
    ]),
    labelX: 600,
    labelY: 296,
    summary:
      'Glowing terraces in the northeast canopy, wrapped around an ancient sacred tree. Old grudges come to a head on the upper terrace, and a murky cave opens in the cliffs below.',
  },
  {
    id: 'z-a3-lizard-temple',
    name: 'Temple of Zorl-Stissa & Southern Camp',
    shortName: 'Zorl-Stissa',
    regionId: 'temples-of-the-seven',
    level: { min: 16, max: 17 },
    tier: 'tier-3',
    polygon: closedShape([
      [332, 504], [400, 502], [468, 504], [486, 542], [482, 600], [474, 660], [458, 718], [418, 754],
      [360, 752], [312, 726], [298, 686], [304, 642], [318, 600], [320, 544],
    ]),
    labelX: 400,
    labelY: 734,
    summary:
      'A lizard temple on the far south coast between the lava rivers, with a faction camp on the slopes to its north and an ancient cave in the rocks beside it.',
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
      [794, 172], [840, 158], [900, 156], [954, 166], [972, 210], [970, 268], [948, 308], [880, 316],
      [818, 310], [792, 270], [788, 216],
    ]),
    labelX: 846,
    labelY: 296,
    summary: 'A timed puzzle dimension reached through a stolen gem. Read every lever and valve before you touch it.',
    warning: 'One of the controls in here ends the run instantly. Save before you go in.',
    inset: true,
  },
  {
    id: 'z-a3-drowned-temple',
    name: 'Flooded Temple of Vrogir',
    shortName: 'Flooded Temple',
    regionId: 'black-ring-camp',
    level: { min: 17, max: 17 },
    tier: 'tier-4',
    polygon: closedShape([
      [112, 198], [170, 178], [236, 160], [270, 130], [310, 120], [340, 140], [342, 182], [312, 206],
      [290, 240], [286, 296], [280, 330], [228, 336], [160, 334], [106, 340], [96, 290], [100, 238],
    ]),
    labelX: 190,
    labelY: 320,
    summary:
      'The northwestern corner: a temple of Vrogir half-drowned by cultists, ringed by flooded courtyards and sea cliffs, with their portal camp on the north coast nearby.',
    warning: 'Level 17 cultist casters fight here on electrified water. Do not arrive under Level 17.',
  },
  {
    id: 'z-a3-lava-fields',
    name: 'Southeastern Lava Fields',
    shortName: 'Lava Fields',
    regionId: 'nameless-isle-coast',
    level: { min: 17, max: 17 },
    tier: 'tier-4',
    polygon: closedShape([
      [560, 630], [620, 618], [680, 608], [718, 628], [724, 690], [700, 740], [640, 766], [580, 762],
      [530, 738], [508, 690], [518, 648],
    ]),
    labelX: 640,
    labelY: 742,
    summary:
      'Rivers of lava and scorched islets in the far southeast, with stepping stones, hidden caches and an old tunnel mouth at the eastern edge.',
    warning: 'Lava kills on contact. Cross with jump or teleport skills and keep an eye on every character’s path.',
  },
  {
    id: 'z-a3-sallow-cavern',
    name: 'Hidden Eastern Cavern',
    shortName: 'Hidden Cavern',
    regionId: 'sallow-mans-camp',
    level: { min: 17, max: 17 },
    tier: 'tier-5',
    polygon: closedShape([
      [490, 352], [528, 346], [562, 350], [566, 398], [564, 448], [562, 486], [526, 494], [490, 488],
      [482, 440], [484, 394],
    ]),
    labelX: 526,
    labelY: 372,
    summary:
      'Rocky ground east of the central temple, on the road to the Lunar Gate. A troll and a cultist encampment watch the approach, and the way in cannot be seen with the naked eye.',
    warning: 'One of the deadliest faction fights on the island can break out here. Save before every conversation.',
  },
  {
    id: 'z-a3-lunar-gate',
    name: 'Lunar Gate & Academy Steps',
    shortName: 'Lunar Gate',
    regionId: 'the-academy',
    level: { min: 17, max: 17 },
    tier: 'tier-5',
    polygon: closedShape([
      [576, 342], [620, 330], [662, 326], [700, 344], [714, 402], [706, 458], [672, 490], [620, 494],
      [580, 488], [572, 440], [574, 390],
    ]),
    labelX: 660,
    labelY: 466,
    summary:
      'The far east of the island: the sealed Lunar Gate and the steps up to the Academy of the Seven.',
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
      [800, 394], [860, 386], [920, 390], [962, 420], [970, 480], [956, 538], [920, 572], [860, 574],
      [812, 558], [794, 500], [792, 442],
    ]),
    labelX: 930,
    labelY: 410,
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
      [802, 664], [860, 652], [928, 654], [964, 690], [960, 748], [920, 784], [860, 788], [810, 768],
      [792, 720],
    ]),
    labelX: 880,
    labelY: 770,
    summary: 'The final contest of Act III, fought for the right to ascend.',
    warning: 'Entering ends Act III and locks the Nameless Isle permanently. Finish everything else first.',
    inset: true,
  },
];

// ---------------------------------------------------------------------------
// Waypoints — the four waypoint shrines on the in-game Nameless Isle map
// ---------------------------------------------------------------------------

const WAYPOINTS: MapWaypoint[] = [
  {
    id: 'wp-a3-beach',
    name: 'Nameless Isle — The Beach',
    zoneId: 'z-a3-western-shores',
    x: 189,
    y: 408,
    level: 16,
    note: 'First waypoint after coming ashore.',
  },
  { id: 'wp-a3-temple-of-rhalic', name: 'Temple of Rhalic', zoneId: 'z-a3-western-shores', x: 440, y: 450, level: 16 },
  {
    id: 'wp-a3-temple-of-tir-cendelius',
    name: 'Temple of Tir-Cendelius',
    zoneId: 'z-a3-elven-temple',
    x: 492,
    y: 218,
    level: 16,
    coordinates: 'X:225, Y:785',
    note: 'Travelling traders set up shop right next to this shrine.',
  },
  {
    id: 'wp-a3-temple-of-amadia',
    name: 'Temple of Amadia',
    zoneId: 'z-a3-amadia',
    x: 197,
    y: 572,
    level: 16,
    coordinates: 'X:145, Y:655',
    note: 'Reaching the floating temple itself takes some climbing.',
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

const ACT3_STEPS = new Map(ACT3_TACTICIAN_GUIDE.steps.map((step) => [step.id, step]));

interface StepPin {
  zoneId: string;
  x: number;
  y: number;
  kind?: MapMarkerKind;
  /** In-game coordinates (Hint+ only). */
  coordinates?: string;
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
    ...(pin.coordinates ? { coordinates: pin.coordinates } : {}),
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
  stepMarker('ts-a3-landing-skirmish', { zoneId: 'z-a3-western-shores', x: 324, y: 398, coordinates: 'X:148, Y:556' }),
  stepMarker('ts-a3-level16-shopping', { zoneId: 'z-a3-elven-temple', x: 472, y: 246 }),
  stepMarker('ts-a3-familiar-face', { zoneId: 'z-a3-western-shores', x: 316, y: 332, coordinates: 'X:167, Y:863' }),
  stepMarker('ts-a3-seven-altars', { zoneId: 'z-a3-western-shores', x: 350, y: 256 }),
  stepMarker('ts-a3-elven-temple-standoff', {
    zoneId: 'z-a3-elven-temple',
    x: 570,
    y: 140,
    coordinates: 'X:225, Y:785',
  }),
  stepMarker('ts-a3-temple-of-duna', { zoneId: 'z-a3-duna', x: 597, y: 556, coordinates: 'X:340, Y:660' }),
  stepMarker('ts-a3-temple-of-amadia', { zoneId: 'z-a3-amadia', x: 236, y: 574, coordinates: 'X:145, Y:655' }),
  stepMarker('ts-a3-temple-of-zorl-stissa', {
    zoneId: 'z-a3-lizard-temple',
    x: 387,
    y: 657,
    kind: 'hub',
    coordinates: 'X:150, Y:720',
  }),
  stepMarker('ts-a3-imp-pocket-realm', { ...IMP_REALM, x: 885, y: 240, coordinates: 'X:275, Y:824' }),
  stepMarker('ts-a3-drowned-temple', { zoneId: 'z-a3-drowned-temple', x: 200, y: 267, coordinates: 'X:345, Y:385' }),
  stepMarker('ts-a3-sallow-man-cavern', {
    zoneId: 'z-a3-sallow-cavern',
    x: 504,
    y: 438,
    underground: true,
    coordinates: 'X:268, Y:807',
  }),
  stepMarker('ts-a3-faction-bounties', { zoneId: 'z-a3-sallow-cavern', x: 526, y: 470 }),
  stepMarker('ts-a3-mother-tree', { zoneId: 'z-a3-elven-temple', x: 556, y: 188, coordinates: 'X:235, Y:805' }),
  stepMarker('ts-a3-island-secrets', { zoneId: 'z-a3-lava-fields', x: 594, y: 684 }),
  stepMarker('ts-a3-lunar-gate', { zoneId: 'z-a3-lunar-gate', x: 624, y: 408, coordinates: 'X:221, Y:626' }),
  stepMarker('ts-a3-academy-lessons', { ...ACADEMY, x: 859, y: 486, kind: 'hub', coordinates: 'X:620, Y:632' }),
  stepMarker('ts-a3-proving-ground', {
    ...ACADEMY,
    x: 900,
    y: 452,
    relicSet: 'swornbreaker',
    coordinates: 'X:620, Y:632',
  }),
  stepMarker('ts-a3-before-the-arena', { ...ACADEMY, x: 854, y: 418, coordinates: 'X:580, Y:700' }),
  stepMarker('ts-a3-arena-of-the-one', { ...ARENA, x: 880, y: 720 }),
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
    x: 380,
    y: 420,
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
    zoneId: 'z-a3-elven-temple',
    kind: 'fight',
    title: 'Murky Cave',
    subtitle: 'Northern Cliffs — Cave below the Elven Temple',
    x: 466,
    y: 142,
    level: { min: 16, max: 17 },
    danger: 'high',
    priority: 'optional',
    entryIds: ['u-a3-eternal-stormblade', 'col-a3-eternal-artefacts'],
    coordinates: 'X:247, Y:966',
    summary: 'A cave in the northern cliffs below the elven terraces, guarded by ancient sentinels. A rare blade rests inside.',
    hint: 'Bring Wits and jump skills, and check the chest near the sentinels for a crafting relic too.',
    underground: true,
  },
  {
    id: 'mk-a3-dragon-carving',
    act: 'act3',
    zoneId: 'z-a3-lizard-temple',
    kind: 'quest',
    title: 'Dragon Carving in the Ancient Cavern',
    subtitle: 'Temple of Zorl-Stissa — Ancient Cavern',
    x: 343,
    y: 671,
    level: { min: 16, max: 17 },
    danger: 'moderate',
    priority: 'recommended',
    entryIds: ['u-a3-devourers-eminence', 'q-a3-a-hunger-from-beyond-act3'],
    coordinates: 'X:180, Y:688',
    summary:
      'A Relics of Rivellon trail continues in a small cave beside the lizard temple. Missing this piece breaks the set later on.',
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
    subtitle: 'Hidden Eastern Cavern — Inner Chamber',
    x: 538,
    y: 418,
    level: { min: 17, max: 17 },
    danger: 'high',
    priority: 'recommended',
    entryIds: ['u-a3-haft-of-the-swornbreaker', 'q-a3-the-key-to-freedom'],
    coordinates: 'X:129, Y:202',
    summary:
      'A sealed chamber deep inside the hidden cavern holds part of a legendary weapon. Claim it before you enter the Academy.',
    hint: 'A second illusory wall hides it. Whatever revealed the cavern entrance works here too.',
    relicSet: 'swornbreaker',
    underground: true,
  },
  {
    id: 'mk-a3-buried-hatch',
    act: 'act3',
    zoneId: 'z-a3-lava-fields',
    kind: 'quest',
    title: 'Buried Hatch Beyond the Lava Field',
    subtitle: 'Southeastern Lava Fields — Abandoned Tunnel',
    x: 694,
    y: 652,
    level: { min: 17, max: 17 },
    danger: 'moderate',
    priority: 'optional',
    entryIds: ['sec-a3-secret-rear-academy-entrance', 'ach-a3-serious-academic'],
    coordinates: 'X:378, Y:693',
    summary:
      'Stepping stones across the southeastern lava fields lead to a second way into the Academy. Using it has the same consequences as the main gate.',
    hint: 'Jump skills, 18+ Wits and a shovel. Save before you climb down.',
  },
  {
    id: 'mk-a3-altar-of-xantezza',
    act: 'act3',
    zoneId: 'z-a3-imp-pocket-realm',
    kind: 'quest',
    title: 'Altar of Xantezza',
    subtitle: 'Imp Pocket Realm — Inner Sanctum',
    x: 915,
    y: 180,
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
    'The Nameless Isle on the in-game minimap: the ship moored off the north coast, the landing beach on the west shore, the Temple of Rhalic at the island’s heart with the other temples ringed around it, the Lunar Gate in the far east and the lava fields in the southeast. The imp pocket realm, the Academy halls and the Arena are drawn as insets. Every Tactician walkthrough step has a pin, and zone colours track enemy level from Level 16 on the beach to Level 18 in the Arena.',
  levelRange: { ...ACT3_TACTICIAN_GUIDE.levelRange },
  viewBox: { width: 1000, height: 820 },
  baseImage: { src: './maps/act3-nameless-isle.webp', x: 0, y: 0, width: 766, height: 820 },
  terrain: TERRAIN,
  insets: INSETS,
  zones: ZONES,
  waypoints: WAYPOINTS,
  markers: [...STEP_MARKERS, ...LANDMARK_MARKERS],
};
