import type { OriginCharacter, RequirementTag } from '../../types/grimoire';
import type { LsfDocument, LsfNode } from '../lsf';
import type { ParsedPartyMember } from '../extractSaveData';
import { child, flag, text } from './fields';

/**
 * Cumulative XP thresholds for DOS2: Definitive Edition (Levels 1–22).
 */
export const DOS2_LEVEL_XP_THRESHOLDS: readonly number[] = [
  0, // Level 1
  2_000, // Level 2
  8_000, // Level 3
  20_000, // Level 4
  40_000, // Level 5
  70_000, // Level 6
  112_000, // Level 7
  168_000, // Level 8
  240_000, // Level 9
  340_000, // Level 10
  479_000, // Level 11
  672_000, // Level 12
  941_000, // Level 13
  1_315_000, // Level 14
  1_834_000, // Level 15
  2_556_000, // Level 16
  3_559_000, // Level 17
  4_954_000, // Level 18
  6_893_000, // Level 19
  9_588_000, // Level 20
  13_334_000, // Level 21
  18_541_000, // Level 22
];

export function experienceToLevel(xp: number): { level: number; xpPercentToNext: number } {
  if (!Number.isSafeInteger(xp) || xp < 0) throw new Error('Invalid party experience.');
  let level = 1;
  for (let i = 1; i < DOS2_LEVEL_XP_THRESHOLDS.length; i++) {
    if (xp >= DOS2_LEVEL_XP_THRESHOLDS[i]) {
      level = i + 1;
    } else {
      break;
    }
  }

  const currentFloor = DOS2_LEVEL_XP_THRESHOLDS[level - 1] ?? 0;
  const nextFloor = DOS2_LEVEL_XP_THRESHOLDS[level];
  if (nextFloor === undefined || nextFloor <= currentFloor) {
    return { level, xpPercentToNext: 100 };
  }
  const pct = Math.max(
    0,
    Math.min(99, Math.round(((xp - currentFloor) / (nextFloor - currentFloor)) * 100)),
  );
  return { level, xpPercentToNext: pct };
}

const ORIGIN_MAP: Record<string, OriginCharacter> = {
  fane: 'fane',
  lohse: 'lohse',
  sebille: 'sebille',
  redprince: 'red-prince',
  'the red prince': 'red-prince',
  ifan: 'ifan',
  'ifan ben-mezd': 'ifan',
  beast: 'beast',
  custom: 'custom',
};

const TAG_TO_REQUIREMENT: Record<string, RequirementTag> = {
  SCHOLAR: 'scholar',
  MYSTIC: 'mystic',
  NOBLE: 'noble',
  JESTER: 'jester',
  OUTLAW: 'outlaw',
  SOLDIER: 'soldier',
  BARBARIAN: 'barbarian',
  REALLY_UNDEAD: 'undead',
  UNDEAD: 'undead',
  REALLY_ELF: 'elf',
  ELF: 'elf',
  REALLY_LIZARD: 'lizard',
  LIZARD: 'lizard',
  REALLY_DWARF: 'dwarf',
  DWARF: 'dwarf',
  REALLY_HUMAN: 'human',
  HUMAN: 'human',
};

function talentWord(doc: LsfDocument, node?: LsfNode) {
  // Both Pet Pal (bit 41) and Lone Wolf (bit 60) are in the second word.
  const mask = node?.children.filter((c) => c.name === 'Talents')[1];
  const value = mask && doc.getAttrs(mask).Object;
  return typeof value === 'number' && Number.isInteger(value) &&
    value >= -0x80000000 && value <= 0xffffffff ? value : null;
}

export function extractParty(doc: LsfDocument) {
  const list = child(child(doc.findRegion('Characters'), 'CharacterFactory'), 'Characters');
  if (!list) throw new Error('Missing Characters or CharacterFactory region.');
  const party: ParsedPartyMember[] = [];
  const journalOwners = new Set<string>();
  let tagsKnown = true;
  let skillsKnown = true;
  for (const ch of list.children) {
    const statsNode = child(ch, 'Stats');
    if (!statsNode) continue;
    const stats = doc.getAttrs(statsNode);
    const inParty = flag(stats.InParty);
    if (stats.InParty !== undefined && inParty === null) throw new Error('Invalid party membership.');
    if (!inParty) continue;
    if (party.length >= 64) throw new Error('Too many party members.');
    const experience = stats.Experience;
    if (typeof experience !== 'number') throw new Error('Missing or unreadable party experience.');
    const player = child(ch, 'PlayerData');
    const owner = player && text(doc.getAttrs(player).OriginalTemplate);
    if (owner) journalOwners.add(owner);
    const custom = child(player, 'PlayerCustomData');
    const data = custom && doc.getAttrs(custom);
    const originName = text(data?.OriginName);
    const key = originName?.trim().toLowerCase() ?? '';
    const origin = Object.hasOwn(ORIGIN_MAP, key) ? ORIGIN_MAP[key] : null;

    const tagsNode = child(ch, 'Tags');
    let memberTagsKnown = Boolean(tagsNode);
    const tags: string[] = [];
    for (const entry of tagsNode?.children ?? []) {
      const tag = text(doc.getAttrs(entry).Object);
      if (tag) tags.push(tag);
      else memberTagsKnown = false;
    }
    if (!memberTagsKnown) tagsKnown = false;
    const upgrade = talentWord(doc, child(ch, 'PlayerUpgrade'));
    const boost = talentWord(doc, child(statsNode, 'PermanentBoost'));
    function hasTalent(bit: number) {
      if (((upgrade ?? 0) | (boost ?? 0)) & (1 << (bit - 32))) return true;
      return upgrade !== null && boost !== null ? false : null;
    }

    const manager = child(ch, 'SkillManager');
    if (!manager) skillsKnown = false;
    const learnedSkills: string[] = [];
    for (const skill of manager?.children ?? []) {
      if (skill.name !== 'Skills') continue;
      const attrs = doc.getAttrs(skill);
      const learned = flag(attrs.IsLearned);
      const id = text(attrs.MapKey);
      if (learned === null || !id) skillsKnown = false;
      else if (learned) learnedSkills.push(id);
    }
    const source = stats.MaxMpOverride;
    party.push({
      name: text(data?.Name) ?? originName ?? '',
      origin, tags,
      isAvatar: tags.includes('AVATAR') ? true : memberTagsKnown ? false : null,
      experience, ...experienceToLevel(experience),
      maxSourcePoints: typeof source === 'number' && Number.isInteger(source) && source >= 0 ? source : null,
      hasPetPal: hasTalent(41), hasLoneWolf: hasTalent(60), learnedSkills,
    });
  }
  if (!party.length) throw new Error('No readable in-party characters found.');
  party.sort((a, b) => Number(b.isAvatar) - Number(a.isAvatar));
  // An incomplete or repeated template could hide another member's conflicting journal.
  return {
    party, tags: tagsKnown, skills: skillsKnown,
    journalOwners: journalOwners.size === party.length ? journalOwners : null,
  };
}

export function partySummary(party: ParsedPartyMember[], animalEmpathy: boolean) {
  const avatars = party.filter((m) => m.isAvatar);
  const highest = party.reduce((a, b) => a.experience >= b.experience ? a : b);
  const reqs = new Set<RequirementTag>();
  if (animalEmpathy || party.some((m) => m.hasPetPal)) reqs.add('pet-pal');
  if (party.some((m) => (m.maxSourcePoints ?? 0) > 0)) reqs.add('source');
  const partyTags = [...new Set(party.flatMap((m) => m.tags))];
  for (const tag of partyTags) {
    if (Object.hasOwn(TAG_TO_REQUIREMENT, tag)) reqs.add(TAG_TO_REQUIREMENT[tag]);
  }
  const partySkills = [...new Set(party.flatMap((m) => m.learnedSkills))];
  if (partySkills.includes('Target_Bless')) reqs.add('bless');
  if (partySkills.includes('Shout_SpiritVision')) reqs.add('spirit-vision');
  if (partySkills.includes('Teleportation_FreeFall')) reqs.add('teleport');
  const known = party.every((m) => m.hasLoneWolf !== null);
  const active = party.some((m) => m.hasLoneWolf);
  return {
    mainCharacter: avatars.length === 1 && party.every((m) => m.isAvatar !== null) ? avatars[0].origin : null,
    partyOrigins: [...new Set(party.flatMap((m) => m.origin ?? []))],
    partyLevel: highest.level,
    partyXpPercent: highest.xpPercentToNext,
    loneWolf: active || known ? active && party.length <= 2 : null,
    partyRequirements: [...reqs], partyTags, partySkills,
  };
}
