import { AlertOctagon, Flame } from 'lucide-react';
import type { GrimoireEntry, SpoilerLevel } from '../../types/grimoire';
import type { MissablesRadarSummary } from '../../state/advisorSelectors';

interface MissablesCardProps {
  radar: MissablesRadarSummary;
  spoilerMode: SpoilerLevel;
  onJumpToEntry: (entryId: string) => void;
  onOpenPonrTab: () => void;
}

export function MissablesCard({ radar, spoilerMode, onJumpToEntry, onOpenPonrTab }: MissablesCardProps) {
  const { cutoff, activeMissables, otherMissables, otherActiveQuests } = radar;
  const blind = spoilerMode === 'blind';

  function group(label: string, entries: GrimoireEntry[], active = false) {
    if (!entries.length) return null;
    const limit = active ? 8 : 10;
    const pills = entries.map((entry, index) => (
      <button
        key={entry.id}
        type="button"
        className={`advisor-entry-pill${active ? ' advisor-entry-pill--active' : ''}`}
        onClick={() => onJumpToEntry(entry.id)}
      >
        {blind ? `${entry.category.replace('-', ' ')} #${index + 1}` : entry.title}
      </button>
    ));

    return (
      <div className="advisor-missable-group">
        <span className="advisor-missable-group__label">{label} ({entries.length})</span>
        <div className="advisor-pill-list">{pills.slice(0, limit)}</div>
        {entries.length > limit && (
          <details>
            <summary className="advisor-link">Show {entries.length - limit} more</summary>
            <div className="advisor-pill-list">{pills.slice(limit)}</div>
          </details>
        )}
      </div>
    );
  }

  return (
    <div className="advisor-card advisor-card--missables">
      <div className="advisor-card__head">
        <div className="advisor-card__title">
          <AlertOctagon size={15} className="text-crimson" aria-hidden="true" />
          <h3>Remaining Missables</h3>
        </div>
        <button type="button" className="advisor-link" onClick={onOpenPonrTab}>
          Full PONR List {blind && '(spoilers) '}→
        </button>
      </div>
      {cutoff ? (
        <p className="advisor-cutoff-banner">
          <Flame size={13} aria-hidden="true" />
          <span>
            <strong>{blind ? `Before cutoff #${cutoff.order}` : cutoff.title}</strong>
            {spoilerMode === 'walkthrough' && ` — ${cutoff.trigger}`}
          </span>
        </p>
      ) : (
        <p className="text-sm text-muted">
          {radar.totalRemainingMissablesInAct
            ? 'These missables have no listed cutoff.'
            : 'No achievable missables left on your checklist.'}
        </p>
      )}
      {group('Active in imported journal', activeMissables, true)}
      {group(activeMissables.length ? 'Other missables' : 'To review', otherMissables)}
      {group('Other active quests in this act', otherActiveQuests, true)}
      {blind && <p className="advisor-item__summary">Switch to Hint to see names.</p>}
    </div>
  );
}
