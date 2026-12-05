import { BookMarked, Compass, Lock } from 'lucide-react';
import type { ActId, ActMetadata } from '../types/grimoire';

interface ActRibbonProps {
  acts: ActMetadata[];
  selectedAct: ActId;
  onSelectAct: (actId: ActId) => void;
}

export function ActRibbon({ acts, selectedAct, onSelectAct }: ActRibbonProps) {
  return (
    <nav className="act-ribbon" aria-label="Game Acts">
      {acts.map((act) => {
        const isSelected = act.id === selectedAct;
        const isComingSoon = act.status === 'coming_soon';
        return (
          <button
            key={act.id}
            type="button"
            className={`act-pill ${isSelected ? 'act-pill--active' : ''} ${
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
