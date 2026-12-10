import type { ActId, MultiActSetId, RegionId } from './grimoire';
import type { TacticianDanger, TacticianLevelRange, TacticianPriority } from './tactician';

/**
 * Interactive act map schema.
 *
 * All coordinates are SVG user units inside `viewBox` (origin top-left, North = top).
 * Always-visible text (titles, subtitles, zone names, summaries, warnings, level ranges,
 * danger ratings) must be spoiler-safe for Blind mode. `hint`, `coordinates`,
 * `sourceMaster` and waypoint `note` are meant to be shown at Hint and above.
 */

export interface MapViewBox {
  width: number;
  height: number;
}

/**
 * Exact in-game raster base map drawn underneath every SVG overlay, positioned in viewBox units.
 * `src` is a relative public path (`./maps/<slug>.webp`) so it resolves under Vite's `base: './'`.
 */
export interface MapBaseImage {
  src: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Semantic difficulty tier for colouring zones, relative to the act: `tier-1` is the act's
 * entry level and `tier-7` its hardest area. Tiers never decrease as zone `level.min` rises.
 */
export type MapLevelTier = 'tier-1' | 'tier-2' | 'tier-3' | 'tier-4' | 'tier-5' | 'tier-6' | 'tier-7';

export interface MapZone {
  /** 'z-a<1-4>-<slug>', unique within the act. */
  id: string;
  name: string;
  shortName: string;
  regionId: RegionId;
  /** Typical enemy level of the area (spoiler-safe). */
  level: TacticianLevelRange;
  tier: MapLevelTier;
  /** SVG `<path d>` outline (absolute commands). Inset zones are drawn inside their inset frame. */
  polygon: string;
  labelX: number;
  labelY: number;
  /** Always visible — spoiler-safe. */
  summary: string;
  /** Always visible — spoiler-safe level/danger warning. */
  warning?: string;
  /** True when the zone is drawn inside a `MapInsetBox` rather than on the overworld. */
  inset?: boolean;
}

/** Cartographic inset frame for an off-overworld area (ship, underground hub, …). */
export interface MapInsetBox {
  /** 'in-a<1-4>-<slug>', unique within the act. */
  id: string;
  title: string;
  subtitle: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** Overworld point the inset is tied to; drawn as a dashed callout line. */
  anchorX?: number;
  anchorY?: number;
  /** The inset zone rendered inside this frame. */
  zoneId: string;
  /**
   * Optional raster minimap (`./maps/<slug>.webp`) clipped to the frame's inner map region
   * (below the title band) and drawn underneath the inset zone and its markers.
   */
  image?: string;
}

export type MapTerrainKind =
  | 'landmass'
  | 'island'
  | 'water-detail'
  | 'river'
  | 'road'
  | 'cliff'
  | 'forest'
  | 'bridge'
  | 'label';

export interface MapTerrainFeature {
  id: string;
  kind: MapTerrainKind;
  /** SVG path data for every kind except `label`. */
  d?: string;
  /** Anchor for `label` features. */
  x?: number;
  y?: number;
  text?: string;
  subtext?: string;
  /** Degrees, for rotated labels. */
  rotation?: number;
}

export interface MapWaypoint {
  /** 'wp-a<1-4>-<slug>', unique within the act. */
  id: string;
  /** In-game waypoint name. */
  name: string;
  zoneId: string;
  x: number;
  y: number;
  /** Typical enemy level around the waypoint. */
  level: number;
  /** In-game coordinates, Hint+ only. */
  coordinates?: string;
  /** Spoiler-safe travel note. */
  note?: string;
}

export type MapMarkerKind = 'boss' | 'fight' | 'quest' | 'hub' | 'prep';

export interface MapMarker {
  /** 'mk-a<1-4>-<slug>', unique within the act. */
  id: string;
  act: ActId;
  zoneId: string;
  kind: MapMarkerKind;
  /** Always visible — spoiler-safe. */
  title: string;
  /** Always visible — spoiler-safe location label. */
  subtitle: string;
  x: number;
  y: number;
  level: TacticianLevelRange;
  danger: TacticianDanger;
  priority: TacticianPriority;
  /** Tactician step order when the marker fronts a step. */
  order?: number;
  /** 'ts-a<1-4>-*' Tactician walkthrough step this marker represents (1:1). */
  tacticianStepId?: string;
  /** Existing Grimoire entry ids from the same act. */
  entryIds: string[];
  /** In-game coordinates, Hint+ only. */
  coordinates?: string;
  /** Always visible — spoiler-safe. */
  summary: string;
  /** Gentle nudge, Hint+ only. */
  hint?: string;
  /** A Source Master can teach here. Hint+ only. */
  sourceMaster?: boolean;
  /** Relics of Rivellon / multi-act set tied to this marker. */
  relicSet?: MultiActSetId;
  /** The encounter is below ground (cave, mine, vault) beneath the pin. */
  underground?: boolean;
  /** Set when the marker sits inside an inset frame (its zone is an inset zone). */
  insetId?: string;
}

export interface ActMapData {
  act: ActId;
  status: 'complete' | 'coming_soon';
  title: string;
  subtitle: string;
  /** Spoiler-safe. */
  description: string;
  levelRange: TacticianLevelRange;
  viewBox: MapViewBox;
  /**
   * Optional raster base map. When set, schematic terrain shapes are not drawn (only `label`
   * features are), so `terrain` may be empty.
   */
  baseImage?: MapBaseImage;
  terrain: MapTerrainFeature[];
  insets: MapInsetBox[];
  zones: MapZone[];
  waypoints: MapWaypoint[];
  markers: MapMarker[];
}
