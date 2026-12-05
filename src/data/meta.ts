import type {
  ActMetadata,
  CutoffMetadata,
  DifficultyMode,
  EntryCategory,
  GiftBagMetadata,
  MultiActSetMetadata,
  OriginMetadata,
  RegionMetadata,
  RequirementTag,
} from '../types/grimoire';

export const ACT_METADATA: ActMetadata[] = [
  {
    id: 'act1',
    number: 1,
    title: 'Act I — Fort Joy & Reaper’s Eye',
    subtitle: 'The Merryweather, Fort Joy Island, Hollow Marshes & Lady Vengeance',
    status: 'complete',
    description:
      'Escape the Sourcerer prison of Fort Joy, remove your Source collar, recover ancient Relics of Rivellon, and seize the Lady Vengeance.',
    levelRange: 'Levels 1–9',
  },
  {
    id: 'act2',
    number: 2,
    title: 'Act II — Reaper’s Coast',
    subtitle: 'Driftwood, Stonegarden, Blackpits, Cloisterwood & Bloodmoon Island',
    status: 'coming_soon',
    description:
      'Expand your Source mastery across the sprawling mainland of Reaper’s Coast. Planned next after Act I review.',
    levelRange: 'Levels 9–16',
  },
  {
    id: 'act3',
    number: 3,
    title: 'Act III — The Nameless Isle',
    subtitle: 'Temples of the Seven, Sallow Man’s Camp & The Academy',
    status: 'coming_soon',
    description:
      'Race rival Godwoken to the Well of Ascension and navigate the Lunar Gate. Planned after Act II.',
    levelRange: 'Levels 16–18',
  },
  {
    id: 'act4',
    number: 4,
    title: 'Act IV — Arx & Epilogue',
    subtitle: 'City of Arx, Kemm’s Vault, Doctor’s House & Lucian’s Tomb',
    status: 'coming_soon',
    description:
      'Uncover the final conspiracies in the capital and claim Divinity. Planned after Act III.',
    levelRange: 'Levels 18–21',
  },
];

export const ACT1_REGIONS: RegionMetadata[] = [
  {
    id: 'merryweather',
    act: 'act1',
    name: 'The Hold (Merryweather)',
    order: 1,
    description: 'Tutorial prison ship bound for Fort Joy before the Kraken attack.',
  },
  {
    id: 'fort-joy-beach',
    act: 'act1',
    name: 'Fort Joy — Beach & Cavern',
    order: 2,
    description: 'Western landing beach, Hidden Alcove, Elf Cavern, and Fane’s coastal path.',
  },
  {
    id: 'fort-joy-ghetto',
    act: 'act1',
    name: 'Fort Joy — Ghetto & Arena',
    order: 3,
    description: 'Square, Griff’s camp, Nebora’s forge, Arena of the One, and southern ruins.',
  },
  {
    id: 'fort-joy-dungeon',
    act: 'act1',
    name: 'Fort Joy — Dungeon & Ancient Passage',
    order: 4,
    description: 'Holding cells, Kniles’s flensing room, Houndmaster’s quarters, and Fire Slug caves.',
  },
  {
    id: 'fort-joy-castle',
    act: 'act1',
    name: 'Fort Joy — Upper Keep & Harbour',
    order: 5,
    description: 'Orivand’s Hall of Penitence, High Judge chambers, and the eastern Magister docks.',
  },
  {
    id: 'hollow-marshes',
    act: 'act1',
    name: 'Hollow Marshes',
    order: 6,
    description: 'Swamps beyond Fort Joy, ruined bridge, Zaleskar, Slane the Winter Dragon, and Radeka’s cave.',
  },
  {
    id: 'braccus-vault-armory',
    act: 'act1',
    name: 'Braccus Rex’s Vault & Armory',
    order: 7,
    description: 'Dark Cavern (Trompdoy’s Vault), Sanctuary of Bless, and Braccus’s Decrepit Ruins/Armory.',
  },
  {
    id: 'gargoyle-maze',
    act: 'act1',
    name: 'Gargoyle’s Maze & Braccus’s Tower',
    order: 8,
    description: 'The Necromancer’s cursed tower, skull-locked maze, and coastal shipwreck.',
  },
  {
    id: 'seekers-camp',
    act: 'act1',
    name: 'Sanctuary of Amadia & Abandoned Camp',
    order: 9,
    description: 'Seeker hideout, Gareth’s rescue ruins, Shrieker barricade, and Bishop Alexandar’s battle.',
  },
  {
    id: 'lady-vengeance-act1',
    act: 'act1',
    name: 'Lady Vengeance (Act I → II)',
    order: 10,
    description: 'Boarding the warship, Dallis’s naval ambush, and setting sail for Reaper’s Coast.',
  },
];

export const ACT1_CUTOFFS: CutoffMetadata[] = [
  {
    id: 'leave-merryweather',
    act: 'act1',
    order: 1,
    title: 'Before Leaving The Merryweather',
    trigger: 'Boarding the lifeboat (or letting the ship sink) during the Kraken attack',
    warning:
      'You can never return to the tutorial ship. Finish all Hold interactions, recruit/speak with Origins, and grab early loot/achievements first.',
  },
  {
    id: 'escape-fort-joy',
    act: 'act1',
    order: 2,
    title: 'Before Escaping Fort Joy',
    trigger: 'Stepping outside Fort Joy walls into the Hollow Marshes (triggers Magister hostility inside the fort)',
    warning:
      'Leaving Fort Joy turns Magisters inside the fort hostile on sight and progresses several ghetto NPCs (including the Black Cat and certain merchants).',
  },
  {
    id: 'leave-reapers-eye',
    act: 'act1',
    order: 3,
    title: 'Before Sailing Off Reaper’s Eye',
    trigger: 'Speaking to Malady after defeating Alexandar to board the Lady Vengeance',
    warning:
      'HARD ACT CUTOFF: Once you board the Lady Vengeance with Malady, Fort Joy Island and Hollow Marshes are permanently unreachable.',
  },
  {
    id: 'lady-vengeance-battle',
    act: 'act1',
    order: 4,
    title: 'Before Entering Act II (Lady Vengeance Battle)',
    trigger: 'Speaking to Malady on deck to trigger the ship battle and sail to Reaper’s Coast',
    warning:
      'Finalize your permanent party companions before Malady begins the voyage — unrecruited Origins on deck are lost after the ambush. Prepare for the Dallis battle achievement.',
  },
];

export const MULTI_ACT_SETS: MultiActSetMetadata[] = [
  {
    id: 'tyrants-set',
    name: 'Artefacts of the Tyrant (Braccus Rex)',
    editionNote: 'Complete in Act I — Wearing partial pieces applies curses until all 5 are equipped together.',
    totalPieces: 5,
    actsSpanned: ['act1'],
    summary: 'Five cursed armor pieces hidden across Fort Joy and the Hollow Marshes.',
    setBonus: 'Equipping all 5 pieces removes every individual curse and grants a strong early-game armor set.',
  },
  {
    id: 'captains-set',
    name: 'Threads of a Curse (Captain’s Armor)',
    editionNote: 'Definitive Edition — Four Relics of Rivellon (Complete in Act I).',
    totalPieces: 3,
    actsSpanned: ['act1'],
    summary: 'Charismatic pirate armor set forged around Captain Sech Zapor’s curse in Fort Joy & Hollow Marshes.',
    setBonus: 'Grants Tyrant’s Charm (scales pieces to Level 8 + aura that charms nearby enemies without Magic Armor), plus piece bonuses of +1 Persuasion (Coat), +2 Bartering (Hat), and +2 Lucky Charm (Boots).',
  },
  {
    id: 'devourer-set',
    name: 'A Hunger from Beyond (Armour of the Devourer)',
    editionNote: 'Definitive Edition — Four Relics of Rivellon (Starts in Act I, finishes in Act IV).',
    totalPieces: 5,
    actsSpanned: ['act1', 'act2', 'act3', 'act4'],
    summary: 'Begin the Devourer’s questline in Act I by claiming the Devourer’s Claws from the cursed chest inside Braccus Rex’s Tower (past Gargoyle’s Maze).',
    setBonus: 'Marks targets in combat for bonus damage, resets cooldowns on kill, and grants strong Warfare/Necromancer scaling.',
  },
  {
    id: 'contamination-set',
    name: 'Seed of Power (Contamination Armor)',
    editionNote: 'Definitive Edition — Four Relics of Rivellon (Starts in Act I, finishes in Act IV; no Act III piece).',
    totalPieces: 5,
    actsSpanned: ['act1', 'act2', 'act4'],
    summary: 'Encounter Daeyena on Reaper’s Eye to begin the spore-infused armor saga and secure the Act I Trigger Spores / Contamination path.',
    setBonus: 'Triggers explosive poison spores, grants Poison immunity, and scales Geomancer + Constitution.',
  },
  {
    id: 'vulture-set',
    name: 'A Vulture’s Armor (Duna’s Undertaker)',
    editionNote: 'Definitive Edition — Four Relics of Rivellon (Optional Act I lore clue in Orivand’s chambers; crafted in Act II).',
    totalPieces: 5,
    actsSpanned: ['act1', 'act2'],
    summary: 'Finesse archer set blessed by Duna. Read "Dwarven Customs and Traditions" in High Judge Orivand’s chambers in Act I for an early clue, then perform the ritual in Reaper’s Coast.',
    setBonus: 'Grants permanent Wings/Floating (ignores ground surfaces), Farsight (+range), and the Flight skill.',
  },
  {
    id: 'swornbreaker',
    name: 'The Swornbreaker',
    editionNote: 'Multi-Act legendary weapon forged in Act II / Act III (with key lore roots across Rivellon).',
    totalPieces: 3,
    actsSpanned: ['act2', 'act3', 'act4'],
    summary: 'Ancient blade capable of severing a Covenant with the God King, forged from its Tablet, Haft, and Blade across Acts II–III.',
    setBonus: 'Grants the unique "Shatter the Covenant" skill and high-tier two-handed stats; critical for several Act III–IV quest resolutions.',
  },
];

export const ORIGIN_CHARACTERS: OriginMetadata[] = [
  {
    id: 'fane',
    name: 'Fane',
    race: 'Undead Human',
    tags: ['Scholar', 'Mystic', 'Undead'],
    accentColor: '#9b7be8',
  },
  {
    id: 'lohse',
    name: 'Lohse',
    race: 'Human',
    tags: ['Mystic', 'Jester'],
    accentColor: '#d9778b',
  },
  {
    id: 'sebille',
    name: 'Sebille',
    race: 'Elf',
    tags: ['Outlaw', 'Scholar'],
    accentColor: '#58b37c',
  },
  {
    id: 'red-prince',
    name: 'The Red Prince',
    race: 'Lizard',
    tags: ['Noble', 'Scholar'],
    accentColor: '#e05a47',
  },
  {
    id: 'ifan',
    name: 'Ifan ben-Mezd',
    race: 'Human',
    tags: ['Outlaw', 'Soldier'],
    accentColor: '#d49a4a',
  },
  {
    id: 'beast',
    name: 'Beast',
    race: 'Dwarf',
    tags: ['Noble', 'Barbarian'],
    accentColor: '#5a9fd4',
  },
  {
    id: 'custom',
    name: 'Custom Avatar',
    race: 'Any Race',
    tags: ['Custom Tags'],
    accentColor: '#c9a66b',
  },
];

export const CATEGORY_LABELS: Record<EntryCategory, { label: string; shortLabel: string; description: string }> = {
  quest: {
    label: 'Quests',
    shortLabel: 'Quests',
    description: 'Main story, side quests, and Origin companion storylines.',
  },
  'unique-item': {
    label: 'Unique Items & Relics',
    shortLabel: 'Uniques',
    description: 'Named weapons, armor, jewelry, Tyrant’s Set, and DE Four Relics of Rivellon.',
  },
  achievement: {
    label: 'Steam Achievements',
    shortLabel: 'Achievements',
    description: 'Missable, story, combat, and Origin Steam achievements earnable in this Act.',
  },
  skill: {
    label: 'Unique & Crafted Skills',
    shortLabel: 'Skills',
    description: 'Quest-granted abilities, Source skills, and key crafted hybrid skillbooks.',
  },
  collectable: {
    label: 'Utility & Boosts',
    shortLabel: 'Collectables',
    description: 'Permanent companions/buffs, key utility tools, and irreplaceable quest items.',
  },
  secret: {
    label: 'Secrets, Pet Pal & Dig Spots',
    shortLabel: 'Secrets',
    description: 'Hidden chests, Wits dig mounds, Pet Pal encounters, and secret passages.',
  },
};

export const REQUIREMENT_LABELS: Record<RequirementTag, string> = {
  'pet-pal': 'Pet Pal',
  scholar: 'Scholar',
  mystic: 'Mystic',
  noble: 'Noble',
  jester: 'Jester',
  outlaw: 'Outlaw',
  soldier: 'Soldier',
  barbarian: 'Barbarian',
  undead: 'Undead',
  elf: 'Elf (Corpse Eater)',
  lizard: 'Lizard',
  dwarf: 'Dwarf',
  human: 'Human',
  thievery: 'Thievery / Lockpick',
  persuasion: 'Persuasion',
  wits: 'High Wits',
  'lucky-charm': 'Lucky Charm',
  telekinesis: 'Telekinesis',
  teleport: 'Teleport / Jump',
  source: 'Source Point',
  bless: 'Bless',
  'spirit-vision': 'Spirit Vision',
  'origin-only': 'Origin Specific',
  combat: 'Combat Challenge',
  crafting: 'Crafting',
  shovel: 'Shovel / Lizard',
};

export const DIFFICULTY_LABELS: Record<DifficultyMode, { label: string; note: string }> = {
  story: { label: 'Story', note: 'Relaxed narrative combat.' },
  explorer: { label: 'Explorer', note: 'Unlocks Explorer completion achievement.' },
  classic: { label: 'Classic', note: 'Standard balanced DOS2 experience; unlocks Godwoken completion achievement.' },
  tactician: { label: 'Tactician', note: 'Harder AI & encounters; unlocks Tactician achievement.' },
  honour: { label: 'Honour Mode', note: 'Single save slot; unlocks For Honour achievement.' },
};

export const GIFT_BAGS: GiftBagMetadata[] = [
  {
    id: 'endless-runner',
    name: 'Endless Runner',
    description: 'Toggle permanent fleet-footed movement speed outside combat.',
    impactNote: 'QoL only — disables Steam achievements without Script Extender.',
  },
  {
    id: 'pet-power',
    name: 'Pet Power',
    description: 'Allows Infusion spells on all summons (including Black Cat & Condor).',
    impactNote: 'Gameplay change — boosts Act I Summon Cat Familiar viability.',
  },
  {
    id: 'animal-empathy',
    name: 'Animal Empathy',
    description: 'Grants every character Pet Pal automatically without spending a talent.',
    impactNote: 'Makes all Pet Pal secrets effortless, but disables Steam achievements natively.',
  },
  {
    id: 'fort-joy-magic-mirror',
    name: 'Fort Joy Magic Mirror',
    description: 'Adds a respec mirror inside the Fort Joy Arena in Act I.',
    impactNote: 'Allows respeccing Wits/Persuasion/Thievery early in Act I.',
  },
  {
    id: 'eight-action-points',
    name: '8 Action Points',
    description: 'Raises max AP pool to 8.',
    impactNote: 'Major combat balance change.',
  },
  {
    id: 'herb-gardens',
    name: 'Herb Gardens',
    description: 'Grow herbs (including Yarrow & Drudanae) in buckets.',
    impactNote: 'Makes Yarrow Flower & crafting materials infinite.',
  },
  {
    id: 'sourcerous-sundries',
    name: 'Sourcerous Sundries',
    description: 'Adds vendors selling upgrade materials to scale Act I uniques to your level.',
    impactNote: 'Lets beloved Act I uniques stay viable into Acts II–IV.',
  },
  {
    id: 'from-the-ashes',
    name: 'From the Ashes',
    description: 'Bedroll also resurrects fallen party members.',
    impactNote: 'QoL / safety net.',
  },
  {
    id: 'source-meditation',
    name: 'Source Meditation',
    description: 'Bedroll refills Source Points.',
    impactNote: 'Huge QoL once Source collar is removed.',
  },
  {
    id: 'improved-organisation',
    name: 'Improved Organisation',
    description: 'Adds auto-sorting inventory bags.',
    impactNote: 'Warning: Bags cannot be removed once enabled.',
  },
  {
    id: 'hagglers',
    name: 'Hagglers',
    description: 'Uses highest Bartering & Attitude across the whole party when trading.',
    impactNote: 'QoL for vendor pricing.',
  },
  {
    id: 'combat-randomiser',
    name: 'Combat Randomiser',
    description: 'Applies random special statuses to enemies in combat.',
    impactNote: 'Challenge modifier.',
  },
  {
    id: 'nine-lives',
    name: 'Nine Lives (Black Cat+)',
    description: 'Turns the Act I Black Cat into a recruitable follower via a whistle once rescued.',
    impactNote: 'Directly enhances the Act I Black Cat companion — disables Steam achievements natively.',
  },
  {
    id: 'crafters-kit',
    name: 'Crafter’s Kit',
    description: 'Adds dozens of new crafting recipes (dyes, arrows, gear upgrades, food).',
    impactNote: 'Expands crafting recipes across all Acts.',
  },
  {
    id: 'enhanced-spirit-vision',
    name: 'Enhanced Spirit Vision',
    description: 'Extends Spirit Vision duration and increases its detection radius.',
    impactNote: 'Major QoL in Acts II–IV.',
  },
  {
    id: 'divine-talents',
    name: 'Divine Talents',
    description: 'Adds 8 new character talents such as Greedy Vessel, Haymaker, and Soulcatcher.',
    impactNote: 'Build variety modifier.',
  },
];
