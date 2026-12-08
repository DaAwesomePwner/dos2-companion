import type { TacticianActGuide, TacticianStep } from '../../types/tactician';
import { ACT1_TACTICIAN_GUIDE } from './walkthrough/act1';
import { ACT2_TACTICIAN_GUIDE } from './walkthrough/act2';
import { ACT3_TACTICIAN_GUIDE } from './walkthrough/act3';
import { ACT4_TACTICIAN_GUIDE } from './walkthrough/act4';

export type {
  TacticianActGuide,
  TacticianDanger,
  TacticianLevelRange,
  TacticianPriority,
  TacticianStep,
  TacticianStepKind,
  TacticianTipSection,
} from '../../types/tactician';

/** Ordered Act I → Act IV. */
export const TACTICIAN_ACT_GUIDES: TacticianActGuide[] = [
  ACT1_TACTICIAN_GUIDE,
  ACT2_TACTICIAN_GUIDE,
  ACT3_TACTICIAN_GUIDE,
  ACT4_TACTICIAN_GUIDE,
];

export const TACTICIAN_STEPS: TacticianStep[] = TACTICIAN_ACT_GUIDES.flatMap((guide) => guide.steps);

export const TACTICIAN_STEPS_BY_ID: ReadonlyMap<string, TacticianStep> = new Map(
  TACTICIAN_STEPS.map((step) => [step.id, step]),
);

export { ACT1_EARLY_GAME_SECTIONS } from './earlyGame';
export { ACT1_TACTICIAN_GUIDE, ACT2_TACTICIAN_GUIDE, ACT3_TACTICIAN_GUIDE, ACT4_TACTICIAN_GUIDE };
