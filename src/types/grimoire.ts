export type ActId = 'act1' | 'act2' | 'act3' | 'act4';

export type Act1RegionId =
  | 'merryweather'
  | 'fort-joy-beach'
  | 'fort-joy-ghetto'
  | 'fort-joy-dungeon'
  | 'fort-joy-castle'
  | 'hollow-marshes'
  | 'braccus-vault-armory'
  | 'gargoyle-maze'
  | 'seekers-camp'
  | 'lady-vengeance-act1';

export type Act2RegionId =
  | 'lady-vengeance-act2'
  | 'driftwood-town'
  | 'driftwood-fields-west'
  | 'wrecker-cave'
  | 'stonegarden'
  | 'cloisterwood'
  | 'blackpits'
  | 'paradise-downs-sawmill'
  | 'bloodmoon-island';

export type Act3RegionId =
  | 'nameless-isle-coast'
  | 'temples-of-the-seven'
  | 'sallow-mans-camp'
  | 'black-ring-camp'
  | 'the-academy'
  | 'arena-of-the-one';

export type Act4RegionId =
  | 'arx-outskirts'
  | 'arx-city'
  | 'kemms-mansion-vault'
  | 'arx-sewers-consulate'
  | 'doctors-house'
  | 'path-of-blood-tomb';

export type RegionId = Act1RegionId | Act2RegionId | Act3RegionId | Act4RegionId;

export type EntryCategory =
  | 'quest'
  | 'unique-item'
  | 'achievement'
  | 'skill'
  | 'collectable'
  | 'secret';

export type OriginCharacter =
  | 'fane'
  | 'lohse'
  | 'sebille'
  | 'red-prince'
  | 'ifan'
  | 'beast'
  | 'custom';

export type DifficultyMode = 'story' | 'explorer' | 'classic' | 'tactician' | 'honour';

export type RequirementTag =
  | 'pet-pal'
  | 'scholar'
  | 'mystic'
  | 'noble'
  | 'jester'
  | 'outlaw'
  | 'soldier'
  | 'barbarian'
  | 'undead'
  | 'elf'
  | 'lizard'
  | 'dwarf'
  | 'human'
  | 'thievery'
  | 'persuasion'
  | 'wits'
  | 'lucky-charm'
  | 'telekinesis'
  | 'teleport'
  | 'source'
  | 'bless'
  | 'spirit-vision'
  | 'origin-only'
  | 'combat'
  | 'crafting'
  | 'shovel';

export type MissableCutoffId =
  | 'leave-merryweather'
  | 'escape-fort-joy'
  | 'leave-reapers-eye'
  | 'lady-vengeance-battle'
  | 'stonegarden-ryker-choice'
  | 'bloodmoon-advocate-choice'
  | 'leave-reapers-coast'
  | 'enter-the-academy'
  | 'leave-nameless-isle'
  | 'enter-lucians-tomb'
  | 'endgame-divinity-choice'
  | 'none';

export type MultiActSetId =
  | 'tyrants-set'
  | 'captains-set'
  | 'contamination-set'
  | 'devourer-set'
  | 'vulture-set'
  | 'swornbreaker';

export type GiftBagId =
  | 'endless-runner'
  | 'pet-power'
  | 'animal-empathy'
  | 'fort-joy-magic-mirror'
  | 'eight-action-points'
  | 'herb-gardens'
  | 'sourcerous-sundries'
  | 'from-the-ashes'
  | 'source-meditation'
  | 'improved-organisation'
  | 'hagglers'
  | 'combat-randomiser'
  | 'nine-lives'
  | 'crafters-kit'
  | 'enhanced-spirit-vision'
  | 'divine-talents';

export type EntryStatus = 'todo' | 'done' | 'missed' | 'skipped';

export type SpoilerLevel = 'blind' | 'hint' | 'walkthrough';

export interface GrimoireEntry {
  /** Namespaced stable ID: q-a<1-4>-*, u-a<1-4>-*, ach-a<1-4>-*, sk-a<1-4>-*, col-a<1-4>-*, sec-a<1-4>-* */
  id: string;
  title: string;
  /** Short spoiler-free label, e.g. "Unique Gloves • Level 2" or "Origin Quest — Sebille" */
  subtitle: string;
  act: ActId;
  region: RegionId;
  category: EntryCategory;
  /** Fine-grained grouping, e.g. "Main Quest", "Side Quest", "Origin Quest", "Weapon", "Relics of Rivellon", "Pet Pal", etc. */
  subCategory: string;
  missable: boolean;
  cutoff?: MissableCutoffId;
  /** Non-spoilery heads-up shown even in Blind mode so players do not accidentally lock themselves out. */
  missableWarning?: string;
  requirements: RequirementTag[];
  /** If present, requires at least one of these Origins in the party (or as main character when originMainOnly is true). */
  originLock?: OriginCharacter[];
  /** True when the entry specifically requires one of originLock as the Avatar/Main Character rather than merely a companion. */
  originMainOnly?: boolean;
  /** IDs of entries that are mutually exclusive with this one in a single playthrough. */
  exclusiveWith?: string[];
  /** Approximate map coordinates (e.g. "X:204, Y:182"), shown in Hint/Walkthrough only. */
  coordinates?: string;
  /** Exact Definitive Edition stats, rewards, or official Steam achievement description (shown in Walkthrough). */
  statsOrReward?: string;
  /** Tier 1 reveal: gentle nudge (area, NPC, trigger) without spoiling story twists or puzzle solutions. */
  hint: string;
  /** Tier 2 reveal: step-by-step Definitive Edition walkthrough instructions. */
  walkthrough: string[];
  /** Optional Definitive Edition specific callout (changes from Classic, Relics of Rivellon, Sir Lora, etc.). */
  deNotes?: string;
  /** Cross-referenced entry IDs (Quests <-> Unique Items <-> Skills <-> Collectables <-> Secrets <-> Achievements). */
  relatedIds: string[];
  /** Multi-act armor/relic set membership for the Relics & Sets tracker. */
  multiActSet?: MultiActSetId;
  /** Optional Gift Bag ID if directly tied to a Larian Modification. */
  giftBag?: GiftBagId;
}

export interface ActMetadata {
  id: ActId;
  number: number;
  title: string;
  subtitle: string;
  status: 'complete' | 'coming_soon';
  description: string;
  levelRange: string;
}

export interface RegionMetadata {
  id: RegionId;
  act: ActId;
  name: string;
  order: number;
  description: string;
}

export interface CutoffMetadata {
  id: Exclude<MissableCutoffId, 'none'>;
  act: ActId;
  order: number;
  title: string;
  trigger: string;
  warning: string;
}

export interface MultiActSetMetadata {
  id: MultiActSetId;
  name: string;
  editionNote: string;
  totalPieces: number;
  actsSpanned: ActId[];
  summary: string;
  setBonus: string;
}

export interface OriginMetadata {
  id: OriginCharacter;
  name: string;
  race: string;
  tags: string[];
  accentColor: string;
}

export interface GiftBagMetadata {
  id: GiftBagId;
  name: string;
  description: string;
  impactNote: string;
}

export interface SaveSyncMetadata {
  fileName: string;
  syncedAt: string;
  saveTimeIso?: string | null;
  /** Act reported by the save, independent of later navigation. Unknown on legacy imports. */
  importedAct?: ActId;
  partyLevel?: number;
  partyXpPercent: number;
  partyRequirements: RequirementTag[];
  /** Grimoire entry IDs currently active (in-progress) in the player's journal. */
  activeEntryIds: string[];
}

export interface SaveProfile {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  difficulty: DifficultyMode;
  loneWolf: boolean;
  mainCharacter: OriginCharacter;
  party: OriginCharacter[];
  giftBagsEnabled: boolean;
  enabledGiftBags: GiftBagId[];
  scriptExtenderAchievements: boolean;
  currentAct: ActId;
  entries: Record<string, EntryStatus>;
  notes: Record<string, string>;
  revealed: Record<string, SpoilerLevel>;
  /** Tactician walkthrough step ids marked done for this profile (only `true` values are stored). */
  tacticianProgress: Record<string, boolean>;
  /** Optional save-sync telemetry populated when syncing a DOS2:DE `.lsv` save. */
  saveSync?: SaveSyncMetadata;
}

export interface GrimoireAccountState {
  version: number;
  profiles: SaveProfile[];
  activeProfileId: string;
  globalSpoilerMode: SpoilerLevel;
  /** Manually toggled or auto-synced Steam achievements across all profiles. */
  accountAchievements: Record<string, boolean>;
}
