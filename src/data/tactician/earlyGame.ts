import type { TacticianTipSection } from '../../types/tactician';

/** Act I Levels 1–5 deep-dive sections for the Tactician Guide. Spoiler-safe throughout. */
export const ACT1_EARLY_GAME_SECTIONS: TacticianTipSection[] = [
  {
    id: 'eg-zero-combat-xp',
    title: 'Zero-Combat XP Route to Level 3–4',
    summary:
      'Fort Joy hands out a surprising amount of XP for talking, exploring and turning in quests. Collect it before picking fights so every early battle happens a level higher than the game expects.',
    tips: [
      'On the prison ship, talk to every prisoner and crew member and go back below deck for the stragglers before boarding the lifeboat.',
      'Recruit your companions as you find them — recruitment conversations and their first personal-quest beats are free XP.',
      'In the ghetto, pick up every quest before resolving any: the Sourcerer by the square fire, the Magister on the rampart, the camp-kitchen boss, the arena, and (with Pet Pal) the dog near the Elf Cavern.',
      'Talk down the thugs at the ghetto entrance, then visit the Elf Cavern: its leader, the elf you protected and a playful child all lead to quest XP.',
      'Resolve the orange-crate errand and the rampart Magister’s missing-person request through dialogue — both pay out more than most Level 2–3 fights.',
      'Explore with a high-Wits character in front: discovering hidden mounds, traps and secret switches grants small XP and loot.',
      'Use the Bedroll between every encounter so you never start the next conversation-turned-fight at low HP.',
      'Leave the dangerous optional fights (crocodiles, camp-kitchen gang, arena) until these peaceful turn-ins have pushed you to Level 3–4.',
    ],
  },
  {
    id: 'eg-essential-utility',
    title: 'Essential Early Gear & Utility',
    summary:
      'A handful of reusable items do more for a Tactician run than any early weapon. Grab them before Level 4.',
    tips: [
      'Bedroll: a free out-of-combat full heal for the whole party that also grants the Rested buff. Keep it on the hotbar and use it right before every fight and important dialogue.',
      'Shovel: lies near the broken bridge by the landing beach. Any character can carry it and dig up mounds your Wits character spots.',
      'Gloves of Teleportation: a western-beach crocodile carries them. They grant the Teleportation skill — move enemies into hazards, pull archers off ledges, and reach chests and shortcuts.',
      'Lockpicks and a Thievery point open locked chests and doors that would otherwise cost a fight.',
      'Pet Pal on one character unlocks peaceful resolutions, shortcuts and extra quest XP in Fort Joy and beyond.',
      'Spirit Vision is not available yet — it unlocks later in the story, so do not waste time looking for it in Act I.',
      'Keep a stack of armour-restoring potions and at least two resurrection scrolls per fight as soon as you can afford or craft them.',
    ],
  },
  {
    id: 'eg-early-economy',
    title: 'Early Economy: Gold, Bartering & Light Fingers',
    summary:
      'Skillbooks are the real early-game bottleneck. Build a small economy so each level-up brings new skills, not empty hotbars.',
    tips: [
      'Loot and sell everything: spare weapons, armour, plates, candles and paintings all convert into skillbook money.',
      'Use one dedicated trader character with Bartering and high attitude to sell and buy for the whole party — move items into their bags before trading.',
      'Raise merchant attitude by trading and gifting; better attitude means better prices.',
      'Lucky Charm applies party-wide (the highest point total counts), so one character investing a point or two improves loot for everyone.',
      'Thievery alone governs pickpocketing (Finesse does not help): higher Thievery lets you lift more valuable items, and each character can only pickpocket a given NPC once — so rotate characters. Stay out of sight and save first; getting caught has consequences.',
      'Trader stock refreshes on your level-ups (and with time), so check shops again right after every new level.',
      'Wait until Level 4 before pickpocketing Fort Joy’s skillbook vendors: their stock gains the Novice tier at Level 4, so stealing earlier wastes your one pickpocket per character on Starter books.',
      'Do not overspend on early weapons; armour pieces and skillbooks give more survival per gold at Levels 1–5.',
    ],
  },
  {
    id: 'eg-level-four-spike',
    title: 'Level 4 Skillbook Power Spike',
    summary:
      'Level 4 is the first big jump in Act I: traders start offering Novice-tier skillbooks (the tier after the Starter books available from Level 1), and Fort Joy’s dangerous fights become winnable.',
    tips: [
      'Vendor skillbook tiers unlock at Levels 1, 4, 9, 13 and 16 — plan gold and level-ups around those breakpoints.',
      'Save some gold before dinging Level 4 so you can buy key books the moment stock refreshes.',
      'Novice books cost noticeably more than Starter books, so prioritise one or two per character rather than buying every school.',
      'Physical parties: check the Warfare, Huntsman and Scoundrel books for new Novice options, and pick up any Starter staples you are still missing, such as Battering Ram (Warfare). Some favourites, like Phoenix Dive, are only sold from later levels, so do not hold gold waiting for them.',
      'Magic parties: grab the next elemental damage and control spells for your schools, and make sure someone can restore Magic Armour.',
      'Teleportation (Aerotheurge) is worth a book even if you already own the gloves — two copies means two repositioning plays per round.',
      'Combine two skillbooks into crafted hybrid skills when you have spare books; several crafted skills are excellent early utility.',
      'Re-check gear after buying skills: every party member should have one armour-breaker, one CC or repositioning skill and one defensive option.',
    ],
  },
  {
    id: 'eg-survival-habits',
    title: 'Early Survival Habits',
    summary:
      'Tactician punishes sloppy openings. These habits turn most early fights from coin-flips into controlled wins.',
    tips: [
      'Save before every fight and every risky conversation, and keep several rotating manual saves.',
      'DE uses round-robin turn order: the two sides alternate character by character, and the side whose best Initiative is higher goes first. One high-Wits character is enough to win turn 1 — stacking Wits on all four is wasted.',
      'Take the high ground: it adds damage and range for ranged attacks and gives a penalty to enemies firing up at you.',
      'Break the right armour before casting CC — physical CC needs Physical Armour at 0, magical CC needs Magic Armour at 0.',
      'Control surfaces: Wet + Shocked stuns, oil + fire burns. Freezing a water surface makes Ice, which knocks down anyone who slips — through ALL armour — unless they wear boots crafted with Nails (Nails + Boots). Frozen itself needs Wet + Chilled (or Chilled twice) at 0 Magic Armour.',
      'Make surfaces under enemies, not your party — the exception is Elemental Affinity casters, who stand on their own element (blood for Necromancers) for −1 AP spells.',
      'Unchain the party and sneak characters into flanking positions before starting combat; an ambush often wins the first round outright.',
      'Focus fire one enemy at a time, and spend AP proactively: CC or kill the enemy that acts next in the turn order instead of holding AP for reactive heals.',
      'Use the Bedroll after every fight, and retreat and come back a level higher if a fight goes badly twice in a row.',
    ],
  },
];
