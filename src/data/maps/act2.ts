import type { ActMapData, MapInsetBox, MapMarker, MapMarkerKind, MapWaypoint, MapZone } from '../../types/actMap';
import type { MultiActSetId } from '../../types/grimoire';
import type { TacticianStepKind } from '../../types/tactician';
import { ACT2_TACTICIAN_GUIDE } from '../tactician/walkthrough/act2';

/*
 * Act II — Reaper’s Coast, drawn over the exact in-game minimap (viewBox 1000 × 900, North = top).
 *
 * The raster (`act2-reapers-coast.webp`, native 2000 × 1526) fills x 0–1000, y 0–763; the Lady
 * Vengeance and Undertavern insets sit in the clean strip below it (y 770–892). Zone outlines
 * trace the in-game regions: Bloodmoon Island in the northwest across the strait, Cloisterwood in
 * the mid-west above Reaper’s Bluffs (far southwest), Driftwood on the southern bay with its Fields
 * to the north, the Cullwoods and the Sawmill in the north-centre, Paradise Downs in the northeast,
 * Stonegarden east of the river, the Blackpits in the far southeast, and the landing dunes on the
 * south-central peninsula. Pin positions come from the calibrated in-game landmark sheet. The
 * optional `coordinates` strings are in-game X:Y values: the linked Grimoire entry's value where it
 * matches the pin, otherwise derived from the pin with the calibrated fit
 * X ≈ (svgX + 5.5) / 1.289, Y ≈ (677.5 − svgY) / 1.298.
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
// Insets (clean strip below the raster: y 770–892)
// ---------------------------------------------------------------------------

const INSETS: MapInsetBox[] = [
  {
    id: 'in-a2-lady-vengeance',
    title: 'Lady Vengeance',
    subtitle: 'Your ship, moored off the southern bay',
    x: 160,
    y: 770,
    width: 320,
    height: 122,
    anchorX: 365,
    anchorY: 738,
    zoneId: 'z-a2-lady-vengeance',
    image: './maps/in-lady-vengeance.webp',
  },
  {
    id: 'in-a2-undertavern',
    title: 'The Undertavern',
    subtitle: 'Beneath Driftwood',
    x: 520,
    y: 770,
    width: 320,
    height: 122,
    anchorX: 371,
    anchorY: 469,
    zoneId: 'z-a2-undertavern',
    image: './maps/in-a2-undertavern.webp',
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
    // Traces the hull on the inset raster (bow to the west).
    polygon: closedShape([
      [220, 846], [246, 826], [300, 818], [400, 818], [426, 828],
      [426, 862], [400, 872], [300, 874], [246, 866],
    ]),
    labelX: 444,
    labelY: 880,
    summary:
      'Your mobile base: Magic Mirror respecs, crew vendors and a safe place to rest and plan between excursions.',
    inset: true,
  },
  {
    id: 'z-a2-landing-beach',
    name: 'Driftwood Dunes & Landing Beach',
    shortName: 'Dunes',
    regionId: 'lady-vengeance-act2',
    level: { min: 9, max: 9 },
    tier: 'tier-1',
    // The south-central peninsula and the shore strip running north toward Driftwood’s east gate.
    polygon: closedShape([
      [522, 536], [555, 532], [590, 530], [600, 565], [645, 598], [662, 630],
      [692, 652], [706, 700], [690, 745], [640, 757], [560, 756], [510, 732],
      [496, 690], [506, 642], [522, 605], [516, 570],
    ]),
    labelX: 612,
    labelY: 718,
    summary:
      'Where you come ashore: sandy dunes on the peninsula south-east of Driftwood, a wrecked convoy on the road north and a bridgekeeper’s cottage across the river.',
  },
  {
    id: 'z-a2-driftwood',
    name: 'Driftwood Town',
    shortName: 'Driftwood',
    regionId: 'driftwood-town',
    level: { min: 9, max: 10 },
    tier: 'tier-2',
    polygon: closedShape([
      [322, 470], [342, 448], [400, 442], [460, 444], [505, 452], [540, 464],
      [576, 470], [580, 500], [550, 514], [514, 524], [506, 565], [488, 612],
      [450, 636], [395, 642], [340, 630], [318, 590], [322, 530],
    ]),
    labelX: 352,
    labelY: 612,
    summary:
      'The Magister-held port town on the southern bay: tavern, market, barracks, fisheries and docks. The hub for early Act II quests and vendors.',
  },
  {
    id: 'z-a2-undertavern',
    name: 'The Undertavern',
    shortName: 'Undertavern',
    regionId: 'driftwood-town',
    level: { min: 9, max: 11 },
    tier: 'tier-2',
    // Follows the tall, narrow cellar map centred in the inset.
    polygon: closedShape([[664, 812], [690, 810], [699, 832], [698, 876], [672, 880], [661, 850]]),
    labelX: 762,
    labelY: 848,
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
    // Between the western river and the eastern river, from the broken bridge down to Driftwood.
    polygon: closedShape([
      [410, 300], [440, 262], [462, 234], [492, 224], [516, 246], [542, 286],
      [600, 314], [655, 326], [672, 365], [664, 405], [620, 418], [590, 428],
      [582, 456], [540, 450], [505, 438], [460, 431], [406, 430], [402, 410],
      [406, 372], [420, 336],
    ]),
    labelX: 470,
    labelY: 300,
    summary:
      'Farmland and meadows north of Driftwood: Pet Pal quests, a witch’s cottage, roadside trouble, the river bridges and the Paladin checkpoint on the eastern road.',
  },
  {
    id: 'z-a2-reapers-bluffs',
    name: 'Reaper’s Bluffs & Wreckers’ Cave',
    shortName: 'Reaper’s Bluffs',
    regionId: 'wrecker-cave',
    level: { min: 11, max: 12 },
    tier: 'tier-4',
    polygon: closedShape([
      [50, 470], [90, 440], [140, 428], [180, 432], [215, 438], [255, 446],
      [302, 452], [318, 500], [312, 560], [308, 612], [292, 658], [240, 682],
      [190, 690], [140, 680], [95, 650], [55, 600], [42, 540],
    ]),
    labelX: 196,
    labelY: 540,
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
    // East of the river: the mansion on the northwestern hill above the walled graveyard.
    polygon: closedShape([
      [618, 432], [660, 414], [684, 380], [712, 382], [740, 402], [780, 400], [828, 408], [834, 470],
      [814, 530], [800, 600], [758, 638], [702, 642], [668, 616], [652, 580],
      [614, 556], [602, 500],
    ]),
    labelX: 726,
    labelY: 516,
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
      [92, 300], [120, 262], [175, 240], [215, 228], [262, 240], [300, 278],
      [350, 282], [394, 288], [402, 330], [390, 372], [386, 410], [340, 436],
      [300, 443], [255, 437], [215, 428], [150, 418], [100, 410], [82, 360],
    ]),
    labelX: 300,
    labelY: 400,
    summary:
      'Thick woods west of the Fields: traders, ruins, a demon hunter’s cabin, roadside altars and the ferry dock facing the strait.',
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
      [842, 408], [882, 398], [935, 378], [984, 380], [988, 450], [986, 560],
      [976, 640], [930, 668], [840, 662], [790, 642], [806, 600], [826, 530],
      [850, 470],
    ]),
    labelX: 912,
    labelY: 506,
    summary: 'Oil-soaked fields, a burning village, Magister-held gates and an ancient mine on the southeastern coast.',
    warning:
      'The oil-field tower rescue and the Ancient Temple at the bottom of the mines are among the deadliest fights in Act II (Level 13–15).',
  },
  {
    id: 'z-a2-sawmill',
    name: 'The Cullwoods & Lone Wolf Sawmill',
    shortName: 'Sawmill',
    regionId: 'paradise-downs-sawmill',
    level: { min: 13, max: 14 },
    tier: 'tier-5',
    // North-central hills east of the strait: the elven camp clearing below the walled sawmill.
    polygon: closedShape([
      [556, 60], [590, 32], [650, 24], [714, 32], [742, 70], [740, 140],
      [726, 200], [738, 260], [734, 312], [690, 326], [655, 318], [600, 306],
      [552, 282], [534, 240], [545, 160], [550, 100],
    ]),
    labelX: 610,
    labelY: 205,
    summary:
      'Wooded northern hills: an elven camp in the southern clearing and a fortified mercenary compound to the north. You can get inside peacefully and pick when the fighting starts.',
    warning: 'The four seasonal statues in the south-western grove start a Level 14 fight once solved — leave them for later.',
  },
  {
    id: 'z-a2-paradise-downs',
    name: 'Paradise Downs',
    shortName: 'Paradise Downs',
    regionId: 'paradise-downs-sawmill',
    level: { min: 14, max: 15 },
    tier: 'tier-6',
    polygon: closedShape([
      [764, 40], [850, 30], [930, 44], [970, 100], [975, 200], [965, 290],
      [930, 352], [860, 364], [790, 354], [756, 320], [752, 260], [742, 200],
      [754, 140], [762, 80],
    ]),
    labelX: 870,
    labelY: 210,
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
      [232, 100], [255, 58], [300, 32], [380, 26], [452, 38], [484, 80],
      [482, 150], [458, 196], [420, 222], [368, 236], [326, 228], [288, 200],
      [246, 190], [226, 145],
    ]),
    labelX: 398,
    labelY: 60,
    summary: 'A shadowed island across the Deathfog strait and the last region of Reaper’s Coast.',
    warning: 'Even the crossing is hazardous. Do not set foot here below Level 15.',
  },
];

// ---------------------------------------------------------------------------
// Waypoints (positions from the calibrated in-game waypoint shrines)
// ---------------------------------------------------------------------------

const WAYPOINTS: MapWaypoint[] = [
  {
    id: 'wp-a2-beachhead',
    name: 'Reaper’s Coast — Driftwood Dunes',
    zoneId: 'z-a2-landing-beach',
    x: 656,
    y: 691,
    level: 9,
    note: 'First waypoint after coming ashore.',
  },
  { id: 'wp-a2-driftwood-square', name: 'Driftwood — Square', zoneId: 'z-a2-driftwood', x: 432, y: 530, level: 9 },
  { id: 'wp-a2-driftwood-fields', name: 'Driftwood — Fields', zoneId: 'z-a2-driftwood-fields', x: 488, y: 250, level: 10 },
  { id: 'wp-a2-reapers-bluffs', name: 'Reaper’s Bluffs', zoneId: 'z-a2-reapers-bluffs', x: 172, y: 444, level: 11 },
  {
    id: 'wp-a2-wreckers-cave',
    name: 'Wreckers’ Cave',
    zoneId: 'z-a2-reapers-bluffs',
    x: 71,
    y: 538,
    level: 11,
    note: 'At the cave mouth on the western coast; unlocks once you reach it.',
  },
  { id: 'wp-a2-stonegarden', name: 'Stonegarden', zoneId: 'z-a2-stonegarden', x: 780, y: 464, level: 12 },
  { id: 'wp-a2-cloisterwood', name: 'Cloisterwood', zoneId: 'z-a2-cloisterwood', x: 245, y: 343, level: 12 },
  { id: 'wp-a2-elven-camp', name: 'Elven Camp — Cullwoods', zoneId: 'z-a2-sawmill', x: 650, y: 263, level: 13 },
  {
    id: 'wp-a2-paladin-bridgehead',
    name: 'Paladin Bridgehead',
    zoneId: 'z-a2-driftwood-fields',
    x: 588,
    y: 357,
    level: 13,
    note: 'The Paladin checkpoint on the eastern road out of the Fields.',
  },
  { id: 'wp-a2-blackpits', name: 'Blackpits', zoneId: 'z-a2-blackpits', x: 966, y: 392, level: 13 },
  { id: 'wp-a2-blackpits-mines', name: 'Blackpits — Mines', zoneId: 'z-a2-blackpits', x: 960, y: 614, level: 14 },
  { id: 'wp-a2-paradise-downs', name: 'Paradise Downs', zoneId: 'z-a2-paradise-downs', x: 806, y: 232, level: 14 },
  { id: 'wp-a2-bloodmoon-island', name: 'Bloodmoon Island', zoneId: 'z-a2-bloodmoon-island', x: 435, y: 149, level: 15 },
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
  /** In-game X:Y from the linked Grimoire entry (Hint+ only). */
  coordinates?: string;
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
    ...(pin.coordinates !== undefined ? { coordinates: pin.coordinates } : {}),
    ...(step.hint !== undefined ? { hint: step.hint } : {}),
    ...(pin.sourceMaster ? { sourceMaster: true } : {}),
    ...(pin.relicSet ? { relicSet: pin.relicSet } : {}),
    ...(pin.underground ? { underground: true } : {}),
    ...(pin.insetId ? { insetId: pin.insetId } : {}),
  };
}

const SHIP = { zoneId: 'z-a2-lady-vengeance', insetId: 'in-a2-lady-vengeance' } as const;
const UNDERTAVERN = { zoneId: 'z-a2-undertavern', insetId: 'in-a2-undertavern' } as const;
const DUNES = 'z-a2-landing-beach';
const DRIFTWOOD = 'z-a2-driftwood';
const FIELDS = 'z-a2-driftwood-fields';
const BLUFFS = 'z-a2-reapers-bluffs';
const STONEGARDEN = 'z-a2-stonegarden';
const CLOISTERWOOD = 'z-a2-cloisterwood';
const BLACKPITS = 'z-a2-blackpits';
const SAWMILL = 'z-a2-sawmill';
const PARADISE = 'z-a2-paradise-downs';
const BLOODMOON = 'z-a2-bloodmoon-island';

const STEP_MARKERS: MapMarker[] = [
  // Ship (inset): the main deck amidships and the stern quarters.
  stepMarker('ts-a2-lady-vengeance-setup', { ...SHIP, x: 290, y: 846 }),
  // Landing dunes: the convoy on the peninsula road north of the shrine.
  stepMarker('ts-a2-wrecked-caravan', { zoneId: DUNES, x: 585, y: 664, coordinates: 'X:458, Y:10' }),
  // Driftwood: gallows on the east approach road, Meistr Siva’s house in the north-east of town.
  stepMarker('ts-a2-siva-gallows', { zoneId: DRIFTWOOD, x: 548, y: 488, coordinates: 'X:429, Y:146' }),
  stepMarker('ts-a2-spirit-vision-ritual', { zoneId: DRIFTWOOD, x: 472, y: 462, coordinates: 'X:382, Y:151' }),
  stepMarker('ts-a2-driftwood-town-quests', {
    zoneId: DRIFTWOOD,
    x: 398,
    y: 486,
    kind: 'hub',
    coordinates: 'X:312, Y:149',
  }),
  stepMarker('ts-a2-driftwood-vendors-crafting', { zoneId: DRIFTWOOD, x: 410, y: 540 }),
  // Undertavern (inset): the tavern hall mid-cellar, the arena pit at the top.
  stepMarker('ts-a2-undertavern', { ...UNDERTAVERN, x: 684, y: 856, kind: 'hub', coordinates: 'X:421, Y:765' }),
  stepMarker('ts-a2-driftwood-arena', { ...UNDERTAVERN, x: 680, y: 824, coordinates: 'X:390, Y:750' }),
  // Fields: the witch’s cottage north of town.
  stepMarker('ts-a2-driftwood-fields', { zoneId: FIELDS, x: 478, y: 392 }),
  // Raised drawbridge to the bridgekeeper’s cottage across the river.
  stepMarker('ts-a2-eastern-bridge', { zoneId: DUNES, x: 612, y: 596, coordinates: 'X:497, Y:65' }),
  // Reaper’s Bluffs: altar on the southern heights, cave mouth on the western coast.
  stepMarker('ts-a2-vulture-ritual', {
    zoneId: BLUFFS,
    x: 274,
    y: 641,
    relicSet: 'vulture-set',
    coordinates: 'X:217, Y:28',
  }),
  stepMarker('ts-a2-wreckers-cave', { zoneId: BLUFFS, x: 90, y: 528, underground: true, coordinates: 'X:74, Y:115' }),
  stepMarker('ts-a2-wreckers-cave-boss', {
    zoneId: BLUFFS,
    x: 96,
    y: 580,
    underground: true,
    sourceMaster: true,
  }),
  stepMarker('ts-a2-second-ritual', { zoneId: DRIFTWOOD, x: 492, y: 470, coordinates: 'X:382, Y:151' }),
  // Stonegarden: waypoint and gates, the mansion on the north-west hill, crypts across the graveyard.
  stepMarker('ts-a2-stonegarden-arrival', { zoneId: STONEGARDEN, x: 762, y: 486 }),
  stepMarker('ts-a2-stonegarden-mansion-visit', {
    zoneId: STONEGARDEN,
    x: 645,
    y: 458,
    sourceMaster: true,
    coordinates: 'X:505, Y:165',
  }),
  stepMarker('ts-a2-stonegarden-graveyard-fights', {
    zoneId: STONEGARDEN,
    x: 736,
    y: 572,
    coordinates: 'X:575, Y:81',
  }),
  // Cloisterwood: traders in the southern woods, the cabin by the north shore, the ruins at the centre.
  stepMarker('ts-a2-cloisterwood-camps', { zoneId: CLOISTERWOOD, x: 205, y: 392, kind: 'hub', coordinates: 'X:163, Y:220' }),
  stepMarker('ts-a2-demon-hunter-cabin', {
    zoneId: CLOISTERWOOD,
    x: 372,
    y: 305,
    sourceMaster: true,
    coordinates: 'X:292, Y:287',
  }),
  stepMarker('ts-a2-cloisterwood-ruins-hannag', {
    zoneId: CLOISTERWOOD,
    x: 258,
    y: 322,
    sourceMaster: true,
    coordinates: 'X:204, Y:274',
  }),
  stepMarker('ts-a2-three-altars', { zoneId: CLOISTERWOOD, x: 135, y: 330, coordinates: 'X:115, Y:269' }),
  stepMarker('ts-a2-heroes-rest', { zoneId: STONEGARDEN, x: 700, y: 520, coordinates: 'X:535, Y:135' }),
  // Spore trail north of Driftwood, on the way toward the elven camp.
  stepMarker('ts-a2-contamination-fight', {
    zoneId: FIELDS,
    x: 540,
    y: 318,
    relicSet: 'contamination-set',
    coordinates: 'X:423, Y:277',
  }),
  // Paladin checkpoint on the eastern road (the way on to the Blackpits).
  stepMarker('ts-a2-paladin-bridgehead', { zoneId: FIELDS, x: 603, y: 390, kind: 'hub', coordinates: 'X:472, Y:223' }),
  // Blackpits: the burning village by the gates, the tower prisoner on the eastern oil fields.
  stepMarker('ts-a2-blackpits-burning-house', { zoneId: BLACKPITS, x: 862, y: 470 }),
  stepMarker('ts-a2-blackpits-tower', { zoneId: BLACKPITS, x: 936, y: 557, coordinates: 'X:730, Y:93' }),
  // Cullwoods: the walled sawmill to the north.
  stepMarker('ts-a2-sawmill', {
    zoneId: SAWMILL,
    x: 684,
    y: 93,
    sourceMaster: true,
    coordinates: 'X:535, Y:450',
  }),
  stepMarker('ts-a2-sawmill-undead-bounty', { zoneId: SAWMILL, x: 620, y: 152, coordinates: 'X:485, Y:405' }),
  // Seasonal shrine grove east of the Fields waypoint, inside the Cullwoods.
  stepMarker('ts-a2-seasonal-trial', { zoneId: SAWMILL, x: 568, y: 236, coordinates: 'X:445, Y:340' }),
  stepMarker('ts-a2-blackpits-ancient-temple', {
    zoneId: BLACKPITS,
    x: 940,
    y: 590,
    underground: true,
    relicSet: 'swornbreaker',
    coordinates: 'X:749, Y:49',
  }),
  stepMarker('ts-a2-stonegarden-mansion-showdown', {
    zoneId: STONEGARDEN,
    x: 668,
    y: 440,
    coordinates: 'X:505, Y:165',
  }),
  // Paradise Downs: ruined farmhouses in the south, the boss in the north-eastern corner.
  stepMarker('ts-a2-paradise-downs', {
    zoneId: PARADISE,
    x: 852,
    y: 300,
    sourceMaster: true,
    coordinates: 'X:665, Y:291',
  }),
  stepMarker('ts-a2-paradise-downs-boss', { zoneId: PARADISE, x: 905, y: 92 }),
  // Western river bridge between the Fields and Cloisterwood.
  stepMarker('ts-a2-river-bridge-troll', { zoneId: FIELDS, x: 418, y: 396, coordinates: 'X:329, Y:217' }),
  // Flaming cliff on Cloisterwood’s north-west coast.
  stepMarker('ts-a2-cloisterwood-cliff-witch', { zoneId: CLOISTERWOOD, x: 272, y: 268 }),
  // Bloodmoon Island: ferry landing on the south-west shore, the tree at the centre, the vaults to the east,
  // the boss on the southern point.
  stepMarker('ts-a2-bloodmoon-crossing', { zoneId: BLOODMOON, x: 262, y: 176 }),
  stepMarker('ts-a2-bloodmoon-ancestor-tree', { zoneId: BLOODMOON, x: 352, y: 102, coordinates: 'X:278, Y:443' }),
  stepMarker('ts-a2-bloodmoon-vaults', {
    zoneId: BLOODMOON,
    x: 464,
    y: 84,
    underground: true,
    coordinates: 'X:367, Y:461',
  }),
  stepMarker('ts-a2-bloodmoon-island-boss', {
    zoneId: BLOODMOON,
    x: 350,
    y: 218,
    sourceMaster: true,
    coordinates: 'X:276, Y:355',
  }),
  stepMarker('ts-a2-source-mastery', { zoneId: DRIFTWOOD, x: 480, y: 489, coordinates: 'X:382, Y:151' }),
  stepMarker('ts-a2-leave-reapers-coast', { ...SHIP, x: 368, y: 846 }),
];

/** Curated landmarks that no Tactician step fronts directly. */
const LANDMARK_MARKERS: MapMarker[] = [
  {
    id: 'mk-a2-shoreline-lamp',
    act: 'act2',
    zoneId: BLUFFS,
    kind: 'quest',
    title: 'Something Half-Buried on the Shore',
    subtitle: 'Reaper’s Bluffs — Southwestern Sand',
    x: 243,
    y: 659,
    level: { min: 9, max: 16 },
    danger: 'moderate',
    priority: 'optional',
    entryIds: ['u-a2-djinns-scimitar', 'u-a2-djinns-gift'],
    coordinates: 'X:193, Y:14',
    summary:
      'Something glints in the sand of the little beach below the southwestern bluffs. What it leads to scales with your party, so it is worth a look at any level.',
    hint: 'Pick up the old lamp and give it a rub. A clever tongue earns a better bargain than a blade.',
  },
  {
    id: 'mk-a2-beached-shark',
    act: 'act2',
    zoneId: DUNES,
    kind: 'quest',
    title: 'The Beached Shark',
    subtitle: 'Driftwood Dunes — Southern Cove',
    x: 582,
    y: 736,
    level: { min: 9, max: 10 },
    danger: 'low',
    priority: 'optional',
    entryIds: ['sec-a2-driftwood-beach-shark'],
    coordinates: 'X:456, Y:-45',
    summary: 'A stranded sea creature lies dying in a cove on the southern dunes. A short, memorable stop for Pet Pal characters.',
    hint: 'Talk to the shark with Pet Pal before it is gone, then search what it leaves behind.',
  },
  {
    id: 'mk-a2-ambushed-supply-cart',
    act: 'act2',
    zoneId: BLUFFS,
    kind: 'quest',
    title: 'Ambushed Supply Cart',
    subtitle: 'Reaper’s Bluffs — Western Road',
    x: 248,
    y: 457,
    level: { min: 10, max: 11 },
    danger: 'low',
    priority: 'optional',
    entryIds: ['q-a2-aggressive-takeover', 'q-a2-red-ink-in-the-ledger'],
    coordinates: 'X:190, Y:168',
    summary:
      'A wrecked trader’s cart on the road west of Driftwood, tied to a merchant’s missing delivery in town. Look around before you report back.',
    hint: 'High Wits, a shovel and Spirit Vision each turn up something at the cart.',
  },
  {
    id: 'mk-a2-soot-stained-statue',
    act: 'act2',
    zoneId: BLUFFS,
    kind: 'quest',
    title: 'The Soot-Stained Statue',
    subtitle: 'Reaper’s Bluffs — Clifftop Shrine',
    x: 233,
    y: 619,
    level: { min: 11, max: 12 },
    danger: 'moderate',
    priority: 'optional',
    entryIds: ['q-a2-the-burning-prophet'],
    coordinates: 'X:185, Y:45',
    summary: 'A blackened statue on the southern bluffs, ringed by braziers that refuse to stay lit.',
    hint: 'Lighting the braziers one at a time will not work; they all need to burn at once.',
  },
  {
    id: 'mk-a2-fog-shrouded-wreck',
    act: 'act2',
    zoneId: BLUFFS,
    kind: 'quest',
    title: 'Fog-Shrouded Shipwreck',
    subtitle: 'Reaper’s Bluffs — Northwestern Shoreline',
    x: 128,
    y: 456,
    level: { min: 12, max: 12 },
    danger: 'high',
    priority: 'optional',
    entryIds: ['u-a2-captains-compass-amulet', 'q-a2-drowning-her-sorrows'],
    coordinates: 'X:107, Y:177',
    summary: 'A wreck off the western bluffs, choked with lethal fog. Living characters should not wander in unprepared.',
    hint: 'Teleportation, or a party member who does not need to breathe, reaches the wreck safely. A grieving captain in the Driftwood tavern knows this ship.',
  },
  {
    id: 'mk-a2-eternal-flames-relic',
    act: 'act2',
    zoneId: STONEGARDEN,
    kind: 'quest',
    title: 'Relic Lead by the Eternal Flames',
    subtitle: 'Stonegarden — Dragon Flame Statues',
    x: 756,
    y: 544,
    level: { min: 12, max: 12 },
    danger: 'low',
    priority: 'recommended',
    entryIds: ['q-a2-a-hunger-from-beyond', 'u-a2-devourers-steps', 'sec-a2-stonegarden-hidden-chests'],
    coordinates: 'X:591, Y:103',
    summary: 'A Relics of Rivellon trail from Act I continues in the corner of the graveyard beside the eternal dragon flames.',
    hint: 'A visitor ledger in the mansion mentions a shady digger. Search near the flames with Spirit Vision active.',
    relicSet: 'devourer-set',
  },
  {
    id: 'mk-a2-hunters-buried-cache',
    act: 'act2',
    zoneId: STONEGARDEN,
    kind: 'quest',
    title: 'Hunter’s Buried Cache',
    subtitle: 'Stonegarden — Outside the Northern Wall',
    x: 697,
    y: 392,
    level: { min: 12, max: 12 },
    danger: 'low',
    priority: 'optional',
    entryIds: ['u-a2-antler-bow'],
    coordinates: 'X:543, Y:227',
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
    'The in-game Reaper’s Coast map. You land on the dunes south-east of Driftwood; the Fields and Cloisterwood rise to the north and west above Reaper’s Bluffs, Stonegarden and the Blackpits lie east across the river, the Sawmill and Paradise Downs hold the northern hills, and Bloodmoon Island waits across the strait. Zone colours track enemy level from Level 9 on the beach to Level 16 on the island, and every Tactician walkthrough step has a pin.',
  levelRange: { ...ACT2_TACTICIAN_GUIDE.levelRange },
  viewBox: { width: 1000, height: 900 },
  baseImage: { src: './maps/act2-reapers-coast.webp', x: 0, y: 0, width: 1000, height: 763 },
  terrain: [],
  insets: INSETS,
  zones: ZONES,
  waypoints: WAYPOINTS,
  markers: [...STEP_MARKERS, ...LANDMARK_MARKERS],
};
