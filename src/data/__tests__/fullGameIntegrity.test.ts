import { describe, expect, it } from 'vitest';
import type { ActId, EntryCategory } from '../../types/grimoire';
import {
  ACT1_ACHIEVEMENTS,
  ACT1_COLLECTABLES_AND_SECRETS,
  ACT1_ENTRIES,
  ACT1_QUESTS,
  ACT1_UNIQUE_ITEMS,
  ACT2_ACHIEVEMENTS,
  ACT2_COLLECTABLES_AND_SECRETS,
  ACT2_ENTRIES,
  ACT2_QUESTS,
  ACT2_UNIQUE_ITEMS,
  ACT3_ACHIEVEMENTS,
  ACT3_COLLECTABLES_AND_SECRETS,
  ACT3_ENTRIES,
  ACT3_QUESTS,
  ACT3_UNIQUE_ITEMS,
  ACT4_ACHIEVEMENTS,
  ACT4_COLLECTABLES_AND_SECRETS,
  ACT4_ENTRIES,
  ACT4_QUESTS,
  ACT4_UNIQUE_ITEMS,
  ACT_METADATA,
  ALL_CUTOFFS,
  ALL_ENTRIES,
  ALL_REGIONS,
  CATEGORY_LABELS,
  CUTOFFS_BY_ACT,
  ENTRIES_BY_ID,
  GIFT_BAGS,
  MULTI_ACT_SETS,
  ORIGIN_CHARACTERS,
  REGIONS_BY_ACT,
  REQUIREMENT_LABELS,
} from '../index';

const ACT_NUMBER: Record<ActId, string> = {
  act1: '1',
  act2: '2',
  act3: '3',
  act4: '4',
};

const CATEGORY_PREFIX_BASE: Record<EntryCategory, string> = {
  quest: 'q',
  'unique-item': 'u',
  achievement: 'ach',
  skill: 'sk',
  collectable: 'col',
  secret: 'sec',
};

describe('Full-Game Grimoire data integrity (Acts I–IV)', () => {
  it('contains all 632 entries across all 4 Acts with exact per-act and exact 97 Steam achievement counts', () => {
    expect(ACT1_QUESTS).toHaveLength(41);
    expect(ACT1_UNIQUE_ITEMS).toHaveLength(57);
    expect(ACT1_COLLECTABLES_AND_SECRETS).toHaveLength(50);
    expect(ACT1_ACHIEVEMENTS).toHaveLength(30);
    expect(ACT1_ENTRIES).toHaveLength(178);

    expect(ACT2_QUESTS).toHaveLength(61);
    expect(ACT2_UNIQUE_ITEMS).toHaveLength(65);
    expect(ACT2_COLLECTABLES_AND_SECRETS).toHaveLength(54);
    expect(ACT2_ACHIEVEMENTS).toHaveLength(25);
    expect(ACT2_ENTRIES).toHaveLength(205);

    expect(ACT3_QUESTS).toHaveLength(25);
    expect(ACT3_UNIQUE_ITEMS).toHaveLength(29);
    expect(ACT3_COLLECTABLES_AND_SECRETS).toHaveLength(30);
    expect(ACT3_ACHIEVEMENTS).toHaveLength(11);
    expect(ACT3_ENTRIES).toHaveLength(95);

    expect(ACT4_QUESTS).toHaveLength(38);
    expect(ACT4_UNIQUE_ITEMS).toHaveLength(53);
    expect(ACT4_COLLECTABLES_AND_SECRETS).toHaveLength(32);
    expect(ACT4_ACHIEVEMENTS).toHaveLength(31);
    expect(ACT4_ENTRIES).toHaveLength(154);

    expect(ALL_ENTRIES).toHaveLength(632);
    expect(ENTRIES_BY_ID.size).toBe(ALL_ENTRIES.length);

    // Exact 97 unique official DOS2:DE Steam achievements (30 + 25 + 11 + 31 = 97)
    const allAchievements = ALL_ENTRIES.filter((entry) => entry.category === 'achievement');
    expect(allAchievements).toHaveLength(97);

    const achIds = new Set(allAchievements.map((a) => a.id));
    expect(achIds.size).toBe(97);

    const seenTitles = new Map<string, string>();
    const duplicateTitles: string[] = [];
    for (const ach of allAchievements) {
      const normalized = ach.title.trim().toLowerCase();
      if (seenTitles.has(normalized)) {
        duplicateTitles.push(`${ach.title} (${seenTitles.get(normalized)} vs ${ach.id})`);
      } else {
        seenTitles.set(normalized, ach.id);
      }
    }
    expect(duplicateTitles).toEqual([]);
  });

  it('enforces exact Act + Category ID prefixes and non-empty prose on all 632 entries', () => {
    const prefixMismatches: string[] = [];
    for (const entry of ALL_ENTRIES) {
      const expectedPrefix = `${CATEGORY_PREFIX_BASE[entry.category]}-a${ACT_NUMBER[entry.act]}-`;
      if (!entry.id.startsWith(expectedPrefix)) {
        prefixMismatches.push(
          `${entry.id} (act=${entry.act}, category=${entry.category}, expected=${expectedPrefix})`,
        );
      }
      expect(entry.title.trim().length, `${entry.id} title`).toBeGreaterThan(0);
      expect(entry.subtitle.trim().length, `${entry.id} subtitle`).toBeGreaterThan(0);
      expect(entry.subCategory.trim().length, `${entry.id} subCategory`).toBeGreaterThan(0);
      expect(entry.hint.trim().length, `${entry.id} hint`).toBeGreaterThan(0);
      expect(entry.walkthrough.length, `${entry.id} walkthrough length`).toBeGreaterThan(0);
      for (const step of entry.walkthrough) {
        expect(step.trim().length, `${entry.id} walkthrough step`).toBeGreaterThan(0);
      }
    }
    expect(prefixMismatches).toEqual([]);
  });

  it('has 0 dangling links, 0 duplicate link entries, 0 self-references, and 100% symmetric relatedIds & exclusiveWith across ALL_ENTRIES', () => {
    const danglingRelated: string[] = [];
    const danglingExclusive: string[] = [];
    const duplicateRelated: string[] = [];
    const duplicateExclusive: string[] = [];
    const selfRefs: string[] = [];
    const asymmetricRelated: string[] = [];
    const asymmetricExclusive: string[] = [];

    for (const entry of ALL_ENTRIES) {
      if (new Set(entry.relatedIds).size !== entry.relatedIds.length) {
        duplicateRelated.push(entry.id);
      }

      for (const relId of entry.relatedIds) {
        if (relId === entry.id) {
          selfRefs.push(`${entry.id} (relatedIds)`);
        }
        const target = ENTRIES_BY_ID.get(relId);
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
        const target = ENTRIES_BY_ID.get(exclId);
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
    expect(asymmetricRelated).toEqual([]);
    expect(asymmetricExclusive).toEqual([]);
  });

  it('validates region, cutoff, multiActSet, giftBag, originLock, and requirements per entry against meta.ts', () => {
    const validRegionsByAct: Record<ActId, Set<string>> = {
      act1: new Set(REGIONS_BY_ACT.act1.map((r) => r.id)),
      act2: new Set(REGIONS_BY_ACT.act2.map((r) => r.id)),
      act3: new Set(REGIONS_BY_ACT.act3.map((r) => r.id)),
      act4: new Set(REGIONS_BY_ACT.act4.map((r) => r.id)),
    };
    const validCutoffsByAct: Record<ActId, Set<string>> = {
      act1: new Set([...CUTOFFS_BY_ACT.act1.map((c) => c.id), 'none']),
      act2: new Set([...CUTOFFS_BY_ACT.act2.map((c) => c.id), 'none']),
      act3: new Set([...CUTOFFS_BY_ACT.act3.map((c) => c.id), 'none']),
      act4: new Set([...CUTOFFS_BY_ACT.act4.map((c) => c.id), 'none']),
    };
    const validSets = new Set<string>(MULTI_ACT_SETS.map((s) => s.id));
    const validGiftBags = new Set<string>(GIFT_BAGS.map((g) => g.id));
    const validOrigins = new Set<string>(ORIGIN_CHARACTERS.map((o) => o.id));
    const validRequirements = new Set<string>(Object.keys(REQUIREMENT_LABELS));

    for (const entry of ALL_ENTRIES) {
      expect(
        validRegionsByAct[entry.act].has(entry.region),
        `${entry.id} region=${entry.region} matches ${entry.act}`,
      ).toBe(true);

      if (entry.cutoff !== undefined) {
        expect(
          validCutoffsByAct[entry.act].has(entry.cutoff),
          `${entry.id} cutoff=${entry.cutoff} matches ${entry.act}`,
        ).toBe(true);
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

  it('populates ALL 4 Acts, ALL 31 Regions, ALL 11 Cutoffs, ALL 6 Categories, and ALL 6 Multi-Act Sets', () => {
    expect(ACT_METADATA).toHaveLength(4);
    expect(ALL_REGIONS).toHaveLength(31);
    expect(ALL_CUTOFFS).toHaveLength(11);
    expect(Object.keys(CATEGORY_LABELS)).toHaveLength(6);
    expect(MULTI_ACT_SETS).toHaveLength(6);

    const actsPresent = new Set(ALL_ENTRIES.map((e) => e.act));
    const regionsPresent = new Set(ALL_ENTRIES.map((e) => e.region));
    const cutoffsPresent = new Set(
      ALL_ENTRIES.map((e) => e.cutoff).filter(
        (c): c is NonNullable<typeof c> => Boolean(c && c !== 'none'),
      ),
    );
    const categoriesPresent = new Set(ALL_ENTRIES.map((e) => e.category));
    const setsPresent = new Set(
      ALL_ENTRIES.map((e) => e.multiActSet).filter((s): s is NonNullable<typeof s> => Boolean(s)),
    );

    for (const act of ACT_METADATA) {
      expect(actsPresent.has(act.id), `act ${act.id} populated`).toBe(true);
      expect(act.status, `act ${act.id} status`).toBe('complete');
    }
    for (const region of ALL_REGIONS) {
      expect(regionsPresent.has(region.id), `region ${region.id} populated`).toBe(true);
    }
    for (const cutoff of ALL_CUTOFFS) {
      expect(cutoffsPresent.has(cutoff.id), `cutoff ${cutoff.id} populated`).toBe(true);
    }
    for (const category of Object.keys(CATEGORY_LABELS) as EntryCategory[]) {
      expect(categoriesPresent.has(category), `category ${category} populated`).toBe(true);
    }
    for (const setMeta of MULTI_ACT_SETS) {
      expect(setsPresent.has(setMeta.id), `multiActSet ${setMeta.id} populated`).toBe(true);
    }
  });

  it('maintains rich cross-category connectivity (>= 600 edges) across every Act and links campaign achievements', () => {
    const totalCrossCategoryEdges = new Set<string>();
    const perActCrossCategoryEdges: Record<ActId, Set<string>> = {
      act1: new Set(),
      act2: new Set(),
      act3: new Set(),
      act4: new Set(),
    };

    for (const entry of ALL_ENTRIES) {
      for (const relId of entry.relatedIds) {
        const target = ENTRIES_BY_ID.get(relId);
        expect(target).toBeDefined();
        if (target && target.category !== entry.category) {
          const edgeKey = [entry.id, target.id].sort().join('<->');
          totalCrossCategoryEdges.add(edgeKey);
          perActCrossCategoryEdges[entry.act].add(edgeKey);
        }
      }
    }

    expect(totalCrossCategoryEdges.size).toBeGreaterThanOrEqual(600);
    expect(perActCrossCategoryEdges.act1.size).toBeGreaterThanOrEqual(150);
    expect(perActCrossCategoryEdges.act2.size).toBeGreaterThanOrEqual(150);
    expect(perActCrossCategoryEdges.act3.size).toBeGreaterThanOrEqual(100);
    expect(perActCrossCategoryEdges.act4.size).toBeGreaterThanOrEqual(150);

    // Every campaign achievement (excluding standalone Mechanics / Meta / Campaign menu modes) links to non-achievement content
    const campaignAchievements = ALL_ENTRIES.filter(
      (e) =>
        e.category === 'achievement' &&
        e.subCategory !== 'Mechanics' &&
        e.subCategory !== 'Meta / Campaign',
    );
    expect(campaignAchievements.length).toBeGreaterThanOrEqual(80);
    for (const ach of campaignAchievements) {
      const nonAchLinks = ach.relatedIds.filter(
        (id) => ENTRIES_BY_ID.get(id)?.category !== 'achievement',
      );
      expect(
        nonAchLinks.length,
        `${ach.id} (${ach.title}) should link to at least one non-achievement entry`,
      ).toBeGreaterThan(0);
    }
  });

  it('connects multi-act chains cleanly across Acts (Devourer, Contamination, Vulture, Swornbreaker, Anathema, Corbin Day)', () => {
    const crossActEdges = new Set<string>();
    for (const entry of ALL_ENTRIES) {
      for (const relId of entry.relatedIds) {
        const target = ENTRIES_BY_ID.get(relId);
        if (target && target.act !== entry.act) {
          crossActEdges.add([entry.id, target.id].sort().join('<->'));
        }
      }
    }
    expect(crossActEdges.size).toBeGreaterThanOrEqual(50);

    const expectLinked = (a: string, b: string) => {
      const entryA = ENTRIES_BY_ID.get(a);
      const entryB = ENTRIES_BY_ID.get(b);
      expect(entryA, `entry ${a} exists`).toBeDefined();
      expect(entryB, `entry ${b} exists`).toBeDefined();
      expect(entryA?.relatedIds, `${a} -> ${b}`).toContain(b);
      expect(entryB?.relatedIds, `${b} -> ${a}`).toContain(a);
    };

    // Devourer Set (Acts I -> II -> III -> IV)
    expectLinked('q-a1-a-hunger-from-beyond', 'q-a2-a-hunger-from-beyond');
    expectLinked('q-a2-a-hunger-from-beyond', 'q-a3-a-hunger-from-beyond-act3');
    expectLinked('q-a3-a-hunger-from-beyond-act3', 'q-a4-a-hunger-from-beyond');
    expectLinked('u-a1-devourers-claws', 'u-a2-devourers-steps');
    expectLinked('u-a2-devourers-steps', 'u-a3-devourers-eminence');
    expectLinked('u-a3-devourers-eminence', 'u-a4-devourers-heart');
    expectLinked('u-a3-devourers-eminence', 'u-a4-devourers-maw');

    // Contamination Set (Acts I -> II -> IV)
    expectLinked('q-a1-seed-of-power', 'q-a2-seed-of-power');
    expectLinked('q-a2-seed-of-power', 'q-a4-seed-of-power');
    expectLinked('u-a1-boots-of-contamination', 'u-a2-gauntlets-of-contamination');
    expectLinked('u-a2-cuirass-of-contamination', 'u-a4-helm-of-contamination');

    // Vulture Set (Acts I -> II)
    expectLinked('q-a1-keep-calm-and-carrion', 'q-a2-keep-calm-and-carrion');
    expectLinked('col-a1-dwarven-customs-book', 'col-a2-vulture-feathers-ritual');
    expectLinked('q-a2-keep-calm-and-carrion', 'u-a2-vultures-mask');

    // Swornbreaker (Acts II -> III -> IV)
    expectLinked('q-a2-almiras-request', 'q-a3-the-key-to-freedom');
    expectLinked('u-a2-ancient-stone-tablet', 'u-a3-swornbreaker');
    expectLinked('u-a3-swornbreaker', 'u-a4-kemms-swornbreaker');
    expectLinked('u-a3-swornbreaker', 'q-a4-almiras-request');

    // All in the Family / Anathema (Acts II -> IV)
    expectLinked('q-a2-all-in-the-family', 'q-a4-all-in-the-family');
    expectLinked('u-a2-unusual-artefact', 'u-a4-anathema');
    expectLinked('q-a4-all-in-the-family', 'ach-a4-anathema');

    // Corbin Day Gear Upgrade Chain (Acts II -> III -> IV)
    expectLinked('col-a2-source-orbs-and-runes-setup', 'col-a3-corbin-day-upgrade');
    expectLinked('col-a3-corbin-day-upgrade', 'col-a4-corbin-day-act4-upgrades');
  });

  it('preserves review follow-up polishes for region descriptions, spoiler-safe Blind names, and item labels', () => {
    const wreckerCave = ALL_REGIONS.find((r) => r.id === 'wrecker-cave');
    const stonegarden = ALL_REGIONS.find((r) => r.id === 'stonegarden');
    expect(wreckerCave?.description).toContain('Altar of Duna');
    expect(stonegarden?.description).not.toContain('Altar of Duna');

    const kemmRegion = ALL_REGIONS.find((r) => r.id === 'kemms-mansion-vault');
    const doctorRegion = ALL_REGIONS.find((r) => r.id === 'doctors-house');
    expect(kemmRegion?.name).toBe('Northwestern Arx — Estate, Gardens & Vault');
    expect(doctorRegion?.name).toBe('Eastern Arx — The Black House');

    expect(ENTRIES_BY_ID.get('sk-a3-curse')?.subCategory).toBe('Pact Skill');
    expect(ENTRIES_BY_ID.get('u-a3-swornbreaker')?.missableWarning).toContain('single use');
    expect(ENTRIES_BY_ID.get('u-a3-swornbreaker')?.missableWarning).not.toContain('limited uses');

    const fussQuest = ENTRIES_BY_ID.get('q-a4-what-a-fuss-to-have-wrought');
    expect(fussQuest?.walkthrough.join(' ')).toContain('unique Finesse chest armor');
    expect(fussQuest?.walkthrough.join(' ')).not.toContain('unique dagger/weapon');
  });
});
