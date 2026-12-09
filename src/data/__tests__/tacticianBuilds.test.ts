import { describe, expect, it } from 'vitest';
import type { OriginCharacter } from '../../types/grimoire';
import type {
  BuildRole,
  CivilAbility,
  CombatAbility,
  DamageType,
  PartyCompKind,
  PrimaryAttribute,
} from '../../types/tacticianBuilds';
import { ENTRIES_BY_ID } from '../index';
import { TACTICIAN_BUILDS } from '../tactician/builds';
import { PARTY_COMPOSITIONS } from '../tactician/parties';

// Records keyed by each union force these lists to stay in sync with the types.
const PRIMARY_ATTRIBUTES: Record<PrimaryAttribute, true> = {
  Strength: true,
  Finesse: true,
  Intelligence: true,
  Constitution: true,
  Memory: true,
  Wits: true,
};

const COMBAT_ABILITIES: Record<CombatAbility, true> = {
  Warfare: true,
  Huntsman: true,
  Scoundrel: true,
  Aerotheurge: true,
  Geomancer: true,
  Hydrosophist: true,
  Pyrokinetic: true,
  Necromancer: true,
  Summoning: true,
  Polymorph: true,
  Leadership: true,
  Perseverance: true,
  Retribution: true,
  'Dual Wielding': true,
  Ranged: true,
  'Single-Handed': true,
  'Two-Handed': true,
};

const CIVIL_ABILITIES: Record<CivilAbility, true> = {
  Bartering: true,
  'Lucky Charm': true,
  Persuasion: true,
  Loremaster: true,
  Telekinesis: true,
  Sneaking: true,
  Thievery: true,
};

const ORIGINS: Record<OriginCharacter, true> = {
  fane: true,
  lohse: true,
  sebille: true,
  'red-prince': true,
  ifan: true,
  beast: true,
  custom: true,
};

const DAMAGE_TYPES: Record<DamageType, true> = {
  Physical: true,
  Fire: true,
  Water: true,
  Air: true,
  Earth: true,
  Poison: true,
};

// Talent pairs the DE character sheet refuses to combine.
const EXCLUSIVE_TALENTS: readonly (readonly [string, string])[] = [
  ['Executioner', 'The Pawn'],
  ['Lone Wolf', 'Glass Cannon'],
  ['Demon', 'Ice King'],
];

// Talents gated behind a combat ability point.
const TALENT_REQUIREMENTS: Readonly<Record<string, CombatAbility>> = {
  'The Pawn': 'Scoundrel',
  'Elemental Ranger': 'Huntsman',
  'Duck Duck Goose': 'Huntsman',
  'Picture of Health': 'Warfare',
  Executioner: 'Warfare',
  Demon: 'Pyrokinetic',
  'Ice King': 'Hydrosophist',
};

const BUILD_ROLES: Record<BuildRole, true> = {
  physical: true,
  magical: true,
  support: true,
  hybrid: true,
};

const COMP_KINDS: Record<PartyCompKind, true> = {
  'all-physical': true,
  'all-magic': true,
  split: true,
  'lone-wolf': true,
};

const BUILDS_BY_ID = new Map(TACTICIAN_BUILDS.map((build) => [build.id, build]));

const hasDuplicates = (values: readonly string[]): boolean => new Set(values).size !== values.length;

const nonBlank = (values: readonly string[]): boolean =>
  values.length > 0 && values.every((value) => value.trim().length > 0);

describe('Tactician builds', () => {
  it('has at least 10 builds with unique, well-formed ids', () => {
    expect(TACTICIAN_BUILDS.length).toBeGreaterThanOrEqual(10);
    const ids = TACTICIAN_BUILDS.map((build) => build.id);
    expect(hasDuplicates(ids)).toBe(false);
    for (const id of ids) {
      expect(id).toMatch(/^build-[a-z0-9-]+$/);
    }
  });

  it('covers physical, magical and support roles at least twice each', () => {
    for (const build of TACTICIAN_BUILDS) {
      expect(BUILD_ROLES[build.role], build.id).toBe(true);
    }
    for (const role of ['physical', 'magical', 'support'] as const) {
      const count = TACTICIAN_BUILDS.filter((build) => build.role === role).length;
      expect(count, role).toBeGreaterThanOrEqual(2);
    }
  });

  it.each(TACTICIAN_BUILDS.map((build) => [build.id, build] as const))(
    '%s has valid attributes and abilities',
    (_id, build) => {
      expect(build.primaryAttributes.length).toBeGreaterThan(0);
      expect(hasDuplicates(build.primaryAttributes)).toBe(false);
      for (const attribute of build.primaryAttributes) {
        expect(PRIMARY_ATTRIBUTES[attribute], attribute).toBe(true);
      }

      expect(build.combatAbilities.length).toBeGreaterThan(0);
      const abilities = build.combatAbilities.map((entry) => entry.ability);
      expect(hasDuplicates(abilities)).toBe(false);
      for (const entry of build.combatAbilities) {
        expect(COMBAT_ABILITIES[entry.ability], entry.ability).toBe(true);
        expect(entry.note.trim().length).toBeGreaterThan(0);
      }

      expect(hasDuplicates(build.civilAbilities)).toBe(false);
      for (const civil of build.civilAbilities) {
        expect(CIVIL_ABILITIES[civil], civil).toBe(true);
      }
    },
  );

  it.each(TACTICIAN_BUILDS.map((build) => [build.id, build] as const))(
    '%s has complete guide content',
    (_id, build) => {
      expect(build.name.trim()).not.toBe('');
      expect(build.tagline.trim()).not.toBe('');
      expect(build.attributeNotes.trim()).not.toBe('');
      expect(build.originNotes.trim()).not.toBe('');
      expect(nonBlank(build.damageTypes)).toBe(true);
      expect(hasDuplicates(build.damageTypes)).toBe(false);
      for (const damageType of build.damageTypes) {
        expect(DAMAGE_TYPES[damageType], damageType).toBe(true);
      }
      expect(nonBlank(build.keyTalents)).toBe(true);
      expect(hasDuplicates(build.keyTalents)).toBe(false);
      expect(nonBlank(build.combatLoop)).toBe(true);
      expect(nonBlank(build.synergies)).toBe(true);
      expect(build.earlyGame.levelRange.trim()).not.toBe('');
      expect(nonBlank(build.earlyGame.skillbooks)).toBe(true);
      expect(hasDuplicates(build.earlyGame.skillbooks)).toBe(false);
      expect(nonBlank(build.earlyGame.gear)).toBe(true);
      expect(nonBlank(build.earlyGame.notes)).toBe(true);
      expect(nonBlank(build.coreSkills.midGame)).toBe(true);
      expect(nonBlank(build.coreSkills.lateGame)).toBe(true);
      expect(
        hasDuplicates([
          ...build.earlyGame.skillbooks,
          ...build.coreSkills.midGame,
          ...build.coreSkills.lateGame,
        ]),
        'early/mid/late skills overlap or repeat',
      ).toBe(false);
      expect(['easy', 'moderate', 'advanced']).toContain(build.difficulty);
    },
  );

  it.each(TACTICIAN_BUILDS.map((build) => [build.id, build] as const))(
    '%s does not pair mutually exclusive talents',
    (_id, build) => {
      for (const [a, b] of EXCLUSIVE_TALENTS) {
        const both = build.keyTalents.includes(a) && build.keyTalents.includes(b);
        expect(both, `${a} + ${b}`).toBe(false);
      }
    },
  );

  it.each(TACTICIAN_BUILDS.map((build) => [build.id, build] as const))(
    '%s invests in the abilities its talents require',
    (_id, build) => {
      const abilities = build.combatAbilities.map((entry) => entry.ability);
      for (const talent of build.keyTalents) {
        const required = TALENT_REQUIREMENTS[talent];
        if (required) {
          expect(abilities, `${talent} needs ${required}`).toContain(required);
        }
      }
    },
  );

  it.each(TACTICIAN_BUILDS.map((build) => [build.id, build] as const))(
    '%s links only real, unique Grimoire entries',
    (_id, build) => {
      const ids = build.relatedEntryIds ?? [];
      expect(hasDuplicates(ids)).toBe(false);
      for (const id of ids) {
        expect(ENTRIES_BY_ID.has(id), id).toBe(true);
      }
    },
  );

  it.each(TACTICIAN_BUILDS.map((build) => [build.id, build] as const))(
    '%s has non-empty Lone Wolf notes when present',
    (_id, build) => {
      if (build.loneWolfNotes !== undefined) {
        expect(build.loneWolfNotes.trim()).not.toBe('');
      }
    },
  );

  it.each(TACTICIAN_BUILDS.map((build) => [build.id, build] as const))(
    '%s fits at least one real origin character',
    (_id, build) => {
      expect(build.originFits.length).toBeGreaterThan(0);
      expect(hasDuplicates(build.originFits)).toBe(false);
      for (const origin of build.originFits) {
        expect(ORIGINS[origin], origin).toBe(true);
      }
      expect(build.originFits.some((origin) => origin !== 'custom')).toBe(true);
    },
  );
});

describe('Party compositions', () => {
  it('has unique, well-formed ids', () => {
    const ids = PARTY_COMPOSITIONS.map((comp) => comp.id);
    expect(hasDuplicates(ids)).toBe(false);
    for (const id of ids) {
      expect(id).toMatch(/^comp-[a-z0-9-]+$/);
    }
  });

  it('includes every composition kind', () => {
    for (const comp of PARTY_COMPOSITIONS) {
      expect(COMP_KINDS[comp.kind], comp.id).toBe(true);
    }
    const kinds = new Set(PARTY_COMPOSITIONS.map((comp) => comp.kind));
    for (const kind of Object.keys(COMP_KINDS)) {
      expect(kinds.has(kind as PartyCompKind), kind).toBe(true);
    }
  });

  it.each(PARTY_COMPOSITIONS.map((comp) => [comp.id, comp] as const))(
    '%s references valid builds with the right party size',
    (_id, comp) => {
      expect(comp.loneWolf).toBe(comp.kind === 'lone-wolf');
      expect(comp.partySize).toBe(comp.loneWolf ? 2 : 4);
      expect(comp.buildIds).toHaveLength(comp.partySize);
      expect(hasDuplicates(comp.buildIds)).toBe(false);
      for (const buildId of comp.buildIds) {
        expect(BUILDS_BY_ID.has(buildId), buildId).toBe(true);
      }
      expect(comp.summary.trim()).not.toBe('');
      expect(nonBlank(comp.strengths)).toBe(true);
      expect(nonBlank(comp.weaknesses)).toBe(true);
      expect(nonBlank(comp.tips)).toBe(true);
    },
  );

  it('keeps all-physical comps free of magical builds', () => {
    for (const comp of PARTY_COMPOSITIONS.filter((c) => c.kind === 'all-physical')) {
      const roles = comp.buildIds.map((id) => BUILDS_BY_ID.get(id)?.role);
      expect(roles, comp.id).not.toContain('magical');
    }
  });

  it('keeps all-magic comps free of physical builds and Physical-only damage', () => {
    for (const comp of PARTY_COMPOSITIONS.filter((c) => c.kind === 'all-magic')) {
      for (const id of comp.buildIds) {
        const build = BUILDS_BY_ID.get(id);
        expect(build?.role, `${comp.id}: ${id}`).not.toBe('physical');
        const physicalOnly = build?.damageTypes.every((damageType) => damageType === 'Physical');
        expect(physicalOnly, `${comp.id}: ${id} deals only Physical damage`).toBe(false);
      }
    }
  });

  it('tells Lone Wolf comps to take the Lone Wolf talent', () => {
    for (const comp of PARTY_COMPOSITIONS.filter((c) => c.loneWolf)) {
      const text = [comp.summary, ...comp.tips].join(' ');
      expect(text, comp.id).toMatch(/Lone Wolf talent/);
    }
  });

  it('gives split comps both physical and magical damage dealers', () => {
    for (const comp of PARTY_COMPOSITIONS.filter((c) => c.kind === 'split')) {
      const roles = comp.buildIds.map((id) => BUILDS_BY_ID.get(id)?.role);
      expect(roles, comp.id).toContain('physical');
      expect(roles, comp.id).toContain('magical');
    }
  });
});
