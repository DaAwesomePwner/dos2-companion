import { BookOpenCheck, SearchX } from 'lucide-react';
import { DEFAULT_FILTERS, type EntryFilterState } from '../../state/selectors';
import { REMAINING_FILTERS } from '../../state/reference';

interface EmptyResultsProps {
  actLabel: string;
  filters: EntryFilterState;
  remaining: number;
  onChangeFilters: (filters: EntryFilterState) => void;
}

export function EmptyResults({ actLabel, filters, remaining, onChangeFilters }: EmptyResultsProps) {
  const nothingLeft = remaining === 0 && filters.status === 'remaining' &&
    !filters.search.trim() && filters.category === 'all' && filters.region === 'all' &&
    filters.requirement === 'all' && !filters.achievableOnly && !filters.missableOnly;
  const Icon = nothingLeft ? BookOpenCheck : SearchX;
  return (
    <div className="empty-state">
      <Icon size={28} className="text-gold" aria-hidden="true" />
      <h3>{nothingLeft ? `Nothing remaining in ${actLabel}` : 'No matching entries'}</h3>
      <p>
        {nothingLeft
          ? 'Every entry in this act is marked done, missed or skipped for this save.'
          : 'Try another search or clear the filters to see more entries.'}
      </p>
      <button type="button" className="btn btn--gold-outline" onClick={() => onChangeFilters(DEFAULT_FILTERS)}>
        Show all entries
      </button>
      {!nothingLeft && remaining > 0 && (
        <button type="button" className="btn btn--text" onClick={() => onChangeFilters(REMAINING_FILTERS)}>
          Show remaining ({remaining})
        </button>
      )}
    </div>
  );
}
