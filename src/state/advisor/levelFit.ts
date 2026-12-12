import type { TacticianStep } from '../../types/tactician';

export type LevelFitTag = 'ideal' | 'cleanup' | 'stretch' | 'underleveled' | 'uncalibrated';

export function evaluateLevelFit(
  step: TacticianStep,
  partyLevel: number | undefined,
): { fit: LevelFitTag; bonus: number; label: string } {
  const rangeText =
    step.level.min === step.level.max
      ? `Lvl ${step.level.min}`
      : `Lvl ${step.level.min}–${step.level.max}`;

  if (partyLevel === undefined) {
    return { fit: 'uncalibrated', bonus: 0, label: rangeText };
  }
  if (partyLevel >= step.level.min && partyLevel <= step.level.max + 1) {
    return { fit: 'ideal', bonus: 42, label: `${rangeText} · Good fit` };
  }
  if (partyLevel > step.level.max + 1) {
    return { fit: 'cleanup', bonus: 32, label: `${rangeText} · Easy cleanup` };
  }
  if (partyLevel === step.level.min - 1) {
    const penalty = step.danger === 'deadly' ? -15 : 8;
    return { fit: 'stretch', bonus: penalty, label: `${rangeText} · 1 lvl ahead` };
  }
  const underPenalty = step.danger === 'deadly' || step.danger === 'high' ? -60 : -35;
  return { fit: 'underleveled', bonus: underPenalty, label: `${rangeText} · Above your lvl` };
}
