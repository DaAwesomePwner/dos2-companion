import { useId, useState } from 'react';
import { ChevronDown, Sprout } from 'lucide-react';
import type { TacticianStep, TacticianTipSection } from '../../types/tactician';
import { isStepDone, type TacticianProgress } from '../../state/tacticianSelectors';
import { STEP_DOM_PREFIX, scrollToElement } from './labels';

interface EarlyGamePanelProps {
  sections: readonly TacticianTipSection[];
  earlySteps: readonly TacticianStep[];
  /** Step ids currently rendered in the list (jump buttons are disabled for filtered-out steps). */
  visibleStepIds: ReadonlySet<string>;
  progress: TacticianProgress;
}

export function EarlyGamePanel({ sections, earlySteps, visibleStepIds, progress }: EarlyGamePanelProps) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  const doneCount = earlySteps.filter((step) => isStepDone(progress, step.id)).length;

  return (
    <section className={`tactician-early ${open ? 'tactician-early--open' : ''}`} aria-label="Fort Joy early game">
      <button
        type="button"
        className="tactician-early__toggle"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => setOpen((prev) => !prev)}
      >
        <Sprout size={18} aria-hidden="true" />
        <span className="tactician-early__heading">
          <span className="tactician-early__title">Fort Joy Early Game (Levels 1–5)</span>
          <span className="tactician-early__sub">
            {sections.length} deep-dive sections · {doneCount}/{earlySteps.length} early-game steps done
          </span>
        </span>
        <ChevronDown size={18} className="tactician-early__chevron" aria-hidden="true" />
      </button>

      {open && (
        <div className="tactician-early__body" id={bodyId}>
          <div className="tactician-early__sections">
            {sections.map((section) => (
              <article key={section.id} className="tactician-early__section">
                <h4>{section.title}</h4>
                <p>{section.summary}</p>
                <ul>
                  {section.tips.map((tip, index) => (
                    <li key={index}>{tip}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          {earlySteps.length > 0 && (
            <div className="tactician-early__steps">
              <span className="tactician-early__steps-label">Early-game steps (highlighted in the route)</span>
              <ol>
                {earlySteps.map((step) => {
                  const visible = visibleStepIds.has(step.id);
                  const done = isStepDone(progress, step.id);
                  return (
                    <li key={step.id}>
                      <button
                        type="button"
                        className={`tactician-early__jump ${done ? 'tactician-early__jump--done' : ''}`}
                        disabled={!visible}
                        title={visible ? 'Jump to this step' : 'Hidden by the current filters'}
                        onClick={() => scrollToElement(`${STEP_DOM_PREFIX}${step.id}`)}
                      >
                        <span aria-hidden="true">{step.order}.</span> {step.title}
                        {done && <span className="sr-only"> (completed)</span>}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
