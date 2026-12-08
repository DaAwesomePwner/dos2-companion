import type { SpoilerLevel } from '../types/grimoire';
import type { TacticianActGuide, TacticianStep } from '../types/tactician';
import type { BuildRole, PartyComposition, TacticianBuild } from '../types/tacticianBuilds';

export type TacticianProgress = Record<string, boolean>;

export interface ProgressSummary {
  done: number;
  total: number;
  /** 0–100, rounded; 0 when total is 0. */
  percent: number;
}

export const MIN_PARTY_LEVEL = 1;
export const MAX_PARTY_LEVEL = 21;

/**
 * Level filter semantics: with a party level set, show every step whose recommended
 * minimum level is at most `partyLevel + LEVEL_FILTER_HEADROOM` — everything you can
 * attempt now plus what is just ahead. Lower-level steps stay visible (they may still
 * be outstanding). `null` disables the filter.
 */
export const LEVEL_FILTER_HEADROOM = 1;

const SPOILER_RANK: Record<SpoilerLevel, number> = { blind: 0, hint: 1, walkthrough: 2 };

function summarize(done: number, total: number): ProgressSummary {
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

export function isStepDone(progress: TacticianProgress, stepId: string): boolean {
  return progress[stepId] === true;
}

export function getStepIds(steps: readonly TacticianStep[]): string[] {
  return steps.map((step) => step.id);
}

/** Only counts the guide's own steps, so stale progress keys never inflate totals. */
export function getActProgress(guide: TacticianActGuide, progress: TacticianProgress): ProgressSummary {
  const done = guide.steps.filter((step) => isStepDone(progress, step.id)).length;
  return summarize(done, guide.steps.length);
}

export function getOverallTacticianProgress(
  guides: readonly TacticianActGuide[],
  progress: TacticianProgress,
): ProgressSummary {
  let done = 0;
  let total = 0;
  for (const guide of guides) {
    const actProgress = getActProgress(guide, progress);
    done += actProgress.done;
    total += actProgress.total;
  }
  return summarize(done, total);
}

export function clampPartyLevel(level: number): number {
  if (!Number.isFinite(level)) return MIN_PARTY_LEVEL;
  return Math.min(MAX_PARTY_LEVEL, Math.max(MIN_PARTY_LEVEL, Math.round(level)));
}

export interface StepFilterOptions {
  /** Party level, or null to show all levels. */
  maxLevel: number | null;
  hideCompleted: boolean;
  progress: TacticianProgress;
}

export function isStepWithinLevel(step: TacticianStep, partyLevel: number | null): boolean {
  if (partyLevel === null) return true;
  return step.level.min <= clampPartyLevel(partyLevel) + LEVEL_FILTER_HEADROOM;
}

/** Preserves input order (steps are pre-sorted by `order`). */
export function filterSteps(steps: readonly TacticianStep[], options: StepFilterOptions): TacticianStep[] {
  return steps.filter(
    (step) =>
      isStepWithinLevel(step, options.maxLevel) &&
      !(options.hideCompleted && isStepDone(options.progress, step.id)),
  );
}

export function sortStepsByOrder(steps: readonly TacticianStep[]): TacticianStep[] {
  return [...steps].sort((a, b) => a.order - b.order);
}

export function maxSpoilerLevel(a: SpoilerLevel, b: SpoilerLevel): SpoilerLevel {
  return SPOILER_RANK[a] >= SPOILER_RANK[b] ? a : b;
}

export interface VisibleSpoilerFields {
  /** max(global spoiler mode, local per-step reveal). */
  effectiveLevel: SpoilerLevel;
  /** Present only at Hint+ and when the step has a hint. */
  hint?: string;
  /** Present only at Full Walkthrough and when the step has details. */
  spoilerDetails?: string[];
  /** Next level a local "reveal" control should raise to, or null when nothing more is hidden. */
  nextReveal: SpoilerLevel | null;
  /** True when a local reveal raised the level above the global mode (offer "Re-hide"). */
  canRehide: boolean;
}

/**
 * Spoiler gating for one step. Hidden fields are omitted (not just flagged) so the
 * UI cannot accidentally render them into the DOM.
 */
export function getVisibleSpoilerFields(
  step: TacticianStep,
  spoilerMode: SpoilerLevel,
  localReveal: SpoilerLevel = 'blind',
): VisibleSpoilerFields {
  const effectiveLevel = maxSpoilerLevel(spoilerMode, localReveal);
  const rank = SPOILER_RANK[effectiveLevel];
  const hasHint = Boolean(step.hint && step.hint.trim().length > 0);
  const hasDetails = Boolean(step.spoilerDetails && step.spoilerDetails.length > 0);

  let nextReveal: SpoilerLevel | null = null;
  if (rank === 0 && hasHint) nextReveal = 'hint';
  else if (rank <= 1 && hasDetails) nextReveal = 'walkthrough';

  return {
    effectiveLevel,
    hint: rank >= 1 && hasHint ? step.hint : undefined,
    spoilerDetails: rank >= 2 && hasDetails ? step.spoilerDetails : undefined,
    nextReveal,
    canRehide: SPOILER_RANK[localReveal] > SPOILER_RANK[spoilerMode],
  };
}

/**
 * Grimoire cross-link titles can name quests/items and so spoil content. They are
 * shown at Hint+ (global or locally revealed); in Blind they stay behind an explicit
 * "show related entries" opt-in.
 */
export function shouldShowCrossLinkTitles(effectiveLevel: SpoilerLevel, optedIn: boolean): boolean {
  return optedIn || SPOILER_RANK[effectiveLevel] >= SPOILER_RANK.hint;
}

export type BuildRoleFilter = BuildRole | 'all';

export function filterBuildsByRole(builds: readonly TacticianBuild[], role: BuildRoleFilter): TacticianBuild[] {
  return role === 'all' ? [...builds] : builds.filter((build) => build.role === role);
}

export function countBuildsByRole(builds: readonly TacticianBuild[]): Record<BuildRoleFilter, number> {
  const counts: Record<BuildRoleFilter, number> = { all: builds.length, physical: 0, magical: 0, support: 0, hybrid: 0 };
  for (const build of builds) counts[build.role] += 1;
  return counts;
}

/** Stable: with Lone Wolf on, lone-wolf comps move to the front; otherwise original order. */
export function sortCompsForProfile(comps: readonly PartyComposition[], loneWolf: boolean): PartyComposition[] {
  if (!loneWolf) return [...comps];
  return [...comps.filter((comp) => comp.loneWolf), ...comps.filter((comp) => !comp.loneWolf)];
}

export function doesCompMatchProfile(comp: PartyComposition, loneWolf: boolean): boolean {
  return comp.loneWolf === loneWolf;
}
