import type { ActId, DifficultyMode, GiftBagId } from '../../types/grimoire';
import type { LsfDocument } from '../lsf';
import { child, text, flag } from './fields';

function mapDifficulty(raw: unknown): DifficultyMode | null {
  switch (raw) {
    case 0:
      return 'story';
    case 1:
      return 'explorer';
    case 2:
      return 'classic';
    case 3:
      return 'tactician';
    case 4:
      return 'honour';
    default:
      return null;
  }
}

export function levelNameToAct(levelName: string, visitedActs: ActId[]): ActId | null {
  const upper = levelName.toUpperCase();
  if (upper.startsWith('ARX_')) return 'act4';
  if (upper.startsWith('COS_')) return 'act3';
  if (upper.startsWith('RC_')) return 'act2';
  if (upper.startsWith('FJ_') || upper.startsWith('TUT_')) return 'act1';
  if (upper.startsWith('LV_')) {
    // Lady Vengeance spans Acts I–IV; pick the furthest visited campaign act.
    if (visitedActs.includes('act4')) return 'act4';
    if (visitedActs.includes('act3')) return 'act3';
    if (visitedActs.includes('act2')) return 'act2';
    if (visitedActs.includes('act1')) return 'act1';
  }
  return null;
}

export function detectVisitedActs(archiveFiles: string[]): ActId[] {
  const visited = new Set<ActId>();
  for (const f of archiveFiles) {
    const lower = f.toLowerCase();
    if (lower.includes('fj_fortjoy') || lower.includes('tut_tutorial')) visited.add('act1');
    if (lower.includes('rc_main')) visited.add('act2');
    if (lower.includes('cos_main')) visited.add('act3');
    if (lower.includes('arx_main')) visited.add('act4');
  }
  const order: ActId[] = ['act1', 'act2', 'act3', 'act4'];
  return order.filter((act) => visited.has(act));
}

// Match whole module identifiers only. Words like "summoning" or "crafter"
// also occur in unrelated mods and cannot establish an enabled Gift Bag.
const giftBags: GiftBagId[] = [
  'endless-runner', 'pet-power', 'animal-empathy', 'fort-joy-magic-mirror',
  'eight-action-points', 'herb-gardens', 'sourcerous-sundries', 'from-the-ashes',
  'source-meditation', 'improved-organisation', 'hagglers', 'combat-randomiser',
  'nine-lives', 'crafters-kit', 'enhanced-spirit-vision', 'divine-talents',
];

function moduleKey(value: string) {
  return value.toLowerCase().replace(/[-_ '’]/g, '');
}
const byKey = new Map(giftBags.map((id) => [moduleKey(id), id]));

function saveTime(attrs: Record<string, unknown>): string | null {
  const parts = ['Year', 'Month', 'Day', 'Hours', 'Minutes', 'Seconds'].map((key) => attrs[key]);
  if (!parts.every((v): v is number => Number.isInteger(v))) return null;
  const [year, ...rest] = parts;
  if (year <= 0 || year > 9999) return null;
  const [month, day, hours, minutes, seconds] = rest.map((n) => String(n).padStart(2, '0'));
  const value = `${year < 1900 ? year + 1900 : year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
  const date = new Date(value + 'Z');
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value) ? value : null;
}

export function extractMeta(doc: LsfDocument, visitedActs: ActId[]) {
  const root = doc.findRegion('MetaData');
  if (!root) throw new Error('Missing MetaData region.');
  const inner = child(root, 'MetaData') ?? root;
  const attrs = doc.getAttrs(inner);
  const currentLevel = text(attrs.Level) ?? text(attrs.LevelUniqueKey);
  const mods = child(child(inner, 'ModuleSettings'), 'Mods');
  const enabled = new Set<GiftBagId>();
  for (const mod of mods?.children ?? []) {
    const { Name, Folder } = doc.getAttrs(mod);
    const match = byKey.get(moduleKey(text(Name) ?? '')) ?? byKey.get(moduleKey(text(Folder) ?? ''));
    if (match) enabled.add(match);
  }
  const version = child(inner, 'GameVersions')?.children[0];
  const time = child(inner, 'SaveTime');
  return {
    giftBags: !mods ? 'unavailable' as const : mods.children.length ? 'partial' as const : 'empty' as const,
    meta: {
      currentLevel,
      currentAct: currentLevel ? levelNameToAct(currentLevel, visitedActs) : null,
      difficulty: mapDifficulty(attrs.Difficulty),
      isModded: flag(attrs.Modded),
      enabledGiftBags: [...enabled],
      gameVersion: version ? text(doc.getAttrs(version).Object) : null,
      saveTimeIso: time ? saveTime(doc.getAttrs(time)) : null,
    },
  };
}
