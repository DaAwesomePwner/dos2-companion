import type { ActMapData, MapLevelTier, MapMarker, MapMarkerKind, MapViewBox } from '../../types/actMap';
import type { ActId } from '../../types/grimoire';
import { ACT2_MAP } from './act2';

export type {
  ActMapData,
  MapInsetBox,
  MapLevelTier,
  MapMarker,
  MapMarkerKind,
  MapTerrainFeature,
  MapTerrainKind,
  MapViewBox,
  MapWaypoint,
  MapZone,
} from '../../types/actMap';

/** Ordered lowest → highest difficulty; index + 1 is the tier number. */
export const MAP_LEVEL_TIERS: readonly MapLevelTier[] = [
  'tier-1',
  'tier-2',
  'tier-3',
  'tier-4',
  'tier-5',
  'tier-6',
  'tier-7',
];

export const MAP_MARKER_KINDS: readonly MapMarkerKind[] = ['boss', 'fight', 'quest', 'hub', 'prep'];

const DEFAULT_VIEW_BOX: MapViewBox = { width: 1000, height: 700 };

function comingSoon(
  act: ActId,
  title: string,
  subtitle: string,
  levelRange: ActMapData['levelRange'],
): ActMapData {
  return {
    act,
    status: 'coming_soon',
    title,
    subtitle,
    description: 'An interactive chart for this act is in preparation.',
    levelRange,
    viewBox: { ...DEFAULT_VIEW_BOX },
    terrain: [],
    insets: [],
    zones: [],
    waypoints: [],
    markers: [],
  };
}

export const ACT1_MAP: ActMapData = comingSoon(
  'act1',
  'Act I — Fort Joy & Reaper’s Eye',
  'Fort Joy Island, Hollow Marshes & Lady Vengeance',
  { min: 1, max: 9 },
);

export const ACT3_MAP: ActMapData = comingSoon(
  'act3',
  'Act III — The Nameless Isle',
  'Temples of the Seven, Sallow Man’s Camp, Black Ring & The Academy',
  { min: 16, max: 18 },
);

export const ACT4_MAP: ActMapData = comingSoon(
  'act4',
  'Act IV — Arx & Epilogue',
  'Outskirts, City of Arx, Sewers & Lucian’s Tomb',
  { min: 18, max: 21 },
);

export { ACT2_MAP };

/** Ordered Act I → Act IV. */
export const ACT_MAPS: readonly ActMapData[] = [ACT1_MAP, ACT2_MAP, ACT3_MAP, ACT4_MAP];

export const ACT_MAPS_BY_ID: ReadonlyMap<ActId, ActMapData> = new Map(ACT_MAPS.map((map) => [map.act, map]));

export function getActMap(act: ActId): ActMapData {
  const map = ACT_MAPS_BY_ID.get(act);
  if (!map) {
    throw new Error(`No map registered for ${act}`);
  }
  return map;
}

/** Map markers keyed by the Tactician step they front. */
export const MAP_MARKERS_BY_STEP_ID: ReadonlyMap<string, MapMarker> = new Map(
  ACT_MAPS.flatMap((map) => map.markers)
    .filter((marker) => marker.tacticianStepId !== undefined)
    .map((marker) => [marker.tacticianStepId as string, marker]),
);
