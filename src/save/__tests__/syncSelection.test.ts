import { expect, it } from 'vitest';
import { ALL_ENTRIES } from '../../data';
import {
  applySaveSyncInState, createInitialState, exportGrimoireStateJson, getActiveProfile,
  importGrimoireStateJson, setEntryNoteInState, setEntryStatusInState,
} from '../../state/profileStore';
import { computeSaveSyncPlan } from '../grimoireMapper';
import { buildPayload, changeChoice, createPreview, eligibleSteps, type Step } from '../sync/selection';
import { journalQuest, makeSyntheticSave } from './mappingFixtures';

const now = '2026-12-11T11:00:00.000Z';

function review() {
  const save = makeSyntheticSave({ quests: [
    journalQuest('FTJ_Escape', { closed: true }),
    journalQuest('FTJ_Elodi', { closed: true, activatedStates: ['Failed'] }),
    journalQuest('FTJ_Teleporter', { archived: true }),
  ] });
  const profile = getActiveProfile(createInitialState());
  profile.entries.previous = 'done';
  profile.tacticianProgress.finished = true;
  return createPreview(computeSaveSyncPlan(save, profile, ALL_ENTRIES), save.fileName);
}

it('only defaults to confirmed, filters unknowns, and keeps observations when settings are declined', () => {
  const preview = review();
  const { plan } = preview;
  const confirmed = plan.newlyCompleted.map((change) => change.entryId);
  expect(confirmed.length).toBeGreaterThan(0);
  const payload = buildPayload(preview, now);
  expect(payload.completedEntryIds).toEqual(confirmed);
  expect(payload.missedEntryIds).toEqual([]);
  expect(payload.meta).toEqual({});
  expect(payload.expectedProfile).toBe(plan.expectedProfile);
  expect(payload.saveSync).toMatchObject({ syncedAt: now, importedAct: 'act2', partyLevel: 15 });
  const inferred = plan.inferredCompletions[0].entryId;
  const miss = plan.newlyMissed[0].entryId;
  const selected = [confirmed[0], inferred, miss, plan.unknown[0].entryId]
    .reduce((p, id) => changeChoice(p, { group: 'entries', id }), preview);
  expect(buildPayload(selected, now)).toMatchObject({
    completedEntryIds: [...confirmed.slice(1), inferred], missedEntryIds: [miss],
  });
});

it('only includes independently selected known settings, with the whole roster as a unit', () => {
  const reviewAct = changeChoice(review(), { group: 'settings', id: 'currentAct' });
  expect(buildPayload(reviewAct, now).meta).toEqual({ currentAct: 'act2' });
  const party = changeChoice(reviewAct, { group: 'settings', id: 'roster' });
  expect(buildPayload(party, now).meta).toEqual({
    currentAct: 'act2', party: ['sebille', 'red-prince'], mainCharacter: 'sebille', loneWolf: false,
  });
  party.plan.profileMetaPatch = { loneWolf: false };
  expect(buildPayload(party, now).meta).toStrictEqual({ loneWolf: false });
});

it('requires step opt-in and clears it permanently when selected completion evidence is removed', () => {
  const preview = review();
  const entry = preview.plan.newlyCompleted[0].entryId;
  const step = (id: string, ...relatedEntryIds: string[]): Step => ({ id, title: id, act: 'act1', relatedEntryIds });
  preview.steps = [
    step('empty'), step('finished', 'previous'), step('partial', entry, 'missing'),
    step('combined', entry, 'previous'), step('existing', 'previous'),
  ];
  expect(eligibleSteps(preview).map((s) => s.id)).toEqual(['combined', 'existing']);
  expect(buildPayload(preview, now).tacticianStepIds).toEqual([]);
  const optIn = changeChoice(preview, { group: 'selectedSteps', id: 'combined' });
  expect(buildPayload(optIn, now).tacticianStepIds).toEqual(['combined']);
  const remove = changeChoice(optIn, { group: 'entries', id: entry });
  expect(buildPayload(remove, now).tacticianStepIds).toEqual([]);
  const restore = changeChoice(remove, { group: 'entries', id: entry });
  expect(buildPayload(restore, now).tacticianStepIds).toEqual([]);
});

it('round-trips reviewed progress and settings without changing notes, skips or Steam flags', () => {
  const skip = 'u-a1-gloves-of-teleportation';
  const arena = 'q-a2-the-driftwood-arena';
  let state = setEntryStatusInState(createInitialState(), skip, 'skipped');
  state = setEntryNoteInState(state, arena, 'Beat blindfolded');
  state.accountAchievements = { manual: true };
  const save = makeSyntheticSave();
  const original = getActiveProfile(state);
  const plan = computeSaveSyncPlan(save, original, ALL_ENTRIES);
  const preview = createPreview(plan, save.fileName);
  const result = applySaveSyncInState(state, buildPayload({
    ...preview, settings: new Set(['roster', 'difficulty']),
  }, now));
  if (!result.ok) throw Error(result.error);
  const restored = importGrimoireStateJson(createInitialState(), exportGrimoireStateJson(result.state));
  if (!restored.ok) throw Error(restored.error);
  expect(getActiveProfile(restored.state)).toMatchObject({
    entries: { [skip]: 'skipped', [arena]: 'done' },
    notes: { [arena]: 'Beat blindfolded' },
    difficulty: 'tactician', mainCharacter: 'sebille', currentAct: original.currentAct,
    saveSync: { importedAct: 'act2', syncedAt: now, partyLevel: 15, fileName: save.fileName },
  });
  expect(restored.state.accountAchievements).toEqual({ manual: true });
});
