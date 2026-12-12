import { buildArchive, buildLsf, literal, node, type Attrs, type Tree } from './binary';

export function characters(stats: Attrs = { InParty: true, Experience: 0 }, ...extra: Tree[]) {
  return node('Characters', {}, node('CharacterFactory', {}, node('Characters', {},
    node('Character', {}, node('Stats', stats), ...extra))));
}

export function journal(...quests: Tree[]) {
  return node('Journal', {}, node('Quests', {},
    ...(quests.length ? [node('AcceptedQuests', {}, ...quests)] : [])));
}

export function quest(id: string, flags: Attrs, ...states: string[]) {
  return node('AcceptedQuest', { MapKey: id }, node('MapValue', {},
    node('Quest', flags, ...states.map((Status) => node('ActivatedState', { Status })))));
}

export function defaultGlobals(experience = 2_236_300) {
  return [
    characters({ InParty: true, Experience: experience, MaxMpOverride: 3 },
      node('PlayerData', {}, node('PlayerCustomData', { OriginName: 'Sebille', Name: 'Synthetic' })),
      node('Tags', {}, node('Tag', { Object: 'AVATAR' }), node('Tag', { Object: 'SCHOLAR' })),
      node('SkillManager', {}, node('Skills', { MapKey: 'Target_Bless', IsLearned: true }))),
    journal(quest('FTJ_Escape', { QuestClosed: true, Archived: false }),
      quest('RC_DF_PolyLovers', { QuestClosed: false, Archived: false }, 'HasPotion')),
    node('PartyManager', {}, node('Party', {}, node('Players', {}, node('Player', { Handle: 42n })))),
    node('Items', {}, node('ItemFactory', {}, node('Items', {},
      node('Item', { Stats: 'ARM_UNIQUE_TeleportationGloves', owner: 42n })))),
  ];
}

/** Browser tests can pass buildSave() directly to new File([buffer], 'test.lsv'). */
export function buildSave(
  globals = defaultGlobals(),
  meta = node('MetaData', { Level: 'RC_Main', Difficulty: 3, Modded: false }),
) {
  const bytes = buildLsf(globals, { extended: true, compress: true });
  return buildArchive([
    { name: 'meta.lsf', bytes: buildLsf([meta]) },
    { name: 'globals.lsf', bytes: literal(bytes), method: 2, decodedSize: bytes.length },
  ]);
}
