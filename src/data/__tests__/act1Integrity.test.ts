import { describe, expect, it } from 'vitest';
import type { EntryCategory } from '../../types/grimoire';
import {
  ACT1_ACHIEVEMENTS,
  ACT1_COLLECTABLES_AND_SECRETS,
  ACT1_ENTRIES,
  ACT1_QUESTS,
  ACT1_UNIQUE_ITEMS,
} from '../act1';
import { ENTRIES_BY_ID } from '../index';
import {
  ACT1_CUTOFFS,
  ACT1_REGIONS,
  CATEGORY_LABELS,
  GIFT_BAGS,
  MULTI_ACT_SETS,
  ORIGIN_CHARACTERS,
  REQUIREMENT_LABELS,
} from '../meta';

const CATEGORY_PREFIX: Record<EntryCategory, string> = {
  quest: 'q-a1-',
  'unique-item': 'u-a1-',
  achievement: 'ach-a1-',
  skill: 'sk-a1-',
  collectable: 'col-a1-',
  secret: 'sec-a1-',
};

const entriesById = ENTRIES_BY_ID;

describe('Act I Grimoire data integrity', () => {
  it('contains all 178 Act I entries with unique IDs matching their category prefix', () => {
    expect(ACT1_QUESTS).toHaveLength(41);
    expect(ACT1_UNIQUE_ITEMS).toHaveLength(57);
    expect(ACT1_COLLECTABLES_AND_SECRETS).toHaveLength(50);
    expect(ACT1_ACHIEVEMENTS).toHaveLength(30);
    expect(ACT1_ENTRIES).toHaveLength(178);
    expect(new Set(ACT1_ENTRIES.map((entry) => entry.id)).size).toBe(ACT1_ENTRIES.length);

    const prefixMismatches: string[] = [];
    for (const entry of ACT1_ENTRIES) {
      const expectedPrefix = CATEGORY_PREFIX[entry.category];
      if (!entry.id.startsWith(expectedPrefix)) {
        prefixMismatches.push(`${entry.id} (category=${entry.category}, expected=${expectedPrefix})`);
      }
      expect(entry.act).toBe('act1');
    }
    expect(prefixMismatches).toEqual([]);
  });

  it('has zero dangling links, zero duplicate IDs, zero self-references, and symmetric exclusiveWith & relatedIds', () => {
    const danglingRelated: string[] = [];
    const danglingExclusive: string[] = [];
    const duplicateRelated: string[] = [];
    const duplicateExclusive: string[] = [];
    const selfRefs: string[] = [];
    const asymmetricExclusive: string[] = [];
    const asymmetricRelated: string[] = [];

    for (const entry of ACT1_ENTRIES) {
      if (new Set(entry.relatedIds).size !== entry.relatedIds.length) {
        duplicateRelated.push(entry.id);
      }

      for (const relId of entry.relatedIds) {
        if (relId === entry.id) {
          selfRefs.push(`${entry.id} (relatedIds)`);
        }
        const target = entriesById.get(relId);
        if (!target) {
          danglingRelated.push(`${entry.id} -> ${relId}`);
        } else if (!target.relatedIds.includes(entry.id)) {
          asymmetricRelated.push(`${entry.id} -> ${relId}`);
        }
      }

      const exclusive = entry.exclusiveWith ?? [];
      if (new Set(exclusive).size !== exclusive.length) {
        duplicateExclusive.push(entry.id);
      }

      for (const exclId of exclusive) {
        if (exclId === entry.id) {
          selfRefs.push(`${entry.id} (exclusiveWith)`);
        }
        const target = entriesById.get(exclId);
        if (!target) {
          danglingExclusive.push(`${entry.id} -> ${exclId}`);
        } else if (!(target.exclusiveWith ?? []).includes(entry.id)) {
          asymmetricExclusive.push(`${entry.id} -> ${exclId}`);
        }
      }
    }

    expect(danglingRelated).toEqual([]);
    expect(danglingExclusive).toEqual([]);
    expect(duplicateRelated).toEqual([]);
    expect(duplicateExclusive).toEqual([]);
    expect(selfRefs).toEqual([]);
    expect(asymmetricExclusive).toEqual([]);
    expect(asymmetricRelated).toEqual([]);
  });

  it('ensures every entry has non-empty title, subtitle, hint, and walkthrough steps', () => {
    for (const entry of ACT1_ENTRIES) {
      expect(entry.title.trim().length, `${entry.id} title`).toBeGreaterThan(0);
      expect(entry.subtitle.trim().length, `${entry.id} subtitle`).toBeGreaterThan(0);
      expect(entry.subCategory.trim().length, `${entry.id} subCategory`).toBeGreaterThan(0);
      expect(entry.hint.trim().length, `${entry.id} hint`).toBeGreaterThan(0);
      expect(entry.walkthrough.length, `${entry.id} walkthrough length`).toBeGreaterThan(0);
      for (const step of entry.walkthrough) {
        expect(step.trim().length, `${entry.id} walkthrough step`).toBeGreaterThan(0);
      }
    }
  });

  it('validates all region, cutoff, multiActSet, giftBag, originLock, and requirement values against meta.ts', () => {
    const validRegions = new Set<string>(ACT1_REGIONS.map((r) => r.id));
    const validCutoffs = new Set<string>([...ACT1_CUTOFFS.map((c) => c.id), 'none']);
    const validSets = new Set<string>(MULTI_ACT_SETS.map((s) => s.id));
    const validGiftBags = new Set<string>(GIFT_BAGS.map((g) => g.id));
    const validOrigins = new Set<string>(ORIGIN_CHARACTERS.map((o) => o.id));
    const validRequirements = new Set<string>(Object.keys(REQUIREMENT_LABELS));

    for (const entry of ACT1_ENTRIES) {
      expect(validRegions.has(entry.region), `${entry.id} region=${entry.region}`).toBe(true);

      if (entry.cutoff !== undefined) {
        expect(validCutoffs.has(entry.cutoff), `${entry.id} cutoff=${entry.cutoff}`).toBe(true);
      }
      if (entry.multiActSet !== undefined) {
        expect(validSets.has(entry.multiActSet), `${entry.id} multiActSet=${entry.multiActSet}`).toBe(
          true,
        );
      }
      if (entry.giftBag !== undefined) {
        expect(validGiftBags.has(entry.giftBag), `${entry.id} giftBag=${entry.giftBag}`).toBe(true);
      }
      if (entry.originLock !== undefined) {
        expect(entry.originLock.length, `${entry.id} originLock non-empty`).toBeGreaterThan(0);
        for (const origin of entry.originLock) {
          expect(validOrigins.has(origin), `${entry.id} originLock=${origin}`).toBe(true);
        }
      }
      for (const req of entry.requirements) {
        expect(validRequirements.has(req), `${entry.id} requirement=${req}`).toBe(true);
      }
    }
  });

  it('covers all 10 Act I regions, all 4 Act I cutoffs, and all 6 entry categories', () => {
    const regionsPresent = new Set(ACT1_ENTRIES.map((e) => e.region));
    const cutoffsPresent = new Set(
      ACT1_ENTRIES.map((e) => e.cutoff).filter((c): c is NonNullable<typeof c> => Boolean(c && c !== 'none')),
    );
    const categoriesPresent = new Set(ACT1_ENTRIES.map((e) => e.category));

    expect(ACT1_REGIONS).toHaveLength(10);
    for (const region of ACT1_REGIONS) {
      expect(regionsPresent.has(region.id), `region ${region.id} has entries`).toBe(true);
    }

    expect(ACT1_CUTOFFS).toHaveLength(4);
    for (const cutoff of ACT1_CUTOFFS) {
      expect(cutoffsPresent.has(cutoff.id), `cutoff ${cutoff.id} has entries`).toBe(true);
    }

    const allCategories = Object.keys(CATEGORY_LABELS) as EntryCategory[];
    expect(allCategories).toHaveLength(6);
    for (const category of allCategories) {
      expect(categoriesPresent.has(category), `category ${category} has entries`).toBe(true);
    }
  });

  it('maintains rich cross-category connectivity (>= 50 cross-category edges) and valid achievement links', () => {
    const crossCategoryEdges = new Set<string>();

    for (const entry of ACT1_ENTRIES) {
      for (const relId of entry.relatedIds) {
        const target = entriesById.get(relId);
        expect(target).toBeDefined();
        if (target && target.category !== entry.category) {
          const edgeKey = [entry.id, target.id].sort().join('<->');
          crossCategoryEdges.add(edgeKey);
        }
      }
    }

    expect(crossCategoryEdges.size).toBeGreaterThanOrEqual(50);

    // Every story/missable/combat Act I achievement tied to a specific quest or item points to valid cross-category entries
    const storyOrQuestAchievements = ACT1_ACHIEVEMENTS.filter(
      (a) => a.subCategory !== 'Mechanics',
    );
    for (const ach of storyOrQuestAchievements) {
      const nonAchievementLinks = ach.relatedIds.filter(
        (id) => entriesById.get(id)?.category !== 'achievement',
      );
      expect(
        nonAchievementLinks.length,
        `${ach.id} should link to at least one non-achievement Act I entry`,
      ).toBeGreaterThan(0);
    }

    // Specific regression checks for previously mis-mapped Act I links
    const gladiator = entriesById.get('ach-a1-gladiator');
    expect(gladiator?.relatedIds).toContain('q-a1-the-arena-of-fort-joy');
    expect(gladiator?.relatedIds).not.toContain('q-a1-escape-from-reapers-eye');
    expect(gladiator?.relatedIds).not.toContain('q-a1-call-to-arms');

    const callToArms = entriesById.get('q-a1-call-to-arms');
    expect(callToArms?.relatedIds).toContain('ach-a1-his-fathers-son');
    expect(callToArms?.relatedIds).not.toContain('ach-a1-gladiator');

    const signsOfResistance = entriesById.get('q-a1-signs-of-resistance');
    expect(signsOfResistance?.relatedIds).toContain('u-a1-the-reckoning');
    expect(signsOfResistance?.relatedIds).not.toContain('u-a1-blazing-justice');

    const ladyOWar = entriesById.get('q-a1-lady-o-war');
    expect(ladyOWar?.relatedIds).toContain('u-a1-blazing-justice');
    expect(ladyOWar?.relatedIds).toContain('u-a1-radiant-aegis');
    expect(ladyOWar?.relatedIds).toContain('col-a1-teleporter-pyramids');
    expect(ladyOWar?.relatedIds).toContain('ach-a1-sails-that-glance-in-the-sun');
    expect(ladyOWar?.relatedIds).toContain('ach-a1-seascape');
    expect(ladyOWar?.relatedIds).toContain('ach-a1-swashbuckler');
  });

  it('tracks accurate Vulture Set metadata in meta.ts', () => {
    const vultureSet = MULTI_ACT_SETS.find((s) => s.id === 'vulture-set');
    expect(vultureSet).toBeDefined();
    expect(vultureSet?.totalPieces).toBe(5);
    expect(vultureSet?.setBonus).toContain('Wings/Floating');
    expect(vultureSet?.setBonus).toContain('Flight skill');
    expect(vultureSet?.setBonus).not.toContain('permanent Flight');
  });
});
