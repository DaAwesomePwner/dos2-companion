import { describe, expect, it } from 'vitest';
import { parseDos2SaveBuffer } from '../extractSaveData';
import { buildArchive, buildLsf, node, u32, type Attrs } from './fixtures/binary';
import { buildSave, characters, defaultGlobals, journal, quest } from './fixtures/save';

const parse = (...args: Parameters<typeof buildSave>) => parseDos2SaveBuffer(buildSave(...args), 'test.lsv');

describe('DOS2 local save extraction', () => {
  it('reads a generated v13 archive with compact and extended, compressed LSF files', async () => {
    const save = await parse();
    expect(save).toMatchObject({
      fileName: 'test.lsv', currentLevel: 'RC_Main', currentAct: 'act2', difficulty: 'tactician',
      isModded: false, mainCharacter: 'sebille', partyLevel: 15, partyXpPercent: 56,
      partyTags: ['AVATAR', 'SCHOLAR'], partySkills: ['Target_Bless'],
      partyRequirements: ['source', 'scholar', 'bless'],
      quests: [
        { id: 'FTJ_Escape', closed: true, archived: false },
        { id: 'RC_DF_PolyLovers', closed: false, activatedStates: ['HasPotion'] },
      ],
      ownedItemStats: ['ARM_UNIQUE_TeleportationGloves'],
      coverage: {
        journal: 'populated', inventory: 'direct', partyOrigins: true, skills: true, tags: true,
      },
    });
  });

  it('distinguishes a new game and explicit zero values from unknown settings', async () => {
    const save = await parse([characters(), journal()], node('MetaData', { Difficulty: 0, Modded: 0 },
      node('ModuleSettings', {}, node('Mods'))));
    expect(save).toMatchObject({
      difficulty: 'story', isModded: false, currentAct: null, currentLevel: null,
      mainCharacter: null, partyLevel: 1, partyXpPercent: 0, quests: [], loneWolf: null,
      coverage: { journal: 'empty', giftBags: 'empty', inventory: 'unavailable', partyOrigins: false },
    });
    for (const attrs of [{}, { Difficulty: 89, Level: 'Unknown', Modded: 'false' }] as Attrs[]) {
      expect(await parse([characters(), journal()], node('MetaData', attrs))).toMatchObject({
        difficulty: null, isModded: null, currentAct: null, coverage: { giftBags: 'unavailable' },
      });
    }
  });

  it('only reports learned skills and recognized modules, and preserves unknown flags', async () => {
    const save = await parse([
      characters({ InParty: true, Experience: 5 },
        node('SkillManager', {}, node('Skills', { MapKey: 'A', IsLearned: false }),
          node('Skills', { MapKey: 'B' }), node('Skills', { MapKey: 'C', IsLearned: true })),
        node('PlayerUpgrade', {}, node('Talents', { Object: 0 }), node('Talents', { Object: 1 << 28 }))),
      journal(quest('Q', {}, 'Started')),
    ], node('MetaData', {}, node('ModuleSettings', {}, node('Mods', {},
      node('Mod', { Name: 'Summoning overhaul' }), node('Mod', { Folder: 'Animal_Empathy' })))));
    expect(save).toMatchObject({
      partySkills: ['C'], enabledGiftBags: ['animal-empathy'], loneWolf: true,
      quests: [{ closed: null, archived: null, activatedStates: ['Started'] }],
      coverage: { skills: false, giftBags: 'partial' },
    });
  });

  it('excludes world containers, old owners, sentinel handles, and non-party items', async () => {
    const globals = defaultGlobals();
    globals[2].children[0].children[0].children.push(node('Player', { Handle: 0n }));
    globals[3].children[0].children[0].children.push(
      node('Item', { Stats: 'old', OriginalOwnerCharacter: 42n, owner: 37n }),
      node('Item', { Stats: 'sold', OriginalOwnerCharacter: 42n }),
      node('Item', { Stats: 'container', Parent: 22n, Level: '' }),
      node('Item', { Stats: 'none', owner: 0n }),
      node('Item', { Stats: 'scratch', owner: u32(42, 0) }),
    );
    expect((await parse(globals)).ownedItemStats).toEqual(['ARM_UNIQUE_TeleportationGloves', 'scratch']);
  });

  it('requires both save documents and the actual metadata region', async () => {
    const buffer = buildArchive([{ name: 'meta.lsf', bytes: buildLsf([node('MetaData')]) }]);
    await expect(parseDos2SaveBuffer(buffer, 'test')).rejects.toThrow(/globals.lsf/);
    await expect(parse(undefined, node('Other'))).rejects.toThrow(/MetaData/);
  });

  it.each([
    [journal()], [node('Characters'), journal()], [characters({ InParty: false }), journal()],
    [characters({ InParty: 'false', Experience: 0 }), journal()],
    [characters({ InParty: true }), journal()], [characters({ InParty: true, Experience: -1 }), journal()],
  ])('rejects missing or unreadable party data %#', async (...roots) => {
    await expect(parse(roots)).rejects.toThrow(/characters|party/i);
  });

  it.each([
    [], [node('Journal')], [node('Journal', {}, node('Quests', {}, node('Unknown')))],
    [journal(node('Bad'))], [journal(node('Map', { MapKey: 'Q' }))], [journal(quest('Q', {}))],
    [journal(quest('Q', { Archived: 'false' }))], [journal(quest('Q', { QuestClosed: false }, ''))],
    [journal(quest(' ', { Archived: true }))],
  ])('rejects missing or unreadable journal data %#', async (...roots) => {
    await expect(parse([characters(), ...roots])).rejects.toThrow(/journal/i);
  });
});
