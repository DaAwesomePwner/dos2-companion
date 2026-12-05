import { describe, expect, it } from 'vitest';
import {
  ACT1_CUTOFFS,
  ACT1_REGIONS,
  ACT2_CUTOFFS,
  ACT2_REGIONS,
  ACT3_CUTOFFS,
  ACT3_REGIONS,
  ACT4_CUTOFFS,
  ACT4_REGIONS,
  ACT_METADATA,
  ALL_CUTOFFS,
  ALL_REGIONS,
  CUTOFFS_BY_ACT,
  GIFT_BAGS,
  MULTI_ACT_SETS,
  ORIGIN_CHARACTERS,
  REGIONS_BY_ACT,
} from '../meta';

describe('Grimoire metadata integrity', () => {
  it('defines all four acts marked complete', () => {
    expect(ACT_METADATA.map((a) => a.id)).toEqual(['act1', 'act2', 'act3', 'act4']);
    expect(ACT_METADATA.every((a) => a.status === 'complete')).toBe(true);
  });

  it('defines ordered regions and cutoffs across all four acts with unique IDs', () => {
    expect(ACT1_REGIONS).toHaveLength(10);
    expect(ACT2_REGIONS).toHaveLength(9);
    expect(ACT3_REGIONS).toHaveLength(6);
    expect(ACT4_REGIONS).toHaveLength(6);

    const regionIds = new Set(ALL_REGIONS.map((r) => r.id));
    expect(regionIds.size).toBe(ALL_REGIONS.length);
    expect(ALL_REGIONS).toHaveLength(31);

    for (const act of ACT_METADATA) {
      expect(REGIONS_BY_ACT[act.id].every((r) => r.act === act.id)).toBe(true);
      expect(CUTOFFS_BY_ACT[act.id].every((c) => c.act === act.id)).toBe(true);
    }

    expect(ACT1_CUTOFFS).toHaveLength(4);
    expect(ACT2_CUTOFFS).toHaveLength(3);
    expect(ACT3_CUTOFFS).toHaveLength(2);
    expect(ACT4_CUTOFFS).toHaveLength(2);

    const cutoffIds = new Set(ALL_CUTOFFS.map((c) => c.id));
    expect(cutoffIds.size).toBe(ALL_CUTOFFS.length);
    expect(ALL_CUTOFFS).toHaveLength(11);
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
