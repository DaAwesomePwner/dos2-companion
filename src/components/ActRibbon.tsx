import { BookMarked, Compass, Lock } from 'lucide-react';
import type { ActId, ActMetadata } from '../types/grimoire';

interface ActRibbonProps {
  acts: ActMetadata[];
  selectedAct: ActId;
  actProgressById?: Partial<Record<ActId, { done: number; total: number; percent: number }>>;
  onSelectAct: (actId: ActId) => void;
}

export function ActRibbon({ acts, selectedAct, actProgressById, onSelectAct }: ActRibbonProps) {
  return (
    <nav className="act-ribbon" aria-label="Game Acts">
      {acts.map((act) => {
        const isSelected = act.id === selectedAct;
        const isComingSoon = act.status === 'coming_soon';
        return (
          <button
            key={act.id}
            type="button"
            className={`act-pill act-pill--${act.id} ${isSelected ? 'act-pill--active' : ''} ${
              isComingSoon ? 'act-pill--soon' : 'act-pill--complete'
            }`}
            aria-pressed={isSelected}
            onClick={() => onSelectAct(act.id)}
          >
            <div className="act-pill__top">
              <span className="act-pill__numeral">
                {isComingSoon ? <Lock size={13} aria-hidden="true" /> : <BookMarked size={13} aria-hidden="true" />}
                Act {['I', 'II', 'III', 'IV'][act.number - 1] ?? act.number}
              </span>
              <span className="act-pill__levels">{act.levelRange}</span>
            </div>
            <div className="act-pill__title">{act.title.replace(/^Act [IV]+ — /, '')}</div>
            <div className="act-pill__subtitle">{act.subtitle}</div>
            <div className="act-pill__status">
              {isComingSoon ? (
                <span className="badge badge--subtle">Coming Soon</span>
              ) : actProgressById?.[act.id] ? (
                <span className="badge badge--emerald">
                  <Compass size={11} aria-hidden="true" /> {actProgressById[act.id]!.done}/
                  {actProgressById[act.id]!.total} ({actProgressById[act.id]!.percent}%)
                </span>
              ) : (
                <span className="badge badge--emerald">
                  <Compass size={11} aria-hidden="true" /> Complete Edition
                </span>
              )}
            </div>
          </button>
        );
      })}
    </nav>
  );
}
