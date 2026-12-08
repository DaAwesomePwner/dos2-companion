import { Check } from 'lucide-react';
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

export function ActSelector({ guides, selectedAct, progress, onSelectAct }: ActSelectorProps) {
  return (
    <div className="tactician-acts" role="group" aria-label="Choose act">
      {guides.map((guide) => {
        const { done, total, percent } = getActProgress(guide, progress);
        const active = guide.act === selectedAct;
        const complete = total > 0 && done === total;
        const [, subtitle] = guide.title.split(' — ');
        return (
          <button
            key={guide.act}
            type="button"
            className={`tactician-act ${active ? 'tactician-act--active' : ''} ${complete ? 'tactician-act--complete' : ''}`}
            aria-pressed={active}
            onClick={() => onSelectAct(guide.act)}
          >
            <span className="tactician-act__numeral" aria-hidden="true">
              {ACT_NUMERALS[guide.act]}
            </span>
            <span className="tactician-act__text">
              <span className="tactician-act__title">
                <span className="sr-only">Act {ACT_NUMERALS[guide.act]}: </span>
                {subtitle ?? guide.title}
              </span>
              <span className="tactician-act__meta">
                {formatLevelRange(guide.levelRange)} ·{' '}
                {total === 0 ? 'Route coming soon' : `${done}/${total} steps`}
                {complete && <Check size={12} aria-hidden="true" />}
              </span>
            </span>
            <span className="tactician-act__bar" aria-hidden="true">
              <span style={{ width: `${percent}%` }} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
