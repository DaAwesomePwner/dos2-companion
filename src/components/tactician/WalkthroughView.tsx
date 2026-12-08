import { useId, useMemo, useState } from 'react';
import { CheckCheck, Compass, Hourglass, RotateCcw, Target } from 'lucide-react';
import type { ActId, SpoilerLevel } from '../../types/grimoire';
import type { TacticianActGuide, TacticianTipSection } from '../../types/tactician';
import {
  filterSteps,
  getActProgress,
  getStepIds,
  isStepDone,
  MAX_PARTY_LEVEL,
  MIN_PARTY_LEVEL,
  sortStepsByOrder,
  type TacticianProgress,
} from '../../state/tacticianSelectors';
import { ActSelector } from './ActSelector';
import { EarlyGamePanel } from './EarlyGamePanel';
import { StepCard } from './StepCard';
import { ACT_NUMERALS, formatLevelRange } from './labels';

interface WalkthroughViewProps {
  guides: readonly TacticianActGuide[];
  earlyGameSections: readonly TacticianTipSection[];
  selectedAct: ActId;
  onSelectAct: (act: ActId) => void;
  progress: TacticianProgress;
  spoilerMode: SpoilerLevel;
  onToggleStep: (stepId: string) => void;
  onSetSteps: (stepIds: string[], done: boolean) => void;
  onResetProgress: (stepIds?: string[]) => void;
  onJumpToEntry: (entryId: string) => void;
  getEntryTitle: (entryId: string) => string | undefined;
}

const LEVEL_OPTIONS = Array.from(
  { length: MAX_PARTY_LEVEL - MIN_PARTY_LEVEL + 1 },
  (_, index) => MIN_PARTY_LEVEL + index,
);

export function WalkthroughView({
  guides,
  earlyGameSections,
  selectedAct,
  onSelectAct,
  progress,
  spoilerMode,
  onToggleStep,
  onSetSteps,
  onResetProgress,
  onJumpToEntry,
  getEntryTitle,
}: WalkthroughViewProps) {
  const [partyLevel, setPartyLevel] = useState<number | null>(null);
  const [hideCompleted, setHideCompleted] = useState(false);
  const levelSelectId = useId();
  const hideCompletedId = useId();

  const guide = guides.find((g) => g.act === selectedAct) ?? guides[0];
  const steps = useMemo(() => sortStepsByOrder(guide?.steps ?? []), [guide]);
  const visibleSteps = filterSteps(steps, { maxLevel: partyLevel, hideCompleted, progress });
  const visibleStepIds = new Set(visibleSteps.map((s) => s.id));

  if (!guide) return <p className="tactician-empty">No walkthrough data available.</p>;

  const actProgress = getActProgress(guide, progress);
  const stepIds = getStepIds(steps);
  const earlySteps = steps.filter((step) => step.earlyGame);
  const hasSteps = steps.length > 0;
  const actName = `Act ${ACT_NUMERALS[guide.act]}`;

  const handleReset = () => {
    if (window.confirm(`Reset all ${actName} walkthrough progress? This cannot be undone.`)) {
      onResetProgress(stepIds);
    }
  };

  return (
    <div className="tactician-walkthrough">
      <ActSelector guides={guides} selectedAct={guide.act} progress={progress} onSelectAct={onSelectAct} />

      <section className="tactician-overview" aria-labelledby="tactician-act-title">
        <div className="tactician-overview__head">
          <div>
            <h3 className="tactician-overview__title" id="tactician-act-title">
              <Compass size={18} aria-hidden="true" />
              {guide.title}
            </h3>
            <span className="badge badge--source">Recommended {formatLevelRange(guide.levelRange)}</span>
          </div>
          {hasSteps && (
            <div className="tactician-overview__progress">
              <div className="tactician-overview__progress-row">
                <span>{actName} progress</span>
                <strong>
                  {actProgress.done}/{actProgress.total} · {actProgress.percent}%
                </strong>
              </div>
              <div
                className="progress-track"
                role="progressbar"
                aria-label={`${actName} progress`}
                aria-valuemin={0}
                aria-valuemax={actProgress.total}
                aria-valuenow={actProgress.done}
              >
                <div
                  className="progress-track__fill progress-track__fill--emerald"
                  style={{ width: `${actProgress.percent}%` }}
                />
              </div>
            </div>
          )}
        </div>
        <p className="tactician-overview__text">{guide.overview}</p>
        {guide.keyPrinciples.length > 0 && (
          <div className="tactician-principles">
            <span className="tactician-principles__label">
              <Target size={13} aria-hidden="true" />
              Key principles
            </span>
            <ul>
              {guide.keyPrinciples.map((principle, index) => (
                <li key={index}>{principle}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {guide.act === 'act1' && earlyGameSections.length > 0 && (
        <EarlyGamePanel
          sections={earlyGameSections}
          earlySteps={earlySteps}
          visibleStepIds={visibleStepIds}
          progress={progress}
        />
      )}

      {!hasSteps ? (
        <div className="tactician-empty">
          <Hourglass size={22} aria-hidden="true" />
          <p className="tactician-empty__title">Route coming soon</p>
          <p>The step-by-step Tactician route for {actName} is still being written. The overview above applies.</p>
        </div>
      ) : (
        <>
          <div className="tactician-toolbar" role="group" aria-label={`${actName} step filters and actions`}>
            <div className="tactician-toolbar__filters">
              <div className="tactician-field">
                <label className="tactician-field__label" htmlFor={levelSelectId}>
                  Party level
                </label>
                <select
                  id={levelSelectId}
                  className="tactician-select"
                  value={partyLevel ?? ''}
                  onChange={(e) => setPartyLevel(e.target.value === '' ? null : Number(e.target.value))}
                  aria-describedby={`${levelSelectId}-help`}
                >
                  <option value="">All levels</option>
                  {LEVEL_OPTIONS.map((level) => (
                    <option key={level} value={level}>
                      Level {level}
                    </option>
                  ))}
                </select>
                <span className="sr-only" id={`${levelSelectId}-help`}>
                  Shows steps recommended up to your party level plus one.
                </span>
              </div>
              <label className="tactician-toggle" htmlFor={hideCompletedId}>
                <input
                  id={hideCompletedId}
                  type="checkbox"
                  checked={hideCompleted}
                  onChange={(e) => setHideCompleted(e.target.checked)}
                />
                <span>Hide completed</span>
              </label>
            </div>
            <div className="tactician-toolbar__actions">
              <button
                type="button"
                className="btn btn--emerald-outline btn--sm"
                disabled={actProgress.done === actProgress.total}
                onClick={() => onSetSteps(stepIds, true)}
              >
                <CheckCheck size={14} aria-hidden="true" />
                Mark act complete
              </button>
              <button
                type="button"
                className="btn btn--subtle btn--sm"
                disabled={actProgress.done === 0}
                onClick={handleReset}
              >
                <RotateCcw size={14} aria-hidden="true" />
                Reset act
              </button>
            </div>
          </div>

          {partyLevel !== null && (
            <p className="tactician-filter-note">
              Showing steps recommended up to level {partyLevel + 1} ({visibleSteps.length} of {steps.length}).
            </p>
          )}

          {visibleSteps.length === 0 ? (
            <div className="tactician-empty">
              <p className="tactician-empty__title">
                {hideCompleted && actProgress.done === actProgress.total
                  ? `${actName} route complete`
                  : 'No steps match these filters'}
              </p>
              <button
                type="button"
                className="btn btn--gold-outline btn--sm"
                onClick={() => {
                  setPartyLevel(null);
                  setHideCompleted(false);
                }}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <ol className="tactician-steps" aria-label={`${actName} route steps`}>
              {visibleSteps.map((step) => (
                <StepCard
                  key={step.id}
                  step={step}
                  done={isStepDone(progress, step.id)}
                  spoilerMode={spoilerMode}
                  onToggleStep={onToggleStep}
                  onJumpToEntry={onJumpToEntry}
                  getEntryTitle={getEntryTitle}
                />
              ))}
            </ol>
          )}
        </>
      )}
    </div>
  );
}
