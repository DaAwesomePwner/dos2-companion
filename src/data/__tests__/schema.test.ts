import { describe, expect, it } from 'vitest';
import {
  ACT1_CUTOFFS,
  ACT1_REGIONS,
  ACT_METADATA,
  GIFT_BAGS,
  MULTI_ACT_SETS,
  ORIGIN_CHARACTERS,
} from '../meta';

describe('Grimoire metadata integrity', () => {
  it('defines all four acts with Act I marked complete', () => {
    expect(ACT_METADATA.map((a) => a.id)).toEqual(['act1', 'act2', 'act3', 'act4']);
    expect(ACT_METADATA[0].status).toBe('complete');
  });

  it('defines ordered Act I regions and cutoffs with unique IDs', () => {
    const regionIds = new Set(ACT1_REGIONS.map((r) => r.id));
    expect(regionIds.size).toBe(ACT1_REGIONS.length);
    expect(ACT1_REGIONS.length).toBeGreaterThanOrEqual(8);

    const cutoffIds = new Set(ACT1_CUTOFFS.map((c) => c.id));
    expect(cutoffIds.size).toBe(ACT1_CUTOFFS.length);
    expect(ACT1_CUTOFFS.map((c) => c.order)).toEqual([1, 2, 3, 4]);
  });

  it('defines all six Origin characters plus Custom Avatar, all MultiActSetIds, and all 16 DE Gift Bags', () => {
    expect(ORIGIN_CHARACTERS).toHaveLength(7);
    expect(MULTI_ACT_SETS.map((s) => s.id).sort()).toEqual([
      'captains-set',
      'contamination-set',
      'devourer-set',
      'swornbreaker',
      'tyrants-set',
      'vulture-set',
    ]);
    expect(GIFT_BAGS).toHaveLength(16);
  });
});
