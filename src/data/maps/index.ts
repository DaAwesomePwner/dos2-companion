import type { ActMapData, MapLevelTier, MapMarker, MapMarkerKind } from '../../types/actMap';
import type { ActId } from '../../types/grimoire';
import { ACT1_MAP } from './act1';
import { ACT2_MAP } from './act2';
import { ACT3_MAP } from './act3';
import { ACT4_MAP } from './act4';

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

export { ACT1_MAP, ACT2_MAP, ACT3_MAP, ACT4_MAP };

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
