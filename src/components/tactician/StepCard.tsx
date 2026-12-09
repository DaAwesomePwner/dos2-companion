import { Check, Flame, MapPin, Shield, Sprout, Swords } from 'lucide-react';
import type { SpoilerLevel } from '../../types/grimoire';
import type { TacticianStep } from '../../types/tactician';
import {
  DANGER_LABELS,
  formatLevelRange,
  PRIORITY_LABELS,
  STEP_DOM_PREFIX,
  STEP_KIND_LABELS,
} from './labels';
import { StepSpoilers } from './StepSpoilers';

interface StepCardProps {
  step: TacticianStep;
  done: boolean;
  spoilerMode: SpoilerLevel;
  onToggleStep: (stepId: string) => void;
  onJumpToEntry: (entryId: string) => void;
  getEntryTitle: (entryId: string) => string | undefined;
}

export function StepCard({ step, done, spoilerMode, onToggleStep, onJumpToEntry, getEntryTitle }: StepCardProps) {
  const titleId = `${STEP_DOM_PREFIX}${step.id}-title`;
  const classes = [
    'tactician-step',
    `tactician-step--${step.kind}`,
    `tactician-step--danger-${step.danger}`,
    done ? 'tactician-step--done' : '',
    step.earlyGame ? 'tactician-step--early' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <li className={classes}>
      <article id={`${STEP_DOM_PREFIX}${step.id}`} tabIndex={-1} aria-labelledby={titleId}>
        <div className="tactician-step__main">
          <div className="tactician-step__check-col">
            <span className="tactician-step__order" aria-hidden="true">
              {step.order}
            </span>
            {/* Same wax-seal control as Grimoire entry cards, so "done" feels identical in both views. */}
            <button
              type="button"
              className={`wax-seal tactician-seal ${done ? 'wax-seal--done' : 'wax-seal--todo'}`}
              aria-pressed={done}
              aria-label={`Step ${step.order} completed: ${step.title}`}
              title={done ? 'Completed — click to mark as not done' : 'Click to seal this step as completed'}
              onClick={() => onToggleStep(step.id)}
            >
              {done ? (
                <Check size={18} strokeWidth={2.75} aria-hidden="true" />
              ) : (
                <span className="wax-seal__rune" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="tactician-step__body">
            <h4 className="tactician-step__title" id={titleId}>
              {step.title}
            </h4>
            <div className="tactician-step__meta">
              <span className={`badge tactician-kind tactician-kind--${step.kind}`}>
                {step.kind === 'boss' ? (
                  <Flame size={11} aria-hidden="true" />
                ) : step.kind === 'fight' ? (
                  <Swords size={11} aria-hidden="true" />
                ) : null}
                {STEP_KIND_LABELS[step.kind]}
              </span>
              <span className="badge badge--region">
                <MapPin size={11} aria-hidden="true" />
                {step.area}
              </span>
              <span className="badge badge--subtle tactician-level">{formatLevelRange(step.level)}</span>
              <span className={`badge tactician-danger tactician-danger--${step.danger}`}>
                <Shield size={11} aria-hidden="true" />
                {DANGER_LABELS[step.danger]}
              </span>
              <span className={`badge tactician-priority tactician-priority--${step.priority}`}>
                {PRIORITY_LABELS[step.priority]}
              </span>
              {step.earlyGame && (
                <span className="badge tactician-early-badge">
                  <Sprout size={11} aria-hidden="true" />
                  Early game
                </span>
              )}
            </div>

            <p className="tactician-step__summary">{step.summary}</p>

            {step.combatTips.length > 0 && (
              <div className="tactician-step__tips">
                <span className="tactician-step__tips-label">
                  <Swords size={12} aria-hidden="true" />
                  Tactician tips
                </span>
                <ul>
                  {step.combatTips.map((tip, index) => (
                    <li key={index}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}

            <StepSpoilers
              step={step}
              spoilerMode={spoilerMode}
              onJumpToEntry={onJumpToEntry}
              getEntryTitle={getEntryTitle}
            />
          </div>
        </div>
      </article>
    </li>
  );
}
