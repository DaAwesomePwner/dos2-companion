import { BookMarked, Check, Compass } from 'lucide-react';
import type { ActId } from '../../types/grimoire';
import type { TacticianActGuide } from '../../types/tactician';
import type { TacticianProgress } from '../../state/tacticianSelectors';
import { getActProgress } from '../../state/tacticianSelectors';
import { ACT_NUMERALS, formatLevelRange } from './labels';

interface ActSelectorProps {
  guides: readonly TacticianActGuide[];
  selectedAct: ActId;
  progress: TacticianProgress;
  onSelectAct: (act: ActId) => void;
}

/** Mirrors the Grimoire ActRibbon chrome (jewel accent bar, Cinzel title, emerald progress pill). */
export function ActSelector({ guides, selectedAct, progress, onSelectAct }: ActSelectorProps) {
  return (
    <div className="tactician-acts" role="group" aria-label="Choose act">
      {guides.map((guide) => {
        const { done, total, percent } = getActProgress(guide, progress);
        const active = guide.act === selectedAct;
        const complete = total > 0 && done === total;
        const [, subtitle] = guide.title.split(' — ');
        const classes = [
          'tactician-act',
          `tactician-act--${guide.act}`,
          active ? 'tactician-act--active' : '',
          complete ? 'tactician-act--complete' : '',
        ]
          .filter(Boolean)
          .join(' ');
        return (
          <button
            key={guide.act}
            type="button"
            className={classes}
            aria-pressed={active}
            onClick={() => onSelectAct(guide.act)}
          >
            <span className="tactician-act__top">
              <span className="tactician-act__numeral" aria-hidden="true">
                <BookMarked size={13} />
                Act {ACT_NUMERALS[guide.act]}
              </span>
              <span className="tactician-act__levels">{formatLevelRange(guide.levelRange)}</span>
            </span>
            <span className="tactician-act__title">
              <span className="sr-only">Act {ACT_NUMERALS[guide.act]}: </span>
              {subtitle ?? guide.title}
            </span>
            <span className="tactician-act__status">
              {total === 0 ? (
                <span className="badge badge--subtle">Route coming soon</span>
              ) : (
                <span className={`badge badge--emerald tactician-act__pill ${complete ? 'tactician-act__pill--complete' : ''}`}>
                  {complete ? <Check size={11} aria-hidden="true" /> : <Compass size={11} aria-hidden="true" />}
                  {done}/{total} steps · {percent}%
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
