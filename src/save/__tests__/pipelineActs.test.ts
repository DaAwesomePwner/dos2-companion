import { expect, it } from 'vitest';
import { ALL_CUTOFFS, ENTRIES_BY_ID, getEntriesByAct } from '../../data';
import { ACHIEVEMENT_IDS } from '../../data/catalog';
import { TACTICIAN_STEPS } from '../../data/tactician';
import { computeMissablesRadar, computeNextUpRecommendations, getActSync } from '../../state/advisorSelectors';
import {
  getActiveProfile, setEntryNoteInState, setEntryStatusInState, updateProfileInState,
} from '../../state/profileStore';
import { eligibleSteps } from '../sync/selection';
import { node } from './fixtures/binary';
import { buildSave, defaultGlobals, journal, quest } from './fixtures/save';
import { exportGrimoireStateJson, memoryProfiles, reviewSave } from './localSave';

const cases = [
  ['act1', 'FJ_FortJoy', 20_000, 4, 'TUT_ShipMurder', 'q-a1-troubled-waters', 'FTJ_Teleporter', 'q-a1-the-teleporter'],
  ['act2', 'RC_Main', 479_000, 11, 'RC_DW_Meistr', 'q-a2-powerful-awakening', 'RC_DF_PolyLovers', 'q-a2-treated-like-cattle'],
  ['act3', 'CoS_Main', 3_559_000, 17, 'CoS_Invaders', 'q-a3-invaders', 'CoS_Academy', 'q-a3-the-academy'],
  ['act4', 'ARX_Main', 6_893_000, 19, 'ARX_Harbour', 'q-a4-the-kraken', 'ARX_Main', 'q-a4-the-hammer-falls'],
] as const;

const skipped = 'sk-a1-bless';
const achievement = 'ach-a1-convincing';
const gloves = 'u-a1-gloves-of-teleportation';
const guideStep = 'ts-a1-merryweather-deck-voidwoken';

it.each(cases)('reviews %s, saves selected changes and supports undo after reload',
  async (act, Level, xp, level, closedKey, done, openKey, active) => {
    const { store, reload } = memoryProfiles();
    const browsing = act === 'act1' ? 'act2' : 'act1';
    expect(ACHIEVEMENT_IDS.has(achievement)).toBe(true);
    store.edit((s) => updateProfileInState(s, s.activeProfileId, { currentAct: browsing }));
    store.edit((s) => setEntryStatusInState(s, skipped, 'skipped'));
    store.edit((s) => setEntryStatusInState(s, achievement, 'done', true));
    store.edit((s) => setEntryNoteInState(s, done, 'Keep this note'));
    const before = store.getSnapshot().state;

    const globals = defaultGlobals(xp);
    globals[1] = journal(
      quest(closedKey, { QuestClosed: true, Archived: false, ObjectiveID: 'COMPLETION' }),
      quest(openKey, { QuestClosed: false, Archived: false }),
      quest('FTJ_Escape', { QuestClosed: true, Archived: false }),
      quest('FTJ_Voice', { QuestClosed: true }),
    );
    const bytes = buildSave(globals, node('MetaData', { Level, Difficulty: 3 }));
    const { session, preview, close } = await reviewSave(store, bytes);
    const initial = preview();
    expect(initial.plan.save.partySkills).toContain('Target_Bless');
    expect(initial.plan.activeEntryIds).toEqual([active]);
    expect(initial.entries).toEqual(new Set([done, gloves]));
    expect(initial.plan.newlyCompleted).toHaveLength(2);
    expect(initial.plan.newlyCompleted.every((item) => item.confidence === 'confirmed')).toBe(true);
    expect(initial.plan.inferredCompletions).toMatchObject([
      { entryId: 'q-a1-the-escape', confidence: 'inferred', defaultSelected: false },
    ]);
    expect(initial.plan.unknown).toMatchObject([{ entryId: 'q-a1-the-voices', confidence: 'unknown' }]);
    expect(initial.settings.size).toBe(0);
    expect(initial.plan.profileMetaPatch).toMatchObject({ currentAct: act, difficulty: 'tactician' });
    session.choose(initial, { group: 'entries', id: gloves });
    session.choose(preview(), { group: 'settings', id: 'difficulty' });
    if (act === 'act1') {
      await session.request('steps', preview());
      expect(eligibleSteps(preview()).map((step) => step.id)).toContain(guideStep);
      expect(preview().selectedSteps.size).toBe(0);
      session.choose(preview(), { group: 'selectedSteps', id: guideStep });
    }
    expect(session.apply(initial)).toBeUndefined();
    expect(reload().getSnapshot().state).toEqual(before);
    const selected = preview();
    expect(session.apply(selected)?.ok).toBe(true);
    expect(session.apply(selected)).toBeUndefined();
    close();

    const reopened = reload();
    const { state, issue, canUndo } = reopened.getSnapshot();
    expect(issue).toBeNull();
    expect(canUndo).toBe(true);
    expect(state).toEqual(store.getSnapshot().state);
    const profile = getActiveProfile(state);
    expect(profile.entries).toEqual({ [skipped]: 'skipped', [achievement]: 'done', [done]: 'done' });
    expect(profile.notes).toEqual({ [done]: 'Keep this note' });
    expect(state.accountAchievements).toEqual({ [achievement]: true });
    expect(profile.tacticianProgress).toEqual(act === 'act1' ? { [guideStep]: true } : {});
    expect(profile).toMatchObject({
      currentAct: browsing, difficulty: 'tactician', party: getActiveProfile(before).party,
      saveSync: {
        importedAct: act, activeEntryIds: [active], partyLevel: level, partyXpPercent: 0,
        partyRequirements: ['source', 'scholar', 'bless'],
      },
    });

    const radar = computeMissablesRadar(act, profile, getEntriesByAct(act), ALL_CUTOFFS);
    expect([...radar.activeMissables, ...radar.otherActiveQuests].map((e) => e.id)).toEqual([active]);
    const recommendations = computeNextUpRecommendations(act, profile, TACTICIAN_STEPS, ENTRIES_BY_ID, Infinity);
    expect(recommendations.some((step) => step.hasActiveJournalQuest &&
      step.remainingEntries[0]?.id === active && step.levelFit !== 'uncalibrated')).toBe(true);
    expect(getActSync(browsing, profile)).toBeUndefined();
    const other = computeNextUpRecommendations(browsing, profile, TACTICIAN_STEPS, ENTRIES_BY_ID);
    expect(other.length).toBeGreaterThan(0);
    expect(other.every((step) => !step.hasActiveJournalQuest && step.levelFit === 'uncalibrated')).toBe(true);

    const restored = memoryProfiles();
    const json = exportGrimoireStateJson(state);
    expect(restored.store.importJson(restored.store.getSnapshot().state, json).ok).toBe(true);
    expect(restored.reload().getSnapshot()).toMatchObject({ state, canUndo: false });
    expect(reopened.undoSaveSync(state).ok).toBe(true);
    expect(reload().getSnapshot()).toEqual({ state: before, canUndo: false, unsaved: false, issue: null });
  });

it('rejects a reviewed file after another tab saves without receiving a storage event', async () => {
  const { store, reload } = memoryProfiles();
  store.edit((s) => setEntryNoteInState(s, skipped, 'First edit'));
  const { session, preview, close } = await reviewSave(store, buildSave());
  const second = reload();
  second.edit((s) => setEntryNoteInState(s, skipped, 'Later edit'));
  expect(session.apply(preview())).toBeUndefined();
  expect(store.getSnapshot().issue?.kind).toBe('conflict');
  expect(reload().getSnapshot()).toEqual(second.getSnapshot());
  close();
});
