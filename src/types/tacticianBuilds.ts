import type { OriginCharacter } from './grimoire';

export type { OriginCharacter };

export type BuildRole = 'physical' | 'magical' | 'support' | 'hybrid';

export type PrimaryAttribute =
  | 'Strength'
  | 'Finesse'
  | 'Intelligence'
  | 'Constitution'
  | 'Memory'
  | 'Wits';

export type CombatAbility =
  | 'Warfare'
  | 'Huntsman'
  | 'Scoundrel'
  | 'Aerotheurge'
  | 'Geomancer'
  | 'Hydrosophist'
  | 'Pyrokinetic'
  | 'Necromancer'
  | 'Summoning'
  | 'Polymorph'
  | 'Leadership'
  | 'Perseverance'
  | 'Retribution'
  | 'Dual Wielding'
  | 'Ranged'
  | 'Single-Handed'
  | 'Two-Handed';

export type CivilAbility =
  | 'Bartering'
  | 'Lucky Charm'
  | 'Persuasion'
  | 'Loremaster'
  | 'Telekinesis'
  | 'Sneaking'
  | 'Thievery';

/** Damage types in DOS2:DE. Physical hits Physical Armour; the rest hit Magic Armour. */
export type DamageType = 'Physical' | 'Fire' | 'Water' | 'Air' | 'Earth' | 'Poison';

export type BuildDifficulty = 'easy' | 'moderate' | 'advanced';

/** One entry in a build's combat-ability plan; array order is priority order. */
export interface AbilityPriority {
  ability: CombatAbility;
  note: string;
}

/** Fort Joy (Act 1, levels 1–4) setup for a build. */
export interface EarlyGamePlan {
  levelRange: string;
  skillbooks: string[];
  gear: string[];
  notes: string[];
}

export interface CoreSkillPlan {
  midGame: string[];
  lateGame: string[];
}

export interface TacticianBuild {
  /** Stable id: 'build-<kebab-slug>'. */
  id: string;
  name: string;
  role: BuildRole;
  tagline: string;
  /** Damage types dealt, e.g. ['Physical'] or ['Fire', 'Poison']. */
  damageTypes: DamageType[];
  /** Ordered by investment priority. */
  primaryAttributes: PrimaryAttribute[];
  attributeNotes: string;
  /** Ordered by investment priority. */
  combatAbilities: AbilityPriority[];
  civilAbilities: CivilAbility[];
  /** Real Definitive Edition talent names. */
  keyTalents: string[];
  earlyGame: EarlyGamePlan;
  /** Real Definitive Edition skill names. */
  coreSkills: CoreSkillPlan;
  /** Ordered turn plan / rotation. */
  combatLoop: string[];
  synergies: string[];
  /** Origin characters that suit the build; at least one real origin. */
  originFits: OriginCharacter[];
  originNotes: string;
  difficulty: BuildDifficulty;
  /**
   * Lone Wolf investment advice (DE: invested points doubled up to 40 per attribute and
   * 10 per combat ability; Polymorph is not doubled, so 1 point = 2 only for other dips).
   */
  loneWolfNotes?: string;
  /** Grimoire entry ids (best-in-slot uniques / collectables); each must exist in ENTRIES_BY_ID. */
  relatedEntryIds?: string[];
}

export type PartyCompKind = 'all-physical' | 'all-magic' | 'split' | 'lone-wolf';

export interface PartyComposition {
  /** Stable id: 'comp-<kebab-slug>'. */
  id: string;
  name: string;
  kind: PartyCompKind;
  partySize: 2 | 4;
  /** True iff kind === 'lone-wolf'. */
  loneWolf: boolean;
  /** Valid TacticianBuild ids; length === partySize. */
  buildIds: string[];
  summary: string;
  strengths: string[];
  weaknesses: string[];
  /** Tactician-specific tips: armor focus, CC chains, Source management. */
  tips: string[];
}
