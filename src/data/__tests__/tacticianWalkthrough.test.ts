import { describe, expect, it } from 'vitest';
import type { ActId } from '../../types/grimoire';
import type { TacticianDanger, TacticianPriority, TacticianStepKind } from '../../types/tactician';
import { ENTRIES_BY_ID, REGIONS_BY_ACT } from '../index';
import {
  ACT1_EARLY_GAME_SECTIONS,
  TACTICIAN_ACT_GUIDES,
  TACTICIAN_STEPS,
  TACTICIAN_STEPS_BY_ID,
} from '../tactician';

const EXPECTED_ACTS: ActId[] = ['act1', 'act2', 'act3', 'act4'];
const STEP_ID_PATTERN = /^ts-a([1-4])-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EARLY_GAME_MAX_LEVEL = 5;
const KINDS: TacticianStepKind[] = ['route', 'fight', 'boss', 'prep'];
const DANGERS: TacticianDanger[] = ['low', 'moderate', 'high', 'deadly'];
const PRIORITIES: TacticianPriority[] = ['essential', 'recommended', 'optional'];

const isValidLevel = (level: number) => Number.isInteger(level) && level >= 1 && level <= 22;

describe('Tactician walkthrough data integrity', () => {
  it('has one guide per act, in order act1..act4, with unique act ids', () => {
    expect(TACTICIAN_ACT_GUIDES.map((guide) => guide.act)).toEqual(EXPECTED_ACTS);
    expect(new Set(TACTICIAN_ACT_GUIDES.map((guide) => guide.act)).size).toBe(EXPECTED_ACTS.length);
  });

  it('gives every guide a valid, non-decreasing level range and non-empty text', () => {
    let previousMin = 0;
    for (const guide of TACTICIAN_ACT_GUIDES) {
      expect(guide.title.trim(), guide.act).not.toBe('');
      expect(guide.overview.trim(), guide.act).not.toBe('');
      expect(isValidLevel(guide.levelRange.min), guide.act).toBe(true);
      expect(isValidLevel(guide.levelRange.max), guide.act).toBe(true);
      expect(guide.levelRange.min, guide.act).toBeLessThanOrEqual(guide.levelRange.max);
      expect(guide.levelRange.min, guide.act).toBeGreaterThanOrEqual(previousMin);
      previousMin = guide.levelRange.min;
      if (guide.steps.length > 0) {
        expect(guide.keyPrinciples.length, guide.act).toBeGreaterThan(0);
      }
      for (const principle of guide.keyPrinciples) {
        expect(principle.trim(), guide.act).not.toBe('');
      }
    }
  });

  it('rejects malformed step ids', () => {
    for (const bad of ['ts-a1--double', 'ts-a1-trailing-', 'ts-a1-', 'ts-a5-x', 'ts-a1-Upper', 'ts-a1-a_b']) {
      expect(STEP_ID_PATTERN.test(bad), bad).toBe(false);
    }
    expect(STEP_ID_PATTERN.test('ts-a1-fort-joy-gate')).toBe(true);
  });

  it('uses globally unique, well-formed step ids whose act digit matches the step act', () => {
    const ids = TACTICIAN_STEPS.map((step) => step.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const step of TACTICIAN_STEPS) {
      const match = STEP_ID_PATTERN.exec(step.id);
      expect(match, step.id).not.toBeNull();
      expect(`act${match?.[1]}`, step.id).toBe(step.act);
    }
  });

  it('flattens steps and indexes them by id', () => {
    const total = TACTICIAN_ACT_GUIDES.reduce((sum, guide) => sum + guide.steps.length, 0);
    expect(TACTICIAN_STEPS).toHaveLength(total);
    expect(TACTICIAN_STEPS_BY_ID.size).toBe(total);
    for (const step of TACTICIAN_STEPS) {
      expect(TACTICIAN_STEPS_BY_ID.get(step.id)).toBe(step);
    }
  });

  it('keeps each step inside its guide act with strictly increasing order starting at 1', () => {
    for (const guide of TACTICIAN_ACT_GUIDES) {
      guide.steps.forEach((step, index) => {
        expect(step.act, step.id).toBe(guide.act);
        expect(Number.isInteger(step.order), step.id).toBe(true);
        if (index === 0) {
          expect(step.order, step.id).toBe(1);
        } else {
          expect(step.order, step.id).toBeGreaterThan(guide.steps[index - 1].order);
        }
      });
    }
  });

  it('uses valid, non-decreasing step levels within the guide level range', () => {
    for (const guide of TACTICIAN_ACT_GUIDES) {
      let previousMin = guide.levelRange.min;
      for (const step of guide.steps) {
        expect(isValidLevel(step.level.min), step.id).toBe(true);
        expect(isValidLevel(step.level.max), step.id).toBe(true);
        expect(step.level.min, step.id).toBeLessThanOrEqual(step.level.max);
        expect(step.level.min, step.id).toBeGreaterThanOrEqual(previousMin);
        expect(step.level.min, step.id).toBeGreaterThanOrEqual(guide.levelRange.min);
        expect(step.level.max, step.id).toBeLessThanOrEqual(guide.levelRange.max);
        previousMin = step.level.min;
      }
    }
  });

  it('uses valid enums, regions and non-empty always-visible text', () => {
    for (const step of TACTICIAN_STEPS) {
      expect(KINDS, step.id).toContain(step.kind);
      expect(DANGERS, step.id).toContain(step.danger);
      expect(PRIORITIES, step.id).toContain(step.priority);
      expect(step.title.trim(), step.id).not.toBe('');
      expect(step.area.trim(), step.id).not.toBe('');
      expect(step.summary.trim(), step.id).not.toBe('');
      if (step.kind === 'fight' || step.kind === 'boss') {
        expect(step.combatTips.length, step.id).toBeGreaterThan(0);
      }
      for (const tip of step.combatTips) {
        expect(tip.trim(), step.id).not.toBe('');
      }
      if (step.hint !== undefined) {
        expect(step.hint.trim(), step.id).not.toBe('');
      }
      if (step.spoilerDetails !== undefined) {
        expect(step.spoilerDetails.length, step.id).toBeGreaterThan(0);
      }
      for (const detail of step.spoilerDetails ?? []) {
        expect(detail.trim(), step.id).not.toBe('');
      }
      if (step.region !== undefined) {
        const actRegionIds = REGIONS_BY_ACT[step.act].map((region) => region.id);
        expect(actRegionIds, step.id).toContain(step.region);
      }
    }
  });

  it('cross-links only to existing Grimoire entries, without duplicates', () => {
    for (const step of TACTICIAN_STEPS) {
      expect(new Set(step.relatedEntryIds).size, step.id).toBe(step.relatedEntryIds.length);
      for (const entryId of step.relatedEntryIds) {
        expect(ENTRIES_BY_ID.has(entryId), `${step.id} -> ${entryId}`).toBe(true);
      }
    }
  });

  it('gives Act I at least 30 steps and at least 15 early-game steps capped at Level 5', () => {
    const act1 = TACTICIAN_ACT_GUIDES.find((guide) => guide.act === 'act1');
    expect(act1).toBeDefined();
    expect(act1?.steps.length ?? 0).toBeGreaterThanOrEqual(30);
    const earlySteps = act1?.steps.filter((step) => step.earlyGame) ?? [];
    expect(earlySteps.length).toBeGreaterThanOrEqual(15);
    for (const step of earlySteps) {
      expect(step.level.max, step.id).toBeLessThanOrEqual(EARLY_GAME_MAX_LEVEL);
    }
  });

  it('fills Acts II–IV with at least the minimum number of steps', () => {
    const minimums: Partial<Record<ActId, number>> = { act2: 30, act3: 15, act4: 20 };
    for (const [act, minimum] of Object.entries(minimums)) {
      const guide = TACTICIAN_ACT_GUIDES.find((candidate) => candidate.act === act);
      expect(guide, act).toBeDefined();
      expect(guide?.steps.length ?? 0, act).toBeGreaterThanOrEqual(minimum ?? 0);
    }
  });

  it('gives every filled act at least one boss step', () => {
    for (const guide of TACTICIAN_ACT_GUIDES) {
      if (guide.steps.length === 0) continue;
      expect(guide.steps.some((step) => step.kind === 'boss'), guide.act).toBe(true);
    }
  });

  it('only flags Act I steps as early-game', () => {
    for (const step of TACTICIAN_STEPS) {
      if (step.act !== 'act1') {
        expect(step.earlyGame, step.id).not.toBe(true);
      }
    }
  });

  it('provides non-empty early-game tip sections with unique ids', () => {
    expect(ACT1_EARLY_GAME_SECTIONS.length).toBeGreaterThan(0);
    const ids = ACT1_EARLY_GAME_SECTIONS.map((section) => section.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const section of ACT1_EARLY_GAME_SECTIONS) {
      expect(section.id.trim()).not.toBe('');
      expect(section.title.trim(), section.id).not.toBe('');
      expect(section.summary.trim(), section.id).not.toBe('');
      expect(section.tips.length, section.id).toBeGreaterThan(0);
      for (const tip of section.tips) {
        expect(tip.trim(), section.id).not.toBe('');
      }
    }
  });
});
