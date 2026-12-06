import {
  AlertTriangle,
  EyeOff,
  RotateCcw,
  Search,
  Users,
  X,
} from 'lucide-react';
import type {
  EntryCategory,
  EntryStatus,
  RegionId,
  RegionMetadata,
  RequirementTag,
  SpoilerLevel,
} from '../types/grimoire';
import { CATEGORY_LABELS, REQUIREMENT_LABELS } from '../data/meta';
import {
  CATEGORY_ORDER,
  countActiveFilters,
  type EntryFilterState,
  type ProgressStats,
} from '../state/selectors';

interface FilterBarProps {
  actLabel: string;
  regions: RegionMetadata[];
  filters: EntryFilterState;
  globalSpoilerMode: SpoilerLevel;
  stats: ProgressStats;
  visibleCount: number;
  totalCount: number;
  onChangeFilters: (next: EntryFilterState) => void;
  onResetFilters: () => void;
}

const REQUIREMENT_ENTRIES = (Object.entries(REQUIREMENT_LABELS) as [RequirementTag, string][]).sort(
  (a, b) => a[1].localeCompare(b[1]),
);

export function FilterBar({
  actLabel,
  regions,
  filters,
  globalSpoilerMode,
  stats,
  visibleCount,
  totalCount,
  onChangeFilters,
  onResetFilters,
}: FilterBarProps) {
  const activeFilterCount = countActiveFilters(filters);

  const patch = (partial: Partial<EntryFilterState>) => {
    onChangeFilters({ ...filters, ...partial });
  };

  return (
    <section className="filter-panel" aria-label="Filter Grimoire Entries">
      <div className="filter-panel__search-row">
        <div className="search-field">
          <Search size={16} className="search-field__icon" aria-hidden="true" />
          <input
            type="search"
            className="search-field__input"
            value={filters.search}
            onChange={(e) => patch({ search: e.target.value })}
            placeholder={
              globalSpoilerMode === 'blind'
                ? 'Search titles, regions, tags (spoiler-safe Blind search)...'
                : 'Search titles, regions, tags, hints...'
            }
            aria-label="Search Grimoire entries"
          />
          {filters.search.length > 0 && (
            <button
              type="button"
              className="search-field__clear"
              onClick={() => patch({ search: '' })}
              aria-label="Clear search query"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {globalSpoilerMode === 'blind' && (
          <div className="blind-search-pill" title="Blind mode excludes hidden hints and walkthrough text from search results">
            <EyeOff size={13} aria-hidden="true" />
            <span>Spoiler-Safe Search</span>
          </div>
        )}
      </div>

      <div className="category-pills" role="group" aria-label="Filter by category">
        <button
          type="button"
          className={`pill-btn ${filters.category === 'all' ? 'pill-btn--active' : ''}`}
          aria-pressed={filters.category === 'all'}
          onClick={() => patch({ category: 'all' })}
        >
          <span>All</span>
          <span className="pill-btn__count">{stats.total}</span>
        </button>

        {CATEGORY_ORDER.map((category: EntryCategory) => {
          const meta = CATEGORY_LABELS[category];
          const count = stats.byCategory[category].total;
          const active = filters.category === category;
          return (
            <button
              key={category}
              type="button"
              className={`pill-btn pill-btn--cat-${category} ${active ? 'pill-btn--active' : ''}`}
              aria-pressed={active}
              onClick={() => patch({ category })}
            >
              <span className="pill-btn__dot" aria-hidden="true" />
              <span>{meta.shortLabel}</span>
              <span className="pill-btn__count">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="filter-panel__controls">
        <label className="select-control">
          <span className="select-control__label">Region</span>
          <select
            value={filters.region}
            onChange={(e) => patch({ region: e.target.value as RegionId | 'all' })}
          >
            <option value="all">All {actLabel} Regions</option>
            {regions.map((region) => (
              <option key={region.id} value={region.id}>
                {region.order}. {region.name}
              </option>
            ))}
          </select>
        </label>

        <label className="select-control">
          <span className="select-control__label">Status</span>
          <select
            value={filters.status}
            onChange={(e) =>
              patch({ status: e.target.value as EntryStatus | 'all' | 'remaining' })
            }
          >
            <option value="all">All Statuses</option>
            <option value="remaining">Remaining (To Do)</option>
            <option value="done">Completed</option>
            <option value="missed">Missed</option>
            <option value="skipped">Skipped</option>
          </select>
        </label>

        <label className="select-control">
          <span className="select-control__label">Requirement</span>
          <select
            value={filters.requirement}
            onChange={(e) => patch({ requirement: e.target.value as RequirementTag | 'all' })}
          >
            <option value="all">Any Requirement</option>
            {REQUIREMENT_ENTRIES.map(([tag, label]) => (
              <option key={tag} value={tag}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <div className="filter-toggles">
          <button
            type="button"
            className={`toggle-chip toggle-chip--missable ${
              filters.missableOnly ? 'toggle-chip--crimson' : ''
            }`}
            aria-pressed={filters.missableOnly}
            onClick={() => patch({ missableOnly: !filters.missableOnly })}
          >
            <AlertTriangle size={14} aria-hidden="true" />
            <span>Missable Only</span>
          </button>

          <button
            type="button"
            className={`toggle-chip ${filters.achievableOnly ? 'toggle-chip--gold' : ''}`}
            aria-pressed={filters.achievableOnly}
            onClick={() => patch({ achievableOnly: !filters.achievableOnly })}
          >
            <Users size={14} aria-hidden="true" />
            <span>Achievable with My Party</span>
          </button>
        </div>
      </div>

      <div className="filter-panel__footer">
        <span className="filter-panel__summary">
          Showing <strong>{visibleCount}</strong> of <strong>{totalCount}</strong> {actLabel} entries
        </span>
        {activeFilterCount > 0 && (
          <button type="button" className="btn btn--text" onClick={onResetFilters}>
            <RotateCcw size={13} aria-hidden="true" />
            Reset Filters ({activeFilterCount})
          </button>
        )}
      </div>
    </section>
  );
}
