import { useMemo, useRef, useState, type JSX, type KeyboardEvent } from 'react';
import { Compass, Lock, Map as MapIcon, Skull, Swords } from 'lucide-react';
import type { ActMapData, MapMarker } from '../../types/actMap';
import type { ActId, SaveProfile, SpoilerLevel } from '../../types/grimoire';
import { ACT_MAPS, getActMap } from '../../data/maps';
import { TACTICIAN_STEPS_BY_ID } from '../../data/tactician';
import { CATALOG_BY_ID } from '../../data/catalog';
import { useActContent } from '../../state/useActContent';
import { ActContentStatus } from '../ActContentStatus';
import {
  DEFAULT_MAP_FILTERS,
  filterMapMarkers,
  getMapOverviewStats,
  isMarkerDone,
  type MapFilterState,
} from '../../state/mapSelectors';
import { getEntryStatus } from '../../state/selectors';
import { ACT_NUMERALS, formatLevelRange } from '../tactician/labels';
import { MapCanvas } from './MapCanvas';
import { MapControlsBar } from './MapControlsBar';
import { MapInspector, type MapSelection } from './MapInspector';
import '../../styles/actMap.css';

export interface ActMapViewProps {
  profile: SaveProfile;
  spoilerMode: SpoilerLevel;
  selectedAct: ActId;
  onSelectAct: (act: ActId) => void;
  onToggleStep: (stepId: string) => void;
  onToggleEntryDone: (entryId: string) => void;
  onJumpToEntry: (entryId: string) => void;
  onJumpToTactician: (act: ActId) => void;
  /** Initial UI state, mainly for server-rendered tests. */
  initialPartyLevel?: number | null;
  initialSelectedMarkerId?: string | null;
  initialSelectedZoneId?: string | null;
}

const FALLBACK_ACT: ActId = 'act2';

const tabId = (act: ActId) => `act-map-tab-${act}`;
const PANEL_ID = 'act-map-panel';

/**
 * Keyed by profile id: map filters, the selection and linked-entry spoiler opt-ins are
 * per-save UI state and must never carry over to another profile. Hook-free so the
 * keying is directly testable (mirrors TacticianView).
 */
export function ActMapView(props: ActMapViewProps): JSX.Element {
  return <ActMapViewBody key={props.profile.id} {...props} />;
}

export function ActMapViewBody(props: ActMapViewProps): JSX.Element {
  const { selectedAct, onSelectAct } = props;
  const actMap = getActMap(selectedAct);
  const tabRefs = useRef<Partial<Record<ActId, HTMLButtonElement | null>>>({});

  // Roving tabindex with arrow / Home / End keys (WAI-ARIA tabs pattern, automatic activation).
  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % ACT_MAPS.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + ACT_MAPS.length) % ACT_MAPS.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = ACT_MAPS.length - 1;
    else return;
    event.preventDefault();
    const target = ACT_MAPS[next].act;
    onSelectAct(target);
    tabRefs.current[target]?.focus();
  };

  return (
    <section className="act-map-view" aria-labelledby="act-map-view-title">
      <div className="act-map-tabs" role="tablist" aria-label="Act maps">
        {ACT_MAPS.map((map, index) => {
          const active = map.act === selectedAct;
          return (
            <button
              key={map.act}
              ref={(el) => {
                tabRefs.current[map.act] = el;
              }}
              type="button"
              role="tab"
              id={tabId(map.act)}
              aria-selected={active}
              aria-controls={PANEL_ID}
              tabIndex={active ? 0 : -1}
              className={`act-map-tab ${active ? 'act-map-tab--active' : ''} ${
                map.status === 'coming_soon' ? 'act-map-tab--soon' : ''
              }`}
              onClick={() => onSelectAct(map.act)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              <span className="act-map-tab__name">Act {ACT_NUMERALS[map.act]}</span>
              <span className="act-map-tab__levels">{formatLevelRange(map.levelRange)}</span>
              {map.status === 'coming_soon' && <span className="act-map-tab__soon">Soon</span>}
            </button>
          );
        })}
      </div>

      <div className="act-map-panel" role="tabpanel" id={PANEL_ID} aria-labelledby={tabId(selectedAct)}>
        {actMap.status === 'coming_soon' ? (
          <ComingSoonMap actMap={actMap} onOpenAct={() => onSelectAct(FALLBACK_ACT)} />
        ) : (
          // Keyed by act so filters and the selection start fresh on each act's chart.
          <ActMapWorkspace key={actMap.act} actMap={actMap} {...props} />
        )}
      </div>
    </section>
  );
}

function ComingSoonMap({ actMap, onOpenAct }: { actMap: ActMapData; onOpenAct: () => void }) {
  const fallback = getActMap(FALLBACK_ACT);
  return (
    <>
      <div className="section-intro act-map-intro">
        <div>
          <h2 className="section-intro__title" id="act-map-view-title">
            <MapIcon size={20} className="act-map-intro__icon" aria-hidden="true" />
            {actMap.title}
          </h2>
          <p className="section-intro__desc">{actMap.subtitle}</p>
        </div>
      </div>
      <div className="coming-soon-panel act-map-soon">
        <div className="coming-soon-panel__crest" aria-hidden="true">
          <Lock size={30} />
        </div>
        <span className="badge badge--gold">{formatLevelRange(actMap.levelRange)}</span>
        <h2>The Cartographers Are Still at Work</h2>
        <p className="coming-soon-panel__desc">
          {actMap.description} Level zones, pins and waypoints will appear here once the survey is
          complete.
        </p>
        <button type="button" className="btn btn--gold" onClick={onOpenAct}>
          <Compass size={16} aria-hidden="true" />
          Open {fallback.title}
        </button>
      </div>
    </>
  );
}

function ActMapWorkspace(props: ActMapViewProps & { actMap: ActMapData }) {
  const { actMap, profile, spoilerMode, onToggleStep, onToggleEntryDone } = props;
  const [filters, setFilters] = useState<MapFilterState>(() => ({
    ...DEFAULT_MAP_FILTERS,
    partyLevel: props.initialPartyLevel ?? null,
  }));
  const [selection, setSelection] = useState<MapSelection>(() => {
    if (props.initialSelectedMarkerId && actMap.markers.some((m) => m.id === props.initialSelectedMarkerId)) {
      return { kind: 'marker', id: props.initialSelectedMarkerId };
    }
    if (props.initialSelectedZoneId && actMap.zones.some((z) => z.id === props.initialSelectedZoneId)) {
      return { kind: 'zone', id: props.initialSelectedZoneId };
    }
    return null;
  });

  const zonesById = useMemo(() => new Map(actMap.zones.map((zone) => [zone.id, zone])), [actMap.zones]);
  const searchingDetails = spoilerMode !== 'blind' && filters.search.trim() !== '';
  const content = useActContent(searchingDetails ? actMap.act : null);
  const awaitingSearch = typeof content === 'string';
  const entriesById = content && typeof content !== 'string' ? content.byId : CATALOG_BY_ID;
  const visibleMarkers = useMemo(
    () =>
      filterMapMarkers(actMap.markers, filters, profile, spoilerMode, entriesById, TACTICIAN_STEPS_BY_ID, zonesById),
    [actMap.markers, filters, profile, spoilerMode, entriesById, zonesById],
  );
  const stats = getMapOverviewStats(actMap, profile);

  const toggleMarker = (marker: MapMarker) => {
    if (marker.tacticianStepId) {
      onToggleStep(marker.tacticianStepId);
      return;
    }
    if (marker.entryIds.length === 0) return;
    // Entry-backed pins: mark every linked entry done, or clear them all when already cleared.
    const clearing = isMarkerDone(marker, profile);
    for (const entryId of marker.entryIds) {
      const isDone = getEntryStatus(profile, entryId) === 'done';
      if (clearing ? isDone : !isDone) onToggleEntryDone(entryId);
    }
  };

  const selectedMarkerId = selection?.kind === 'marker' ? selection.id : null;
  const selectedZoneId = selection?.kind === 'zone' ? selection.id : null;

  return (
    <>
      <div className="section-intro act-map-intro">
        <div>
          <h2 className="section-intro__title" id="act-map-view-title">
            <MapIcon size={20} className="act-map-intro__icon" aria-hidden="true" />
            {actMap.title}
          </h2>
          <p className="act-map-intro__subtitle">{actMap.subtitle}</p>
          <p className="section-intro__desc">{actMap.description}</p>
        </div>
        <div className="act-map-intro__stats" aria-label="Map progress">
          <div className="act-map-stat act-map-stat--main">
            <strong>
              {stats.doneMarkers}/{stats.totalMarkers}
            </strong>
            <span>pins cleared · {stats.percent}%</span>
          </div>
          <div className="act-map-stat act-map-stat--boss">
            <Skull size={14} aria-hidden="true" />
            <strong>
              {stats.doneBosses}/{stats.totalBosses}
            </strong>
            <span>Bosses</span>
          </div>
          <div className="act-map-stat act-map-stat--fight">
            <Swords size={14} aria-hidden="true" />
            <strong>
              {stats.doneFights}/{stats.totalFights}
            </strong>
            <span>Fights</span>
          </div>
        </div>
      </div>

      <MapControlsBar
        actMap={actMap}
        filters={filters}
        spoilerMode={spoilerMode}
        visibleCount={awaitingSearch ? null : visibleMarkers.length}
        totalCount={actMap.markers.length}
        onChangeFilters={setFilters}
        onResetFilters={() => setFilters((prev) => ({ ...DEFAULT_MAP_FILTERS, partyLevel: prev.partyLevel }))}
      />

      {awaitingSearch && <ActContentStatus failed={content === 'failed'} />}
      <div className="act-map-workspace" style={awaitingSearch ? { display: 'none' } : undefined}>
        <div className="act-map-workspace__map">
          <MapCanvas
            actMap={actMap}
            markers={visibleMarkers}
            profile={profile}
            spoilerMode={spoilerMode}
            entriesById={CATALOG_BY_ID}
            partyLevel={filters.partyLevel}
            showZones={filters.showZones}
            showWaypoints={filters.showWaypoints}
            focusZoneId={filters.zoneId}
            selectedMarkerId={selectedMarkerId}
            selectedZoneId={selectedZoneId}
            onSelectMarker={(id) => setSelection({ kind: 'marker', id })}
            onSelectZone={(id) => setSelection({ kind: 'zone', id })}
            onClearSelection={() => setSelection(null)}
          />
          {visibleMarkers.length === 0 && (
            <p className="act-map-workspace__empty" role="status">
              No pins match these filters.{' '}
              <button
                type="button"
                className="btn btn--text"
                onClick={() => setFilters((prev) => ({ ...DEFAULT_MAP_FILTERS, partyLevel: prev.partyLevel }))}
              >
                Reset filters
              </button>
            </p>
          )}
        </div>

        <MapInspector
          actMap={actMap}
          profile={profile}
          spoilerMode={spoilerMode}
          partyLevel={filters.partyLevel}
          visibleMarkers={visibleMarkers}
          selection={selection}
          filterZoneId={filters.zoneId}
          entriesById={CATALOG_BY_ID}
          stepsById={TACTICIAN_STEPS_BY_ID}
          onSelectMarker={(id) => setSelection({ kind: 'marker', id })}
          onSelectZone={(id) => setSelection({ kind: 'zone', id })}
          onClearSelection={() => setSelection(null)}
          onFilterZone={(zoneId) => setFilters((prev) => ({ ...prev, zoneId }))}
          onToggleMarker={toggleMarker}
          onToggleEntryDone={onToggleEntryDone}
          onJumpToEntry={props.onJumpToEntry}
          onJumpToTactician={() => props.onJumpToTactician(actMap.act)}
        />
      </div>
    </>
  );
}

export default ActMapView;
