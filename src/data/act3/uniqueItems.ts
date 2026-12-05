import type { GrimoireEntry } from '../../types/grimoire';

export const ACT3_UNIQUE_ITEMS: GrimoireEntry[] = [
  // =========================================================================
  // FOUR RELICS OF RIVELLON — ARMOUR OF THE DEVOURER (ACT III PIECE)
  // =========================================================================
  {
    id: 'u-a3-devourers-eminence',
    title: 'The Devourer’s Eminence',
    subtitle: 'Relic Leggings • Scales to Lv 20 w/ Set (Armour of the Devourer)',
    act: 'act3',
    region: 'temples-of-the-seven',
    category: 'unique-item',
    subCategory: 'Relics of Rivellon',
    missable: true,
    cutoff: 'leave-nameless-isle',
    missableWarning:
      'Added in Definitive Edition (Four Relics of Rivellon). Missable Act III piece of the multi-act Devourer set—claim before entering the Arena of the One!',
    requirements: ['wits', 'spirit-vision', 'persuasion'],
    coordinates: 'X:180, Y:688',
    statsOrReward:
      'Relic Leggings (Req: 14 Strength) • Upgrades to Level 20 when all 5 Devourer pieces unite in Act IV (562 Physical Armour, 84 Magic Armour, +3 Constitution, +2 Warfare, Grants Talent: Picture of Health, Sets Deathleech, 1 Empty Rune Slot) • Set Bonus (Devourer’s Slumber): damages melee attackers, marks targets for bonus damage, heals on marked kill, and resets all cooldowns.',
    hint: 'Explore the volcanic cavern near the Lizard Shrine of Zorl-Stissa and inspect an ancient dragon carving etched into the northeastern rock wall.',
    walkthrough: [
      'Travel to the cave near the Temple / Altar of Zorl-Stissa in the southern volcanic zone of the Nameless Isle (around X:180, Y:688).',
      'Inside the cavern, head to the northeastern corner to locate the Ancient Inscription beneath a carved Dragon’s Mouth set into the wall.',
      'Loot the Small Flame Rune from the fallen cultist nearby (any size Flame Rune from your inventory also works) and read the inscription.',
      'Interact with the Dragon’s Mouth container and place the Flame Rune inside—the jaws grant The Devourer’s Eminence and trigger a vision with the Voice of Flame ("A Hunger from Beyond").',
      'Pass the Persuasion check (or Lizard/Fane mask dialogue) during the vision if you wish to resist the Devourer’s pull, then keep the leggings safely in inventory or ship storage through Act IV so the full 5-piece set awakens to Level 20.',
    ],
    deNotes:
      'Definitive Edition — Four Relics of Rivellon (built-in free update; achievement-safe). Grants the Picture of Health talent passively (+3% Max Vitality per Warfare point), making it one of the highest-value Strength leg pieces in DOS2:DE.',
    relatedIds: ['u-a3-shadow-princes-signet', 'col-a3-eternal-artefacts'],
    multiActSet: 'devourer-set',
  },

  // =========================================================================
  // THE SWORNBREAKER — ACT III COMPONENTS & FORGED WEAPON
  // =========================================================================
  {
    id: 'u-a3-haft-of-the-swornbreaker',
    title: 'Haft of the Swornbreaker',
    subtitle: 'Relic Component • Swornbreaker Forging Piece (1 of 2 in Act III)',
    act: 'act3',
    region: 'sallow-mans-camp',
    category: 'unique-item',
    subCategory: 'Swornbreaker',
    missable: true,
    cutoff: 'enter-the-academy',
    missableWarning:
      'Hidden deep inside a guarded northern cavern—claim it before entering the Academy or you will miss the only Act III Swornbreaker Haft.',
    requirements: ['combat', 'thievery'],
    coordinates: 'X:268, Y:807',
    statsOrReward:
      'Unique Swornbreaker Crafting Component • Combine with Blade of the Swornbreaker (Academy Proving Ground) and the Ancient Stone Tablet (Act II Blackpits Mines) in Crafting to forge a complete Swornbreaker.',
    hint: 'Infiltrate the hidden cavern beyond the troll-guarded northern approach and search the leader’s war chamber.',
    walkthrough: [
      'Reach the troll-guarded cave entrance east of the Temple of Rhalic / near the Lunar Gate (around X:268, Y:807) and deal with Krug the Troll (persuade, fight, or teleport into lava).',
      'Dispel the illusory rock wall inside the entrance using the Cowl of True Sight (Dispel Illusion) OR by placing Bishop Alexandar’s Head on the Decrepit Altar.',
      'Navigate into the inner Black Ring sanctuary and defeat (or sneak past) The Sallow Man and his retinue.',
      'Open the ornate golden chest inside the Sallow Man’s war room/quarters to claim the Haft of the Swornbreaker.',
      'Hold onto the Haft until you enter the Academy and recover the Blade of the Swornbreaker from The Great Guardian.',
    ],
    deNotes:
      'Both physical Swornbreaker weapon pieces (Haft and Blade) are found in Act III; only the schematic (Ancient Stone Tablet) comes from Act II. A second pre-forged Swornbreaker also exists later in Act IV.',
    relatedIds: [
      'u-a3-blade-of-the-swornbreaker',
      'u-a3-swornbreaker',
      'u-a3-cowl-of-true-sight',
      'u-a3-sallow-chainmail',
      'col-a3-cowl-of-true-sight-utility',
    ],
    multiActSet: 'swornbreaker',
  },
  {
    id: 'u-a3-blade-of-the-swornbreaker',
    title: 'Blade of the Swornbreaker',
    subtitle: 'Relic Component • Swornbreaker Forging Piece (2 of 2 in Act III)',
    act: 'act3',
    region: 'the-academy',
    category: 'unique-item',
    subCategory: 'Swornbreaker',
    missable: true,
    cutoff: 'leave-nameless-isle',
    missableWarning:
      'Locked inside an optional combat trial room within the Academy—defeat its Eternal boss before entering the Arena of the One!',
    requirements: ['spirit-vision', 'combat', 'thievery'],
    statsOrReward:
      'Unique Swornbreaker Crafting Component • Combine with Haft of the Swornbreaker (Sallow Man’s Cave) and Ancient Stone Tablet (Act II) in Crafting to forge the Swornbreaker.',
    hint: 'Inside the Academy’s Teacher’s Hall, unlock a sealed side door leading to a magical portal and challenge the construct waiting in the hidden arena.',
    walkthrough: [
      'Enter the Academy of the Seven and proceed to the Teacher’s Hall / dining wing.',
      'Unlock the side door on the right using the Key of the One (earned by becoming Champion of the Driftwood Arena in Act II) or with high Thievery.',
      'Cast Spirit Vision inside the chamber to speak with the dead bird’s spirit, then step through the glowing portal into the Academy Proving Ground (Armaments of the One).',
      'Defeat The Great Guardian and its Eternal Protector constructs (watch for heavy Lightning/Source attacks; awards 97,650 XP and Divine loot).',
      'Loot the Blade of the Swornbreaker directly from The Great Guardian’s remains.',
    ],
    relatedIds: [
      'u-a3-haft-of-the-swornbreaker',
      'u-a3-swornbreaker',
      'sec-a3-academy-proving-ground',
      'col-a3-eternal-artefacts',
    ],
    multiActSet: 'swornbreaker',
  },
  {
    id: 'u-a3-swornbreaker',
    title: 'Swornbreaker (Forged)',
    subtitle: 'Unique Two-Handed Axe • Scales to Crafter Level (Swornbreaker)',
    act: 'act3',
    region: 'the-academy',
    category: 'unique-item',
    subCategory: 'Swornbreaker',
    missable: true,
    cutoff: 'leave-nameless-isle',
    missableWarning:
      'Requires assembling all three parts (Act II Tablet + Act III Haft + Act III Blade). Unrepairable with limited uses—plan who receives or uses it!',
    requirements: ['crafting', 'source'],
    statsOrReward:
      'Scales to Crafter Level (Two-Handed Axe; Requires [Sworn] tag to equip) • +3 Strength, +3 Intelligence, +2 Necromancer, +20% Accuracy • Unrepairable • Grants Skill: Swornbreaker (1 use — casting it once drops durability from 20/20 to 0/20 after severing a God King Covenant, yet the depleted 0/20 blade is STILL accepted for Almira, Sadha, or Windego turn-ins!).',
    hint: 'Once you possess the ancient schematic tablet, the haft from the northern cavern, and the blade from the Academy trial, unite all three on the crafting bench.',
    walkthrough: [
      'Gather all three components: Ancient Stone Tablet (Act II Blackpits Ancient Temple), Haft of the Swornbreaker (Act III Sallow Man’s War Room), and Blade of the Swornbreaker (Act III Academy Proving Ground).',
      'Open the Crafting menu and combine Ancient Stone Tablet + Haft of the Swornbreaker + Blade of the Swornbreaker to forge the Swornbreaker.',
      'Covenant Loophole (Undead Avatars): If your Undead avatar accepted the God King’s Covenant for +2 Attributes, +2 Combat Abilities, and +2 Talents, equip the Swornbreaker and cast its Swornbreaker skill on yourself BEFORE defying the God King in dialogue—you sever the pact cleanly while keeping every single bonus stat permanently!',
      'Double-Dip Turn-In Trick: Even after its durability hits 0 from severing your own Covenant, the depleted Swornbreaker still counts as valid for turning in to Almira aboard the Lady Vengeance (or Sadha / Windego in Act IV).',
      'Combat warning: Despite its impressive tooltip numbers, the Swornbreaker suffers from broken Strength damage scaling in DOS2:DE—treat it purely as a legendary quest/utility artifact rather than a primary melee weapon.',
    ],
    deNotes:
      'A second intact Swornbreaker is later hidden inside Lord Kemm’s Vault in Act IV, allowing you to resolve multiple Sworn NPCs across Acts III–IV.',
    relatedIds: [
      'u-a3-haft-of-the-swornbreaker',
      'u-a3-blade-of-the-swornbreaker',
      'sk-a3-swornbreaker',
      'col-a3-sworn-covenant',
    ],
    multiActSet: 'swornbreaker',
  },

  // =========================================================================
  // NAMELESS ISLE UNIQUE WEAPONS
  // =========================================================================
  {
    id: 'u-a3-eternal-stormblade',
    title: 'The Eternal Stormblade',
    subtitle: 'Unique One-Handed Sword • Level 16',
    act: 'act3',
    region: 'nameless-isle-coast',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-nameless-isle',
    missableWarning:
      'Embedded inside a guardian-filled coastal cavern—claim before entering the Arena of the One.',
    requirements: ['combat', 'wits'],
    coordinates: 'X:247, Y:966',
    statsOrReward:
      'Level 16 One-Handed Sword (Req: 13 Strength) • 51–56 Physical + 8–9 Air Damage • +15% Critical Chance, 200% Critical Damage, +3 Memory, +6 Initiative • 20% chance to set Stunned (2 turns), 10% chance to set Shocked (1 turn).',
    hint: 'Search the northwestern rocky coastline for a dark cavern guarded by ancient stone constructs surrounding a gleaming blade wedged in rock.',
    walkthrough: [
      'Explore the rocky northern/northwestern coastal cliffs of the Nameless Isle to find the Murky Cave entrance (around X:247, Y:966).',
      'Inside the chamber, prepare for battle—four Eternal Sentinels stand vigil around a pedestal holding a glowing sword.',
      'Defeat the Eternal Sentinels (or pre-position high ground before pulling the sword) and pull The Eternal Stormblade free from the stone.',
      'Also loot the nearby chest inside the cave for an Eternal Artefact before leaving.',
      'Build tip: Thanks to +15% Critical Chance, +6 Initiative, and +3 Memory, this is one of the best caster stat-sticks in the entire game for Savage Sortilege mages—especially if upgraded to Level 18 via Fletcher Corbin Day!',
    ],
    deNotes:
      'Top-priority candidate for the Corbin Day Act III→IV Level 18 upgrade trick for both melee battlemages and critical-strike spellcasters.',
    relatedIds: ['col-a3-corbin-day-upgrade', 'col-a3-eternal-artefacts'],
  },
  {
    id: 'u-a3-delorus-bow',
    title: 'Delorus’s Bow',
    subtitle: 'Unique Bow • Level 16–17 (Multi-Act Carryover Reward)',
    act: 'act3',
    region: 'temples-of-the-seven',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'enter-the-academy',
    missableWarning:
      'Requires rescuing a specific Magister back in Act I Fort Joy Dungeon AND safely escorting him on the Nameless Isle before entering the Academy.',
    requirements: ['combat'],
    statsOrReward:
      'Level 16–17 Bow (Req: 14 Finesse; scales slightly by level) • ~75–92 Physical Damage • +3 Finesse, +2 Wits, +1 Ranged, 1 Empty Rune Slot • Grants Skill: Assassinate.',
    hint: 'If you saved a wounded Magister from the Houndmaster in Fort Joy’s prison, listen for a familiar voice near the Nameless Isle landing paths and escort him to his comrades at the Elven Temple.',
    walkthrough: [
      'Prerequisite (Act I): You must have healed and saved Magister Delorus from the Houndmaster inside Fort Joy Dungeon.',
      'On the Nameless Isle, locate Delorus near the western/central roads fighting or hiding from Black Ring forces to trigger "A Familiar Face".',
      'Agree to escort Delorus safely to the Temple of Tir-Cendelius (Elven Temple), keeping him alive through any skirmishes along the way (clearing enemies ahead of time before recruiting him makes escorting trivial!).',
      'Upon reaching Bishop Alexandar’s Magister encampment at the Elven Temple with Delorus alive, speak with him to receive Delorus’s Bow as a parting gift.',
    ],
    deNotes:
      'Excellent Act III archer weapon (+3 Finesse, +2 Wits, +1 Ranged, free Assassinate, and a Rune Slot); scales cleanly to Level 18 via Corbin Day before Act IV.',
    relatedIds: ['u-a3-divine-reckoning', 'u-a3-cowl-of-true-sight', 'col-a3-corbin-day-upgrade'],
  },
  {
    id: 'u-a3-divine-reckoning',
    title: 'Divine Reckoning',
    subtitle: 'Unique Two-Handed Air Staff • Level 18',
    act: 'act3',
    region: 'temples-of-the-seven',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'enter-the-academy',
    missableWarning:
      'Only drops if you defeat Bishop Alexandar at the Elven Temple before entering the Academy—claim any peaceful dialogue gifts from him first!',
    requirements: ['combat'],
    statsOrReward:
      'Level 18 Two-Handed Staff (Air Damage) • +3 Intelligence, +1 Two-Handed, +1 Aerotheurge, 1 Empty Rune Slot • Grants Skill: Staff of Magus.',
    hint: 'Wielded by the Divine Order’s surviving bishop stationed atop the Temple of Tir-Cendelius.',
    walkthrough: [
      'Ascend to the Temple of Tir-Cendelius (Elven Temple) where Bishop Alexandar and his Magisters are camped.',
      'Pro tip: Speak with Alexandar peacefully FIRST to accept his request against the Sallow Man and receive the Cowl of True Sight (and finish Magister Delorus’s escort quest if active!).',
      'If you choose to fight and defeat Bishop Alexandar (either to side with Gareth/The Sallow Man or after finishing his task), loot Divine Reckoning directly from his corpse alongside Alexandar’s Head.',
      'Note: Do NOT confuse this with Alexandar’s Cloak/Robes, which dropped back in Act I.',
    ],
    deNotes:
      'Being natively Level 18 in Act III makes Divine Reckoning an unusually high-level staff for Aerotheurge casters and battlemages heading into Arx.',
    relatedIds: ['u-a3-cowl-of-true-sight', 'u-a3-alexandars-head', 'u-a3-and-stay-down'],
  },
  {
    id: 'u-a3-and-stay-down',
    title: 'And Stay Down',
    subtitle: 'Unique Two-Handed Poison Staff • Level 17',
    act: 'act3',
    region: 'sallow-mans-camp',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'enter-the-academy',
    missableWarning:
      'Faction reward tied to completing a ruthless assassination for the northern cavern’s leader—requires specific party/dialogue alignment and avoiding premature hostility!',
    requirements: ['undead', 'persuasion'],
    coordinates: 'X:268, Y:807',
    statsOrReward:
      'Level 17 Two-Handed Staff (Poison Damage; 165% Crit Damage) • +1 Necromancer • Grants Skill: Annihilate (prevents the target from ever being resurrected; note DE target restrictions prevent casting it on most normal enemies).',
    hint: 'Complete the Black Ring leader’s bounty against his rival bishop and speak to him with an Undead speaker before turning blades on his camp.',
    walkthrough: [
      'Contact The Sallow Man via a Black Mirror and accept his task to bring him Bishop Alexandar’s Head.',
      'Defeat Bishop Alexandar at the Temple of Tir-Cendelius and loot Alexandar’s Head (do NOT let an Elf eat it!).',
      'CRITICAL LOHSE WARNING: If Lohse is in your active party, leave her outside the cave temporarily—her inner demon triggers instant hostility upon meeting The Sallow Man.',
      'Enter the Sallow Man’s Cave (X:268, Y:807), place Alexandar’s Head on the Decrepit Altar (or use Dispel Illusion), and deliver the head to The Sallow Man with an Undead party leader (Fane or Custom Undead) aligned with his dialogue to receive And Stay Down.',
      'DE Skill Caution: Annihilate has strict target restrictions in Definitive Edition and cannot be cast on most normal enemies—and because it permanently blocks resurrection on valid targets, NEVER test it on allies!',
    ],
    relatedIds: [
      'sk-a3-annihilate',
      'u-a3-alexandars-head',
      'u-a3-sallow-chainmail',
      'u-a3-black-mirror',
      'col-a3-sworn-covenant',
    ],
  },
  {
    id: 'u-a3-black-ring-sacrificial-dagger',
    title: 'Black Ring Sacrificial Dagger',
    subtitle: 'Unique Dagger • Level 16',
    act: 'act3',
    region: 'temples-of-the-seven',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'enter-the-academy',
    missableWarning:
      'Only awarded if you side with the Black Ring during the skirmish outside the Temple of Rhalic—siding with the Magisters forfeits this dagger.',
    requirements: ['combat'],
    statsOrReward:
      'Level 16 One-Handed Dagger (Physical Damage; 170% Crit Damage) • +1 Necromancer, +15% Accuracy, 25% Life Steal, Can Backstab.',
    hint: 'When you reach the contested Human shrine near the center of the island, aid the hooded cultists rather than the Magisters and speak with their Painweaver afterward.',
    walkthrough: [
      'Travel to the Temple of Rhalic in the central region of the Nameless Isle, where Black Ring forces are clashing with Magisters.',
      'Side with the Black Ring and defeat the Magisters (note: you can still eliminate the Black Ring afterward if you wish!).',
      'Speak with the Black Ring Painweaver once the battle ends to receive the Black Ring Sacrificial Dagger as a reward.',
      'Its huge 25% Life Steal and +15% Accuracy make it a strong off-hand sustain dagger for Scoundrel/Necromancer hybrids.',
    ],
    relatedIds: ['u-a3-paladin-searles-arm', 'u-a3-black-mirror'],
  },

  // =========================================================================
  // NAMELESS ISLE UNIQUE ARMOUR, HELMETS, GLOVES, BOOTS & SHIELDS
  // =========================================================================
  {
    id: 'u-a3-cowl-of-true-sight',
    title: 'Cowl of True Sight',
    subtitle: 'Unique Helmet • Level 16 (Illusion-Dispelling Utility)',
    act: 'act3',
    region: 'temples-of-the-seven',
    category: 'unique-item',
    subCategory: 'Armor',
    missable: true,
    cutoff: 'enter-the-academy',
    missableWarning:
      'Obtain from Bishop Alexandar (peacefully or via combat) or Jawbone the Merchant at the Elven Temple before entering the Academy.',
    requirements: [],
    statsOrReward:
      'Level 16 Helmet (Req: 13 Intelligence) • 140 Physical Armour, 20 Magic Armour • +2 Intelligence • Grants Skill: Dispel Illusion (1 AP; clears illusory walls including the entrance to the Sallow Man’s Cavern).',
    hint: 'Speak with the Divine Order bishop atop the Elven Temple—he entrusts a specialized enchanted hood to anyone willing to hunt his Black Ring nemesis.',
    walkthrough: [
      'Peaceful Method (Recommended): Speak with Bishop Alexandar at the Temple of Tir-Cendelius and agree to eliminate The Sallow Man. Alexandar immediately hands you the Cowl of True Sight.',
      'Combat / Fallback Method: If you kill Bishop Alexandar (or Jawbone the Merchant at the Elven Temple), you can loot the Cowl of True Sight directly from their remains.',
      'Equip the helmet on any character with 13+ Intelligence and cast Dispel Illusion directly in front of the fake rock wall inside the troll-guarded northern cave to expose the Sallow Man’s Lair.',
    ],
    relatedIds: [
      'sk-a3-dispel-illusion',
      'col-a3-cowl-of-true-sight-utility',
      'u-a3-divine-reckoning',
      'u-a3-haft-of-the-swornbreaker',
    ],
  },
  {
    id: 'u-a3-sallow-chainmail',
    title: 'Sallow Chainmail',
    subtitle: 'Unique Chest Armour • Level 17',
    act: 'act3',
    region: 'sallow-mans-camp',
    category: 'unique-item',
    subCategory: 'Armor',
    missable: true,
    cutoff: 'enter-the-academy',
    missableWarning:
      'Drops from defeating the leader of the northern Black Ring cavern—complete any peaceful faction dialogue and turn-in rewards first!',
    requirements: ['combat'],
    coordinates: 'X:268, Y:807',
    statsOrReward:
      'Level 17 Chest Armour (Req: 14 Finesse) • 214 Physical Armour, 125 Magic Armour • +3 Finesse, +2 Intelligence, +1 Geomancer, +10% Poison Resistance, Reflects 20% of melee damage as Poison, 1 Empty Rune Slot • Grants Skill: Poisonous Skin.',
    hint: 'Worn by the pale Black Ring commander deep inside the hidden northern cavern beyond the illusory rock wall.',
    walkthrough: [
      'Enter the Sallow Man’s Cavern east of Rhalic’s Temple (X:268, Y:807) by dispelling the illusion wall with the Cowl of True Sight or placing Alexandar’s Head on the Decrepit Altar.',
      'Finish any desired peaceful turn-ins (such as delivering Alexandar’s Head to claim And Stay Down) before starting combat.',
      'Defeat The Sallow Man and his Black Ring guards—note that the God King resurrects him once during the fight unless he is killed instantly via lava.',
      'Loot Sallow Chainmail (along with The Sallow Man’s Head and The Sallow Man’s Hand) from his corpse.',
    ],
    relatedIds: [
      'u-a3-haft-of-the-swornbreaker',
      'u-a3-sallow-mans-head',
      'u-a3-sallow-mans-hand',
      'u-a3-and-stay-down',
    ],
  },
  {
    id: 'u-a3-knight-of-amadias-gloves',
    title: 'Knight of Amadia’s Gloves',
    subtitle: 'Unique Gloves • Level 16',
    act: 'act3',
    region: 'temples-of-the-seven',
    category: 'unique-item',
    subCategory: 'Armor',
    missable: true,
    cutoff: 'leave-nameless-isle',
    missableWarning:
      'Rewarded for solving the floating-platform rune puzzle at the Temple of Amadia before leaving the Nameless Isle.',
    requirements: ['teleport'],
    statsOrReward:
      'Level 16 Gloves (Req: 14 Intelligence) • ~33–35 Physical Armour, ~236–246 Magic Armour (scales slightly) • +10% Fire Resistance, +10% Water Resistance, +10% Air Resistance, +1 Pyrokinetic, +1 Hydrosophist, +1 Aerotheurge.',
    hint: 'Leap across the floating sky-islands above the southwestern cliffs and deactivate the hovering arcane runes binding a trapped knight.',
    walkthrough: [
      'Use a jump/teleport skill (Tactical Retreat, Cloak and Dagger, Phoenix Dive, or Teleportation) to reach the floating Temple of Amadia in the southwest of the Nameless Isle.',
      'Touch the initial shrine to request Amadia’s blessing (grants Air Immunity inside the temple to shrug off lightning traps).',
      'Navigate past the patrolling elemental orbs across the floating ruins and interact with all three hovering runes to dissolve the magical barriers ("Up in the Clouds").',
      'Speak with the freed Knight of Amadia to receive Knight of Amadia’s Gloves as your reward.',
    ],
    deNotes:
      'Provides +1 to three elemental magic schools (+1 Pyro, +1 Hydro, +1 Aero) plus triple elemental resistances—an incredible mage glove slot.',
    relatedIds: ['u-a3-engraved-jewel', 'sec-a3-temple-of-amadia-floating'],
  },
  {
    id: 'u-a3-helmet-of-dunas-knight',
    title: 'Helmet of Duna’s Knight',
    subtitle: 'Unique Helmet • Level 16 (Combat-Only Drop)',
    act: 'act3',
    region: 'temples-of-the-seven',
    category: 'unique-item',
    subCategory: 'Armor',
    missable: true,
    cutoff: 'leave-nameless-isle',
    missableWarning:
      'ONLY drops if you defeat the cursed guardian inside Duna’s Sanctuary in combat—persuading him to stand down forfeits this helmet permanently!',
    requirements: ['combat'],
    statsOrReward:
      'Level 16 Heavy Helmet (Req: 13 Strength) • 146 Physical Armour, 20 Magic Armour • +3 Strength, +3 Constitution, +1 Warfare, +20% Earth Resistance.',
    hint: 'Worn by the maddened dwarven guardian trapped within the Temple of Duna—think carefully before talking him down if you want his gear.',
    walkthrough: [
      'Speak with The Watcher outside the Temple of Duna in the southeastern Nameless Isle to begin "The Watcher’s Mercy".',
      'Enter Duna’s Sanctuary and confront the Cursed Knight of Duna.',
      'CRITICAL CHOICE: Choose to fight and kill the Cursed Knight of Duna in combat rather than passing the Persuasion check. If persuaded, he commits suicide and his corpse will NOT contain the helmet!',
      'Loot Helmet of Duna’s Knight from his remains, then report back to The Watcher outside to also claim The Watcher’s Amulet.',
    ],
    deNotes:
      'One of the highest-stat Strength/Warfare helmets in Act III (+3 STR, +3 CON, +1 Warfare); well worth upgrading to Level 18 via Corbin Day before Arx.',
    relatedIds: [
      'u-a3-watchers-amulet',
      'u-a3-fran-the-bicorne',
      'sec-a3-temple-of-duna-knight-secret',
      'col-a3-corbin-day-upgrade',
    ],
  },
  {
    id: 'u-a3-knight-of-vrogir-boots',
    title: 'Knight of Vrogir Boots',
    subtitle: 'Unique Heavy Boots • Level 16',
    act: 'act3',
    region: 'black-ring-camp',
    category: 'unique-item',
    subCategory: 'Armor',
    missable: true,
    cutoff: 'leave-nameless-isle',
    missableWarning:
      'Sealed inside the secret armory of the Drowned Temple of Vrogir—unlock via high Strength or the hidden alternate key before leaving the Nameless Isle.',
    requirements: ['wits', 'teleport'],
    coordinates: 'X:311, Y:432',
    statsOrReward:
      'Level 16 Heavy Boots (Req: 13 Strength) • ~208 Physical Armour, ~27 Magic Armour • +3 Strength, +1 Two-Handed, +0.25 Movement • Grants Skill: Enrage.',
    hint: 'Inside the flooded northern Orc Temple, search for a stubborn sealed armory lever—and check behind a nearby waterfall if muscle alone is not enough.',
    walkthrough: [
      'Clear the Black Ring siege around the Drowned Temple (Temple of Vrogir) in the northwestern corner of the Nameless Isle and enter the temple.',
      'Locate the heavy lever guarding the secret Armory door inside the temple.',
      'Open the Armory either by pulling the lever with an 18+ Strength character OR by passing a Wits check to spot the keyhole and retrieving the key from a corpse hidden behind the waterfall north of the entrance (around X:311, Y:432, reachable via Teleportation).',
      'Loot Knight of Vrogir Boots from the orc remains inside the Armory (and open all three surrounding sarcophagi for Divine-tier gear!).',
    ],
    deNotes:
      'Arguably the premier Strength/Two-Handed boots of Act III (+3 STR, +1 Two-Handed, free Enrage)—prime target for Corbin Day’s Level 18 Act IV upgrade.',
    relatedIds: ['sec-a3-drowned-temple-armory', 'col-a3-corbin-day-upgrade', 'col-a3-eternal-artefacts'],
  },
  {
    id: 'u-a3-fran-the-bicorne',
    title: 'Fran the Bicorne',
    subtitle: 'Unique Hat • Beast Origin Exclusive',
    act: 'act3',
    region: 'temples-of-the-seven',
    category: 'unique-item',
    subCategory: 'Armor',
    missable: true,
    cutoff: 'leave-nameless-isle',
    missableWarning:
      'Only appears if Beast is in your active party when exploring the Temple of Duna before leaving the Nameless Isle.',
    requirements: ['origin-only', 'dwarf'],
    originLock: ['beast'],
    statsOrReward:
      'Unique Helmet (Beast’s Signature Tricorne/Bicorne) • +1 Wits, +6 Initiative • Grants Immunity to Terrified.',
    hint: 'Bring Beast inside the dwarven Temple of Duna and keep an eye out for a beloved personal keepsake he recognizes.',
    walkthrough: [
      'Ensure Beast is in your active party before entering Duna’s Sanctuary / Temple of Duna in the southeastern Nameless Isle.',
      'Explore the temple interior with Beast to discover his signature hat, Fran the Bicorne.',
      'Equip for +6 Initiative and permanent Immunity to Terrified (also useful as a swap hat against fear-casting Act IV bosses).',
    ],
    relatedIds: ['u-a3-helmet-of-dunas-knight', 'u-a3-watchers-amulet', 'sec-a3-temple-of-duna-knight-secret'],
  },
  {
    id: 'u-a3-septas-shield',
    title: 'Septa’s Shield',
    subtitle: 'Unique Shield • Level 16 (Act I Carryover Secret)',
    act: 'act3',
    region: 'nameless-isle-coast',
    category: 'unique-item',
    subCategory: 'Shield',
    missable: true,
    cutoff: 'leave-nameless-isle',
    missableWarning:
      'Requires Pet Pal and having dealt with a boastful crustacean back on Fort Joy beach in Act I!',
    requirements: ['pet-pal'],
    statsOrReward:
      'Level 16 Shield (Req: 13 Constitution) • ~366–466 Physical Armour, ~259 Magic Armour (scales by level), 10% Blocking • +3 Strength, +1 Retribution, 1 Empty Rune Slot • Grants Skill: Shields Up.',
    hint: 'Chat with a proud crab patrolling the volcanic shoreline near the Lizard Shrine using Pet Pal—especially if you settled a crustacean grudge back in Fort Joy.',
    walkthrough: [
      'Prerequisite (Act I): Kill Septa the Ineffable on the Fort Joy beach during Act I.',
      'On the Nameless Isle coastline near the Lizard Shrine / Zorl-Stissa area, locate the crab named Empyreo the Stalwart.',
      'Speak to Empyreo with a Pet Pal character and tell him that you slew Septa the Ineffable back in Fort Joy.',
      'Overjoyed at his rival’s demise, Empyreo awards you Septa’s Shield (+3 Strength, +1 Retribution, 1 Rune Slot)—the only handcrafted unique shield natively awarded on the Nameless Isle!',
    ],
    relatedIds: ['sec-a3-empyreo-crab-and-lava-reliquary', 'col-a3-corbin-day-upgrade'],
  },

  // =========================================================================
  // NAMELESS ISLE UNIQUE JEWELRY
  // =========================================================================
  {
    id: 'u-a3-shadow-princes-signet',
    title: 'The Shadow Prince’s Signet',
    subtitle: 'Unique Ring • Level 16',
    act: 'act3',
    region: 'black-ring-camp',
    category: 'unique-item',
    subCategory: 'Jewelry',
    missable: true,
    cutoff: 'enter-the-academy',
    missableWarning:
      'Must be pickpocketed or looted from the lizard spymaster on the Nameless Isle before he departs or you enter the Academy.',
    requirements: ['thievery', 'combat'],
    statsOrReward:
      'Level 16 Ring • +3 Finesse, +3 Wits, +1 Thievery • Grants Skill: Chameleon Cloak.',
    hint: 'Worn by the elusive lizard assassin leader camped near the volcanic terrace east of the Temple of Zorl-Stissa.',
    walkthrough: [
      'Locate the Shadow Prince’s terrace east of the Altar of Zorl-Stissa (near the lava fields).',
      'Option A (Pickpocket): Distract the Shadow Prince in conversation with one party member (keep Sebille back if you do not want instant combat yet) and pickpocket The Shadow Prince’s Signet with high Thievery.',
      'Option B (Combat): Defeat the Shadow Prince and his assassins (required for Sebille’s vengeance / Mother Tree quest) and loot The Shadow Prince’s Signet directly from his corpse.',
      'Because rings grant +1 Thievery extremely rarely in DOS2, keep this signet for your master thief in Act IV—plus +3 Finesse, +3 Wits, and free Chameleon Cloak make it endgame-worthy for any rogue or archer!',
    ],
    deNotes:
      'Bonus Niche Trick: If you have The Red Prince and choose to SPARE the Shadow Prince in Act III, any unique gear sold to him before sparing him upgrades to Level 19 when you meet him again in Act IV!',
    relatedIds: [
      'u-a3-heart-of-the-shadow-prince',
      'u-a3-deathfog-crate',
      'sec-a3-temple-of-tir-cendelius-spirits',
      'col-a3-corbin-day-upgrade',
    ],
  },
  {
    id: 'u-a3-watchers-amulet',
    title: 'The Watcher’s Amulet',
    subtitle: 'Unique Amulet • Level 16',
    act: 'act3',
    region: 'temples-of-the-seven',
    category: 'unique-item',
    subCategory: 'Jewelry',
    missable: true,
    cutoff: 'leave-nameless-isle',
    missableWarning:
      'Quest reward from the Sentinel standing outside Duna’s Sanctuary—complete his request before entering the Arena of the One.',
    requirements: ['combat', 'persuasion'],
    statsOrReward:
      'Level 16 Amulet • 124 Magic Armour • +1 Retribution, 1 Empty Rune Slot • Grants Skill: Guardian Angel.',
    hint: 'Speak with the weary guardian keeping vigil outside the southeastern Temple of Duna and put the tormented knight inside to rest.',
    walkthrough: [
      'Approach the Temple of Duna in the southeastern Nameless Isle and speak with The Watcher to accept "The Watcher’s Mercy".',
      'Enter Duna’s Sanctuary and resolve the Cursed Knight of Duna (tip: kill him in combat rather than persuading him so you ALSO get Helmet of Duna’s Knight!).',
      'Return outside and report to The Watcher to claim The Watcher’s Amulet.',
      'Features 1 Rune Slot and a free Guardian Angel skill (redirects 50% of nearby allies’ damage to the wearer), ideal for tanks or Retribution builds.',
    ],
    relatedIds: ['u-a3-helmet-of-dunas-knight', 'u-a3-fran-the-bicorne', 'sec-a3-temple-of-duna-knight-secret'],
  },

  // =========================================================================
  // NAMELESS ISLE UNIQUE QUEST RELICS, UTILITY ARTIFACTS & CORPSE EATER ITEMS
  // =========================================================================
  {
    id: 'u-a3-black-mirror',
    title: 'Black Mirror',
    subtitle: 'Unique Quest Artifact • Black Ring Communicator',
    act: 'act3',
    region: 'black-ring-camp',
    category: 'unique-item',
    subCategory: 'Quest Relic',
    missable: true,
    cutoff: 'enter-the-academy',
    missableWarning:
      'Required to open remote communication with the northern Black Ring leader before entering the Academy.',
    requirements: ['combat'],
    statsOrReward:
      'Unique Usable Artifact • Right-click and Use in inventory to speak directly with The Sallow Man from anywhere on the Nameless Isle, unlocking his questline and cave directions.',
    hint: 'Check the remains of Black Ring lieutenants—such as the Blind Priestess or Forktongue—patrolling the camps around the flooded and elven temples.',
    walkthrough: [
      'Defeat Black Ring leaders on the Nameless Isle—reliable drops come from the Blind Priestess of the Ring, Forktongue near the Temple of Tir-Cendelius, or Scawl near the Temple of Rhalic.',
      'Loot the Black Mirror from their remains.',
      'Right-click and Use the Black Mirror in your inventory to open a direct vision with The Sallow Man, receiving his bounty on Bishop Alexandar and opening his faction route.',
    ],
    relatedIds: ['u-a3-and-stay-down', 'u-a3-alexandars-head', 'u-a3-black-ring-sacrificial-dagger'],
  },
  {
    id: 'u-a3-imp-gem-ruby',
    title: 'Large Ruby (Xantezza’s Imp Gem)',
    subtitle: 'Unique Utility Artifact • Pocket Realm Portal',
    act: 'act3',
    region: 'temples-of-the-seven',
    category: 'unique-item',
    subCategory: 'Utility',
    missable: true,
    cutoff: 'leave-nameless-isle',
    missableWarning:
      'Claim from two playful wolves near the Lunar Gate before leaving the Nameless Isle to access the seventh temple shrine.',
    requirements: ['pet-pal', 'mystic', 'scholar', 'combat'],
    statsOrReward:
      'Unique Portal Artifact • Talking gemstone housing Xantezza’s entire Imp Pocket Realm (needed to reach the Altar of Xantezza, complete "Running Like Clockwork", and earn legendary reward gear).',
    hint: 'Near the empty northern Imp shrine and Lunar Gate waypoint, look for two wargs batting around a glowing red stone.',
    walkthrough: [
      'Visit the empty Altar of Xantezza near the Lunar Gate waypoint and cast Spirit Vision to speak with the Knight of Xantezza’s spirit ("Running Like Clockwork").',
      'Follow the trail nearby to find two wolves (Dagger and Snout) playing with a Large Ruby.',
      'Obtain the Ruby either peacefully via Pet Pal / Persuasion or by defeating the wolves.',
      'Interact with the talking Ruby in your inventory using [Mystic], [Scholar], [Noble], [Outlaw], or by grasping it firmly to teleport your party straight into Xantezza’s Pocket Realm.',
      'Note: You cannot place the Ruby back onto the empty altar outside afterward—simply keep it in your bag to enter or exit at will.',
    ],
    relatedIds: ['col-a3-imp-pocket-realm-ruby', 'sec-a3-imp-pocket-realm', 'sec-a3-lunar-gate-puzzle'],
  },
  {
    id: 'u-a3-engraved-jewel',
    title: 'Engraved Jewel',
    subtitle: 'Unique Quest Key • Temple of Amadia Face Door',
    act: 'act3',
    region: 'temples-of-the-seven',
    category: 'unique-item',
    subCategory: 'Quest Relic',
    missable: true,
    cutoff: 'leave-nameless-isle',
    missableWarning:
      'Easy to overlook on an outlying floating islet in the Temple of Amadia—required to unlock the temple’s sealed treasure face door.',
    requirements: ['teleport'],
    statsOrReward:
      'Unique Temple Key • Slots into the stone Face Door inside the Temple of Amadia to unlock its hidden treasure vault.',
    hint: 'After stepping through the floating temple’s portal, scan the smallest isolated sky-rock to the northeast for ancient remains.',
    walkthrough: [
      'Reach the floating Temple of Amadia in the southwestern Nameless Isle and pass through the temple’s platform portal.',
      'Look toward the small, isolated floating island to the northeast and jump/teleport across to it.',
      'Search the remains on that floating ledge to loot the Engraved Jewel.',
      'Return to the stone Face Door inside the Temple of Amadia and insert the Engraved Jewel to open the chamber and claim its treasure.',
    ],
    relatedIds: ['u-a3-knight-of-amadias-gloves', 'sec-a3-temple-of-amadia-floating'],
  },
  {
    id: 'u-a3-deathfog-crate',
    title: 'Deathfog Crate',
    subtitle: 'Unique Quest Utility • High-Stakes Act III Device',
    act: 'act3',
    region: 'black-ring-camp',
    category: 'unique-item',
    subCategory: 'Utility',
    missable: true,
    cutoff: 'enter-the-academy',
    missableWarning:
      'Only offered by the lizard spymaster BEFORE you provoke him into combat—keep Sebille out of initial conversation if you want to obtain it!',
    requirements: ['persuasion'],
    statsOrReward:
      'Unique Lethal Quest Device • Deploying it inside the Heart of the Mother Tree destroys the Mother Tree and floods the Temple of Tir-Cendelius with permanent Deathfog (finish all Elven Temple quests, Delorus, and Alexandar first!).',
    hint: 'Speak calmly with the Shadow Prince east of the Lizard Shrine before drawing steel—he offers a terrifyingly pragmatic tool against his elven rivals.',
    walkthrough: [
      'Approach the Shadow Prince on his terrace east of Zorl-Stissa’s Shrine (if Sebille is in your party, leave her at a distance first so she does not trigger instant combat).',
      'Listen to his warning about the Mother Tree and agree to his plan so he hands you the Deathfog Crate.',
      'OPTIMIZATION TIP: Before ever deploying the Deathfog Crate inside the Temple of Tir-Cendelius, finish Bishop Alexandar’s quest, Magister Delorus’s escort, Jawbone the Merchant trading, and the Altar of Tir-Cendelius—detonating it floods the entire Elven Temple in instant-kill Deathfog!',
      'Max-XP Route: After claiming the Deathfog Crate, you can still kill the Shadow Prince for Sebille’s quest and loot his Heart + Signet, THEN optionally destroy the Mother Tree afterward.',
    ],
    relatedIds: [
      'u-a3-shadow-princes-signet',
      'u-a3-heart-of-the-shadow-prince',
      'sec-a3-temple-of-tir-cendelius-spirits',
    ],
  },
  {
    id: 'u-a3-heart-of-the-shadow-prince',
    title: 'Heart of the Shadow Prince',
    subtitle: 'Unique Quest Relic • Mother Tree Proof',
    act: 'act3',
    region: 'black-ring-camp',
    category: 'unique-item',
    subCategory: 'Quest Relic',
    missable: true,
    cutoff: 'enter-the-academy',
    missableWarning:
      'CRITICAL: Do NOT let an Elf consume this heart via Corpse Eater if you intend to deliver it to the Elven Scion!',
    requirements: ['combat'],
    statsOrReward:
      'Unique Quest Proof • Deliver to the Elven Scion inside the Heart of the Mother Tree to complete "The Mother Tree" quest for major XP, Sebille’s story progression, and high-tier reward gear.',
    hint: 'Carried by the elusive lizard assassin camped in the southeastern volcanic ruins.',
    walkthrough: [
      'Speak with the Elven Scion beneath the Temple of Tir-Cendelius to learn of the Mother Tree’s demand for the Shadow Prince’s death.',
      'Travel to the Shadow Prince’s camp near the lava fields, defeat him and his assassins, and loot the Heart of the Shadow Prince (plus The Shadow Prince’s Signet and Notes).',
      'Do NOT eat the Heart with an Elf character—doing so destroys the quest proof.',
      'Bring the Heart back to the Elven Scion inside the Heart of the Mother Tree to complete the quest (note: if Sebille is in your party, decide carefully whether she accepts or refuses the Mother Tree’s mantle).',
    ],
    relatedIds: [
      'u-a3-shadow-princes-signet',
      'u-a3-deathfog-crate',
      'sec-a3-temple-of-tir-cendelius-spirits',
      'sk-a3-corpse-eater-skills',
    ],
  },
  {
    id: 'u-a3-alexandars-head',
    title: 'Bishop Alexandar’s Head',
    subtitle: 'Unique Quest Relic • Sallow Man’s Bounty',
    act: 'act3',
    region: 'temples-of-the-seven',
    category: 'unique-item',
    subCategory: 'Quest Relic',
    missable: true,
    cutoff: 'enter-the-academy',
    missableWarning:
      'CRITICAL: Do NOT eat this item with an Elf’s Corpse Eater if you plan to turn it in to the Sallow Man or open the Decrepit Altar!',
    requirements: ['combat'],
    statsOrReward:
      'Unique Quest Relic • Opens the Sallow Man’s illusory cave wall via the Decrepit Altar AND turns in to The Sallow Man for quest completion/rewards (alternative: an Elf eating it absorbs Lunar Gate alignment clues, destroying the head).',
    hint: 'Claimed from the fallen Divine Order bishop atop the Temple of Tir-Cendelius if you side against him.',
    walkthrough: [
      'Defeat Bishop Alexandar at the Temple of Tir-Cendelius (claim his Cowl of True Sight and finish Delorus’s escort quest beforehand if desired).',
      'Loot Bishop Alexandar’s Head alongside his staff Divine Reckoning.',
      'Keep it intact in your inventory—do NOT let an Elf consume it unless you intentionally want to skip turning it in to The Sallow Man.',
      'Place Alexandar’s Head onto the Decrepit Altar inside the troll-guarded northern cavern (or dispel the illusion with the Cowl of True Sight) and present it to The Sallow Man.',
    ],
    relatedIds: [
      'u-a3-divine-reckoning',
      'u-a3-and-stay-down',
      'u-a3-black-mirror',
      'sk-a3-corpse-eater-skills',
    ],
  },
  {
    id: 'u-a3-sallow-mans-head',
    title: 'The Sallow Man’s Head',
    subtitle: 'Unique Quest Relic • Bishop Alexandar’s Bounty',
    act: 'act3',
    region: 'sallow-mans-camp',
    category: 'unique-item',
    subCategory: 'Quest Relic',
    missable: true,
    cutoff: 'enter-the-academy',
    missableWarning:
      'Severed proof for Bishop Alexandar at the Elven Temple—deliver it before entering the Academy!',
    requirements: ['combat'],
    coordinates: 'X:268, Y:807',
    statsOrReward:
      'Unique Quest Relic • Deliver to Bishop Alexandar at the Temple of Tir-Cendelius to complete "An Unlikely Patron", gaining Lunar Gate guidance, major Act III XP, and Alexandar’s support.',
    hint: 'Claimed after defeating the pale Black Ring commander deep inside the hidden northern cavern.',
    walkthrough: [
      'Accept Bishop Alexandar’s mission at the Temple of Tir-Cendelius (receiving the Cowl of True Sight).',
      'Infiltrate the Sallow Man’s Cave (X:268, Y:807) and defeat The Sallow Man completely (he revives once mid-fight via the God King’s favour unless killed via lava).',
      'Loot The Sallow Man’s Head (along with Sallow Chainmail and The Sallow Man’s Hand) from his corpse.',
      'Return to Bishop Alexandar at the Elven Temple to deliver the head and collect your XP and Lunar Gate solution.',
    ],
    relatedIds: ['u-a3-sallow-chainmail', 'u-a3-sallow-mans-hand', 'u-a3-cowl-of-true-sight'],
  },
  {
    id: 'u-a3-sallow-mans-hand',
    title: 'The Sallow Man’s Hand',
    subtitle: 'Unique Corpse Eater Relic • Teaches Infect + Lore',
    act: 'act3',
    region: 'sallow-mans-camp',
    category: 'unique-item',
    subCategory: 'Corpse Eater Relic',
    missable: true,
    cutoff: 'enter-the-academy',
    missableWarning:
      'Looted from the northern Black Ring leader’s corpse before entering the Academy; requires an Elf (or Mask of the Shapeshifter) to consume.',
    requirements: ['elf', 'combat'],
    coordinates: 'X:268, Y:807',
    statsOrReward:
      'Unique Consumable Body Part • When eaten by an Elf (or Fane’s Shapeshifter Mask in Elf form), permanently teaches the Necromancer skill Infect AND reveals Moon-alignment lore for Tir-Cendelius, Duna, Xantezza, and Amadia.',
    hint: 'Check the Black Ring leader’s remains closely after defeating him—an Elf can extract both magic and secret temple knowledge from a severed hand.',
    walkthrough: [
      'Defeat The Sallow Man inside his northern cavern (X:268, Y:807).',
      'Loot The Sallow Man’s Hand from his body alongside Sallow Chainmail.',
      'Have an Elf party member (or any character wearing the Mask of the Shapeshifter in Elf form) consume The Sallow Man’s Hand to permanently learn Infect for free and uncover Moon-alignment clues for the Lunar Gate.',
    ],
    relatedIds: ['sk-a3-corpse-eater-skills', 'u-a3-sallow-chainmail', 'sec-a3-lunar-gate-puzzle'],
  },
  {
    id: 'u-a3-paladin-searles-arm',
    title: 'Paladin Searles’s Arm',
    subtitle: 'Unique Corpse Eater Relic • Teaches Corrosive Touch',
    act: 'act3',
    region: 'temples-of-the-seven',
    category: 'unique-item',
    subCategory: 'Corpse Eater Relic',
    missable: true,
    cutoff: 'leave-nameless-isle',
    missableWarning:
      'Found near the central Human shrine—claim and consume with an Elf (or Shapeshifter Mask) before leaving the Nameless Isle.',
    requirements: ['elf', 'spirit-vision'],
    statsOrReward:
      'Unique Consumable Body Part • When eaten by an Elf (or Shapeshifter Mask in Elf form), permanently teaches the Geomancer/Necromancer hybrid skill Corrosive Touch (strips Physical Armour & applies Acid).',
    hint: 'Search the bloody remains near the Altar of Rhalic after clearing or speaking with the factions contesting the central temple.',
    walkthrough: [
      'Visit the Temple / Altar of Rhalic near the center of the Nameless Isle.',
      'Search the area around the shrine (cast Spirit Vision to also converse with the fallen Knight of Rhalic) and pick up Paladin Searles’s Arm.',
      'Have an Elf (or any character shifted into an Elf via Mask of the Shapeshifter) eat Paladin Searles’s Arm to permanently learn Corrosive Touch without crafting a hybrid skillbook.',
    ],
    relatedIds: ['sk-a3-corpse-eater-skills', 'u-a3-black-ring-sacrificial-dagger'],
  },
  {
    id: 'u-a3-phase-capacitor',
    title: 'Phase Capacitors (Eternal Batteries)',
    subtitle: 'Unique Puzzle & Crafting Relics • Multiple Locations',
    act: 'act3',
    region: 'the-academy',
    category: 'unique-item',
    subCategory: 'Utility',
    missable: true,
    cutoff: 'leave-nameless-isle',
    missableWarning:
      'Required to power the Lunar Gate and Academy Energy Barrier—AND serves as a precious substitute crafting ingredient for Armour of the Eternals!',
    requirements: ['crafting'],
    statsOrReward:
      'Unique Eternal Power Cells • Powers the Eternal Conductor at the Lunar Gate and floor pads inside the Academy Energy Barrier puzzle • Crafting Secret: Substitutes for a rare Eternal Artefact when forging Armour of the Eternals (Eternal Plate + Phase Capacitor + Metal Scraps + Source Orb)!',
    hint: 'Collect every glowing cylindrical Eternal battery dropped by temple automatons, hidden in Black Ring caches, and tucked inside Academy desks.',
    walkthrough: [
      'Collect Phase Capacitors across the Nameless Isle: dropped by Eternal constructs around the temples, found in the Sallow Man’s camp, and stored in cabinets/desks inside the Academy (including the Library and storage chambers).',
      'Use 1 Phase Capacitor on the Eternal Conductor beside the Lunar Gate lever once all seven god pillars are aligned.',
      'Inside the Academy, place Phase Capacitors onto the lightning-marked floor conductors alongside aligning the Eternal Reflector light beams to drop the Energy Barrier leading to the Eternal Arbiter.',
      'Crafting Pro-Tip: Carry spare Phase Capacitors into Act IV—combining Eternal Plate + Phase Capacitor + Metal Scraps + Source Orb crafts Armour of the Eternals at your current level (e.g., Level 20 in Arx!) without wasting a precious Eternal Artefact!',
    ],
    relatedIds: [
      'sec-a3-lunar-gate-puzzle',
      'sec-a3-academy-library-and-barrier',
      'col-a3-eternal-artefacts',
      'u-a3-eternal-artefact-act3',
    ],
  },
  {
    id: 'u-a3-eternal-artefact-act3',
    title: 'Eternal Artefact (Arena of the One & Island Reliquaries)',
    subtitle: 'Unique Enchanting Relic • Permanent Gear Upgrade Material',
    act: 'act3',
    region: 'arena-of-the-one',
    category: 'unique-item',
    subCategory: 'Utility',
    missable: true,
    cutoff: 'leave-nameless-isle',
    missableWarning:
      'One of Act III’s final Eternal Artefacts sits inside a side table right inside the Arena of the One—grab it BEFORE triggering the Wellspring climax!',
    requirements: ['crafting', 'wits', 'shovel'],
    statsOrReward:
      'Unique Permanent Enchanting Relic • Combines in Crafting with endgame gear for permanent bonuses (Helmet: +2 Finesse, +1 Huntsman | Chest: +10% Air Res | Gloves: +2 Constitution, +10% Earth Res | Belt: +2 Strength, +1 Warfare | Leggings: +1 Polymorph, +10% Air Res | Boots: +1 Thievery, +0.1 Movement | Amulet: +10% Fire Res, +2% Crit Chance, +5% Dodging | Ring: +10% Poison Res, +1 Scoundrel | Weapons [non-staff/wand]: +25% Air Damage, 15% chance to set Shocked [1 turn]).',
    hint: 'Check ancient reliquaries, Wits dig mounds, Academy desks, AND the left-hand table inside the final Arena chamber before claiming your destiny.',
    walkthrough: [
      'Act III hosts multiple Eternal Artefacts across the island—most missable of all is the one tucked inside the desk/table on the LEFT side of the Arena of the One (facing the Well of Ascension). Loot it before activating the Wellspring!',
      'Other reliable Act III Eternal Artefact locations include: buried dig mound in the southeast corner of the Drowned Temple of Vrogir, chest inside the Eternal Stormblade cave, hidden dig mound near the Place of Longing, hidden dig mound in the far southeastern Lava Fields (requires Jump/Flight), Academy Library desk, chest beside the Proving Ground portal, and an Eternal Sentinel inside the Proving Ground.',
      'Save your Eternal Artefacts to permanently enchant Level 18–20 Arx endgame gear—standouts include Belts (+2 Strength, +1 Warfare!), Helmets (+2 Finesse, +1 Huntsman!), Boots (+1 Thievery!), Amulets (+2% Crit, +5% Dodging!), and non-staff/wand Weapons (+25% Air Damage!).',
    ],
    relatedIds: ['col-a3-eternal-artefacts', 'u-a3-phase-capacitor', 'sec-a3-arena-of-the-one-tactics'],
  },
];
