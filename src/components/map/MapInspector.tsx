import type { CatalogEntry } from '../../data/catalogEntry';
import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpenCheck,
  Check,
  Compass,
  EyeOff,
  Filter,
  Gem,
  Link2,
  ListChecks,
  MapPin,
  Mountain,
  Scroll,
  Sparkles,
  Swords,
} from 'lucide-react';
import type { ActMapData, MapMarker, MapZone } from '../../types/actMap';
import type { SaveProfile, SpoilerLevel } from '../../types/grimoire';
import type { TacticianStep } from '../../types/tactician';
import {
  getLevelChecklistGroups,
  getLevelReadiness,
  getLevelWarningDelta,
  getMarkerEntrySummary,
  getVisibleMarkerDetails,
  getZoneStats,
  isMarkerDone,
  sortMarkersByProgression,
} from '../../state/mapSelectors';
import { getEntryStatus } from '../../state/selectors';
import { shouldShowCrossLinkTitles } from '../../state/tacticianSelectors';
import { DANGER_LABELS, formatLevelRange, PRIORITY_LABELS } from '../tactician/labels';
import { describeReadiness, MARKER_KIND_LABELS, MarkerIcon } from './MapCanvas';

export type MapSelection = { kind: 'marker'; id: string } | { kind: 'zone'; id: string } | null;

export interface MapInspectorProps {
  actMap: ActMapData;
  profile: SaveProfile;
  spoilerMode: SpoilerLevel;
  partyLevel: number | null;
  /** Markers surviving the current filters (drives the level checklist). */
  visibleMarkers: readonly MapMarker[];
  selection: MapSelection;
  /** Zone the map is filtered to, if any. */
  filterZoneId: string | null;
  entriesById: ReadonlyMap<string, CatalogEntry>;
  stepsById: ReadonlyMap<string, TacticianStep>;
  onSelectMarker: (markerId: string) => void;
  onSelectZone: (zoneId: string) => void;
  onClearSelection: () => void;
  onFilterZone: (zoneId: string | null) => void;
  onToggleMarker: (marker: MapMarker) => void;
  onToggleEntryDone: (entryId: string) => void;
  onJumpToEntry: (entryId: string) => void;
  onJumpToTactician: () => void;
}

/** True when the marker has something the completion checkbox can toggle. */
export function canToggleMarker(marker: MapMarker): boolean {
  return Boolean(marker.tacticianStepId) || marker.entryIds.length > 0;
}

/** Sticky right-hand panel: level checklist, or zone / marker details. */
export function MapInspector(props: MapInspectorProps) {
  const { selection, actMap } = props;
  const marker = selection?.kind === 'marker' ? actMap.markers.find((m) => m.id === selection.id) : undefined;
  const zone = selection?.kind === 'zone' ? actMap.zones.find((z) => z.id === selection.id) : undefined;

  return (
    <aside className="map-inspector" aria-label="Map inspector">
      {marker ? (
        <MarkerDetail key={marker.id} marker={marker} {...props} />
      ) : zone ? (
        <ZoneDetail zone={zone} {...props} />
      ) : (
        <LevelChecklist {...props} />
      )}
    </aside>
  );
}

/* ------------------------------------------------------------------------------------------
 * Shared bits
 * ---------------------------------------------------------------------------------------- */

function CompletionCheck({
  marker,
  done,
  onToggle,
}: {
  marker: MapMarker;
  done: boolean;
  onToggle: (marker: MapMarker) => void;
}) {
  const enabled = canToggleMarker(marker);
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={done}
      aria-label={`Cleared: ${marker.title}`}
      className={`map-check ${done ? 'map-check--done' : ''}`}
      disabled={!enabled}
      onClick={() => onToggle(marker)}
    >
      {done && <Check size={13} strokeWidth={3} aria-hidden="true" />}
    </button>
  );
}

function MarkerRow({ marker, ...props }: MapInspectorProps & { marker: MapMarker }) {
  const done = isMarkerDone(marker, props.profile);
  const readiness = getLevelReadiness(marker.level, props.partyLevel);
  const delta = getLevelWarningDelta(marker.level, props.partyLevel);
  const entrySummary = getMarkerEntrySummary(marker, props.profile, props.entriesById);
  return (
    <li className={`map-row map-row--${readiness} ${done ? 'map-row--done' : ''}`}>
      <CompletionCheck marker={marker} done={done} onToggle={props.onToggleMarker} />
      <button type="button" className="map-row__main" onClick={() => props.onSelectMarker(marker.id)}>
        <MarkerIcon kind={marker.kind} size={18} />
        <span className="map-row__text">
          <span className="map-row__title">{marker.title}</span>
          <span className="map-row__meta">
            {formatLevelRange(marker.level)} · {marker.subtitle}
          </span>
        </span>
        <span className="map-row__flags">
          {!done && entrySummary.hasRemainingMissable && (
            <span className="map-row__flag map-row__flag--missable" title="Missable content remaining">
              <AlertTriangle size={12} aria-hidden="true" />
              <span className="sr-only">Missable content remaining</span>
            </span>
          )}
          {readiness === 'above' && <span className="map-row__flag map-row__flag--above">+{delta}</span>}
        </span>
      </button>
    </li>
  );
}

function ChecklistSection({
  title,
  description,
  tone,
  markers,
  emptyText,
  ...props
}: MapInspectorProps & {
  title: string;
  description?: string;
  tone: string;
  markers: readonly MapMarker[];
  emptyText: string;
}) {
  const done = markers.filter((marker) => isMarkerDone(marker, props.profile)).length;
  return (
    <section className={`map-checklist__section map-checklist__section--${tone}`}>
      <header className="map-checklist__head">
        <h4>{title}</h4>
        {markers.length > 0 && (
          <span className="map-checklist__count">
            {done}/{markers.length}
          </span>
        )}
      </header>
      {description && <p className="map-checklist__desc">{description}</p>}
      {markers.length === 0 ? (
        <p className="map-checklist__empty">{emptyText}</p>
      ) : (
        <ul className="map-checklist__list">
          {markers.map((marker) => (
            <MarkerRow key={marker.id} marker={marker} {...props} />
          ))}
        </ul>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------------------------------
 * Mode 1 — level-first checklist
 * ---------------------------------------------------------------------------------------- */

function LevelChecklist(props: MapInspectorProps) {
  const { partyLevel } = props;
  const checklist = getLevelChecklistGroups(props.visibleMarkers, partyLevel, props.profile);
  return (
    <div className="map-inspector__body map-checklist">
      <header className="map-inspector__header">
        <span className="map-inspector__eyebrow">
          <ListChecks size={14} aria-hidden="true" />
          Level Checklist
        </span>
        <h3 className="map-inspector__title">
          {checklist.mode === 'level' ? `What to Do at Level ${checklist.partyLevel}` : 'Act Progression by Level'}
        </h3>
        <p className="map-inspector__lede">
          {checklist.mode === 'level'
            ? 'Pins sized for your party right now, what opens up at the next level, and cleanup you have outgrown.'
            : 'Every pin in recommended order. Pick a party level above to focus on what you can take on now.'}
        </p>
      </header>

      {checklist.mode === 'level' ? (
        <>
          <ChecklistSection
            {...props}
            title="Ready Now"
            tone="ready"
            markers={checklist.readyNow}
            emptyText="Nothing on the map is tuned for this level with the current filters."
          />
          <ChecklistSection
            {...props}
            title="Next Up"
            description={`Opens up at Level ${checklist.partyLevel + 1}.`}
            tone="next"
            markers={checklist.nextUp}
            emptyText="No new pins start at the next level."
          />
          <ChecklistSection
            {...props}
            title="Remaining Cleanup"
            description="Below your level and not yet cleared — quick wins and missables to sweep up."
            tone="cleanup"
            markers={checklist.cleanupBelow}
            emptyText="No outstanding lower-level pins. Nicely done."
          />
        </>
      ) : checklist.groups.length === 0 ? (
        <p className="map-checklist__empty">No pins match the current filters.</p>
      ) : (
        checklist.groups.map((group) => (
          <ChecklistSection
            key={group.level}
            {...props}
            title={`Level ${group.level}`}
            tone="level"
            markers={group.markers}
            emptyText=""
          />
        ))
      )}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------
 * Mode 2 — zone detail
 * ---------------------------------------------------------------------------------------- */

function ZoneDetail({ zone, ...props }: MapInspectorProps & { zone: MapZone }) {
  const stats = getZoneStats(zone, props.actMap.markers, props.profile, props.partyLevel);
  const readinessText = describeReadiness(stats.readiness, stats.warningDelta);
  const zoneMarkers = sortMarkersByProgression(props.actMap.markers.filter((marker) => marker.zoneId === zone.id));
  const filtered = props.filterZoneId === zone.id;
  const waypoints = props.actMap.waypoints.filter((waypoint) => waypoint.zoneId === zone.id);

  return (
    <div className={`map-inspector__body map-zone-detail map-zone-detail--${zone.tier}`}>
      <button type="button" className="btn btn--text map-inspector__back" onClick={props.onClearSelection}>
        <ArrowLeft size={14} aria-hidden="true" />
        Back to level checklist
      </button>
      <header className="map-inspector__header">
        <span className="map-inspector__eyebrow">
          <Mountain size={14} aria-hidden="true" />
          Zone
        </span>
        <h3 className="map-inspector__title">{zone.name}</h3>
        <div className="map-inspector__badges">
          <span className="badge map-tier-badge">{formatLevelRange(zone.level)}</span>
          {readinessText && (
            <span className={`badge map-readiness-badge map-readiness-badge--${stats.readiness}`}>{readinessText}</span>
          )}
          {waypoints.length > 0 && (
            <span className="badge badge--source">
              {waypoints.length} waypoint{waypoints.length === 1 ? '' : 's'}
            </span>
          )}
        </div>
      </header>

      <div className="map-progress" aria-label={`${stats.done} of ${stats.total} pins cleared`}>
        <div className="map-progress__bar">
          <span style={{ width: `${stats.percent}%` }} />
        </div>
        <span className="map-progress__label">
          {stats.done}/{stats.total} cleared · {stats.percent}%
        </span>
      </div>

      <p className="map-inspector__summary">{zone.summary}</p>

      {zone.warning && (
        <div className="map-warning" role="note">
          <AlertTriangle size={16} aria-hidden="true" />
          <p>{zone.warning}</p>
        </div>
      )}

      <button
        type="button"
        className={`btn btn--sm ${filtered ? 'btn--subtle' : 'btn--gold-outline'} map-inspector__action`}
        onClick={() => props.onFilterZone(filtered ? null : zone.id)}
        aria-pressed={filtered}
      >
        <Filter size={14} aria-hidden="true" />
        {filtered ? 'Show all zones on the map' : 'Filter map to this zone'}
      </button>

      <ChecklistSection
        {...props}
        title="Pins in this zone"
        tone="zone"
        markers={zoneMarkers}
        emptyText="No pins charted here yet."
      />
    </div>
  );
}

/* ------------------------------------------------------------------------------------------
 * Mode 3 — marker detail
 * ---------------------------------------------------------------------------------------- */

function MarkerDetail({ marker, ...props }: MapInspectorProps & { marker: MapMarker }) {
  const { spoilerMode, profile } = props;
  const step = marker.tacticianStepId ? props.stepsById.get(marker.tacticianStepId) : undefined;
  const details = getVisibleMarkerDetails(marker, spoilerMode, step);
  const done = isMarkerDone(marker, profile);
  const readiness = getLevelReadiness(marker.level, props.partyLevel);
  const readinessText = describeReadiness(readiness, getLevelWarningDelta(marker.level, props.partyLevel));
  const entrySummary = getMarkerEntrySummary(marker, profile, props.entriesById);
  const zone = props.actMap.zones.find((candidate) => candidate.id === marker.zoneId);
  const hiddenDetails =
    spoilerMode === 'blind'
      ? Boolean(marker.hint || step?.hint || marker.coordinates || marker.sourceMaster || step?.spoilerDetails?.length)
      : spoilerMode === 'hint' && Boolean(step?.spoilerDetails?.length);

  return (
    <div className={`map-inspector__body map-marker-detail map-marker-detail--${marker.kind}`}>
      <button type="button" className="btn btn--text map-inspector__back" onClick={props.onClearSelection}>
        <ArrowLeft size={14} aria-hidden="true" />
        Back to level checklist
      </button>
      <header className="map-inspector__header">
        <span className="map-inspector__eyebrow">
          <MarkerIcon kind={marker.kind} size={16} />
          {MARKER_KIND_LABELS[marker.kind]}
          {marker.order !== undefined && <span className="map-inspector__order">Step {marker.order}</span>}
        </span>
        <h3 className="map-inspector__title">{marker.title}</h3>
        <p className="map-inspector__subtitle">
          <MapPin size={13} aria-hidden="true" />
          {marker.subtitle}
          {zone && (
            <button type="button" className="map-inspector__zone-link" onClick={() => props.onSelectZone(zone.id)}>
              {zone.shortName}
            </button>
          )}
        </p>
        <div className="map-inspector__badges">
          <span className="badge map-tier-badge">{formatLevelRange(marker.level)}</span>
          <span className={`badge map-danger-badge map-danger-badge--${marker.danger}`}>
            {DANGER_LABELS[marker.danger]}
          </span>
          <span className="badge badge--subtle">{PRIORITY_LABELS[marker.priority]}</span>
          {readinessText && (
            <span className={`badge map-readiness-badge map-readiness-badge--${readiness}`}>{readinessText}</span>
          )}
          {marker.underground && <span className="badge badge--subtle">Underground</span>}
          {marker.relicSet && (
            <span className="badge badge--relic">
              <Gem size={11} aria-hidden="true" />
              Relic of Rivellon
            </span>
          )}
          {details.sourceMaster && (
            <span className="badge badge--source map-source-master-badge">
              <Sparkles size={11} aria-hidden="true" />
              Source Master
            </span>
          )}
          {!done && entrySummary.hasRemainingMissable && (
            <span className="badge badge--crimson">
              <AlertTriangle size={11} aria-hidden="true" />
              {entrySummary.remainingMissableCount} missable left
            </span>
          )}
        </div>
      </header>

      {canToggleMarker(marker) && (
        <label className={`map-complete ${done ? 'map-complete--done' : ''}`}>
          <CompletionCheck marker={marker} done={done} onToggle={props.onToggleMarker} />
          <span>
            {done ? 'Cleared' : 'Mark as cleared'}
            <small>
              {marker.tacticianStepId
                ? 'Synced with the Tactician walkthrough step.'
                : `Marks ${marker.entryIds.length === 1 ? 'the linked Grimoire entry' : `all ${marker.entryIds.length} linked Grimoire entries`}.`}
            </small>
          </span>
        </label>
      )}

      <p className="map-inspector__summary">{marker.summary}</p>

      {details.combatTips.length > 0 && (
        <section className="map-inspector__tips">
          <h4>
            <Swords size={14} aria-hidden="true" />
            Tactician Tips
          </h4>
          <ul>
            {details.combatTips.map((tip, index) => (
              <li key={index}>{tip}</li>
            ))}
          </ul>
        </section>
      )}

      {hiddenDetails && (
        <div className="spoiler-bar spoiler-bar--blind map-inspector__shield">
          <span className="spoiler-bar__notice">
            <EyeOff size={14} aria-hidden="true" />
            {spoilerMode === 'blind'
              ? 'Spoiler Shield active — hints and exact locations are hidden.'
              : 'Full walkthrough details are hidden at Hint level.'}
          </span>
        </div>
      )}

      {(details.hint || details.coordinates) && (
        <div className="spoiler-panel spoiler-panel--hint">
          <div className="spoiler-panel__head">
            <span className="spoiler-panel__label">
              <Sparkles size={13} aria-hidden="true" />
              Gentle Hint
            </span>
            {details.coordinates && <span className="badge badge--subtle">{details.coordinates}</span>}
          </div>
          {details.hint && <p className="spoiler-panel__lore">{details.hint}</p>}
        </div>
      )}

      {details.spoilerDetails && (
        <div className="spoiler-panel spoiler-panel--walkthrough">
          <div className="spoiler-panel__head">
            <span className="spoiler-panel__label">
              <Scroll size={13} aria-hidden="true" />
              Full Walkthrough
            </span>
          </div>
          <ul className="map-inspector__details">
            {details.spoilerDetails.map((detail, index) => (
              <li key={index}>{detail}</li>
            ))}
          </ul>
        </div>
      )}

      {entrySummary.entries.length > 0 && (
        <LinkedEntries
          entries={entrySummary.entries}
          spoilerMode={spoilerMode}
          profile={profile}
          onJumpToEntry={props.onJumpToEntry}
          onToggleEntryDone={props.onToggleEntryDone}
        />
      )}

      <div className="map-inspector__actions">
        {marker.tacticianStepId && (
          <button type="button" className="btn btn--gold-outline btn--sm" onClick={props.onJumpToTactician}>
            <BookOpenCheck size={14} aria-hidden="true" />
            Open in Tactician Guide
          </button>
        )}
        {zone && props.filterZoneId !== zone.id && (
          <button type="button" className="btn btn--subtle btn--sm" onClick={() => props.onFilterZone(zone.id)}>
            <Compass size={14} aria-hidden="true" />
            Filter map to {zone.shortName}
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Linked Grimoire entry titles can name quests, people or items, so Blind keeps them behind
 * an explicit per-marker opt-in (state is local and reset when the selection changes).
 */
function LinkedEntries({
  entries,
  spoilerMode,
  profile,
  onJumpToEntry,
  onToggleEntryDone,
}: {
  entries: CatalogEntry[];
  spoilerMode: SpoilerLevel;
  profile: SaveProfile;
  onJumpToEntry: (entryId: string) => void;
  onToggleEntryDone: (entryId: string) => void;
}) {
  const [optedIn, setOptedIn] = useState(false);
  const count = entries.length;
  const showTitles = shouldShowCrossLinkTitles(spoilerMode, optedIn);

  if (!showTitles) {
    return (
      <section className="map-links">
        <button type="button" className="btn btn--text map-links__toggle" onClick={() => setOptedIn(true)}>
          <Link2 size={13} aria-hidden="true" />
          Show {count} linked Grimoire {count === 1 ? 'entry' : 'entries'} (may contain spoilers)
        </button>
      </section>
    );
  }

  return (
    <section className="map-links">
      <header className="map-links__head">
        <h4>
          <Link2 size={13} aria-hidden="true" />
          Linked Grimoire Entries
        </h4>
        {optedIn && spoilerMode === 'blind' && (
          <button type="button" className="btn btn--text" onClick={() => setOptedIn(false)}>
            <EyeOff size={13} aria-hidden="true" />
            Hide
          </button>
        )}
      </header>
      <ul className="map-links__list">
        {entries.map((entry) => {
          const done = getEntryStatus(profile, entry.id) === 'done';
          return (
            <li key={entry.id} className={`map-link ${done ? 'map-link--done' : ''}`}>
              <button
                type="button"
                role="checkbox"
                aria-checked={done}
                aria-label={`Done: ${entry.title}`}
                className={`map-check map-check--sm ${done ? 'map-check--done' : ''}`}
                onClick={() => onToggleEntryDone(entry.id)}
              >
                {done && <Check size={11} strokeWidth={3} aria-hidden="true" />}
              </button>
              <span className="map-link__text">
                <span className="map-link__title">{entry.title}</span>
                <span className="map-link__meta">
                  {entry.subtitle}
                  {entry.missable && <span className="map-link__missable"> · Missable</span>}
                </span>
              </span>
              <button
                type="button"
                className="btn btn--text map-link__open"
                onClick={() => onJumpToEntry(entry.id)}
                title="Open this entry in the Grimoire"
              >
                Open in Grimoire
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
