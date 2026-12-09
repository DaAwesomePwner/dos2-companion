import { useId, useMemo, useState } from 'react';
import { CheckCheck, Compass, EyeOff, Hourglass, RotateCcw, Search, Target, X } from 'lucide-react';
import type { ActId, SpoilerLevel } from '../../types/grimoire';
import type {
  TacticianActGuide,
  TacticianDanger,
  TacticianPriority,
  TacticianStep,
  TacticianTipSection,
} from '../../types/tactician';
import {
  filterSteps,
  getActProgress,
  getStepIds,
  getVisibleSpoilerFields,
  isStepDone,
  LEVEL_FILTER_HEADROOM,
  MAX_PARTY_LEVEL,
  MIN_PARTY_LEVEL,
  sortStepsByOrder,
  type TacticianProgress,
} from '../../state/tacticianSelectors';
import { ActSelector } from './ActSelector';
import { EarlyGamePanel } from './EarlyGamePanel';
import { StepCard } from './StepCard';
import { ACT_NUMERALS, DANGER_LABELS, formatLevelRange, PRIORITY_LABELS, STEP_KIND_LABELS } from './labels';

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
  /** Initial party-level filter (tests / deep links); null = all levels. */
  initialPartyLevel?: number | null;
}

const LEVEL_OPTIONS = Array.from(
  { length: MAX_PARTY_LEVEL - MIN_PARTY_LEVEL + 1 },
  (_, index) => MIN_PARTY_LEVEL + index,
);
const PRIORITIES = Object.keys(PRIORITY_LABELS) as TacticianPriority[];
const DANGERS = Object.keys(DANGER_LABELS) as TacticianDanger[];

/** Highest recommended level the level filter admits — never above the level cap. */
export function getLevelFilterCeiling(partyLevel: number): number {
  return Math.min(partyLevel + LEVEL_FILTER_HEADROOM, MAX_PARTY_LEVEL);
}

/**
 * Spoiler-safe search: always-visible fields only, plus the hint / full details when the
 * global Spoiler Shield already shows them. Hidden text can never produce a match, so a
 * search result never leaks what a Blind card would hide.
 */
export function stepMatchesQuery(step: TacticianStep, query: string, spoilerMode: SpoilerLevel): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const fields = getVisibleSpoilerFields(step, spoilerMode);
  const haystack = [
    step.title,
    step.area,
    step.summary,
    STEP_KIND_LABELS[step.kind],
    ...step.combatTips,
    fields.hint ?? '',
    ...(fields.spoilerDetails ?? []),
  ];
  return haystack.some((text) => text.toLowerCase().includes(needle));
}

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
  initialPartyLevel = null,
}: WalkthroughViewProps) {
  const [partyLevel, setPartyLevel] = useState<number | null>(initialPartyLevel);
  const [hideCompleted, setHideCompleted] = useState(false);
  const [query, setQuery] = useState('');
  const [priority, setPriority] = useState<TacticianPriority | 'all'>('all');
  const [danger, setDanger] = useState<TacticianDanger | 'all'>('all');
  const fieldId = useId();

  const guide = guides.find((g) => g.act === selectedAct) ?? guides[0];
  const steps = useMemo(() => sortStepsByOrder(guide?.steps ?? []), [guide]);
  const visibleSteps = filterSteps(steps, { maxLevel: partyLevel, hideCompleted, progress }).filter(
    (step) =>
      (priority === 'all' || step.priority === priority) &&
      (danger === 'all' || step.danger === danger) &&
      stepMatchesQuery(step, query, spoilerMode),
  );
  const visibleStepIds = new Set(visibleSteps.map((s) => s.id));

  if (!guide) return <p className="tactician-empty">No walkthrough data available.</p>;

  const actProgress = getActProgress(guide, progress);
  const stepIds = getStepIds(steps);
  const earlySteps = steps.filter((step) => step.earlyGame);
  const hasSteps = steps.length > 0;
  const actName = `Act ${ACT_NUMERALS[guide.act]}`;
  const narrowingFilters = partyLevel !== null || query.trim() !== '' || priority !== 'all' || danger !== 'all';
  const anyFilter = narrowingFilters || hideCompleted;

  const clearFilters = () => {
    setPartyLevel(null);
    setHideCompleted(false);
    setQuery('');
    setPriority('all');
    setDanger('all');
  };

  const handleReset = () => {
    if (window.confirm(`Reset all ${actName} walkthrough progress? This cannot be undone.`)) {
      onResetProgress(stepIds);
    }
  };

  const toolbar = hasSteps && (
    <div className="tactician-toolbar" role="group" aria-label={`${actName} step filters and actions`}>
      <div className="search-field tactician-search">
        <Search size={16} className="search-field__icon" aria-hidden="true" />
        <input
          type="search"
          className="search-field__input"
          placeholder={spoilerMode === 'blind' ? 'Search titles, areas & tips…' : 'Search steps…'}
          aria-label={`Search ${actName} steps`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button type="button" className="search-field__clear" aria-label="Clear search" onClick={() => setQuery('')}>
            <X size={15} aria-hidden="true" />
          </button>
        )}
      </div>
      {spoilerMode === 'blind' && query.trim() !== '' && (
        <span className="blind-search-pill tactician-search__blind">
          <EyeOff size={13} aria-hidden="true" />
          Spoiler-safe search: hints & details excluded
        </span>
      )}
      <div className="tactician-toolbar__filters">
        <div className="tactician-field">
          <label className="tactician-field__label" htmlFor={`${fieldId}-level`}>
            Party level
          </label>
          <select
            id={`${fieldId}-level`}
            className="tactician-select"
            value={partyLevel ?? ''}
            onChange={(e) => setPartyLevel(e.target.value === '' ? null : Number(e.target.value))}
            aria-describedby={`${fieldId}-level-help`}
          >
            <option value="">All levels</option>
            {LEVEL_OPTIONS.map((level) => (
              <option key={level} value={level}>
                Level {level}
              </option>
            ))}
          </select>
          <span className="sr-only" id={`${fieldId}-level-help`}>
            Shows steps recommended up to your party level plus one, capped at level {MAX_PARTY_LEVEL}.
          </span>
        </div>
        <div className="tactician-field">
          <label className="tactician-field__label" htmlFor={`${fieldId}-priority`}>
            Priority
          </label>
          <select
            id={`${fieldId}-priority`}
            className="tactician-select"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TacticianPriority | 'all')}
          >
            <option value="all">All</option>
            {PRIORITIES.map((value) => (
              <option key={value} value={value}>
                {PRIORITY_LABELS[value]}
              </option>
            ))}
          </select>
        </div>
        <div className="tactician-field">
          <label className="tactician-field__label" htmlFor={`${fieldId}-danger`}>
            Danger
          </label>
          <select
            id={`${fieldId}-danger`}
            className="tactician-select"
            value={danger}
            onChange={(e) => setDanger(e.target.value as TacticianDanger | 'all')}
          >
            <option value="all">All</option>
            {DANGERS.map((value) => (
              <option key={value} value={value}>
                {DANGER_LABELS[value]}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          className={`toggle-chip tactician-toggle-chip ${hideCompleted ? 'toggle-chip--gold' : ''}`}
          aria-pressed={hideCompleted}
          onClick={() => setHideCompleted((prev) => !prev)}
        >
          <CheckCheck size={14} aria-hidden="true" />
          <span>Hide completed</span>
        </button>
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
        <button type="button" className="btn btn--subtle btn--sm" disabled={actProgress.done === 0} onClick={handleReset}>
          <RotateCcw size={14} aria-hidden="true" />
          Reset act
        </button>
      </div>
    </div>
  );

  return (
    <div className="tactician-walkthrough">
      <ActSelector guides={guides} selectedAct={guide.act} progress={progress} onSelectAct={onSelectAct} />

      <div className="tactician-walkthrough-layout">
        <aside className="tactician-walkthrough-rail" aria-label={`${actName} overview and filters`}>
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

          {toolbar}
        </aside>

        <div className="tactician-walkthrough-main">
          {!hasSteps ? (
            <div className="tactician-empty">
              <Hourglass size={22} aria-hidden="true" />
              <p className="tactician-empty__title">Route coming soon</p>
              <p>The step-by-step Tactician route for {actName} is still being written. The overview applies.</p>
            </div>
          ) : (
            <>
              {narrowingFilters && (
                <p className="tactician-filter-note" role="status">
                  {partyLevel !== null
                    ? `Showing steps recommended up to level ${getLevelFilterCeiling(partyLevel)}`
                    : 'Showing matching steps'}{' '}
                  ({visibleSteps.length} of {steps.length}).
                </p>
              )}

              {visibleSteps.length === 0 ? (
                <div className="tactician-empty">
                  <p className="tactician-empty__title">
                    {hideCompleted && !narrowingFilters && actProgress.done === actProgress.total
                      ? `${actName} route complete`
                      : 'No steps match these filters'}
                  </p>
                  {anyFilter && (
                    <button type="button" className="btn btn--gold-outline btn--sm" onClick={clearFilters}>
                      Clear filters
                    </button>
                  )}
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
      </div>
    </div>
  );
}
