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
 * Act I — Fort Joy & Reaper’s Eye, drawn over the exact in-game minimap
 * (`act1-reapers-eye.webp`, 2000 × 1572, rendered at 1000 × 786 in a 1000 × 930 viewBox; North = top).
 *
 * Geography follows the in-game map: the landing beach, Hidden Alcove and turtle beach line the
 * northwestern coast; the Fort Joy ghetto fills the southwest, with the Magister keep, courtyard
 * and harbour directly east of it and the elves’ cavern and a rocky beach to the south. The
 * Hollow Marshes open east of the ruined bridge, with the Ruined Castle and the Static Tower to
 * the north, the Sanctuary of Amadia on the southern peninsula, the frozen Dragon’s Beach on the
 * eastern shore, the Dark Cavern, Gargoyle’s Maze, the witch’s cave and the cliff tower in the
 * southeast, and the Abandoned Camp and Magister harbour on the northeastern headland. The
 * Merryweather, the Fort Joy dungeon and the Lady Vengeance are inset frames in the bottom strip.
 *
 * In-game `coordinates` come from Grimoire entries where one marks the spot; otherwise they are
 * projected from the minimap position (X ≈ (x + 142) / 1.626, Y ≈ (714 − y) / 1.700).
 */

type Point = readonly [number, number];

/** Straight-edged closed outline (absolute M/L/Z commands). */
const outline = (points: readonly Point[]): string =>
  `M ${points.map(([x, y]) => `${x} ${y}`).join(' L ')} Z`;

// ---------------------------------------------------------------------------
// Terrain — the raster base map already shows every coastline, road, river and cliff.
// ---------------------------------------------------------------------------

const TERRAIN: MapTerrainFeature[] = [];

// ---------------------------------------------------------------------------
// Insets (bottom strip, below the 786-unit-tall base map)
// ---------------------------------------------------------------------------

const INSETS: MapInsetBox[] = [
  {
    id: 'in-a1-merryweather',
    title: 'The Hold (Merryweather)',
    subtitle: 'Prison ship that founders off the landing beach',
    x: 16,
    y: 792,
    width: 256,
    height: 132,
    anchorX: 192,
    anchorY: 128,
    zoneId: 'z-a1-merryweather',
    image: './maps/in-a1-merryweather.webp',
  },
  {
    id: 'in-a1-fort-joy-dungeon',
    title: 'Fort Joy Dungeon & Ancient Passage',
    subtitle: 'Beneath the ghetto and the keep',
    x: 288,
    y: 792,
    width: 424,
    height: 132,
    anchorX: 309,
    anchorY: 437,
    zoneId: 'z-a1-fort-joy-dungeon',
    image: './maps/in-a1-fort-joy-dungeon.webp',
  },
  {
    id: 'in-a1-lady-vengeance',
    title: 'Lady Vengeance (Act I → II)',
    subtitle: 'Warship moored off the northern harbour',
    x: 728,
    y: 792,
    width: 256,
    height: 132,
    anchorX: 635,
    anchorY: 170,
    zoneId: 'z-a1-lady-vengeance',
    image: './maps/in-lady-vengeance.webp',
  },
];

// ---------------------------------------------------------------------------
// Zones — overworld outlines share edges so neighbouring zones never overlap.
// ---------------------------------------------------------------------------

const ZONES: MapZone[] = [
  {
    id: 'z-a1-merryweather',
    name: 'The Hold (Merryweather)',
    shortName: 'Merryweather',
    regionId: 'merryweather',
    level: { min: 1, max: 2 },
    tier: 'tier-1',
    polygon: outline([[86, 852], [196, 850], [206, 868], [196, 886], [86, 886], [78, 868]]),
    labelX: 230,
    labelY: 908,
    summary: 'The prison ship carrying you to Fort Joy: the tutorial, your first conversations and your first fights.',
    inset: true,
  },
  {
    id: 'z-a1-beach',
    name: 'Fort Joy — Beaches, Coves & Cavern',
    shortName: 'Beach & Cavern',
    regionId: 'fort-joy-beach',
    level: { min: 2, max: 4 },
    tier: 'tier-1',
    polygon: outline([
      [80, 175], [110, 130], [150, 100], [215, 92], [260, 95], [330, 108], [355, 140], [345, 190],
      [345, 250], [340, 290], [270, 300], [262, 352], [110, 356], [98, 370], [108, 528], [274, 526],
      [285, 530], [335, 535], [330, 575], [300, 600], [250, 618], [170, 612], [110, 575], [60, 540],
      [25, 500], [20, 420], [28, 330], [60, 300], [85, 250], [70, 200],
    ]),
    labelX: 250,
    labelY: 175,
    summary:
      'The coast wrapped around Fort Joy: the landing beach, turtle beach and hidden alcove in the northwest, rocky coves and a shipwreck on the western shore, and the elves’ cavern and a rocky beach south of the ghetto.',
    warning: 'The shipwreck crocodiles hit far harder than their Level 3–4 suggests — bring a full party.',
  },
  {
    id: 'z-a1-ghetto',
    name: 'Fort Joy — Ghetto & Arena',
    shortName: 'Ghetto',
    regionId: 'fort-joy-ghetto',
    level: { min: 2, max: 5 },
    tier: 'tier-2',
    polygon: outline([[98, 370], [110, 356], [262, 352], [272, 362], [274, 526], [108, 528]]),
    labelX: 150,
    labelY: 516,
    summary:
      'The walled prison camp in the southwest of Fort Joy: the front gate, the square, traders, a camp kitchen and an underground arena.',
    warning: 'The arena and the camp-kitchen gang are Level 4–5 fights. Finish the peaceful quests first.',
  },
  {
    id: 'z-a1-fort-joy-dungeon',
    name: 'Fort Joy Dungeon & Ancient Passage',
    shortName: 'Dungeon',
    regionId: 'fort-joy-dungeon',
    level: { min: 4, max: 5 },
    tier: 'tier-3',
    polygon: outline([
      [466, 828], [536, 828], [536, 852], [526, 858], [530, 882], [526, 912], [472, 912], [466, 882],
      [472, 858], [466, 852],
    ]),
    labelX: 610,
    labelY: 876,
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
    polygon: outline([
      [262, 352], [270, 300], [340, 290], [380, 295], [430, 300], [440, 340], [432, 400], [425, 470],
      [410, 530], [335, 535], [285, 530], [274, 526], [272, 362],
    ]),
    labelX: 388,
    labelY: 412,
    summary:
      'The Magister half of Fort Joy, east of the ghetto: the courtyard, the keep’s great hall and the harbour docks on the northern shore.',
    warning: 'Open fighting in the keep or on the docks pulls in many Level 5–6 Magisters at once.',
  },
  {
    id: 'z-a1-sanctuary',
    name: 'Sanctuary of Amadia',
    shortName: 'Sanctuary',
    regionId: 'seekers-camp',
    level: { min: 5, max: 6 },
    tier: 'tier-4',
    polygon: outline([
      [470, 560], [530, 566], [600, 566], [660, 560], [648, 595], [660, 632], [655, 700], [620, 745],
      [560, 760], [500, 750], [465, 710], [460, 640], [480, 600],
    ]),
    labelX: 560,
    labelY: 732,
    summary: 'A hidden Seeker refuge on the southern peninsula where you can heal, trade and plan the assault on the harbour.',
    warning: 'The wounded Seekers here are allies — keep fights away from the sanctuary.',
  },
  {
    id: 'z-a1-hollow-marshes',
    name: 'Hollow Marshes',
    shortName: 'Hollow Marshes',
    regionId: 'hollow-marshes',
    level: { min: 5, max: 8 },
    tier: 'tier-5',
    polygon: outline([
      [430, 300], [470, 285], [520, 300], [530, 388], [680, 388], [700, 395], [740, 400], [760, 410],
      [800, 405], [835, 402], [845, 440], [838, 480], [820, 505], [760, 500], [700, 500], [690, 560],
      [660, 560], [600, 566], [530, 566], [470, 560], [440, 545], [410, 530], [425, 470], [432, 400],
      [440, 340],
    ]),
    labelX: 540,
    labelY: 440,
    summary:
      'The swamps east of Fort Joy’s ruined bridge: roads full of Voidwoken and undead, burning ruins in the south and a frozen beach on the eastern shore.',
    warning: 'The frozen eastern beach holds a deadly Level 7–8 fight. Talk first and fight later.',
  },
  {
    id: 'z-a1-northern-ruins',
    name: 'Hollow Marshes — Ruined Castle & Static Tower',
    shortName: 'Ruined Castle',
    regionId: 'braccus-vault-armory',
    level: { min: 5, max: 7 },
    tier: 'tier-5',
    polygon: outline([
      [520, 300], [525, 250], [535, 205], [560, 195], [585, 215], [600, 235], [640, 232], [680, 240],
      [685, 300], [680, 388], [530, 388],
    ]),
    labelX: 620,
    labelY: 376,
    summary:
      'Old ruins in the northern marsh: a castle where a Magister squad corners the Seekers, a sealed armoury cellar beneath them and a crackling tower on the peninsula to the west.',
    warning: 'A Magister squad holds the ruined castle at Level 5–6, and the armoury cellar is a Level 6–7 trap gauntlet.',
  },
  {
    id: 'z-a1-braccus-vault',
    name: 'Dark Cavern Vault',
    shortName: 'Dark Cavern',
    regionId: 'braccus-vault-armory',
    level: { min: 6, max: 7 },
    tier: 'tier-5',
    polygon: outline([[660, 560], [690, 560], [730, 565], [736, 630], [700, 642], [660, 632], [648, 595]]),
    labelX: 697,
    labelY: 628,
    summary: 'A trapped cavern vault in the southeastern marsh, just west of the maze.',
    warning: 'The vault ends in a Level 6–7 boss fight among traps. Bring fire resistance and healing.',
  },
  {
    id: 'z-a1-gargoyle-maze',
    name: 'Gargoyle’s Maze, Witch’s Cave & Cliff Tower',
    shortName: 'Gargoyle’s Maze',
    regionId: 'gargoyle-maze',
    level: { min: 6, max: 8 },
    tier: 'tier-6',
    polygon: outline([
      [700, 500], [760, 500], [820, 505], [850, 540], [852, 620], [825, 680], [765, 692], [722, 665],
      [736, 630], [730, 565], [690, 560],
    ]),
    labelX: 790,
    labelY: 662,
    summary:
      'The southeastern marsh: a statue-guarded maze, a witch’s cave on the cliffs to its east and a cursed tower beyond them.',
    warning: 'The tower beyond the maze holds Level 7–8 undead. It is optional and best left until late in the act.',
  },
  {
    id: 'z-a1-abandoned-camp',
    name: 'Abandoned Camp & Harbour Assault',
    shortName: 'Abandoned Camp',
    regionId: 'seekers-camp',
    level: { min: 7, max: 9 },
    tier: 'tier-7',
    polygon: outline([
      [690, 195], [700, 150], [750, 130], [820, 140], [870, 170], [895, 240], [885, 320], [865, 385],
      [835, 402], [800, 405], [760, 410], [740, 400], [700, 395], [680, 388], [685, 300], [680, 240],
    ]),
    labelX: 836,
    labelY: 376,
    summary:
      'The northeastern headland: a deserted Seeker camp, a barricaded road and the Magister harbour where the act’s last battle on land is fought.',
    warning: 'The harbour assault is a deadly Level 8–9 fight. Clear the barricade and hit Level 8 first.',
  },
  {
    id: 'z-a1-lady-vengeance',
    name: 'Lady Vengeance (Act I → II)',
    shortName: 'Lady Vengeance',
    regionId: 'lady-vengeance-act1',
    level: { min: 8, max: 9 },
    tier: 'tier-7',
    polygon: outline([[770, 842], [950, 840], [958, 866], [950, 894], [770, 892], [752, 866]]),
    labelX: 786,
    labelY: 908,
    summary: 'The warship that carries you off Reaper’s Eye: your last chance to finalise the party and respec.',
    warning: 'Setting sail starts a deadly Level 9 battle. Prepare fully before giving the order.',
    inset: true,
  },
];

// ---------------------------------------------------------------------------
// Waypoints (in-game waypoint shrines)
// ---------------------------------------------------------------------------

const WAYPOINTS: MapWaypoint[] = [
  {
    id: 'wp-a1-fort-joy-beach',
    name: 'Fort Joy — Beach',
    zoneId: 'z-a1-beach',
    x: 192,
    y: 128,
    level: 2,
    coordinates: 'X:205, Y:345',
    note: 'First waypoint after you wash ashore, on the northwestern beach.',
  },
  {
    id: 'wp-a1-fort-joy-square',
    name: 'Fort Joy — Square',
    zoneId: 'z-a1-ghetto',
    x: 186,
    y: 452,
    level: 3,
    coordinates: 'X:202, Y:154',
    note: 'In the middle of the ghetto.',
  },
  {
    id: 'wp-a1-fort-joy-harbour',
    name: 'Fort Joy — Harbour',
    zoneId: 'z-a1-castle',
    x: 388,
    y: 326,
    level: 5,
    coordinates: 'X:326, Y:228',
    note: 'On the fort’s northern docks.',
  },
  {
    id: 'wp-a1-hollow-marshes-bridge',
    name: 'Hollow Marshes — Bridge',
    zoneId: 'z-a1-hollow-marshes',
    x: 477,
    y: 436,
    level: 5,
    coordinates: 'X:381, Y:163',
    note: 'Just across the ruined bridge east of Fort Joy.',
  },
  {
    id: 'wp-a1-ruined-castle',
    name: 'Hollow Marshes — Ruined Castle',
    zoneId: 'z-a1-northern-ruins',
    x: 618,
    y: 272,
    level: 6,
    coordinates: 'X:467, Y:260',
    note: 'A knight’s statue at the northern ruins.',
  },
  {
    id: 'wp-a1-sanctuary-of-amadia',
    name: 'Sanctuary of Amadia',
    zoneId: 'z-a1-sanctuary',
    x: 552,
    y: 680,
    level: 5,
    coordinates: 'X:427, Y:20',
    note: 'A goddess statue on the southern peninsula.',
  },
  {
    id: 'wp-a1-gargoyles-maze',
    name: 'Gargoyle’s Maze',
    zoneId: 'z-a1-gargoyle-maze',
    x: 803,
    y: 536,
    level: 6,
    coordinates: 'X:581, Y:105',
  },
  {
    id: 'wp-a1-dragon-beach',
    name: 'Hollow Marshes — Dragon Beach',
    zoneId: 'z-a1-hollow-marshes',
    x: 758,
    y: 482,
    level: 7,
    coordinates: 'X:553, Y:136',
    note: 'On the frozen eastern shore.',
  },
  {
    id: 'wp-a1-abandoned-camp',
    name: 'Abandoned Camp',
    zoneId: 'z-a1-abandoned-camp',
    x: 787,
    y: 329,
    level: 7,
    coordinates: 'X:571, Y:226',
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

const ACT1_STEPS = new Map(ACT1_TACTICIAN_GUIDE.steps.map((step) => [step.id, step]));

interface StepPin {
  zoneId: string;
  x: number;
  y: number;
  kind?: MapMarkerKind;
  /** Spoiler-safe replacement for the step's area when it names a hidden character or misplaces the spot. */
  subtitle?: string;
  /** In-game coordinates, Hint+ only. */
  coordinates?: string;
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
    ...(pin.coordinates !== undefined ? { coordinates: pin.coordinates } : {}),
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
const RUINS = { zoneId: 'z-a1-northern-ruins' } as const;
const MAZE = { zoneId: 'z-a1-gargoyle-maze' } as const;
const CAMP = { zoneId: 'z-a1-abandoned-camp' } as const;

const FROZEN_SHORE = 'Hollow Marshes — Frozen Eastern Shore';

const STEP_MARKERS: MapMarker[] = [
  // The Merryweather (inset: hold aft, deck amidships, bow forward)
  stepMarker('ts-a1-merryweather-registration', { ...SHIP, x: 106, y: 868 }),
  stepMarker('ts-a1-merryweather-deck-voidwoken', { ...SHIP, x: 142, y: 868 }),
  stepMarker('ts-a1-merryweather-sinking-ship', { ...SHIP, x: 178, y: 868 }),
  // Northwestern beach, western coves, southern cavern & beach
  stepMarker('ts-a1-beach-landing', { ...BEACH, x: 155, y: 217, coordinates: 'X:183, Y:292' }),
  stepMarker('ts-a1-recruit-origins', { ...GHETTO, x: 176, y: 432, coordinates: 'X:199, Y:167' }),
  stepMarker('ts-a1-hidden-alcove', { ...BEACH, x: 309, y: 267, coordinates: 'X:294, Y:278' }),
  stepMarker('ts-a1-beach-turtles', {
    ...BEACH,
    x: 296,
    y: 118,
    coordinates: 'X:270, Y:363',
    relicSet: 'contamination-set',
  }),
  // Fort Joy ghetto
  stepMarker('ts-a1-fort-joy-gate', { ...GHETTO, x: 189, y: 374, coordinates: 'X:203, Y:200' }),
  stepMarker('ts-a1-ghetto-shakedown', { ...GHETTO, x: 199, y: 412, coordinates: 'X:210, Y:178' }),
  stepMarker('ts-a1-ghetto-quest-hub', { ...GHETTO, x: 210, y: 448, kind: 'hub', coordinates: 'X:216, Y:156' }),
  stepMarker('ts-a1-elf-cavern', { ...BEACH, x: 210, y: 568, underground: true, coordinates: 'X:216, Y:86' }),
  stepMarker('ts-a1-stingtail-oranges', { ...GHETTO, x: 190, y: 492, coordinates: 'X:204, Y:130' }),
  stepMarker('ts-a1-migo-peaceful', { ...BEACH, x: 278, y: 577, coordinates: 'X:257, Y:80' }),
  stepMarker('ts-a1-crocodiles', { ...BEACH, x: 62, y: 352, coordinates: 'X:125, Y:213' }),
  stepMarker('ts-a1-frogs', { ...BEACH, x: 188, y: 586, underground: true, coordinates: 'X:203, Y:75' }),
  stepMarker('ts-a1-level-four-shopping', { ...GHETTO, x: 246, y: 450, coordinates: 'X:239, Y:155' }),
  stepMarker('ts-a1-griff-gang', { ...GHETTO, x: 176, y: 474, coordinates: 'X:195, Y:141' }),
  stepMarker('ts-a1-arena', { ...GHETTO, x: 212, y: 505, underground: true, coordinates: 'X:218, Y:123' }),
  // Fort Joy dungeon (inset: cells and torture rooms above, caves and dock below)
  stepMarker('ts-a1-ancient-passage-soul-jar', { ...DUNGEON, x: 482, y: 900, relicSet: 'tyrants-set' }),
  stepMarker('ts-a1-dungeon-kennels', { ...DUNGEON, x: 478, y: 842 }),
  stepMarker('ts-a1-houndmaster', { ...DUNGEON, x: 500, y: 836 }),
  stepMarker('ts-a1-fire-slugs', { ...DUNGEON, x: 488, y: 878 }),
  stepMarker('ts-a1-kniles', { ...DUNGEON, x: 522, y: 842 }),
  stepMarker('ts-a1-dungeon-boat-dock', { ...DUNGEON, x: 512, y: 896 }),
  // Gate, keep & harbour
  stepMarker('ts-a1-gate-commanders', { ...CASTLE, x: 306, y: 390, coordinates: 'X:275, Y:190' }),
  stepMarker('ts-a1-orivand', { ...CASTLE, x: 316, y: 492, coordinates: 'X:282, Y:130' }),
  stepMarker('ts-a1-harbour-interrogation', { ...CASTLE, x: 356, y: 338, coordinates: 'X:306, Y:221' }),
  stepMarker('ts-a1-escape-fort-joy', { ...CASTLE, x: 366, y: 456, coordinates: 'X:312, Y:152' }),
  // Sanctuary & Hollow Marshes
  stepMarker('ts-a1-sanctuary-arrival', {
    zoneId: 'z-a1-sanctuary',
    x: 560,
    y: 645,
    kind: 'hub',
    coordinates: 'X:425, Y:28',
  }),
  stepMarker('ts-a1-marsh-voidwoken-undead', { ...MARSHES, x: 590, y: 525, coordinates: 'X:450, Y:111' }),
  stepMarker('ts-a1-ruined-castle-skirmish', { ...RUINS, x: 619, y: 317, coordinates: 'X:468, Y:255' }),
  stepMarker('ts-a1-voidwoken-deep-dweller', { ...MARSHES, x: 515, y: 478, coordinates: 'X:404, Y:139' }),
  stepMarker('ts-a1-braccus-vault', {
    zoneId: 'z-a1-braccus-vault',
    x: 698,
    y: 592,
    subtitle: 'Hollow Marshes — Dark Cavern Vault',
    coordinates: 'X:514, Y:69',
    underground: true,
    relicSet: 'tyrants-set',
  }),
  stepMarker('ts-a1-armoury', {
    ...RUINS,
    x: 620,
    y: 345,
    coordinates: 'X:467, Y:229',
    underground: true,
    relicSet: 'tyrants-set',
  }),
  stepMarker('ts-a1-burning-pigs', { ...MARSHES, x: 560, y: 405, coordinates: 'X:433, Y:177' }),
  stepMarker('ts-a1-slane-meet', { ...MARSHES, x: 775, y: 468, subtitle: FROZEN_SHORE, coordinates: 'X:575, Y:160' }),
  stepMarker('ts-a1-gargoyle-maze', { ...MAZE, x: 730, y: 540, coordinates: 'X:536, Y:102' }),
  stepMarker('ts-a1-radeka', { ...MAZE, x: 811, y: 555, underground: true, coordinates: 'X:580, Y:95' }),
  stepMarker('ts-a1-braccus-tower', {
    ...MAZE,
    x: 785,
    y: 608,
    subtitle: 'Hollow Marshes — Tower Beyond the Maze',
    coordinates: 'X:570, Y:62',
    relicSet: 'devourer-set',
  }),
  stepMarker('ts-a1-slane-choice', { ...MARSHES, x: 797, y: 448, subtitle: FROZEN_SHORE, coordinates: 'X:577, Y:156' }),
  // Abandoned camp & harbour
  stepMarker('ts-a1-shriekers', { ...CAMP, x: 756, y: 268, coordinates: 'X:552, Y:262' }),
  stepMarker('ts-a1-alexandar', { ...CAMP, x: 740, y: 214, coordinates: 'X:542, Y:294' }),
  // Lady Vengeance (inset: cabins aft, main deck amidships)
  stepMarker('ts-a1-lady-vengeance-prep', { ...VENGEANCE, x: 928, y: 866 }),
  stepMarker('ts-a1-lady-vengeance-departure', { ...VENGEANCE, x: 862, y: 866 }),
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
    x: 460,
    y: 406,
    level: { min: 5, max: 6 },
    danger: 'low',
    priority: 'optional',
    entryIds: ['u-a1-commander-of-the-tides', 'u-a1-shadows-eye'],
    coordinates: 'X:386, Y:190',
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
    x: 640,
    y: 450,
    level: { min: 5, max: 6 },
    danger: 'low',
    priority: 'optional',
    entryIds: ['sec-a1-hollow-marshes-bear-cub'],
    coordinates: 'X:481, Y:155',
    summary: 'A young animal in distress in a woodland clearing of the central marsh. A short, memorable stop for Pet Pal characters.',
    hint: 'Bring a Pet Pal character and choose the gentle, encouraging words.',
  },
  {
    id: 'mk-a1-shattered-watchtower',
    act: 'act1',
    zoneId: 'z-a1-northern-ruins',
    kind: 'quest',
    title: 'Shattered Coastal Watchtower',
    subtitle: 'Hollow Marshes — Northern Peninsula Tower',
    x: 557,
    y: 229,
    level: { min: 6, max: 7 },
    danger: 'low',
    priority: 'optional',
    entryIds: ['u-a1-tracks-of-the-tyrant', 'q-a1-artefacts-of-the-tyrant'],
    coordinates: 'X:436, Y:280',
    summary: 'A ruined, crackling watchtower on a northern peninsula with something stranded high inside it, out of walking reach.',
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
    x: 846,
    y: 298,
    level: { min: 7, max: 8 },
    danger: 'moderate',
    priority: 'optional',
    entryIds: ['u-a1-captains-dextrous-heels', 'q-a1-threads-of-a-curse'],
    coordinates: 'X:608, Y:239',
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
    'The island of Reaper’s Eye on the in-game map: the landing beach and Hidden Alcove in the northwest, the Fort Joy ghetto in the southwest with the keep and harbour to its east, the Hollow Marshes across the centre with the Ruined Castle to the north and the Sanctuary of Amadia on the southern peninsula, the frozen beach, Gargoyle’s Maze and a cliff tower in the southeast, and the Abandoned Camp and Magister harbour in the northeast. Every Tactician walkthrough step has a pin, and zone colours track enemy level from Level 1 aboard the prison ship to Level 9 for the act’s finale.',
  levelRange: { ...ACT1_TACTICIAN_GUIDE.levelRange },
  viewBox: { width: 1000, height: 930 },
  baseImage: { src: './maps/act1-reapers-eye.webp', x: 0, y: 0, width: 1000, height: 786 },
  terrain: TERRAIN,
  insets: INSETS,
  zones: ZONES,
  waypoints: WAYPOINTS,
  markers: [...STEP_MARKERS, ...LANDMARK_MARKERS],
};
