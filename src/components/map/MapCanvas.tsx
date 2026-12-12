import type { CatalogEntry } from '../../data/catalogEntry';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { Maximize2, Minus, Plus } from 'lucide-react';
import type {
  ActMapData,
  MapInsetBox,
  MapMarker,
  MapMarkerKind,
  MapTerrainFeature,
  MapTerrainKind,
  MapWaypoint,
  MapZone,
} from '../../types/actMap';
import type { SaveProfile, SpoilerLevel } from '../../types/grimoire';
import {
  getLevelReadiness,
  getLevelWarningDelta,
  getMarkerEntrySummary,
  getZoneStats,
  isMarkerDone,
  type MapReadiness,
} from '../../state/mapSelectors';
import { formatLevelRange } from '../tactician/labels';

/* ------------------------------------------------------------------------------------------
 * Shared map vocabulary (also used by the controls bar legend and the inspector)
 * ---------------------------------------------------------------------------------------- */

export const MARKER_KIND_LABELS: Record<MapMarkerKind, string> = {
  boss: 'Boss',
  fight: 'Fight',
  quest: 'Quest',
  hub: 'Hub',
  prep: 'Prep',
};

export const READINESS_LABELS: Record<Exclude<MapReadiness, 'all'>, string> = {
  ready: 'Ready now',
  below: 'Over-levelled',
  above: 'Too dangerous',
};

/** Readiness copy including the level gap for `above`. */
export function describeReadiness(readiness: MapReadiness, delta: number): string | null {
  if (readiness === 'all') return null;
  if (readiness === 'above') return `${READINESS_LABELS.above} (+${delta} Lv)`;
  return READINESS_LABELS[readiness];
}

/** Centered marker glyph (~20 × 20 user units) shared by the map, legend and inspector. */
export function MarkerGlyph({ kind }: { kind: MapMarkerKind }) {
  switch (kind) {
    case 'boss':
      return (
        <g className="marker-glyph marker-glyph--boss">
          <path className="marker-glyph__body" d="M0 -11 L9 -6.5 L9 2.5 Q9 8.5 0 11.5 Q-9 8.5 -9 2.5 L-9 -6.5 Z" />
          <path className="marker-glyph__icon marker-glyph__icon--fill" d="M-5 2.5 L-5 -3.8 L-2.4 -1 L0 -5 L2.4 -1 L5 -3.8 L5 2.5 Z" />
        </g>
      );
    case 'fight':
      return (
        <g className="marker-glyph marker-glyph--fight">
          <circle className="marker-glyph__body" r="8.6" />
          <path className="marker-glyph__icon" d="M-4.6 -4.6 L4.6 4.6 M4.6 -4.6 L-4.6 4.6 M-5.2 1.6 L-1.6 5.2 M5.2 1.6 L1.6 5.2" />
        </g>
      );
    case 'quest':
      return (
        <g className="marker-glyph marker-glyph--quest">
          <path className="marker-glyph__body" d="M0 -10 L10 0 L0 10 L-10 0 Z" />
          <path className="marker-glyph__icon" d="M0 -5 L0 1.4" />
          <circle className="marker-glyph__icon marker-glyph__icon--fill" cx="0" cy="4.4" r="1.2" />
        </g>
      );
    case 'hub':
      return (
        <g className="marker-glyph marker-glyph--hub">
          <path className="marker-glyph__body" d="M-8.5 -1.5 L0 -9.5 L8.5 -1.5 L8.5 8.5 L-8.5 8.5 Z" />
          <path className="marker-glyph__icon" d="M-2.6 8.5 L-2.6 3 L2.6 3 L2.6 8.5" />
        </g>
      );
    case 'prep':
    default:
      return (
        <g className="marker-glyph marker-glyph--prep">
          <path className="marker-glyph__body" d="M0 -9.5 L8.2 -4.75 L8.2 4.75 L0 9.5 L-8.2 4.75 L-8.2 -4.75 Z" />
          <path className="marker-glyph__icon" d="M0 -4.2 L0 4.2 M-4.2 0 L4.2 0" />
        </g>
      );
  }
}

/** Small standalone SVG wrapper for a marker glyph (legend, inspector, checklist). */
export function MarkerIcon({ kind, size = 18 }: { kind: MapMarkerKind; size?: number }) {
  return (
    <svg className="marker-icon" width={size} height={size} viewBox="-12 -12 24 24" aria-hidden="true" focusable="false">
      <MarkerGlyph kind={kind} />
    </svg>
  );
}

/* ------------------------------------------------------------------------------------------
 * Pan / zoom maths (pure, exported for reuse)
 * ---------------------------------------------------------------------------------------- */

export interface MapView {
  scale: number;
  tx: number;
  ty: number;
}

export const MIN_SCALE = 1;
export const MAX_SCALE = 6;
const ZOOM_STEP = 1.4;
const DRAG_THRESHOLD_PX = 4;
const INITIAL_VIEW: MapView = { scale: 1, tx: 0, ty: 0 };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Deep obsidian backdrop that blends into the black vignette edges of in-game minimaps. */
const RASTER_BACKDROP = '#04070d';

/** Inner map region of an inset frame (below its title band); raster insets are clipped to it. */
export function insetMapRegion(inset: MapInsetBox) {
  return { x: inset.x + 4, y: inset.y + 30, width: inset.width - 8, height: inset.height - 34 };
}

/** Spoiler-safe `<clipPath>` id for a raster inset (built from the inset id only). */
export const insetClipId = (inset: MapInsetBox) => `map-inset-clip-${inset.id}`;

/** Keeps the zoomed map covering the whole viewport. */
export function clampView(view: MapView, width: number, height: number): MapView {
  const scale = clamp(view.scale, MIN_SCALE, MAX_SCALE);
  return {
    scale,
    tx: clamp(view.tx, width - width * scale, 0),
    ty: clamp(view.ty, height - height * scale, 0),
  };
}

/** Zooms to `nextScale` keeping the map point under (px, py) (viewBox units) fixed. */
export function zoomAround(view: MapView, nextScale: number, px: number, py: number, width: number, height: number): MapView {
  const scale = clamp(nextScale, MIN_SCALE, MAX_SCALE);
  const ratio = scale / view.scale;
  return clampView({ scale, tx: px - (px - view.tx) * ratio, ty: py - (py - view.ty) * ratio }, width, height);
}

/* ------------------------------------------------------------------------------------------
 * Canvas
 * ---------------------------------------------------------------------------------------- */

export interface MapCanvasProps {
  actMap: ActMapData;
  /** Markers that survive the current filters. */
  markers: readonly MapMarker[];
  profile: SaveProfile;
  spoilerMode: SpoilerLevel;
  entriesById: ReadonlyMap<string, CatalogEntry>;
  partyLevel: number | null;
  showZones: boolean;
  showWaypoints: boolean;
  /** Zone the map is filtered to; other zones are muted. */
  focusZoneId: string | null;
  selectedMarkerId: string | null;
  selectedZoneId: string | null;
  onSelectMarker: (markerId: string) => void;
  onSelectZone: (zoneId: string) => void;
  onClearSelection: () => void;
}

type HoverTarget =
  | { type: 'marker'; marker: MapMarker }
  | { type: 'zone'; zone: MapZone }
  | { type: 'waypoint'; waypoint: MapWaypoint };

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  view: MapView;
  moved: boolean;
}

const TERRAIN_ORDER: readonly MapTerrainKind[] = [
  'water-detail',
  'island',
  'landmass',
  'forest',
  'river',
  'cliff',
  'road',
  'bridge',
];

function activateOnKey(event: KeyboardEvent, action: () => void) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    action();
  }
}

export function MapCanvas(props: MapCanvasProps) {
  const { actMap, markers, profile, spoilerMode, entriesById, partyLevel } = props;
  const { width, height } = actMap.viewBox;
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);
  const [view, setView] = useState<MapView>(INITIAL_VIEW);
  const [dragging, setDragging] = useState(false);
  const [hover, setHover] = useState<HoverTarget | null>(null);

  const { baseImage } = actMap;
  const raster = baseImage !== undefined;
  const rasterInsets = useMemo(() => actMap.insets.filter((inset) => inset.image), [actMap.insets]);
  const zonesById = useMemo(() => new Map(actMap.zones.map((zone) => [zone.id, zone])), [actMap.zones]);
  const overworldZones = useMemo(() => actMap.zones.filter((zone) => !zone.inset), [actMap.zones]);
  const terrainByKind = useMemo(() => {
    const grouped = new Map<MapTerrainKind, MapTerrainFeature[]>();
    for (const feature of actMap.terrain) {
      const bucket = grouped.get(feature.kind);
      if (bucket) bucket.push(feature);
      else grouped.set(feature.kind, [feature]);
    }
    return grouped;
  }, [actMap.terrain]);

  // Wheel zoom needs a non-passive listener so the page does not scroll underneath.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return undefined;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = svg.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const px = ((event.clientX - rect.left) / rect.width) * width;
      const py = ((event.clientY - rect.top) / rect.height) * height;
      const deltaPx =
        event.deltaMode === 1 ? event.deltaY * 28 : event.deltaMode === 2 ? event.deltaY * rect.height : event.deltaY;
      const factor = Math.exp(-deltaPx * 0.0015);
      setView((current) => zoomAround(current, current.scale * factor, px, py, width, height));
    };
    svg.addEventListener('wheel', onWheel, { passive: false });
    return () => svg.removeEventListener('wheel', onWheel);
  }, [width, height]);

  // Bring a newly selected marker into view when zoomed in.
  const selectedMarker = props.selectedMarkerId
    ? actMap.markers.find((marker) => marker.id === props.selectedMarkerId)
    : undefined;
  useEffect(() => {
    if (!selectedMarker) return;
    setView((current) => {
      if (current.scale <= 1) return current;
      const left = -current.tx / current.scale;
      const top = -current.ty / current.scale;
      const right = left + width / current.scale;
      const bottom = top + height / current.scale;
      const margin = 40 / current.scale;
      const inside =
        selectedMarker.x > left + margin &&
        selectedMarker.x < right - margin &&
        selectedMarker.y > top + margin &&
        selectedMarker.y < bottom - margin;
      if (inside) return current;
      return clampView(
        {
          scale: current.scale,
          tx: width / 2 - selectedMarker.x * current.scale,
          ty: height / 2 - selectedMarker.y * current.scale,
        },
        width,
        height,
      );
    });
  }, [selectedMarker, width, height]);

  const zoomBy = (factor: number) =>
    setView((current) => zoomAround(current, current.scale * factor, width / 2, height / 2, width, height));

  const handlePointerDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.button !== 0) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      view,
      moved: false,
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (event.pointerType === 'mouse' && (event.buttons & 1) === 0) {
      endDrag(event);
      return;
    }
    const dxPx = event.clientX - drag.startX;
    const dyPx = event.clientY - drag.startY;
    if (!drag.moved) {
      if (Math.hypot(dxPx, dyPx) < DRAG_THRESHOLD_PX) return;
      drag.moved = true;
      setDragging(true);
      setHover(null);
      // Capture only once a real drag starts, so plain clicks still reach markers and zones.
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const dx = (dxPx / rect.width) * width;
    const dy = (dyPx / rect.height) * height;
    setView(clampView({ scale: drag.view.scale, tx: drag.view.tx + dx, ty: drag.view.ty + dy }, width, height));
  };

  const endDrag = (event: ReactPointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    if (drag.moved) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
      if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
        event.currentTarget.releasePointerCapture?.(event.pointerId);
      }
    }
  };

  const guarded = (action: () => void) => () => {
    if (suppressClickRef.current) return;
    action();
  };

  // Inverse-scale pins and waypoint diamonds so they stay legible while zoomed.
  const pinScale = 0.88 / Math.sqrt(view.scale);
  const transform = `translate(${view.tx}px, ${view.ty}px) scale(${view.scale})`;

  const renderZone = (zone: MapZone) => {
    const stats = getZoneStats(zone, actMap.markers, profile, partyLevel);
    const selected = props.selectedZoneId === zone.id;
    const muted = props.focusZoneId !== null && props.focusZoneId !== zone.id;
    const levelText = formatLevelRange(zone.level);
    const nameWidth = zone.shortName.length * 6.1 + 10;
    const pillWidth = levelText.length * 5 + 10;
    const readinessText = describeReadiness(stats.readiness, stats.warningDelta);
    const classes = [
      'map-zone',
      `map-zone--${zone.tier}`,
      `map-zone--${stats.readiness}`,
      selected ? 'map-zone--selected' : '',
      muted ? 'map-zone--muted' : '',
      hover?.type === 'zone' && hover.zone.id === zone.id ? 'map-zone--hover' : '',
    ]
      .filter(Boolean)
      .join(' ');
    return (
      <g
        key={zone.id}
        className={classes}
        role="button"
        tabIndex={0}
        data-zone-tier={zone.tier}
        data-readiness={stats.readiness}
        aria-pressed={selected}
        aria-label={`${zone.name}, ${levelText}${readinessText ? `, ${readinessText}` : ''}, ${stats.done} of ${stats.total} cleared`}
        onClick={guarded(() => props.onSelectZone(zone.id))}
        onKeyDown={(event) => activateOnKey(event, () => props.onSelectZone(zone.id))}
        onPointerEnter={() => !dragging && setHover({ type: 'zone', zone })}
        onPointerLeave={() => setHover((current) => (current?.type === 'zone' && current.zone.id === zone.id ? null : current))}
        onFocus={() => setHover({ type: 'zone', zone })}
        onBlur={() => setHover(null)}
      >
        <path className="map-zone__shape" d={zone.polygon} />
        <g className="map-zone__label" transform={`translate(${zone.labelX} ${zone.labelY})`}>
          <rect className="map-zone__name-bg" x={-nameWidth / 2} y={-17} width={nameWidth} height={13} rx={3} />
          <text className="map-zone__name" y={-7.4} textAnchor="middle">
            {zone.shortName}
          </text>
          <rect className="map-zone__pill" x={-pillWidth / 2} y={-2} width={pillWidth} height={11} rx={5.5} />
          <text className="map-zone__pill-text" y={6.1} textAnchor="middle">
            {levelText}
          </text>
          {stats.readiness === 'above' && (
            <g className="map-zone__danger" transform={`translate(${pillWidth / 2 + 4} -2)`}>
              <rect width={30} height={11} rx={5.5} />
              <text x={15} y={8.1} textAnchor="middle">
                +{stats.warningDelta} Lv
              </text>
            </g>
          )}
        </g>
      </g>
    );
  };

  const renderInset = (inset: MapInsetBox) => {
    const zone = zonesById.get(inset.zoneId);
    const hasAnchor = inset.anchorX !== undefined && inset.anchorY !== undefined;
    const ax = inset.anchorX ?? 0;
    const ay = inset.anchorY ?? 0;
    const edgeX = clamp(ax, inset.x, inset.x + inset.width);
    const edgeY = clamp(ay, inset.y, inset.y + inset.height);
    return (
      <g key={inset.id} className="map-inset">
        {hasAnchor && (
          <g className="map-inset__callout">
            <line x1={ax} y1={ay} x2={edgeX} y2={edgeY} />
            <circle cx={ax} cy={ay} r={3} />
          </g>
        )}
        <rect className="map-inset__frame" x={inset.x} y={inset.y} width={inset.width} height={inset.height} rx={6} />
        <rect
          className="map-inset__frame-inner"
          x={inset.x + 3}
          y={inset.y + 3}
          width={inset.width - 6}
          height={inset.height - 6}
          rx={4}
        />
        {inset.image && (
          <g className="map-inset__raster" pointerEvents="none">
            <rect className="map-inset__image-backing" {...insetMapRegion(inset)} rx={3} />
            <image
              className="map-inset__image"
              href={inset.image}
              {...insetMapRegion(inset)}
              preserveAspectRatio="xMidYMid meet"
              clipPath={`url(#${insetClipId(inset)})`}
            />
          </g>
        )}
        <text className="map-inset__title" x={inset.x + 9} y={inset.y + 15}>
          {inset.title}
        </text>
        <text className="map-inset__subtitle" x={inset.x + 9} y={inset.y + 25}>
          {inset.subtitle}
        </text>
        {zone && props.showZones && renderZone(zone)}
      </g>
    );
  };

  const renderWaypoint = (waypoint: MapWaypoint) => {
    const active = hover?.type === 'waypoint' && hover.waypoint.id === waypoint.id;
    const labelWidth = waypoint.name.length * 5.2 + 12;
    return (
      <g
        key={waypoint.id}
        className={`map-waypoint ${active ? 'map-waypoint--active' : ''}`}
        transform={`translate(${waypoint.x} ${waypoint.y})`}
        role="button"
        tabIndex={0}
        aria-label={`Waypoint: ${waypoint.name}, Lv ${waypoint.level}`}
        onClick={guarded(() => props.onSelectZone(waypoint.zoneId))}
        onKeyDown={(event) => activateOnKey(event, () => props.onSelectZone(waypoint.zoneId))}
        onPointerEnter={() => !dragging && setHover({ type: 'waypoint', waypoint })}
        onPointerLeave={() =>
          setHover((current) => (current?.type === 'waypoint' && current.waypoint.id === waypoint.id ? null : current))
        }
        onFocus={() => setHover({ type: 'waypoint', waypoint })}
        onBlur={() => setHover(null)}
      >
        <g transform={`scale(${pinScale})`}>
          <circle className="map-waypoint__hit" r={10} />
          <path className="map-waypoint__glow" d="M0 -8 L8 0 L0 8 L-8 0 Z" />
          <path className="map-waypoint__diamond" d="M0 -6 L6 0 L0 6 L-6 0 Z" />
          <circle className="map-waypoint__core" r={1.6} />
          {active && (
            <g className="map-waypoint__label" transform="translate(0 -12)">
              <rect x={-labelWidth / 2} y={-11} width={labelWidth} height={13} rx={3} />
              <text y={-1.8} textAnchor="middle">
                {waypoint.name}
              </text>
            </g>
          )}
        </g>
      </g>
    );
  };

  const renderMarker = (marker: MapMarker, index: number) => {
    const done = isMarkerDone(marker, profile);
    const summary = getMarkerEntrySummary(marker, profile, entriesById);
    const readiness = getLevelReadiness(marker.level, partyLevel);
    const delta = getLevelWarningDelta(marker.level, partyLevel);
    const selected = props.selectedMarkerId === marker.id;
    const readinessText = describeReadiness(readiness, delta);
    const classes = [
      'map-marker',
      `map-marker--${marker.kind}`,
      `map-marker--${readiness}`,
      done ? 'map-marker--done' : '',
      selected ? 'map-marker--selected' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const label = [
      marker.title,
      MARKER_KIND_LABELS[marker.kind],
      formatLevelRange(marker.level),
      readinessText,
      done ? 'completed' : null,
      summary.hasRemainingMissable ? 'missable content remaining' : null,
      marker.underground ? 'underground' : null,
    ]
      .filter(Boolean)
      .join(', ');
    return (
      <g
        key={marker.id}
        className={classes}
        transform={`translate(${marker.x} ${marker.y})`}
        role="button"
        tabIndex={0}
        aria-pressed={selected}
        aria-label={label}
        data-marker-index={index}
        data-marker-kind={marker.kind}
        data-readiness={readiness}
        data-done={done ? 'true' : 'false'}
        onClick={guarded(() => props.onSelectMarker(marker.id))}
        onKeyDown={(event) => activateOnKey(event, () => props.onSelectMarker(marker.id))}
        onPointerEnter={() => !dragging && setHover({ type: 'marker', marker })}
        onPointerLeave={() =>
          setHover((current) => (current?.type === 'marker' && current.marker.id === marker.id ? null : current))
        }
        onFocus={() => setHover({ type: 'marker', marker })}
        onBlur={() => setHover(null)}
      >
        <g transform={`scale(${pinScale})`}>
          <circle className="map-marker__hit" r={15} />
          {selected && <circle className="map-marker__halo" r={17} />}
          {readiness === 'ready' && !done && <circle className="map-marker__pulse" r={12} />}
          {done && <circle className="map-marker__done-ring" r={13} />}
          {marker.underground && <path className="map-marker__underground" d="M-4.5 13 L0 17 L4.5 13" />}
          <MarkerGlyph kind={marker.kind} />
          {done && (
            <g className="map-marker__check" transform="translate(8.5 -8.5)">
              <circle r={4.6} />
              <path d="M-2.2 0.1 L-0.6 1.8 L2.3 -1.6" />
            </g>
          )}
          {!done && summary.hasRemainingMissable && (
            <circle className="map-marker__missable" cx={-8.5} cy={-8.5} r={3.3} />
          )}
          {readiness === 'above' && (
            <g className="map-marker__warning" transform="translate(5 6)">
              <rect width={20} height={10} rx={5} />
              <text x={10} y={7.6} textAnchor="middle">
                +{delta}
              </text>
            </g>
          )}
        </g>
      </g>
    );
  };

  const tooltip = hover && !dragging ? renderTooltip(hover) : null;

  function renderTooltip(target: HoverTarget) {
    let x: number;
    let y: number;
    let content: ReactNode;
    if (target.type === 'marker') {
      const { marker } = target;
      const done = isMarkerDone(marker, profile);
      const readiness = getLevelReadiness(marker.level, partyLevel);
      const readinessText = describeReadiness(readiness, getLevelWarningDelta(marker.level, partyLevel));
      const entrySummary = getMarkerEntrySummary(marker, profile, entriesById);
      x = marker.x;
      y = marker.y;
      content = (
        <>
          <strong className="map-tooltip__title">{marker.title}</strong>
          <span className="map-tooltip__meta">
            {MARKER_KIND_LABELS[marker.kind]} · {formatLevelRange(marker.level)} · {marker.subtitle}
          </span>
          <span className="map-tooltip__tags">
            {done && <span className="map-tooltip__tag map-tooltip__tag--done">Cleared</span>}
            {readinessText && (
              <span className={`map-tooltip__tag map-tooltip__tag--${readiness}`}>{readinessText}</span>
            )}
            {!done && entrySummary.hasRemainingMissable && (
              <span className="map-tooltip__tag map-tooltip__tag--missable">Missable</span>
            )}
          </span>
        </>
      );
    } else if (target.type === 'zone') {
      const { zone } = target;
      const stats = getZoneStats(zone, actMap.markers, profile, partyLevel);
      const readinessText = describeReadiness(stats.readiness, stats.warningDelta);
      x = zone.labelX;
      y = zone.labelY - 18;
      content = (
        <>
          <strong className="map-tooltip__title">{zone.name}</strong>
          <span className="map-tooltip__meta">
            {formatLevelRange(zone.level)} · {stats.done}/{stats.total} cleared
          </span>
          {readinessText && (
            <span className="map-tooltip__tags">
              <span className={`map-tooltip__tag map-tooltip__tag--${stats.readiness}`}>{readinessText}</span>
            </span>
          )}
        </>
      );
    } else {
      const { waypoint } = target;
      const zone = zonesById.get(waypoint.zoneId);
      x = waypoint.x;
      y = waypoint.y;
      content = (
        <>
          <strong className="map-tooltip__title">{waypoint.name}</strong>
          <span className="map-tooltip__meta">
            Waypoint · Lv {waypoint.level}
            {zone ? ` · ${zone.shortName}` : ''}
          </span>
          {/* Travel notes and coordinates follow the Spoiler Shield (Hint and above). */}
          {spoilerMode !== 'blind' && waypoint.note && <span className="map-tooltip__note">{waypoint.note}</span>}
          {spoilerMode !== 'blind' && waypoint.coordinates && (
            <span className="map-tooltip__note">{waypoint.coordinates}</span>
          )}
        </>
      );
    }
    const left = ((view.tx + x * view.scale) / width) * 100;
    const top = ((view.ty + y * view.scale) / height) * 100;
    const below = top < 22;
    return (
      <div
        className={`map-tooltip ${below ? 'map-tooltip--below' : ''}`}
        style={{ left: `${clamp(left, 8, 92)}%`, top: `${top}%` }}
        role="tooltip"
      >
        {content}
      </div>
    );
  }

  const ticks: ReactNode[] = [];
  for (let x = 50; x < width; x += 50) {
    const major = x % 100 === 0;
    ticks.push(<line key={`tx-t${x}`} x1={x} y1={0} x2={x} y2={major ? 9 : 5} />);
    ticks.push(<line key={`tx-b${x}`} x1={x} y1={height} x2={x} y2={height - (major ? 9 : 5)} />);
  }
  for (let y = 50; y < height; y += 50) {
    const major = y % 100 === 0;
    ticks.push(<line key={`ty-l${y}`} x1={0} y1={y} x2={major ? 9 : 5} y2={y} />);
    ticks.push(<line key={`ty-r${y}`} x1={width} y1={y} x2={width - (major ? 9 : 5)} y2={y} />);
  }

  const labels = terrainByKind.get('label') ?? [];

  return (
    <div
      className={[
        'map-canvas',
        raster ? 'map-canvas--raster' : '',
        dragging ? 'map-canvas--dragging' : '',
        view.scale > 1 ? 'map-canvas--zoomed' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <svg
        ref={svgRef}
        className="map-canvas__svg"
        viewBox={`0 0 ${width} ${height}`}
        style={{ aspectRatio: `${width} / ${height}` }}
        role="group"
        aria-label={`${actMap.title} map. Drag to pan, scroll or use the zoom buttons to zoom.`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
      >
        <defs>
          <radialGradient id="act-map-ocean" cx="50%" cy="46%" r="75%">
            <stop offset="0%" stopColor="#13233f" />
            <stop offset="55%" stopColor="#0b1629" />
            <stop offset="100%" stopColor="#050913" />
          </radialGradient>
          <linearGradient id="act-map-land" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#25324a" />
            <stop offset="100%" stopColor="#1a2438" />
          </linearGradient>
          <pattern id="act-map-grid" width="50" height="50" patternUnits="userSpaceOnUse">
            <path d="M 50 0 L 0 0 0 50" className="map-canvas__grid-line" />
          </pattern>
          <filter id="act-map-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          {rasterInsets.map((inset) => (
            <clipPath key={inset.id} id={insetClipId(inset)}>
              <rect {...insetMapRegion(inset)} rx={3} />
            </clipPath>
          ))}
        </defs>

        <rect
          className="map-canvas__ocean"
          width={width}
          height={height}
          fill={raster ? RASTER_BACKDROP : 'url(#act-map-ocean)'}
          onClick={guarded(props.onClearSelection)}
        />

        <g className="map-canvas__world" style={{ transform }}>
          {baseImage && (
            <image
              className="map-canvas__base-image"
              href={baseImage.src}
              x={baseImage.x}
              y={baseImage.y}
              width={baseImage.width}
              height={baseImage.height}
              preserveAspectRatio="xMidYMid meet"
              pointerEvents="none"
            />
          )}
          <rect
            className="map-canvas__grid"
            width={width}
            height={height}
            fill="url(#act-map-grid)"
            pointerEvents="none"
          />
          {/* Schematic terrain never covers real in-game terrain; labels still render below. */}
          {!raster &&
            TERRAIN_ORDER.map((kind) =>
              (terrainByKind.get(kind) ?? []).map((feature) =>
                feature.d ? (
                  <path
                    key={feature.id}
                    className={`map-terrain map-terrain--${kind}`}
                    d={feature.d}
                    fill={kind === 'landmass' || kind === 'island' ? 'url(#act-map-land)' : undefined}
                  />
                ) : null,
              ),
            )}

          {props.showZones && <g className="map-canvas__zones">{overworldZones.map(renderZone)}</g>}

          <g className="map-canvas__labels" aria-hidden="true">
            {labels.map((feature) => (
              <g
                key={feature.id}
                className={`map-terrain-label ${feature.subtext ? 'map-terrain-label--title' : ''}`}
                transform={`translate(${feature.x ?? 0} ${feature.y ?? 0}) rotate(${feature.rotation ?? 0})`}
              >
                <text textAnchor="middle">{feature.text}</text>
                {feature.subtext && (
                  <text className="map-terrain-label__sub" y={13} textAnchor="middle">
                    {feature.subtext}
                  </text>
                )}
              </g>
            ))}
          </g>

          <g className="map-canvas__insets">{actMap.insets.map(renderInset)}</g>

          {props.showWaypoints && <g className="map-canvas__waypoints">{actMap.waypoints.map(renderWaypoint)}</g>}

          <g className="map-canvas__markers">{markers.map(renderMarker)}</g>
        </g>

        <g className="map-canvas__frame" aria-hidden="true" pointerEvents="none">
          <rect className="map-canvas__border" x={1} y={1} width={width - 2} height={height - 2} />
          <g className="map-canvas__ticks">{ticks}</g>
          <g className="map-compass" transform={`translate(${width - 56} 68)`}>
            <circle className="map-compass__ring" r={30} />
            <circle className="map-compass__ring map-compass__ring--inner" r={22} />
            <path className="map-compass__star" d="M0 -28 L5 -5 L28 0 L5 5 L0 28 L-5 5 L-28 0 L-5 -5 Z" />
            <path className="map-compass__north" d="M0 -28 L5 -5 L0 0 L-5 -5 Z" />
            <path className="map-compass__diag" d="M-15 -15 L-3 -3 M15 -15 L3 -3 M15 15 L3 3 M-15 15 L-3 3" />
            <text className="map-compass__n" y={-33} textAnchor="middle">
              N
            </text>
          </g>
        </g>
      </svg>

      <div className="map-zoom" role="group" aria-label="Map zoom">
        <button
          type="button"
          className="map-zoom__btn"
          onClick={() => zoomBy(ZOOM_STEP)}
          disabled={view.scale >= MAX_SCALE}
          aria-label="Zoom in"
          title="Zoom in"
        >
          <Plus size={15} aria-hidden="true" />
        </button>
        <span className="map-zoom__level" aria-live="polite">
          {Math.round(view.scale * 100)}%
        </span>
        <button
          type="button"
          className="map-zoom__btn"
          onClick={() => zoomBy(1 / ZOOM_STEP)}
          disabled={view.scale <= MIN_SCALE}
          aria-label="Zoom out"
          title="Zoom out"
        >
          <Minus size={15} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="map-zoom__btn"
          onClick={() => setView(INITIAL_VIEW)}
          disabled={view.scale === 1 && view.tx === 0 && view.ty === 0}
          aria-label="Reset zoom"
          title="Reset view"
        >
          <Maximize2 size={14} aria-hidden="true" />
        </button>
      </div>

      {tooltip}
    </div>
  );
}
