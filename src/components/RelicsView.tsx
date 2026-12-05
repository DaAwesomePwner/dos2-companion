import { ArrowUpRight, Check, Gem, Shield, Sparkles } from 'lucide-react';
import type { ActId, SaveProfile } from '../types/grimoire';
import { getEntryStatus, getRegionName, type MultiActSetGroup } from '../state/selectors';

interface RelicsViewProps {
  setGroups: MultiActSetGroup[];
  profile: SaveProfile;
  onToggleDone: (entryId: string) => void;
  onJumpToEntry: (entryId: string) => void;
}

const ACT_LABELS: Record<ActId, string> = {
  act1: 'Act I',
  act2: 'Act II',
  act3: 'Act III',
  act4: 'Act IV',
};

export function RelicsView({
  setGroups,
  profile,
  onToggleDone,
  onJumpToEntry,
}: RelicsViewProps) {
  return (
    <section className="relics-view" aria-label="Relics of Rivellon and Multi-Act Armor Sets">
      <div className="section-intro">
        <div>
          <h2 className="section-intro__title">
            <Gem size={20} className="text-gold" aria-hidden="true" />
            Relics of Rivellon &amp; Iconic Armor Sets
          </h2>
          <p className="section-intro__desc">
            Track Act I armor sets and the Definitive Edition Four Relics of Rivellon questlines
            that span across Acts I–IV so you never miss an early piece or clue.
          </p>
        </div>
      </div>

      <div className="relics-grid">
        {setGroups.map(({ set, act1Entries, act1Done, act1Total, percent }) => {
          const isAct1CompleteSet = set.actsSpanned.length === 1 && set.actsSpanned[0] === 'act1';
          const hasAct1Span = set.actsSpanned.includes('act1');

          return (
            <article key={set.id} className="relic-card">
              <div className="relic-card__header">
                <div>
                  <div className="relic-card__acts">
                    {set.actsSpanned.map((actId) => (
                      <span
                        key={actId}
                        className={`badge ${actId === 'act1' ? 'badge--gold' : 'badge--subtle'}`}
                      >
                        {ACT_LABELS[actId]}
                      </span>
                    ))}
                    <span className="badge badge--source">{set.totalPieces} total pieces</span>
                  </div>
                  <h3 className="relic-card__title">{set.name}</h3>
                </div>
                <div className="relic-card__shield" aria-hidden="true">
                  <Shield size={20} />
                </div>
              </div>

              <p className="relic-card__edition">{set.editionNote}</p>
              <p className="relic-card__summary">{set.summary}</p>

              <div className="relic-card__bonus">
                <Sparkles size={14} aria-hidden="true" />
                <div>
                  <strong>Set Bonus:</strong> {set.setBonus}
                </div>
              </div>

              <div className="relic-card__progress">
                <div className="relic-card__progress-row">
                  <span>
                    {isAct1CompleteSet ? 'Full Set Progress (Act I)' : 'Act I Pieces / Clues'}
                  </span>
                  <strong>
                    {act1Done} / {act1Total}
                  </strong>
                </div>
                <div
                  className="progress-track"
                  role="progressbar"
                  aria-valuenow={percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${set.name} Act I progress`}
                >
                  <div className="progress-track__fill" style={{ width: `${percent}%` }} />
                </div>
              </div>

              <div className="relic-pieces">
                {act1Entries.length > 0 ? (
                  act1Entries.map((entry) => {
                    const status = getEntryStatus(profile, entry.id);
                    const isDone = status === 'done';
                    return (
                      <div
                        key={entry.id}
                        className={`relic-piece ${isDone ? 'relic-piece--done' : ''}`}
                      >
                        <button
                          type="button"
                          className={`wax-seal wax-seal--sm wax-seal--${status}`}
                          aria-pressed={isDone}
                          aria-label={
                            isDone ? `Unmark ${entry.title}` : `Mark ${entry.title} collected`
                          }
                          onClick={() => onToggleDone(entry.id)}
                        >
                          {isDone ? (
                            <Check size={13} strokeWidth={2.75} aria-hidden="true" />
                          ) : (
                            <span className="wax-seal__rune" aria-hidden="true" />
                          )}
                        </button>

                        <div className="relic-piece__info">
                          <div className="relic-piece__name">{entry.title}</div>
                          <div className="relic-piece__meta">
                            {entry.subtitle} · {getRegionName(entry.region)}
                          </div>
                        </div>

                        <button
                          type="button"
                          className="btn btn--text"
                          onClick={() => onJumpToEntry(entry.id)}
                          title={`Open ${entry.title} in Quest Book`}
                        >
                          <span>View</span>
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </button>
                      </div>
                    );
                  })
                ) : (
                  <div className="empty-inline">
                    {hasAct1Span
                      ? 'Act I pieces for this relic line will appear here once Act I entries are loaded.'
                      : 'Begins in Act II (Reaper’s Coast) — tracked here so your multi-act roadmap stays complete.'}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
