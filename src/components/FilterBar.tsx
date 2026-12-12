import { useRef } from 'react';
import { Flag, RotateCcw, Search, X } from 'lucide-react';
import type { ActMetadata, SpoilerLevel } from '../types/grimoire';
import { CATEGORY_LABELS, REQUIREMENT_LABELS } from '../data/meta';
import { getRegionName, type EntryFilterState, type ProgressStats } from '../state/selectors';
import { REMAINING_FILTERS, type ReferenceResults } from '../state/reference';

interface FilterBarProps {
  act: ActMetadata;
  filters: EntryFilterState;
  globalSpoilerMode: SpoilerLevel;
  stats: ProgressStats;
  results: ReferenceResults;
  onChangeFilters: (next: EntryFilterState) => void;
}

const STATUSES = {
  remaining: 'Remaining', done: 'Done', missed: 'Missed', skipped: 'Skipped', all: 'All',
};

export function FilterBar({
  act, filters, globalSpoilerMode, stats, results, onChangeFilters,
}: FilterBarProps) {
  const search = useRef<HTMLInputElement>(null);
  const patch = (next: Partial<EntryFilterState>) => onChangeFilters({ ...filters, ...next });
  const remainingMissables = filters.missableOnly && filters.status === 'remaining';
  const chips = [
    { label: filters.category !== 'all' && CATEGORY_LABELS[filters.category].shortLabel,
      clear: () => patch({ category: 'all' }) },
    { label: filters.region !== 'all' && getRegionName(filters.region),
      clear: () => patch({ region: 'all' }) },
    { label: filters.requirement !== 'all' && REQUIREMENT_LABELS[filters.requirement],
      clear: () => patch({ requirement: 'all' }) },
    { label: filters.achievableOnly && 'My party', clear: () => patch({ achievableOnly: false }) },
    { label: filters.missableOnly && 'Missable only', clear: () => patch({ missableOnly: false }) },
  ].filter(chip => chip.label);

  return (
    <div className="reference-filters">
      <div className="reference-heading">
        <div>
          <h2>{act.title.replace(/^Act [IV]+ — /, '')}</h2>
          <div className="reference-progress">
            {act.levelRange}
            <span role="progressbar" aria-label={`${act.title} completion`} aria-valuenow={stats.percent}>
              <span style={{ width: `${stats.percent}%` }} />
            </span>
            {stats.done} of {stats.total} done
          </div>
        </div>
        <div className="search-field">
          <Search size={17} className="search-field__icon" aria-hidden="true" />
          <input type="search" className="search-field__input" ref={search} value={filters.search}
            aria-label="Search Grimoire entries"
            placeholder={globalSpoilerMode === 'blind' ? 'Search titles, regions, tags…' : 'Search entries and hints…'}
            onChange={event => patch({ search: event.target.value })} />
          {filters.search && (
            <button type="button" className="search-field__clear" aria-label="Clear search query"
              onClick={() => { patch({ search: '' }); search.current?.focus(); }}>
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="status-filters" role="group" aria-label="Entry status">
        {Object.entries(STATUSES).map(([key, label]) => {
          const status = key as keyof typeof STATUSES;
          return (
            <button type="button" key={status} aria-pressed={filters.status === status}
              onClick={() => patch({ status })}>
              {label} <small>{results.statuses[status]}</small>
            </button>
          );
        })}
        <button type="button" className="remaining-missables" aria-pressed={remainingMissables}
          onClick={() => patch({ status: 'remaining', missableOnly: !remainingMissables })}>
          <Flag size={15} aria-hidden="true" />
          <span><span className="missables-prefix">Remaining </span>missables</span>
          <small>{results.remainingMissables}</small>
        </button>
      </div>

      {(chips.length > 0 || filters.search) && (
        <div className="active-filters">
          {chips.map(({ label, clear }) => (
            <button type="button" key={String(label)} onClick={clear} aria-label={`Remove ${label} filter`}>
              {label} <X size={14} aria-hidden="true" />
            </button>
          ))}
          <button type="button" onClick={() => onChangeFilters(REMAINING_FILTERS)}>
            <RotateCcw size={14} aria-hidden="true" /> Reset filters
          </button>
        </div>
      )}
      <span className="sr-only" role="status">{results.filteredEntries.length} entries shown</span>
    </div>
  );
}
