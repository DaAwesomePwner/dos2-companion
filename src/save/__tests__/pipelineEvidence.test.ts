import { expect, it } from 'vitest';
import { getActiveProfile, updateProfileInState } from '../../state/profile/profiles';
import { parseLsf } from '../lsf';
import { extractQuests } from '../parser/progress';
import { buildArchive, buildLsf, node, type Tree } from './fixtures/binary';
import { buildSave, characters, defaultGlobals, journal, quest } from './fixtures/save';
import { memoryProfiles, reviewSave } from './localSave';

const closed = { QuestClosed: true, Archived: false };
const completed = { ...closed, ObjectiveID: 'COMPLETION' };
const arx = node('MetaData', { Level: 'ARX_Main' });

it('credits only the first Devourer piece and leaves both Windego matches uncertain in Arx', async () => {
  const { store, reload } = memoryProfiles();
  const bytes = buildSave([characters(), journal(
    quest('DevourerArmour', completed, 'DEV01_FoundArmourPiece1'),
    quest('ARX_Windego', completed),
  )], arx);
  const { session, preview, close } = await reviewSave(store, bytes);
  expect(preview().entries).toEqual(new Set(['q-a1-a-hunger-from-beyond']));
  expect(preview().plan.unknown.map((e) => e.entryId).sort()).toEqual([
    'q-a2-a-hunger-from-beyond', 'q-a3-a-hunger-from-beyond-act3', 'q-a4-a-hunger-from-beyond',
    'q-a4-mercy-is-power', 'q-a4-the-missing-prisoners',
  ]);
  expect(preview().plan.inferredCompletions).toEqual([]);
  expect(preview().plan.newlyMissed).toEqual([]);
  expect(session.apply(preview())?.ok).toBe(true);
  expect(getActiveProfile(reload().getSnapshot().state).entries).toEqual({ 'q-a1-a-hunger-from-beyond': 'done' });
  close();
});

it('requires explicit choices for past failure and inferred closure, leaving current failure alone', async () => {
  const { store, reload } = memoryProfiles();
  const bytes = buildSave([characters(), journal(
    quest('FTJ_Elodi', closed, 'Failed'),
    quest('FTJ_Escape', closed),
    quest('RC_DF_PolyLovers', { ...closed, ObjectiveID: 'FAILED' }),
    quest('RC_DW_Meistr', { ...closed, ObjectiveID: 'INCOMPLETE' }),
  )]);
  const { session, preview, close } = await reviewSave(store, bytes);
  expect(preview().entries.size).toBe(0);
  expect(preview().plan.newlyMissed).toMatchObject([
    { entryId: 'q-a1-the-shakedown', confidence: 'inferred', defaultSelected: false },
  ]);
  expect(preview().plan.unknown.map((e) => e.entryId).sort()).toEqual([
    'q-a2-powerful-awakening', 'q-a2-treated-like-cattle',
  ]);
  session.choose(preview(), { group: 'entries', id: 'q-a1-the-shakedown' });
  session.choose(preview(), { group: 'entries', id: 'q-a1-the-escape' });
  session.choose(preview(), { group: 'settings', id: 'currentAct' });
  expect(session.apply(preview())?.ok).toBe(true);
  const profile = getActiveProfile(reload().getSnapshot().state);
  expect(profile.entries).toEqual({ 'q-a1-the-shakedown': 'missed', 'q-a1-the-escape': 'done' });
  expect(profile.currentAct).toBe('act2');
  close();
});

it.each(['COMPLETION', 'FAILED'])('leaves conflicting duplicates uncertain with %s first', async (first) => {
  const second = first === 'COMPLETION' ? 'FAILED' : 'COMPLETION';
  const bytes = buildSave([characters(), journal(
    quest('FTJ_Escape', { ...closed, ObjectiveID: first }),
    quest('FTJ_Escape', { ...closed, ObjectiveID: second }),
  )]);
  const { session, preview, close } = await reviewSave(memoryProfiles().store, bytes);
  expect(session.getSnapshot().error).toBeUndefined();
  expect(preview().entries.size).toBe(0);
  expect(preview().plan.unknown).toMatchObject([{ entryId: 'q-a1-the-escape' }]);
  expect(preview().plan.inferredCompletions).toEqual([]);
  expect(preview().plan.newlyMissed).toEqual([]);
  close();
});

it('sorts journal IDs while retaining each duplicate’s own evidence in source order', async () => {
  const bytes = buildSave([characters(), journal(
    quest('FTJ_Escape', { ...closed, Parent: 'First', ObjectiveID: 'A' }, 'Started'),
    quest('FTJ_Elodi', completed),
    quest('FTJ_Escape', { QuestClosed: false, Archived: true, Parent: 'Second', ObjectiveID: 'B' }, 'Failed'),
  )]);
  const { preview, close } = await reviewSave(memoryProfiles().store, bytes);
  expect(preview().plan.save.quests).toMatchObject([
    { id: 'FTJ_Elodi' },
    { id: 'FTJ_Escape', closed: true, archived: false, parentId: 'First', objectiveId: 'A', activatedStates: ['Started'] },
    { id: 'FTJ_Escape', closed: false, archived: true, parentId: 'Second', objectiveId: 'B', activatedStates: ['Failed'] },
  ]);
  close();
});

it('counts every repeated record toward the journal limit', async () => {
  const doc = await parseLsf(buildLsf([journal(quest('FTJ_Escape', completed))]));
  const list = doc.nodes.find((n) => n.name === 'AcceptedQuests')!;
  // Reuse one decoded record to avoid encoding a huge archive for a boundary check.
  const record = list.children[0];
  list.children = Array(20_000).fill(record);
  expect(extractQuests(doc)).toHaveLength(20_000);
  list.children.push(record);
  expect(() => extractQuests(doc)).toThrow(/Too many journal quests/);
});

it('allows a record-only sync from an empty journal but rejects an absent journal', async () => {
  const { store, reload } = memoryProfiles();
  const { session, preview, close } = await reviewSave(store, buildSave([characters(), journal()], arx));
  expect(preview().plan.save.coverage.journal).toBe('empty');
  expect(preview().plan.newlyMissed).toEqual([]);
  expect(preview().entries.size).toBe(0);
  expect(session.apply(preview())?.ok).toBe(true);
  const saved = reload().getSnapshot();
  expect(getActiveProfile(saved.state)).toMatchObject({
    entries: {}, saveSync: { importedAct: 'act4', activeEntryIds: [] },
  });
  await session.request({ kind: 'drop', file: new File([buildSave([characters()])], 'Absent.lsv') });
  expect(session.getSnapshot().preview).toBeUndefined();
  expect(session.getSnapshot().error).toMatch(/journal/i);
  expect(reload().getSnapshot()).toEqual(saved);
  close();
});

function member(origin: string, avatar: boolean) {
  return node('Character', {}, node('Stats', { InParty: true, Experience: 8_000 }),
    node('PlayerData', {}, node('PlayerCustomData', { OriginName: origin })),
    node('Tags', {}, ...(avatar ? [node('Tag', { Object: 'AVATAR' })] : [])));
}

function party(...members: Tree[]) {
  return node('Characters', {}, node('CharacterFactory', {}, node('Characters', {}, ...members)));
}

it.each([
  ['incomplete metadata', characters()],
  ['two avatars', party(member('Fane', true), member('Lohse', true))],
  ['duplicate custom origins', party(member('Custom', true), member('Custom', false))],
] as const)('preserves the original roster for %s', async (_, roster) => {
  const { store, reload } = memoryProfiles();
  const before = getActiveProfile(store.getSnapshot().state);
  const { session, preview, close } = await reviewSave(store, buildSave([roster, journal()]));
  expect(preview().plan.profileMetaPatch).toEqual({ currentAct: 'act2', difficulty: 'tactician' });
  expect(session.apply(preview())?.ok).toBe(true);
  expect(getActiveProfile(reload().getSnapshot().state)).toMatchObject({
    mainCharacter: before.mainCharacter, party: before.party, loneWolf: before.loneWolf,
  });
  close();
});

it.each(['empty', 'unavailable', 'partial'])('handles %s Gift Bag coverage without removing known bags', async (coverage) => {
  const { store, reload } = memoryProfiles();
  store.edit((s) => updateProfileInState(s, s.activeProfileId, { giftBagsEnabled: true, enabledGiftBags: ['nine-lives'] }));
  const mods = coverage === 'partial'
    ? [node('Mod', { Folder: 'Animal_Empathy' }), node('Mod', { Name: 'Summoning overhaul' })] : [];
  const meta = node('MetaData', {}, ...(coverage === 'unavailable'
    ? [] : [node('ModuleSettings', {}, node('Mods', {}, ...mods))]));
  const roster = party(member('Sebille', true), member('Custom', false));
  const { session, preview, close } = await reviewSave(store, buildSave([roster, journal()], meta));
  const { save, profileMetaPatch } = preview().plan;
  expect(save.coverage.giftBags).toBe(coverage);
  expect(preview().settings.size).toBe(0);
  expect(profileMetaPatch.party).toEqual(['sebille', 'custom']);
  session.choose(preview(), { group: 'settings', id: 'roster' });
  if (coverage === 'partial') {
    expect(profileMetaPatch.enabledGiftBags).toEqual(['nine-lives', 'animal-empathy']);
    session.choose(preview(), { group: 'settings', id: 'giftBags' });
  } else {
    expect(profileMetaPatch).not.toHaveProperty('enabledGiftBags');
    expect(profileMetaPatch).not.toHaveProperty('giftBagsEnabled');
  }
  expect(session.apply(preview())?.ok).toBe(true);
  expect(getActiveProfile(reload().getSnapshot().state)).toMatchObject({
    mainCharacter: 'sebille', party: ['sebille', 'custom'], giftBagsEnabled: true,
    enabledGiftBags: coverage === 'partial' ? ['nine-lives', 'animal-empathy'] : ['nine-lives'],
    saveSync: { partyRequirements: coverage === 'partial' ? ['pet-pal'] : [] },
  });
  close();
});

it('reads zlib archive method 1 and rejects an extended v2 document inside a valid package', async () => {
  const globals = buildLsf(defaultGlobals(), { version: 2 });
  const compressed = new Blob([globals]).stream().pipeThrough(new CompressionStream('deflate'));
  const bytes = new Uint8Array(await new Response(compressed).arrayBuffer());
  const archive = (extended: boolean) => buildArchive([
    { name: 'meta.lsf', bytes: buildLsf([node('MetaData', { Level: 'RC_Main' })], { version: 2, extended }) },
    { name: 'globals.lsf', bytes, method: 1, decodedSize: globals.length },
  ]);
  const { store } = memoryProfiles();
  const { session, preview, close } = await reviewSave(store, archive(false));
  const previous = preview();
  expect(previous.entries).toEqual(new Set(['sk-a1-bless', 'u-a1-gloves-of-teleportation']));
  await session.request({ kind: 'drop', file: new File([archive(true)], 'Invalid.lsv') });
  expect(session.getSnapshot().error).toMatch(/LSF metadata format/);
  expect(session.getSnapshot().preview).toBeUndefined();
  expect(session.apply(previous)).toBeUndefined();
  expect(store.getSnapshot().canUndo).toBe(false);
  close();
});
