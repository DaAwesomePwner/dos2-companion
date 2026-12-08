import { describe, expect, it } from 'vitest';
import type { TacticianActGuide, TacticianStep } from '../../types/tactician';
import type { PartyComposition, TacticianBuild } from '../../types/tacticianBuilds';
import { TACTICIAN_ACT_GUIDES } from '../../data/tactician';
import { TACTICIAN_BUILDS } from '../../data/tactician/builds';
import { PARTY_COMPOSITIONS } from '../../data/tactician/parties';
import {
  clampPartyLevel,
  countBuildsByRole,
  doesCompMatchProfile,
  filterBuildsByRole,
  filterSteps,
  getActProgress,
  getOverallTacticianProgress,
  getStepIds,
  getVisibleSpoilerFields,
  isStepDone,
  isStepWithinLevel,
  maxSpoilerLevel,
  shouldShowCrossLinkTitles,
  sortCompsForProfile,
  sortStepsByOrder,
} from '../tacticianSelectors';

function makeStep(overrides: Partial<TacticianStep> & { id: string }): TacticianStep {
  return {
    act: 'act1',
    order: 1,
    kind: 'route',
    title: `Title ${overrides.id}`,
    area: 'Fort Joy',
    level: { min: 1, max: 2 },
    danger: 'low',
    priority: 'essential',
    summary: 'Summary',
    combatTips: [],
    relatedEntryIds: [],
    ...overrides,
  };
}

function makeGuide(steps: TacticianStep[], act: TacticianActGuide['act'] = 'act1'): TacticianActGuide {
  return {
    act,
    title: 'Guide',
    levelRange: { min: 1, max: 9 },
    overview: 'Overview',
    keyPrinciples: [],
    steps,
  };
}

const STEP_A = makeStep({ id: 'a', order: 1, level: { min: 1, max: 2 } });
const STEP_B = makeStep({ id: 'b', order: 2, level: { min: 3, max: 4 } });
const STEP_C = makeStep({ id: 'c', order: 3, level: { min: 6, max: 7 } });
const STEPS = [STEP_A, STEP_B, STEP_C];

const FULL_STEP = makeStep({
  id: 'full',
  hint: 'A gentle nudge',
  spoilerDetails: ['Plot detail one', 'Plot detail two'],
});

describe('progress', () => {
  it('isStepDone only treats true as done', () => {
    expect(isStepDone({ a: true }, 'a')).toBe(true);
    expect(isStepDone({ a: false }, 'a')).toBe(false);
    expect(isStepDone({}, 'a')).toBe(false);
  });

  it('getActProgress counts only the guide steps and ignores stale keys', () => {
    const progress = { a: true, c: true, 'stale-id': true };
    expect(getActProgress(makeGuide(STEPS), progress)).toEqual({ done: 2, total: 3, percent: 67 });
  });

  it('getActProgress handles an empty act', () => {
    expect(getActProgress(makeGuide([]), { a: true })).toEqual({ done: 0, total: 0, percent: 0 });
  });

  it('getOverallTacticianProgress sums across acts', () => {
    const guides = [makeGuide([STEP_A, STEP_B]), makeGuide([STEP_C], 'act2'), makeGuide([], 'act3')];
    expect(getOverallTacticianProgress(guides, { a: true, b: true, c: true })).toEqual({
      done: 3,
      total: 3,
      percent: 100,
    });
    expect(getOverallTacticianProgress([], {})).toEqual({ done: 0, total: 0, percent: 0 });
  });

  it('getStepIds preserves order', () => {
    expect(getStepIds(STEPS)).toEqual(['a', 'b', 'c']);
  });

  it('works against the real guides', () => {
    const total = TACTICIAN_ACT_GUIDES.reduce((sum, guide) => sum + guide.steps.length, 0);
    expect(getOverallTacticianProgress(TACTICIAN_ACT_GUIDES, {}).total).toBe(total);
  });
});

describe('level filtering', () => {
  it('clampPartyLevel clamps to 1..21 and rounds', () => {
    expect(clampPartyLevel(0)).toBe(1);
    expect(clampPartyLevel(25)).toBe(21);
    expect(clampPartyLevel(4.6)).toBe(5);
    expect(clampPartyLevel(Number.NaN)).toBe(1);
  });

  it('isStepWithinLevel allows steps up to party level + 1', () => {
    expect(isStepWithinLevel(STEP_B, null)).toBe(true);
    expect(isStepWithinLevel(STEP_B, 1)).toBe(false);
    expect(isStepWithinLevel(STEP_B, 2)).toBe(true);
    expect(isStepWithinLevel(STEP_A, 10)).toBe(true);
  });

  it('filterSteps applies level filter and hide completed together, preserving order', () => {
    const progress = { a: true };
    expect(filterSteps(STEPS, { maxLevel: null, hideCompleted: false, progress }).map((s) => s.id)).toEqual([
      'a',
      'b',
      'c',
    ]);
    expect(filterSteps(STEPS, { maxLevel: 3, hideCompleted: false, progress }).map((s) => s.id)).toEqual([
      'a',
      'b',
    ]);
    expect(filterSteps(STEPS, { maxLevel: 3, hideCompleted: true, progress }).map((s) => s.id)).toEqual(['b']);
    expect(filterSteps(STEPS, { maxLevel: null, hideCompleted: true, progress: { b: false } })).toHaveLength(3);
    expect(filterSteps([], { maxLevel: 5, hideCompleted: true, progress })).toEqual([]);
  });

  it('sortStepsByOrder does not mutate input', () => {
    const shuffled = [STEP_C, STEP_A, STEP_B];
    expect(sortStepsByOrder(shuffled).map((s) => s.id)).toEqual(['a', 'b', 'c']);
    expect(shuffled.map((s) => s.id)).toEqual(['c', 'a', 'b']);
  });
});

describe('spoiler gating', () => {
  it('maxSpoilerLevel picks the more revealing level', () => {
    expect(maxSpoilerLevel('blind', 'hint')).toBe('hint');
    expect(maxSpoilerLevel('walkthrough', 'blind')).toBe('walkthrough');
    expect(maxSpoilerLevel('hint', 'hint')).toBe('hint');
  });

  it('blind hides hint and details and offers a hint reveal', () => {
    const fields = getVisibleSpoilerFields(FULL_STEP, 'blind');
    expect(fields.effectiveLevel).toBe('blind');
    expect(fields.hint).toBeUndefined();
    expect(fields.spoilerDetails).toBeUndefined();
    expect(fields.nextReveal).toBe('hint');
    expect(fields.canRehide).toBe(false);
  });

  it('hint mode shows only the hint and offers a full-details reveal', () => {
    const fields = getVisibleSpoilerFields(FULL_STEP, 'hint');
    expect(fields.hint).toBe('A gentle nudge');
    expect(fields.spoilerDetails).toBeUndefined();
    expect(fields.nextReveal).toBe('walkthrough');
  });

  it('walkthrough mode shows everything and offers nothing further', () => {
    const fields = getVisibleSpoilerFields(FULL_STEP, 'walkthrough');
    expect(fields.hint).toBe('A gentle nudge');
    expect(fields.spoilerDetails).toEqual(['Plot detail one', 'Plot detail two']);
    expect(fields.nextReveal).toBeNull();
    expect(fields.canRehide).toBe(false);
  });

  it('local reveal raises the level above blind without touching global mode', () => {
    const hinted = getVisibleSpoilerFields(FULL_STEP, 'blind', 'hint');
    expect(hinted.hint).toBe('A gentle nudge');
    expect(hinted.spoilerDetails).toBeUndefined();
    expect(hinted.nextReveal).toBe('walkthrough');
    expect(hinted.canRehide).toBe(true);

    const full = getVisibleSpoilerFields(FULL_STEP, 'hint', 'walkthrough');
    expect(full.spoilerDetails).toHaveLength(2);
    expect(full.canRehide).toBe(true);
  });

  it('local reveal never lowers the global mode', () => {
    const fields = getVisibleSpoilerFields(FULL_STEP, 'walkthrough', 'blind');
    expect(fields.effectiveLevel).toBe('walkthrough');
    expect(fields.spoilerDetails).toHaveLength(2);
    expect(fields.canRehide).toBe(false);
  });

  it('steps without hint skip straight to a details reveal from blind', () => {
    const step = makeStep({ id: 'details-only', spoilerDetails: ['Detail'] });
    const fields = getVisibleSpoilerFields(step, 'blind');
    expect(fields.nextReveal).toBe('walkthrough');
    expect(fields.hint).toBeUndefined();
  });

  it('steps with no spoiler content offer no reveal', () => {
    const step = makeStep({ id: 'plain', hint: '   ', spoilerDetails: [] });
    for (const mode of ['blind', 'hint', 'walkthrough'] as const) {
      const fields = getVisibleSpoilerFields(step, mode);
      expect(fields.nextReveal).toBeNull();
      expect(fields.hint).toBeUndefined();
      expect(fields.spoilerDetails).toBeUndefined();
    }
  });

  it('hint-only steps offer no further reveal once the hint is visible', () => {
    const step = makeStep({ id: 'hint-only', hint: 'Nudge' });
    expect(getVisibleSpoilerFields(step, 'hint').nextReveal).toBeNull();
    expect(getVisibleSpoilerFields(step, 'walkthrough').spoilerDetails).toBeUndefined();
  });

  it('cross-link titles are hidden in blind unless opted in', () => {
    expect(shouldShowCrossLinkTitles('blind', false)).toBe(false);
    expect(shouldShowCrossLinkTitles('blind', true)).toBe(true);
    expect(shouldShowCrossLinkTitles('hint', false)).toBe(true);
    expect(shouldShowCrossLinkTitles('walkthrough', false)).toBe(true);
  });
});

describe('builds and party compositions', () => {
  const builds = [
    { id: 'build-a', role: 'physical' },
    { id: 'build-b', role: 'magical' },
    { id: 'build-c', role: 'physical' },
  ] as TacticianBuild[];

  it('filterBuildsByRole filters and returns a copy for all', () => {
    expect(filterBuildsByRole(builds, 'physical').map((b) => b.id)).toEqual(['build-a', 'build-c']);
    expect(filterBuildsByRole(builds, 'support')).toEqual([]);
    const all = filterBuildsByRole(builds, 'all');
    expect(all).toEqual(builds);
    expect(all).not.toBe(builds);
  });

  it('countBuildsByRole counts each role', () => {
    expect(countBuildsByRole(builds)).toEqual({ all: 3, physical: 2, magical: 1, support: 0, hybrid: 0 });
    const real = countBuildsByRole(TACTICIAN_BUILDS);
    expect(real.physical + real.magical + real.support + real.hybrid).toBe(real.all);
  });

  const comps = [
    { id: 'comp-1', loneWolf: false },
    { id: 'comp-lw-1', loneWolf: true },
    { id: 'comp-2', loneWolf: false },
    { id: 'comp-lw-2', loneWolf: true },
  ] as PartyComposition[];

  it('sortCompsForProfile moves lone-wolf comps first only for lone-wolf saves (stable)', () => {
    expect(sortCompsForProfile(comps, true).map((c) => c.id)).toEqual([
      'comp-lw-1',
      'comp-lw-2',
      'comp-1',
      'comp-2',
    ]);
    const unchanged = sortCompsForProfile(comps, false);
    expect(unchanged.map((c) => c.id)).toEqual(['comp-1', 'comp-lw-1', 'comp-2', 'comp-lw-2']);
    expect(unchanged).not.toBe(comps);
  });

  it('doesCompMatchProfile compares lone-wolf flags', () => {
    expect(doesCompMatchProfile(comps[1], true)).toBe(true);
    expect(doesCompMatchProfile(comps[1], false)).toBe(false);
    expect(doesCompMatchProfile(comps[0], false)).toBe(true);
  });

  it('every real comp references existing builds', () => {
    const ids = new Set(TACTICIAN_BUILDS.map((b) => b.id));
    for (const comp of PARTY_COMPOSITIONS) {
      for (const buildId of comp.buildIds) expect(ids.has(buildId)).toBe(true);
    }
  });
});
