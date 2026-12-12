import { useMemo } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Crosshair,
  Diamond,
  Gem,
  Layers,
  MapPin,
  RotateCcw,
  Search,
  Swords,
  X,
} from 'lucide-react';
import type { ActMapData, MapLevelTier } from '../../types/actMap';
import type { SpoilerLevel } from '../../types/grimoire';
import { MAP_LEVEL_TIERS, MAP_MARKER_KINDS } from '../../data/maps';
import { DEFAULT_MAP_FILTERS, getActLevelOptions, type MapFilterState } from '../../state/mapSelectors';
import { formatLevelRange } from '../tactician/labels';
import { MARKER_KIND_LABELS, MarkerIcon } from './MapCanvas';

export interface MapControlsBarProps {
  actMap: ActMapData;
  filters: MapFilterState;
  spoilerMode: SpoilerLevel;
  visibleCount: number | null;
  totalCount: number;
  onChangeFilters: (next: MapFilterState) => void;
  onResetFilters: () => void;
}

type BooleanFilterKey = {
  [K in keyof MapFilterState]: MapFilterState[K] extends boolean ? K : never;
}[keyof MapFilterState];

/** Filters other than the party level differ from the defaults (the party level has its own strip). */
export function hasActiveMapFilters(filters: MapFilterState): boolean {
  return (Object.keys(DEFAULT_MAP_FILTERS) as Array<keyof MapFilterState>).some(
    (key) => key !== 'partyLevel' && filters[key] !== DEFAULT_MAP_FILTERS[key],
  );
}

/** Level band covered by each colour tier, from the act's own zones. */
export function getTierLevelBands(actMap: ActMapData): Array<{ tier: MapLevelTier; min: number; max: number }> {
  return MAP_LEVEL_TIERS.flatMap((tier) => {
    const zones = actMap.zones.filter((zone) => zone.tier === tier);
    if (zones.length === 0) return [];
    return [
      {
        tier,
        min: Math.min(...zones.map((zone) => zone.level.min)),
        max: Math.max(...zones.map((zone) => zone.level.max)),
      },
    ];
  });
}

const LAYERS: Array<{ key: BooleanFilterKey; label: string; icon: typeof Layers }> = [
  { key: 'showZones', label: 'Zone Levels', icon: Layers },
  { key: 'showFights', label: 'Fights & Bosses', icon: Swords },
  { key: 'showQuestsAndHubs', label: 'Quests & Hubs', icon: MapPin },
  { key: 'showWaypoints', label: 'Waypoints', icon: Diamond },
];

export function MapControlsBar(props: MapControlsBarProps) {
  const { actMap, filters, spoilerMode, onChangeFilters } = props;
  const levels = getActLevelOptions(actMap);
  const tierBands = useMemo(() => getTierLevelBands(actMap), [actMap]);
  const zone = filters.zoneId ? actMap.zones.find((candidate) => candidate.id === filters.zoneId) : undefined;
  const blind = spoilerMode === 'blind';
  const update = (patch: Partial<MapFilterState>) => onChangeFilters({ ...filters, ...patch });
  const toggle = (key: BooleanFilterKey) => update({ [key]: !filters[key] });

  return (
    <section className="map-controls" aria-label="Map controls">
      <div className="map-controls__level" role="group" aria-labelledby="map-party-level-label">
        <span className="map-controls__level-label" id="map-party-level-label">
          <Crosshair size={15} aria-hidden="true" />
          Party Level
        </span>
        <div className="map-controls__level-pills">
          <button
            type="button"
            className={`pill-btn map-level-pill ${filters.partyLevel === null ? 'pill-btn--active' : ''}`}
            aria-pressed={filters.partyLevel === null}
            onClick={() => update({ partyLevel: null })}
          >
            All Levels
          </button>
          {levels.map((level) => (
            <button
              key={level}
              type="button"
              className={`pill-btn map-level-pill ${filters.partyLevel === level ? 'pill-btn--active' : ''}`}
              aria-pressed={filters.partyLevel === level}
              aria-label={`Party level ${level}`}
              onClick={() => update({ partyLevel: level })}
            >
              Lv {level}
            </button>
          ))}
        </div>
      </div>

      <div className="map-controls__row">
        <div className="map-controls__group" role="group" aria-label="Map layers">
          {LAYERS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              className={`toggle-chip map-chip ${filters[key] ? 'map-chip--on' : ''}`}
              aria-pressed={filters[key] === true}
              onClick={() => toggle(key)}
            >
              <Icon size={14} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        <div className="map-controls__group" role="group" aria-label="Marker filters">
          <button
            type="button"
            className={`toggle-chip map-chip ${filters.hideCompleted ? 'toggle-chip--gold' : ''}`}
            aria-pressed={filters.hideCompleted}
            onClick={() => toggle('hideCompleted')}
          >
            <CheckCircle2 size={14} aria-hidden="true" />
            Hide Completed
          </button>
          <button
            type="button"
            className={`toggle-chip map-chip ${filters.missableOnly ? 'toggle-chip--crimson' : 'toggle-chip--missable'}`}
            aria-pressed={filters.missableOnly}
            onClick={() => toggle('missableOnly')}
          >
            <AlertTriangle size={14} aria-hidden="true" />
            Missables Only
          </button>
          <button
            type="button"
            className={`toggle-chip map-chip map-chip--relic ${filters.specialOnly ? 'map-chip--relic-on' : ''}`}
            aria-pressed={filters.specialOnly}
            onClick={() => toggle('specialOnly')}
          >
            <Gem size={14} aria-hidden="true" />
            {blind ? 'Relics Only' : 'Relics & Source Masters'}
          </button>
        </div>
      </div>

      <div className="map-controls__row map-controls__row--search">
        <label className="search-field map-controls__search">
          <span className="sr-only">Search the map</span>
          <Search size={16} className="search-field__icon" aria-hidden="true" />
          <input
            type="search"
            className="search-field__input"
            value={filters.search}
            placeholder={blind ? 'Search pins, areas & tactics…' : 'Search pins, hints & coordinates…'}
            onChange={(event) => update({ search: event.target.value })}
          />
          {filters.search && (
            <button
              type="button"
              className="search-field__clear"
              aria-label="Clear search"
              onClick={() => update({ search: '' })}
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </label>

        {zone && (
          <span className="badge badge--gold map-controls__zone-badge">
            <MapPin size={12} aria-hidden="true" />
            Zone: {zone.name}
            <button
              type="button"
              className="map-controls__zone-clear"
              aria-label={`Show all zones (stop filtering to ${zone.name})`}
              onClick={() => update({ zoneId: null })}
            >
              <X size={12} aria-hidden="true" />
            </button>
          </span>
        )}

        <span className="map-controls__count" aria-live="polite">
          <strong>{props.visibleCount ?? '…'}</strong> of {props.totalCount} pins
        </span>

        {hasActiveMapFilters(filters) && (
          <button type="button" className="btn btn--text map-controls__reset" onClick={props.onResetFilters}>
            <RotateCcw size={13} aria-hidden="true" />
            Reset Filters
          </button>
        )}
      </div>

      <div className="map-legend" aria-label="Map legend">
        <div className="map-legend__group">
          <span className="map-legend__title">Zone level</span>
          <ul className="map-legend__list">
            {tierBands.map(({ tier, min, max }) => (
              <li key={tier} className={`map-legend__tier map-legend__tier--${tier}`}>
                <span className="map-legend__swatch" aria-hidden="true" />
                {formatLevelRange({ min, max })}
              </li>
            ))}
          </ul>
        </div>
        <div className="map-legend__group">
          <span className="map-legend__title">Pins</span>
          <ul className="map-legend__list">
            {MAP_MARKER_KINDS.map((kind) => (
              <li key={kind} className="map-legend__kind">
                <MarkerIcon kind={kind} size={16} />
                {MARKER_KIND_LABELS[kind]}
              </li>
            ))}
            <li className="map-legend__kind">
              <span className="map-legend__dot map-legend__dot--waypoint" aria-hidden="true" />
              Waypoint
            </li>
            <li className="map-legend__kind">
              <span className="map-legend__dot map-legend__dot--done" aria-hidden="true" />
              Cleared
            </li>
            <li className="map-legend__kind">
              <span className="map-legend__dot map-legend__dot--missable" aria-hidden="true" />
              Missable left
            </li>
          </ul>
        </div>
        {filters.partyLevel !== null && (
          <div className="map-legend__group">
            <span className="map-legend__title">At Lv {filters.partyLevel}</span>
            <ul className="map-legend__list">
              <li className="map-legend__cue map-legend__cue--ready">Glowing — ready now</li>
              <li className="map-legend__cue map-legend__cue--below">Faded — over-levelled</li>
              <li className="map-legend__cue map-legend__cue--above">Dimmed +N — too dangerous</li>
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
