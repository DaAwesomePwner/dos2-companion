import type {
  ActId,
  CutoffMetadata,
  GrimoireEntry,
  RequirementTag,
  SaveProfile,
} from '../types/grimoire';
import type { TacticianStep } from '../types/tactician';
import { getEntryStatus, isEntryAchievableWithParty } from './selectors';
import { evaluateLevelFit, type LevelFitTag } from './advisor/levelFit';

export interface NextUpRecommendation {
  step: TacticianStep;
  score: number;
  levelFit: LevelFitTag;
  levelBadgeText: string;
  hasActiveJournalQuest: boolean;
  hasMissableEntry: boolean;
  /** Unfinished, party-achievable Grimoire entries linked to this step. */
  remainingEntries: GrimoireEntry[];
  confirmedRequirements: RequirementTag[];
  unconfirmedRequirements: RequirementTag[];
}

export interface MissablesRadarSummary {
  cutoff: CutoffMetadata | null;
  activeMissables: GrimoireEntry[];
  otherMissables: GrimoireEntry[];
  otherActiveQuests: GrimoireEntry[];
  remainingMainQuests: GrimoireEntry[];
  totalRemainingMissablesInAct: number;
}

const PRIORITY_BONUS: Record<TacticianStep['priority'], number> = {
  essential: 16,
  recommended: 9,
  optional: 2,
};

const PARTY_CHECKABLE_REQS = new Set<RequirementTag>([
  'pet-pal',
  'scholar',
  'mystic',
  'noble',
  'jester',
  'outlaw',
  'soldier',
  'barbarian',
  'undead',
  'elf',
  'lizard',
  'dwarf',
  'human',
  'source',
  'bless',
  'spirit-vision',
  'teleport',
]);

// Navigation updates currentAct. Only the imported act identifies the snapshot.
export function getActSync(act: ActId, profile: SaveProfile) {
  return profile.saveSync?.importedAct === act ? profile.saveSync : undefined;
}

function isRemaining(entry: GrimoireEntry, act: ActId, profile: SaveProfile) {
  return entry.act === act && getEntryStatus(profile, entry.id) === 'todo' &&
    isEntryAchievableWithParty(entry, profile);
}

function activeQuestPredicate(act: ActId, profile: SaveProfile) {
  const active = new Set(getActSync(act, profile)?.activeEntryIds);
  return (entry: GrimoireEntry) => entry.category === 'quest' && active.has(entry.id);
}

export function computeNextUpRecommendations(
  act: ActId,
  profile: SaveProfile,
  actSteps: readonly TacticianStep[],
  entriesById: ReadonlyMap<string, GrimoireEntry>,
  limit = 5,
): NextUpRecommendation[] {
  const sync = getActSync(act, profile);
  const active = activeQuestPredicate(act, profile);
  const observed = new Set(sync?.partyRequirements);
  const candidates: NextUpRecommendation[] = [];

  for (const step of actSteps) {
    if (step.act !== act || profile.tacticianProgress[step.id]) continue;
    const linked = step.relatedEntryIds
      .map((id) => entriesById.get(id))
      .filter((entry): entry is GrimoireEntry => entry?.act === act);
    const remainingEntries = linked.filter((entry) => isRemaining(entry, act, profile));
    // A resolved item or quest doesn't check off an essential walkthrough step.
    if (linked.length && !remainingEntries.length && step.priority !== 'essential') continue;

    remainingEntries.sort((a, b) => Number(active(b)) - Number(active(a)));
    const hasActiveJournalQuest = remainingEntries.some(active);
    const hasMissableEntry = remainingEntries.some((entry) => entry.missable);
    const { fit, bonus, label } = evaluateLevelFit(step, sync?.partyLevel);
    const score = PRIORITY_BONUS[step.priority] + bonus - step.order * 0.15 +
      (hasActiveJournalQuest ? 36 : 0) + (hasMissableEntry ? 24 : 0);

    // The snapshot retains positive matches, never proof that an ability is absent.
    const requirements = sync
      ? [...new Set(remainingEntries.flatMap((entry) => entry.requirements))]
          .filter((req) => PARTY_CHECKABLE_REQS.has(req))
      : [];
    candidates.push({
      step, score, levelFit: fit, levelBadgeText: label,
      hasActiveJournalQuest, hasMissableEntry, remainingEntries,
      confirmedRequirements: requirements.filter((req) => observed.has(req)),
      unconfirmedRequirements: requirements.filter((req) => !observed.has(req)),
    });
  }

  // Without a known level, follow the guide rather than jumping to late-game bosses.
  candidates.sort((a, b) => sync?.partyLevel === undefined
    ? a.step.order - b.step.order
    : b.score - a.score || a.step.order - b.step.order);
  return candidates.slice(0, limit);
}

const CATEGORY_RANK: Record<GrimoireEntry['category'], number> = {
  quest: 0, 'unique-item': 1, skill: 2, collectable: 3, secret: 4, achievement: 5,
};

export function computeMissablesRadar(
  act: ActId,
  profile: SaveProfile,
  actEntries: readonly GrimoireEntry[],
  actCutoffs: readonly CutoffMetadata[],
): MissablesRadarSummary {
  const active = activeQuestPredicate(act, profile);
  const remaining = actEntries.filter((entry) => isRemaining(entry, act, profile));
  const missables = remaining.filter((entry) => entry.missable);
  const cutoff = actCutoffs
    .filter((item) => item.act === act && missables.some((entry) => entry.cutoff === item.id))
    .sort((a, b) => a.order - b.order)[0] ?? null;
  const urgent = missables
    .filter((entry) => !cutoff || entry.cutoff === cutoff.id)
    .sort((a, b) => CATEGORY_RANK[a.category] - CATEGORY_RANK[b.category] ||
      a.title.localeCompare(b.title));

  return {
    cutoff,
    activeMissables: urgent.filter(active),
    otherMissables: urgent.filter((entry) => !active(entry)),
    otherActiveQuests: remaining.filter((entry) => active(entry) && !urgent.includes(entry)),
    remainingMainQuests: remaining.filter((entry) =>
      entry.category === 'quest' && entry.subCategory === 'Main Quest'),
    totalRemainingMissablesInAct: missables.length,
  };
}

/** Count the whole guide independently of the ranked shortlist and its linked entries. */
export function countRemainingEssentials(steps: readonly TacticianStep[], profile: SaveProfile) {
  return steps.filter((step) =>
    step.priority === 'essential' && !profile.tacticianProgress[step.id]).length;
}
