import type { ActId, ActMetadata } from '../types/grimoire';
import { ACT_LABELS } from '../state/reference';

interface ActRibbonProps {
  acts: ActMetadata[];
  selectedAct: ActId;
  actProgressById: Partial<Record<ActId, { done: number; total: number; percent: number }>>;
  onSelectAct: (actId: ActId) => void;
}

const SHORT_NAMES: Record<ActId, string> = {
  act1: 'Fort Joy', act2: 'Reaper’s Coast', act3: 'Nameless Isle', act4: 'Arx',
};

export function ActRibbon({ acts, selectedAct, actProgressById, onSelectAct }: ActRibbonProps) {
  return (
    <nav className="act-ribbon" aria-label="Game Acts">
      {acts.map(act => {
        const progress = actProgressById[act.id];
        const summary = progress
          ? `${progress.done}/${progress.total} (${progress.percent}%)`
          : 'Coming soon';
        return (
          <button
            key={act.id}
            type="button"
            aria-pressed={act.id === selectedAct}
            aria-label={`${act.title} · ${summary}`}
            title={`${act.title} · ${act.levelRange} · ${summary}`}
            onClick={() => onSelectAct(act.id)}
          >
            <strong>{ACT_LABELS[act.id]}</strong>
            <span>{SHORT_NAMES[act.id]}</span>
            <small>{progress ? `${progress.percent}%` : 'Soon'}</small>
          </button>
        );
      })}
    </nav>
  );
}
