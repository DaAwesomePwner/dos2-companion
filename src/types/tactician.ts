import type { ActId, RegionId } from './grimoire';

/** How punishing a step is on Tactician difficulty at the recommended level. */
export type TacticianDanger = 'low' | 'moderate' | 'high' | 'deadly';

/** route = movement/talking/looting, fight = regular encounter, boss = marquee encounter, prep = shopping/respec/setup. */
export type TacticianStepKind = 'route' | 'fight' | 'boss' | 'prep';

export type TacticianPriority = 'essential' | 'recommended' | 'optional';

/** Recommended party level range, inclusive, within 1..22. */
export interface TacticianLevelRange {
  min: number;
  max: number;
}

export interface TacticianStep {
  /** 'ts-a<1-4>-<kebab-slug>', globally unique; also the key for per-step completion checkboxes. */
  id: string;
  act: ActId;
  /** Strictly increasing within its act, starting at 1. */
  order: number;
  kind: TacticianStepKind;
  /** Always visible — must be spoiler-safe. */
  title: string;
  /** Always visible — spoiler-safe human location label. */
  area: string;
  /** Existing Grimoire RegionId when one fits. */
  region?: RegionId;
  /** Recommended party level. */
  level: TacticianLevelRange;
  danger: TacticianDanger;
  priority: TacticianPriority;
  /** Always visible — spoiler-safe one/two sentence purpose. */
  summary: string;
  /** Always visible — spoiler-safe Tactician tips; may be [] for pure route steps. */
  combatTips: string[];
  /** Gentle nudge, shown at Hint+ only. */
  hint?: string;
  /** Plot/outcome details, shown at Full Walkthrough only. */
  spoilerDetails?: string[];
  /** Valid existing GrimoireEntry ids (may be empty). */
  relatedEntryIds: string[];
  /** True only for Act I Levels 1–5 deep-dive steps (level.max must be <= 5). */
  earlyGame?: boolean;
}

export interface TacticianTipSection {
  id: string;
  title: string;
  summary: string;
  tips: string[];
}

export interface TacticianActGuide {
  act: ActId;
  /** e.g. 'Act I — Fort Joy & Reaper’s Eye' */
  title: string;
  levelRange: TacticianLevelRange;
  /** Spoiler-safe. */
  overview: string;
  /** Spoiler-safe. */
  keyPrinciples: string[];
  steps: TacticianStep[];
}
