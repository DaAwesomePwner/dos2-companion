import { expect, it } from 'vitest';
import { parseDos2SaveBuffer } from '../extractSaveData';
import { parseLsf } from '../lsf';
import { extractQuests } from '../parser/progress';
import { buildLsf, node, type Attrs, type Tree } from './fixtures/binary';
import { buildSave, journal, quest } from './fixtures/save';

const completed = { QuestClosed: true, Archived: false, ObjectiveID: 'COMPLETION' };

function member(OriginalTemplate?: string, InParty = true) {
  return node('Character', {}, node('Stats', { InParty, Experience: 0 }),
    node('PlayerData', OriginalTemplate === undefined ? {} : { OriginalTemplate }));
}

function roster(...members: Tree[]) {
  return node('Characters', {}, node('CharacterFactory', {}, node('Characters', {}, ...members)));
}

const party = roster(member('A'), member('B'), member('Former', false));

function journals(...lists: Tree[]) {
  return node('Journal', {}, node('Quests', {}, ...lists));
}

function list(Character: string, ...records: Tree[]) {
  return node('Quests', { Character }, ...records);
}

function copy(Character: string, flags: Attrs = completed, ...states: string[]) {
  return quest('Shared', { Character, ...flags }, ...states);
}

function parse(root: Tree, characters = party) {
  return parseDos2SaveBuffer(buildSave([characters, root]), 'synthetic.lsv');
}

it('uses current party journals and keeps quests seen by just one member', async () => {
  const lists = [
    list('', copy('', { QuestClosed: false }), quest('Placeholder', { Character: '', ...completed })),
    list('Former', copy('Former', { Archived: true }), quest('Old', { Character: 'Former', ...completed })),
    list('A', copy('A', completed, 'Start', 'End')),
    list('B', copy('B', completed, 'End', 'Start'), quest('Solo', { Character: 'B', ...completed })),
  ];
  const { quests } = await parse(journals(...lists));
  expect(quests).toEqual([
    { id: 'Shared', closed: true, archived: false, objectiveId: 'COMPLETION', parentId: '',
      activatedStates: ['End', 'Start'] },
    { id: 'Solo', closed: true, archived: false, objectiveId: 'COMPLETION', parentId: '',
      activatedStates: [] },
  ]);
  expect((await parse(journals(...lists.reverse()))).quests).toEqual(quests);
});

it('preserves the complete observed history, including possible failure', async () => {
  const short = list('A', copy('A', completed, 'Started'));
  const long = list('B', copy('B', completed, 'Started', 'Failed', 'Started'));
  for (const root of [journals(short, long), journals(long, short)]) {
    expect((await parse(root)).quests).toMatchObject([{ activatedStates: ['Failed', 'Started'] }]);
  }
});

it.each([
  { QuestClosed: false }, { Archived: true }, { ObjectiveID: 'FAILED' }, { Parent: 'Other' },
] as Attrs[])('leaves disagreement on %o visible to the mapper', async (change) => {
  const root = journals(list('A', copy('A')), list('B', copy('B', { ...completed, ...change })));
  expect((await parse(root)).quests).toHaveLength(2);
});

it('does not combine divergent histories or take a majority vote', async () => {
  const root = journals(list('A', copy('A', completed, 'Started', 'Success')),
    list('B', copy('B', completed, 'Started', 'Failed')),
    list('C', copy('C', completed, 'Started', 'Success')));
  const { quests } = await parse(root, roster(member('A'), member('B'), member('C')));
  expect(quests.map(q => q.activatedStates)).toEqual([
    ['Started', 'Success'], ['Started', 'Failed'], ['Started', 'Success'],
  ]);
});

it('keeps ambiguous repeats from a single owner or an anonymous journal', async () => {
  const repeated = journals(list('A', copy('A')), list('A', copy('A')), list('B', copy('B')));
  expect((await parse(repeated)).quests).toHaveLength(3);
  const anonymous = journal(quest('Shared', completed), quest('Shared', completed));
  expect((await parse(anonymous)).quests).toHaveLength(2);
});

it('does not guess when party identities are missing, repeated or unmatched', async () => {
  const root = journals(list('A', copy('A')), list('Former', copy('Former')));
  for (const members of [roster(member()), roster(member('A'), member()),
    roster(member('A'), member('A')), roster(member('B'))]) {
    expect(await parse(root, members)).toMatchObject({ quests: [], coverage: { journal: 'empty' } });
  }
});

it('does not credit contradictory owners or unscoped records in a scoped journal', async () => {
  const root = journals(list('A', copy('B')), list('B', copy('B')),
    node('AcceptedQuests', {}, quest('Anonymous', completed)));
  expect((await parse(root)).quests).toEqual([]);
});

it('accepts a single explicit owner and empty party lists without attributing blank copies', async () => {
  const root = journals(list('A'), list('B', quest('Solo', completed)),
    node('Quests', {}, copy('A')), list('', copy('')), list('Former', copy('Former')));
  expect((await parse(root)).quests.map(q => q.id)).toEqual(['Shared', 'Solo']);
});

it('validates discarded entries and counts them against the raw journal limit', async () => {
  await expect(parse(journals(list('Former', copy('Former', { Archived: 'no' })))))
    .rejects.toThrow(/journal quest flags/);
  const doc = await parseLsf(buildLsf([journals(list('', copy('')))]));
  const placeholder = doc.findRegion('Journal')!.children[0].children[0];
  placeholder.children = Array(20_001).fill(placeholder.children[0]);
  expect(() => extractQuests(doc)).toThrow(/Too many journal quests/);
});
