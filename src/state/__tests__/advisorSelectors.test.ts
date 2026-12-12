import { describe, expect, it } from 'vitest';
import type { GrimoireEntry } from '../../types/grimoire';
import type { TacticianStep } from '../../types/tactician';
import { ACT2_CUTOFFS } from '../../data/meta';
import { createDefaultProfile } from '../profileStore';
import {
  computeMissablesRadar,
  computeNextUpRecommendations,
} from '../advisorSelectors';

const SAMPLE_ENTRIES: GrimoireEntry[] = [
  {
    id: 'q-a2-treated-like-cattle',
    title: 'Treated Like Cattle',
    subtitle: 'Side Quest',
    act: 'act2',
    region: 'driftwood-fields-west',
    category: 'quest',
    subCategory: 'Side Quest',
    missable: true,
    cutoff: 'leave-reapers-coast',
    requirements: ['pet-pal'],
    hint: 'Help two cursed cows.',
    walkthrough: ['Cure them.'],
    relatedIds: [],
  },
  {
    id: 'q-a2-high-level-boss',
    title: 'Alice Alisceon',
    subtitle: 'Boss Encounter',
    act: 'act2',
    region: 'cloisterwood',
    category: 'quest',
    subCategory: 'Side Quest',
    missable: true,
    cutoff: 'leave-reapers-coast',
    requirements: ['combat'],
    hint: 'Dangerous fiery witch.',
    walkthrough: ['Bless her.'],
    relatedIds: [],
  },
  {
    id: 'q-a2-fane-only',
    title: 'Fane Secret',
    subtitle: 'Origin Quest',
    act: 'act2',
    region: 'blackpits',
    category: 'quest',
    subCategory: 'Origin Quest',
    missable: true,
    cutoff: 'leave-reapers-coast',
    originLock: ['fane'],
    requirements: ['origin-only'],
    hint: 'Fane only.',
    walkthrough: ['Talk as Fane.'],
    relatedIds: [],
  },
];

const SAMPLE_STEPS: TacticianStep[] = [
  {
    id: 'ts-a2-cows',
    act: 'act2',
    order: 1,
    kind: 'route',
    title: 'Cure the Cursed Cows',
    area: 'Driftwood Fields',
    level: { min: 10, max: 11 },
    danger: 'low',
    priority: 'recommended',
    summary: 'Resolve the polymorph quest west of Driftwood.',
    combatTips: [],
    relatedEntryIds: ['q-a2-treated-like-cattle'],
  },
  {
    id: 'ts-a2-alice',
    act: 'act2',
    order: 2,
    kind: 'boss',
    title: 'Defeat the Burning Witch',
    area: 'Cloisterwood',
    level: { min: 15, max: 16 },
    danger: 'deadly',
    priority: 'optional',
    summary: 'High-fire-damage boss near Cloisterwood.',
    combatTips: ['Use Living on the Edge.'],
    relatedEntryIds: ['q-a2-high-level-boss'],
  },
];

describe('advisorSelectors', () => {
  it('ranks active journal quests at/below party level above deadly underleveled bosses and flags unconfirmed requirements', () => {
    const profile = createDefaultProfile({
      currentAct: 'act2',
      mainCharacter: 'sebille',
      party: ['sebille', 'ifan', 'lohse', 'red-prince'],
    });
    profile.saveSync = {
      importedAct: 'act2',
      fileName: 'QuickSave_5.lsv',
      syncedAt: '2026-12-11T17:40:00Z',
      partyLevel: 11,
      partyXpPercent: 40,
      partyRequirements: ['scholar', 'elf'], // Pet Pal was not detected
      activeEntryIds: ['q-a2-treated-like-cattle'],
    };

    const entriesById = new Map(SAMPLE_ENTRIES.map((e) => [e.id, e]));
    const recs = computeNextUpRecommendations('act2', profile, SAMPLE_STEPS, entriesById, 5);

    expect(recs).toHaveLength(2);
    expect(recs[0].step.id).toBe('ts-a2-cows');
    expect(recs[0].hasActiveJournalQuest).toBe(true);
    expect(recs[0].levelFit).toBe('ideal');
    expect(recs[0].unconfirmedRequirements).toContain('pet-pal');

    expect(recs[1].step.id).toBe('ts-a2-alice');
    expect(recs[1].levelFit).toBe('underleveled');
  });

  it('splits remaining achievable missables into active and other entries and excludes unachievable Origin entries', () => {
    const profile = createDefaultProfile({
      currentAct: 'act2',
      mainCharacter: 'sebille',
      party: ['sebille', 'ifan', 'lohse', 'red-prince'],
    });
    profile.saveSync = {
      importedAct: 'act2',
      fileName: 'QuickSave_5.lsv',
      syncedAt: '2026-12-11T17:40:00Z',
      partyLevel: 15,
      partyXpPercent: 56,
      partyRequirements: ['pet-pal'],
      activeEntryIds: ['q-a2-treated-like-cattle'],
    };

    const radar = computeMissablesRadar('act2', profile, SAMPLE_ENTRIES, ACT2_CUTOFFS);
    expect(radar.cutoff?.id).toBe('leave-reapers-coast');
    expect(radar.activeMissables.map((e) => e.id)).toEqual(['q-a2-treated-like-cattle']);
    expect(radar.otherMissables.map((e) => e.id)).toEqual(['q-a2-high-level-boss']);
    // Fane is not in party, so his origin-locked missable is excluded
    expect(radar.totalRemainingMissablesInAct).toBe(2);
  });
});

const entriesById = new Map(SAMPLE_ENTRIES.map((entry) => [entry.id, entry]));
function importedProfile() {
  const profile = createDefaultProfile({ currentAct: 'act1' });
  profile.saveSync = {
    importedAct: 'act2', fileName: 'Slot.lsv', syncedAt: '2026-12-11T17:40:00Z',
    partyLevel: 10, partyXpPercent: 0, partyRequirements: ['pet-pal'],
    activeEntryIds: [SAMPLE_ENTRIES[0].id],
  };
  return profile;
}

it('uses the imported act even after navigation and retains journal evidence without level data', () => {
  const profile = importedProfile();
  const first = () => computeNextUpRecommendations('act2', profile, SAMPLE_STEPS, entriesById)[0];
  expect(first()).toMatchObject({
    levelFit: 'ideal', hasActiveJournalQuest: true,
    confirmedRequirements: ['pet-pal'], unconfirmedRequirements: [],
  });
  delete profile.saveSync!.partyLevel;
  expect(first()).toMatchObject({ levelFit: 'uncalibrated', hasActiveJournalQuest: true });
});

it.each(['manual', 'legacy', 'different act'])('ignores unscoped evidence for %s tracking', (mode) => {
  const profile = importedProfile();
  profile.currentAct = 'act2';
  if (mode === 'manual') delete profile.saveSync;
  else profile.saveSync!.importedAct = mode === 'legacy' ? undefined : 'act1';
  const [first] = computeNextUpRecommendations('act2', profile, [...SAMPLE_STEPS].reverse(), entriesById);
  expect(first).toMatchObject({
    step: { id: SAMPLE_STEPS[0].id }, levelFit: 'uncalibrated', hasActiveJournalQuest: false,
    confirmedRequirements: [], unconfirmedRequirements: [],
  });
  const radar = computeMissablesRadar('act2', profile, SAMPLE_ENTRIES, ACT2_CUTOFFS);
  expect(radar.activeMissables).toEqual([]);
  expect(radar.otherActiveQuests).toEqual([]);
});

it('separates the earliest cutoff from other active quests and filters by status and avatar', () => {
  const profile = importedProfile();
  const early = { ...SAMPLE_ENTRIES[1], cutoff: ACT2_CUTOFFS[0].id };
  const main = { ...early, id: 'main', subCategory: 'Main Quest', missable: false };
  const locked = { ...SAMPLE_ENTRIES[2], originMainOnly: true };
  const entries = [SAMPLE_ENTRIES[0], early, locked, main];
  profile.saveSync!.activeEntryIds.push('main', locked.id);
  const radar = () => computeMissablesRadar('act2', profile, entries, [...ACT2_CUTOFFS].reverse());
  expect(radar()).toMatchObject({
    cutoff: ACT2_CUTOFFS[0], totalRemainingMissablesInAct: 2, otherMissables: [early],
    activeMissables: [], otherActiveQuests: [SAMPLE_ENTRIES[0], main], remainingMainQuests: [main],
  });
  profile.entries[early.id] = 'skipped';
  profile.entries.main = 'done';
  expect(radar().activeMissables).toEqual([SAMPLE_ENTRIES[0]]);
  expect(radar().otherActiveQuests).toEqual([]);
  profile.entries[SAMPLE_ENTRIES[0].id] = 'missed';
  expect(radar().totalRemainingMissablesInAct).toBe(0);
});
