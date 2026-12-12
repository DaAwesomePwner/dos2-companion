import type { SaveSyncApplyPayload } from '../../state/profileStore';
import type { TacticianStep } from '../../types/tactician';
import { buildSaveSyncMetadata, type SaveProfilePatch, type SaveSyncPlan } from '../grimoireMapper';

export type Step = Pick<TacticianStep, 'id' | 'act' | 'title' | 'relatedEntryIds'>;
export type Setting = 'currentAct' | 'difficulty' | 'roster' | 'giftBags';
export interface Preview {
  plan: SaveSyncPlan;
  source: string;
  entries: ReadonlySet<string>;
  settings: ReadonlySet<Setting>;
  steps?: readonly Step[];
  selectedSteps: ReadonlySet<string>;
}

export function createPreview(plan: SaveSyncPlan, source: string): Preview {
  return {
    plan, source,
    entries: new Set(plan.newlyCompleted.map((change) => change.entryId)),
    settings: new Set(),
    selectedSteps: new Set(),
  };
}

function completedIds({ entries, plan }: Preview) {
  return [...plan.newlyCompleted, ...plan.inferredCompletions]
    .map((change) => change.entryId).filter((id) => entries.has(id));
}

export function eligibleSteps(preview: Preview) {
  const profile = preview.plan.expectedProfile;
  const done = new Set(completedIds(preview));
  return (preview.steps ?? []).filter((step) =>
    !profile.tacticianProgress[step.id] && step.relatedEntryIds.length > 0 &&
    step.relatedEntryIds.every((id) => done.has(id) || profile.entries[id] === 'done'));
}

export type Choice = { group: 'entries' | 'selectedSteps'; id: string } |
  { group: 'settings'; id: Setting };

function toggle<T>(selected: ReadonlySet<T>, id: T) {
  const next = new Set(selected);
  if (!next.delete(id)) next.add(id);
  return next;
}

export function changeChoice(preview: Preview, choice: Choice): Preview {
  const { group, id } = choice;
  if (group === 'settings') return { ...preview, settings: toggle(preview.settings, id) };
  if (group === 'selectedSteps') {
    return { ...preview, selectedSteps: toggle(preview.selectedSteps, id) };
  }
  // Re-selecting an entry must never silently re-select a previously invalidated step.
  const next = { ...preview, entries: toggle(preview.entries, id) };
  return { ...next, selectedSteps: new Set(selectedStepIds(next)) };
}

function selectedStepIds(preview: Preview) {
  return eligibleSteps(preview).map((step) => step.id).filter((id) => preview.selectedSteps.has(id));
}

const settingGroups: Record<Setting, (keyof SaveProfilePatch)[]> = {
  currentAct: ['currentAct'],
  difficulty: ['difficulty'],
  roster: ['party', 'mainCharacter', 'loneWolf'],
  giftBags: ['giftBagsEnabled', 'enabledGiftBags'],
};

export function buildPayload(preview: Preview, syncedAt: string): SaveSyncApplyPayload {
  const { plan, entries, settings } = preview;
  const fields = [...settings].flatMap((group) => settingGroups[group]);
  const meta = Object.fromEntries(fields.filter((field) => plan.profileMetaPatch[field] !== undefined)
    .map((field) => [field, plan.profileMetaPatch[field]]));
  return {
    profileId: plan.profileId,
    expectedProfile: plan.expectedProfile,
    completedEntryIds: completedIds(preview),
    missedEntryIds: plan.newlyMissed.map((change) => change.entryId).filter((id) => entries.has(id)),
    tacticianStepIds: selectedStepIds(preview),
    meta,
    saveSync: buildSaveSyncMetadata(plan, syncedAt),
  };
}
