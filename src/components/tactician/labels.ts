import type { ActId, OriginCharacter } from '../../types/grimoire';
import type {
  TacticianDanger,
  TacticianLevelRange,
  TacticianPriority,
  TacticianStepKind,
} from '../../types/tactician';
import type { BuildDifficulty, BuildRole, PartyCompKind } from '../../types/tacticianBuilds';

export const ACT_NUMERALS: Record<ActId, string> = {
  act1: 'I',
  act2: 'II',
  act3: 'III',
  act4: 'IV',
};

export const STEP_KIND_LABELS: Record<TacticianStepKind, string> = {
  route: 'Route',
  fight: 'Fight',
  boss: 'Boss',
  prep: 'Prep',
};

export const DANGER_LABELS: Record<TacticianDanger, string> = {
  low: 'Low danger',
  moderate: 'Moderate danger',
  high: 'High danger',
  deadly: 'Deadly',
};

export const PRIORITY_LABELS: Record<TacticianPriority, string> = {
  essential: 'Essential',
  recommended: 'Recommended',
  optional: 'Optional',
};

export const ROLE_LABELS: Record<BuildRole, string> = {
  physical: 'Physical',
  magical: 'Magical',
  support: 'Support',
  hybrid: 'Hybrid',
};

export const DIFFICULTY_LABELS: Record<BuildDifficulty, string> = {
  easy: 'Easy to play',
  moderate: 'Moderate',
  advanced: 'Advanced',
};

export const COMP_KIND_LABELS: Record<PartyCompKind, string> = {
  'all-physical': 'All Physical',
  'all-magic': 'All Magic',
  split: 'Split Damage',
  'lone-wolf': 'Lone Wolf',
};

/** Local copy so the lazy chunk does not pull in Grimoire metadata. */
export const ORIGIN_LABELS: Record<OriginCharacter, string> = {
  fane: 'Fane',
  lohse: 'Lohse',
  sebille: 'Sebille',
  'red-prince': 'The Red Prince',
  ifan: 'Ifan ben-Mezd',
  beast: 'Beast',
  custom: 'Custom',
};

export function formatLevelRange(range: TacticianLevelRange): string {
  return range.min === range.max ? `Lv ${range.min}` : `Lv ${range.min}–${range.max}`;
}

export const STEP_DOM_PREFIX = 'tactician-step-';
export const BUILD_DOM_PREFIX = 'tactician-build-';

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** Scrolls an element into view and moves focus to it (element should have tabIndex=-1). */
export function scrollToElement(domId: string): boolean {
  const el = document.getElementById(domId);
  if (!el) return false;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  el.focus({ preventScroll: true });
  return true;
}
