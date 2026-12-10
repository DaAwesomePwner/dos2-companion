import type {
  ActMapData,
  MapBaseImage,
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
 * Act IV — Arx & Epilogue cartography (viewBox 1000 × 840, North = top).
 *
 * The exact in-game Arx minimap (`act4-arx.webp`, 1600 × 1854) fills the left of the frame
 * at 725 × 840 units; every zone, waypoint and pin below is traced on that raster. Arx is an
 * island capital: the Cathedral citadel crowns the north, the burning Consulate sits on the
 * northwestern peninsula, the noble estate and its gardens fill the western peninsula, the Black
 * House stands on the northeastern island, and the square, barracks and townhouses fill the
 * centre. A single bridge runs south from the City Gates to the Outskirts, where the ruined
 * camps, the harbour on the southeastern shore and your ship's landing spread across the
 * southern cliffs. The sewers and the tomb beneath the Cathedral are drawn as stacked raster
 * insets in the right-hand column, below the compass rose.
 */

const round = (value: number): number => Math.round(value * 10) / 10;

type Point = readonly [number, number];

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

/**
 * Approximate in-game `X:Y` for a point on the Arx base map (Hint+ only). In-game X grows east
 * and Y grows north; the isotropic scale and origin are a least-squares fit to published in-game
 * references (Toymaker's shop x:282 y:301, Schoolhouse x:409 y:236). Expect roughly ±10 units.
 */
const IN_GAME = { originX: 61.6, originY: 513.1, scale: 0.706 } as const;
const inGame = (x: number, y: number): string =>
  `X:${Math.round(IN_GAME.originX + x * IN_GAME.scale)}, Y:${Math.round(IN_GAME.originY - y * IN_GAME.scale)}`;

// ---------------------------------------------------------------------------
// Base map & terrain
// ---------------------------------------------------------------------------

/** Exact in-game minimap; 725 × 840 preserves the native 1600 × 1854 aspect ratio. */
const BASE_IMAGE: MapBaseImage = { src: './maps/act4-arx.webp', x: 0, y: 0, width: 725, height: 840 };

/** The raster already draws the island, canals, walls, bridges and docks; only light labels remain. */
const TERRAIN: MapTerrainFeature[] = [
  { id: 't-a4-label-title', kind: 'label', x: 112, y: 560, text: 'Arx', subtext: 'Capital of the Divine Order' },
  { id: 't-a4-label-harbour', kind: 'label', x: 640, y: 500, text: 'Harbour' },
];

// ---------------------------------------------------------------------------
// Insets
// ---------------------------------------------------------------------------

const INSETS: MapInsetBox[] = [
  {
    id: 'in-a4-sewers',
    title: 'Arx Sewers & Underworld',
    subtitle: 'Tunnels beneath the city',
    x: 734,
    y: 120,
    width: 256,
    height: 320,
    anchorX: 448,
    anchorY: 416,
    zoneId: 'z-a4-sewers',
    image: './maps/in-a4-sewers.webp',
  },
  {
    id: 'in-a4-lucians-tomb',
    title: 'Lucian’s Tomb & Epilogue',
    subtitle: 'Beneath the Cathedral of the Divine',
    x: 734,
    y: 454,
    width: 256,
    height: 374,
    anchorX: 337,
    anchorY: 98,
    zoneId: 'z-a4-lucians-tomb',
    image: './maps/in-a4-lucians-tomb.webp',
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
      [298, 472], [352, 470], [402, 478], [452, 484], [522, 500], [600, 506], [652, 514],
      [670, 548], [662, 600], [622, 640], [574, 688], [542, 728], [482, 760], [420, 768],
      [382, 742], [332, 692], [272, 672], [246, 632], [254, 590], [288, 560], [302, 520],
    ]),
    labelX: 590,
    labelY: 640,
    summary:
      'The southern cliffs outside the walls: where you land, the bridge north to the City Gates, the ruined harbour on the southeastern shore and the camps strung along the trails.',
    warning: 'A fog-wrapped camp on the southern cliffs is a Level 20 fight, and the harbour waters hide something enormous.',
  },
  {
    id: 'z-a4-city',
    name: 'City of Arx — Square, Barracks & Toymaker',
    shortName: 'Arx City',
    regionId: 'arx-city',
    level: { min: 18, max: 19 },
    tier: 'tier-2',
    polygon: closedShape([
      [280, 268], [330, 262], [395, 262], [436, 268], [438, 340], [450, 392], [484, 404],
      [492, 430], [478, 450], [440, 450], [395, 462], [345, 466], [306, 460], [286, 440],
      [278, 400], [276, 330],
    ]),
    labelX: 400,
    labelY: 446,
    summary:
      'The heart of the capital: the market square and its vendors, the occupied barracks on the southern shore, a toy shop north of the square and townhouses full of quests.',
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
      [160, 150], [202, 138], [250, 144], [270, 176], [274, 230], [266, 276], [240, 290],
      [186, 292], [152, 278], [140, 230], [144, 182],
    ]),
    labelX: 236,
    labelY: 160,
    summary:
      'A burning diplomatic compound on the northwestern peninsula of the city, with a wrecked ship on the shore behind it.',
    warning: 'The fires inside never go out and some enemies refuse to stay dead. Bring fire resistance and surface control.',
  },
  {
    id: 'z-a4-kemm-estate',
    name: 'Western Estate, Gardens & Vault',
    shortName: 'Estate',
    regionId: 'kemms-mansion-vault',
    level: { min: 19, max: 20 },
    tier: 'tier-4',
    polygon: closedShape([
      [56, 330], [86, 302], [150, 298], [214, 296], [256, 302], [262, 350], [258, 400],
      [236, 438], [160, 442], [96, 432], [52, 396],
    ]),
    labelX: 90,
    labelY: 418,
    summary:
      'A grand mansion and walled gardens on the western peninsula of the city, with a tea salon, visiting traders and a vault below the grounds.',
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
      [450, 140], [520, 132], [572, 160], [594, 205], [585, 252], [562, 268], [568, 320],
      [562, 372], [546, 404], [504, 412], [486, 394], [462, 384], [454, 340], [454, 272],
      [446, 200],
    ]),
    labelX: 548,
    labelY: 148,
    summary:
      'The northeastern island and the eastern avenues around a shuttered house that the locals avoid. Expect trouble in the streets.',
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
      [302, 60], [332, 48], [368, 50], [420, 62], [446, 90], [446, 150], [440, 214],
      [420, 248], [380, 256], [330, 256], [300, 238], [292, 170], [294, 100],
    ]),
    labelX: 414,
    labelY: 76,
    summary: 'The great Cathedral citadel on the northern heights, reached by the avenue north from the square. Pilgrims gather in its halls.',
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
      [790, 212], [880, 208], [940, 240], [972, 262], [966, 304], [932, 320], [916, 372],
      [870, 386], [820, 388], [796, 342], [758, 330], [754, 280], [772, 240],
    ]),
    labelX: 862,
    labelY: 420,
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
      [815, 524], [944, 524], [946, 620], [952, 700], [944, 750], [902, 770], [896, 812],
      [818, 812], [812, 770], [800, 700], [806, 620],
    ]),
    labelX: 930,
    labelY: 800,
    summary: 'The crypt beneath the Cathedral: puzzle chambers, the final battle and the voyage’s end aboard your ship.',
    warning: 'Dropping through the final hatch is one way. There is no return to the city afterwards.',
    inset: true,
  },
];

// ---------------------------------------------------------------------------
// Waypoints
// ---------------------------------------------------------------------------

const waypoint = (
  id: string,
  name: string,
  zoneId: string,
  x: number,
  y: number,
  level: number,
  note?: string,
): MapWaypoint => ({ id, name, zoneId, x, y, level, coordinates: inGame(x, y), ...(note ? { note } : {}) });

const WAYPOINTS: MapWaypoint[] = [
  waypoint('wp-a4-outskirts', 'Arx — Outskirts', 'z-a4-outskirts', 410, 651, 18, 'First waypoint after you arrive.'),
  waypoint('wp-a4-harbour', 'Arx — Harbour', 'z-a4-outskirts', 526, 560, 18),
  waypoint('wp-a4-city-square', 'Arx — City Square', 'z-a4-city', 315, 376, 18),
  waypoint('wp-a4-sewers', 'Arx — Sewers', 'z-a4-city', 448, 416, 19, 'Unlocks once you find the way down.'),
  waypoint('wp-a4-consulate', 'Arx — Lizard Consulate', 'z-a4-consulate', 238, 278, 19),
  waypoint('wp-a4-estate', 'Arx — Western Estate', 'z-a4-kemm-estate', 160, 322, 19),
  waypoint('wp-a4-cathedral', 'Arx — Cathedral', 'z-a4-cathedral', 357, 203, 20),
  waypoint(
    'wp-a4-lucians-tomb',
    'Lucian’s Tomb',
    'z-a4-cathedral',
    322,
    106,
    20,
    'Inside the crypt beneath the Cathedral; unlocks once you descend.',
  ),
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
  /** In-game `X:Y` (Hint+ only). */
  coordinates?: string;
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
    ...(pin.coordinates ? { coordinates: pin.coordinates } : {}),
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

/** Overworld pin at its traced map position, with in-game coordinates taken from the same point. */
const at = (x: number, y: number) => ({ x, y, coordinates: inGame(x, y) });

// Overworld pins sit on the calibrated in-game landmark they front. Underground and inset pins use
// the coordinates recorded for that sub-level in the Grimoire where one exists.
const STEP_MARKERS: MapMarker[] = [
  // Outskirts: the ship's landing on the southern cliffs, the gate bridge, the harbour to the east.
  stepMarker('ts-a4-crash-site', { ...OUTSKIRTS, ...at(493, 715), kind: 'hub' }),
  stepMarker('ts-a4-bridge-siege', { ...OUTSKIRTS, ...at(328, 508) }),
  stepMarker('ts-a4-harbour-kraken', { ...OUTSKIRTS, ...at(637, 562) }),
  // City: square market, barracks and prison on the southern shore, townhouses north of the square.
  stepMarker('ts-a4-arx-city-arrival', { ...CITY, ...at(330, 345), kind: 'hub' }),
  stepMarker('ts-a4-magister-barracks', { ...CITY, ...at(407, 395) }),
  stepMarker('ts-a4-barracks-prison', { ...CITY, ...at(364, 404), underground: true }),
  stepMarker('ts-a4-blood-dowry', { ...CITY, ...at(376, 304) }),
  stepMarker('ts-a4-toymaker', { ...CITY, ...at(310, 305) }),
  stepMarker('ts-a4-silence-broken', { ...OUTSKIRTS, ...at(415, 501) }),
  // Sewers inset.
  stepMarker('ts-a4-sewers-thieves-guild', { ...SEWERS, x: 835, y: 358, kind: 'hub', coordinates: 'X:185, Y:620' }),
  stepMarker('ts-a4-sewers-boss', { ...SEWERS, x: 910, y: 312, coordinates: 'X:263, Y:667' }),
  stepMarker('ts-a4-burning-consulate', { ...CONSULATE, ...at(207, 246) }),
  stepMarker('ts-a4-spore-laboratory', { ...SEWERS, x: 936, y: 272, relicSet: 'contamination-set' }),
  // Western estate: mansion, garden vault entrance, and the vault depths beneath the southern grounds.
  stepMarker('ts-a4-estate-tea-salon', { ...ESTATE, ...at(176, 348) }),
  stepMarker('ts-a4-estate-vault', { ...ESTATE, ...at(129, 346), underground: true }),
  stepMarker('ts-a4-estate-vault-boss', { ...ESTATE, x: 226, y: 402, underground: true, coordinates: 'X:514, Y:1025' }),
  stepMarker('ts-a4-sealed-sewer-cage', { ...SEWERS, x: 812, y: 268, coordinates: 'X:159, Y:747' }),
  stepMarker('ts-a4-street-ambushes', { ...EASTERN, ...at(492, 350) }),
  stepMarker('ts-a4-devourer-realm', { ...CONSULATE, ...at(215, 176), relicSet: 'devourer-set' }),
  stepMarker('ts-a4-misty-camp', { ...OUTSKIRTS, ...at(433, 715) }),
  // Northeastern island.
  stepMarker('ts-a4-candle-realm', { ...EASTERN, ...at(500, 240) }),
  stepMarker('ts-a4-black-house-boss', { ...EASTERN, ...at(479, 183) }),
  stepMarker('ts-a4-path-of-blood', { ...CATHEDRAL, ...at(340, 92) }),
  // Tomb inset: entrance corridor at the bottom, the great hall, then the final chamber.
  stepMarker('ts-a4-tomb-puzzles', { ...TOMB, x: 856, y: 788, underground: true }),
  stepMarker('ts-a4-final-prep', { ...TOMB, x: 856, y: 754, underground: true }),
  stepMarker('ts-a4-final-boss', { ...TOMB, x: 868, y: 696, underground: true }),
  stepMarker('ts-a4-epilogue', { ...TOMB, x: 868, y: 560 }),
];

/** Curated landmarks that no Tactician step fronts directly. */
const LANDMARK_MARKERS: MapMarker[] = [
  {
    id: 'mk-a4-outskirts-faithful-trail',
    act: 'act4',
    zoneId: 'z-a4-outskirts',
    kind: 'quest',
    title: 'Trader’s Camp & the Cliff Trail',
    subtitle: 'Arx Outskirts — Cliff Trail East of the Gates',
    x: 455,
    y: 511,
    coordinates: inGame(455, 511),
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
    x: 160,
    y: 212,
    coordinates: inGame(160, 212),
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
    subtitle: 'City of Arx — Shore Behind the Barracks',
    x: 470,
    y: 432,
    coordinates: inGame(470, 432),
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
    subtitle: 'Western Arx — Inner Vault Sanctum',
    x: 204,
    y: 420,
    coordinates: 'X:510, Y:1032',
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
    subtitle: 'Cathedral of the Divine — Southern Steps',
    x: 380,
    y: 233,
    coordinates: inGame(380, 233),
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
    x: 339,
    y: 181,
    coordinates: inGame(339, 181),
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
    'The island capital and its southern outskirts on the in-game map, charted by threat from the Level 18 landing across the gate bridge to the Level 20 Cathedral citadel. Every Tactician walkthrough step has a pin, and the sewers and the tomb beneath the Cathedral are drawn as insets.',
  levelRange: { ...ACT4_TACTICIAN_GUIDE.levelRange },
  viewBox: { width: 1000, height: 840 },
  baseImage: BASE_IMAGE,
  terrain: TERRAIN,
  insets: INSETS,
  zones: ZONES,
  waypoints: WAYPOINTS,
  markers: [...STEP_MARKERS, ...LANDMARK_MARKERS],
};
