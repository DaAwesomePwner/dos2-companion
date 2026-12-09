import type { TacticianBuild } from '../../types/tacticianBuilds';

export type {
  AbilityPriority,
  BuildDifficulty,
  BuildRole,
  CivilAbility,
  CombatAbility,
  CoreSkillPlan,
  DamageType,
  EarlyGamePlan,
  PrimaryAttribute,
  TacticianBuild,
} from '../../types/tacticianBuilds';

/**
 * Skill lists are additive per phase: `earlyGame.skillbooks` are the Fort Joy buys,
 * `coreSkills.midGame` adds the Act I–II (Lv 5–12) skills, `coreSkills.lateGame` the Act III–IV
 * Source and Master-tier skills. A skill appears in exactly one phase.
 */
export const TACTICIAN_BUILDS: TacticianBuild[] = [
  {
    id: 'build-two-handed-knight',
    name: 'Two-Handed Warfare Knight',
    role: 'physical',
    tagline: 'Strength juggernaut that strips Physical Armour and knocks the room down.',
    damageTypes: ['Physical'],
    primaryAttributes: ['Strength', 'Wits', 'Memory'],
    attributeNotes:
      'Strength every level until it is comfortably ahead, then Wits for crit chance and initiative. Memory only to 3–5 extra slots for utility. Never level Constitution — Vitality comes from character level and gear, and Tactician enemies kill through armour with CC, not raw damage.',
    combatAbilities: [
      { ability: 'Warfare', note: 'Raise to 10 first: it multiplies every point of physical damage, every skill and auto-attack included.' },
      { ability: 'Scoundrel', note: 'One point for Adrenaline (+2 AP now, −2 AP next turn) — the cheapest burst-turn enabler in the game.' },
      { ability: 'Polymorph', note: 'One point for Chicken Claw and Chameleon Cloak; 3 for Skin Graft; 5 only if you want Apotheosis late.' },
      { ability: 'Aerotheurge', note: 'Two points for Teleportation to drop ranged enemies into melee.' },
      { ability: 'Two-Handed', note: 'Only after Warfare 10 — extra crit multiplier for two-handed weapons.' },
    ],
    civilAbilities: ['Persuasion', 'Telekinesis'],
    keyTalents: ['Executioner', 'Hothead', 'Ambidextrous', 'Five-Star Diner', 'Opportunist'],
    earlyGame: {
      levelRange: 'Fort Joy, Levels 1–4',
      skillbooks: ['Battering Ram', 'Battle Stomp', 'Adrenaline', 'Chicken Claw', 'Chameleon Cloak', 'Teleportation'],
      gear: [
        'Best two-handed axe, sword or mace you can loot or buy — weapon damage drives every Warfare skill',
        'Strength-focused plate pieces to stack Physical Armour',
        'Any +Warfare amulet or ring',
      ],
      notes: [
        'Battering Ram and Battle Stomp are the whole Level 1 game plan: knockdown on a single Physical Armour pool.',
        'Executioner (+2 AP after a kill, once per turn) turns every clean kill into a second attack; set it up by stripping a weak enemy first.',
        'Ambidextrous makes grenades and scrolls cost 1 AP less because a two-hander leaves the off-hand empty — great with Fort Joy grenades.',
        'Chameleon Cloak (Polymorph 1) makes you untargetable for a turn — the best answer to an enemy team that would otherwise focus you.',
      ],
    },
    coreSkills: {
      midGame: ['Whirlwind', 'Crippling Blow', 'Blitz Attack', 'Phoenix Dive', 'Enrage', 'Thick of the Fight', 'Skin Graft'],
      lateGame: ['Onslaught', 'Overpower', 'Challenge', 'Apotheosis'],
    },
    combatLoop: [
      'Turn 1: Battering Ram into the densest cluster, then Battle Stomp the line once their Physical Armour is low.',
      'Teleportation drops a ranged enemy next to you; Phoenix Dive reaches high ground or escapes.',
      'Kill a stripped target to trigger Executioner and spend the bonus AP on Whirlwind or auto-attacks.',
      'Enrage (2 AP) grants guaranteed crits but mutes non-weapon skills for 2 turns — no Adrenaline, Chameleon Cloak, Teleportation or Chicken Claw after it. Enrage + Onslaught (Warfare 3, 4 AP, 2 SP) is 6 AP, more than a normal turn: bank AP or fund it with Adrenaline, Flesh Sacrifice, Haste or an Executioner kill first.',
      'Chicken Claw an armourless enemy that would otherwise act next; Skin Graft resets cooldowns for a second burst turn.',
    ],
    synergies: [
      'Pairs with any physical damage dealer so enemy Physical Armour drops once and stays down.',
      'Loves a Huntsman on high ground to finish targets the Knight knocked down.',
      'Haste from a support makes Enrage + Onslaught turns affordable — never Peace of Mind: it grants 0 AP and its Clear-Minded status cancels Enraged (and vice versa).',
    ],
    originFits: ['fane', 'red-prince', 'beast'],
    originNotes:
      'Fane is S-tier on any build: Time Warp (an extra full turn), Ingenious and Play Dead work equally well on melee and casters. The Red Prince’s Dragon’s Blaze is a cheap fire opener. Beast’s Dwarf Sturdy adds Vitality and Dodging; his Petrifying Touch is Earth damage that checks Magic Armour, so it only lands once a magic ally has stripped the target.',
    difficulty: 'easy',
    loneWolfNotes:
      'Invested points are doubled up to 40 per attribute and 10 per combat ability: 5 invested Warfare = Warfare 10, and 1 point reaches Aerotheurge 2 for Teleportation. Polymorph is not doubled, so pay full price for Chicken Claw/Skin Graft and skip Apotheosis unless you have spare points.',
    relatedEntryIds: [
      'u-a1-sundering-cleaver',
      'u-a2-lohars-two-handed-source-hammer',
      'u-a2-soulforged-blade',
      'u-a4-voor-d-lamas',
      'u-a4-dora-rav',
    ],
  },
  {
    id: 'build-huntsman-ranger',
    name: 'Huntsman Ranger',
    role: 'physical',
    tagline: 'High-ground bow sniper with elemental arrows and safe, reliable damage.',
    damageTypes: ['Physical', 'Fire', 'Poison', 'Water', 'Air'],
    primaryAttributes: ['Finesse', 'Wits', 'Memory'],
    attributeNotes:
      'Finesse every level. Wits to ~20 by mid-game for crit and initiative. Memory just enough to slot Huntsman utility. No Constitution — range and high ground are your defence.',
    combatAbilities: [
      { ability: 'Warfare', note: 'Raise to 10 first: it multiplies all physical damage, every arrow and special arrow included.' },
      { ability: 'Huntsman', note: 'One or two points early for the skills and high-ground bonus; more only after Warfare 10.' },
      { ability: 'Scoundrel', note: 'One point for Adrenaline.' },
      { ability: 'Polymorph', note: 'One point for Chameleon Cloak; 3 for Skin Graft (resets Barrage/Ballistic Shot cooldowns).' },
      { ability: 'Ranged', note: 'Late-game crit and damage once Warfare is capped.' },
    ],
    civilAbilities: ['Lucky Charm', 'Sneaking'],
    keyTalents: ['Elemental Ranger', 'Executioner', 'Hothead', 'Duck Duck Goose', 'Five-Star Diner', 'Glass Cannon'],
    earlyGame: {
      levelRange: 'Fort Joy, Levels 1–4',
      skillbooks: ['Ricochet', 'Elemental Arrowheads', 'First Aid', 'Pin Down', 'Tactical Retreat', 'Adrenaline'],
      gear: [
        'Best bow or crossbow available — crossbows hit ~10% harder but cost −1.0m movement; bows keep you mobile',
        'Finesse leather armour with Wits or Ranged bonuses',
        'Stockpile special arrows (knockdown, freezing, stun) from loot and crafting',
      ],
      notes: [
        'Ricochet and Elemental Arrowheads are the best Level 1 Huntsman combo. As an Elf, Flesh Sacrifice leaves a blood puddle: Elemental Arrowheads on Blood adds extra Physical damage that Warfare multiplies.',
        'Always start combat from high ground — the Huntsman bonus applies to every shot. Tactical Retreat is your jump back up.',
        'Skip Far Out Man: it does not extend basic bow/crossbow attack range or Ricochet’s bounce radius. Hothead and Executioner add far more damage.',
        'Glass Cannon (full AP every turn) is strong but armour no longer protects you from CC — only take it if you can reliably stay out of reach on high ground.',
      ],
    },
    coreSkills: {
      midGame: ['Ballistic Shot', 'Marksman’s Fang', 'Sky Shot', 'Reactive Shot', 'Glitter Dust', 'Barrage', 'Chameleon Cloak', 'Skin Graft'],
      lateGame: ['Arrow Spray', 'Arrow Storm', 'Assassinate'],
    },
    combatLoop: [
      'Pre-position on high ground with a clear line of sight before triggering dialogue or combat.',
      'Flesh Sacrifice (Elf) for +1 AP and +10% damage, then Elemental Arrowheads on the blood and Ricochet/Ballistic Shot the target the melee is stripping.',
      'Special arrows (Knockdown, Freezing, Stun) roll damage from your bow, Finesse and Warfare before converting to their element — Freezing/Stun Arrows therefore hit Magic Armour, Knockdown Arrows Physical.',
      'Tactical Retreat away when melee closes in; Duck Duck Goose means no attacks of opportunity on the way out.',
      'Spend Source on Arrow Storm only when it finishes several stripped enemies; Barrage + Skin Graft is the non-Source single-target finisher.',
    ],
    synergies: [
      'Ideal finisher behind a Warfare Knight; both chew through Physical Armour.',
      'Elemental Arrowheads turn a Pyro or Hydro ally’s surfaces into bonus damage.',
      'Glitter Dust cancels enemy Invisibility and Dodging buffs for the rest of the party.',
    ],
    originFits: ['sebille', 'ifan', 'lohse'],
    originNotes:
      'Sebille’s Elf Flesh Sacrifice (+1 AP, +10% damage and a blood surface for Elemental Arrowheads) makes her the strongest Ranger. Ifan starts as a Wayfarer with bow skills and his Soul Wolf. Lohse works if you prefer her story with a physical role.',
    difficulty: 'easy',
    loneWolfNotes:
      'Doubling means 5 invested Warfare = 10, and single-point dips (Scoundrel, Huntsman) count twice. Glass Cannon and Lone Wolf are mutually exclusive — Lone Wolf’s AP bonus covers most of what Glass Cannon gave you.',
    relatedEntryIds: [
      'u-a1-holinds-bow',
      'u-a2-vard-dlayal',
      'u-a2-fingal-boyds-limited-edition',
      'u-a3-delorus-bow',
      'u-a4-deiseis-riveil',
    ],
  },
  {
    id: 'build-scoundrel-assassin',
    name: 'Scoundrel Assassin',
    role: 'physical',
    tagline: 'Dagger backstabber with huge crits, mobility and hard single-target removal.',
    damageTypes: ['Physical'],
    primaryAttributes: ['Finesse', 'Wits', 'Memory'],
    attributeNotes:
      'Finesse first, then Wits for initiative so you act before targets do. Memory only for a few Scoundrel, Warfare and Polymorph utility skills. No Constitution.',
    combatAbilities: [
      { ability: 'Warfare', note: 'Raise to 10 first: it multiplies all physical damage and beats Scoundrel and Dual Wielding point-for-point.' },
      { ability: 'Scoundrel', note: '1–2 points early for Adrenaline, Backlash and Cloak and Dagger; raise after Warfare 10 for crit multiplier and movement.' },
      { ability: 'Polymorph', note: 'One point for Chicken Claw and Chameleon Cloak; 3 for Skin Graft.' },
      { ability: 'Dual Wielding', note: 'Only once Warfare and Scoundrel are high — small damage and Dodging bonus.' },
    ],
    civilAbilities: ['Thievery', 'Sneaking', 'Lucky Charm'],
    keyTalents: ['Executioner', 'Hothead', 'Five-Star Diner', 'Glass Cannon'],
    earlyGame: {
      levelRange: 'Fort Joy, Levels 1–4',
      skillbooks: ['Adrenaline', 'Backlash', 'Battering Ram', 'Crippling Blow', 'Chicken Claw', 'Chloroform'],
      gear: [
        'Pair of daggers — backstabs only work with daggers',
        'Finesse leather armour with Scoundrel or Warfare bonuses',
        'Any +Wits accessory for initiative and crit',
      ],
      notes: [
        'Adrenaline (+2 AP now, −2 AP next turn) on the turn you kill; Backlash lands you behind the target for a backstab.',
        'Warfare weapon skills (Battering Ram, Crippling Blow, later Battle Stomp and Whirlwind) backstab too when you attack from behind with daggers.',
        'Choose Executioner (+2 AP after a kill) or The Pawn (free movement each turn) — the two are mutually exclusive. Executioner suits a Warfare-first assassin.',
        'Glass Cannon gives full AP every turn but armour no longer stops CC — never end a turn in the open; Cloak and Dagger or Chameleon Cloak out.',
      ],
    },
    coreSkills: {
      midGame: ['Battle Stomp', 'Whirlwind', 'Cloak and Dagger', 'Rupture Tendons', 'Chameleon Cloak', 'Sawtooth Knife', 'Daggers Drawn', 'Gag Order', 'Skin Graft'],
      lateGame: ['Mortal Blow', 'Fan of Knives', 'Onslaught'],
    },
    combatLoop: [
      'Start the fight from Sneaking behind a priority target (healer or archer).',
      'Adrenaline, then backstab with Daggers Drawn, Crippling Blow or Whirlwind — backstabs already crit 100% of the time, so never waste AP on Enrage (it would also mute Adrenaline, Cloak and Dagger and Chameleon Cloak).',
      'Rupture Tendons + Chicken Claw: a Chickened enemy runs around and takes Rupture Tendons damage every step it moves.',
      'A kill triggers Executioner (+2 AP, once per turn); spend it on Cloak and Dagger to escape, or Chameleon Cloak if you are stuck in melee.',
      'Mortal Blow finishes targets: it kills outright below 20% Vitality and hits twice as hard from Sneaking or Invisible.',
    ],
    synergies: [
      'Works best when the party focuses Physical Armour, letting knockdowns and Chicken Claw land on the rogue’s target.',
      'Teleportation or Nether Swap from an ally places the rogue behind the backline.',
      'Gag Order shuts down enemy casters once a magic ally strips their Magic Armour.',
    ],
    originFits: ['sebille', 'red-prince', 'fane'],
    originNotes:
      'Sebille starts with Scoundrel skills and Break the Shackles; Elf Flesh Sacrifice adds +1 AP and +10% damage for burst turns. Fane’s Time Warp gives a second assassination turn, and the Red Prince is viable as a Lizard rogue.',
    difficulty: 'moderate',
    loneWolfNotes:
      'Invest 5 points for Warfare 10; a single point gives Scoundrel 2 for Cloak and Dagger. Polymorph is not doubled. Lone Wolf replaces Glass Cannon (they are exclusive) and its extra AP makes double-backstab turns routine.',
    relatedEntryIds: [
      'u-a1-chastity',
      'u-a2-fancy-dagger',
      'u-a3-shadow-princes-signet',
      'u-a4-kallisteis',
      'u-a4-domoh-dumora',
    ],
  },
  {
    id: 'build-polymorph-shapeshifter',
    name: 'Polymorph Shapeshifter',
    role: 'physical',
    tagline: 'Warfare bruiser that uses Polymorph for wings, disarms, petrification and cooldown resets.',
    damageTypes: ['Physical'],
    primaryAttributes: ['Strength', 'Wits', 'Memory'],
    attributeNotes:
      'Strength every level; Polymorph’s +1 attribute point per level is additive and small, so it is a utility school, not a damage one. Wits after Strength is comfortable. Memory for the wide Polymorph toolkit. No Constitution.',
    combatAbilities: [
      { ability: 'Warfare', note: 'Raise to 10 first: it multiplies all physical damage, far more than Polymorph’s +1 Strength per point.' },
      { ability: 'Polymorph', note: '1–3 points early for Chicken Claw, Tentacle Lash, Bull Horns, Spread Your Wings and Skin Graft; 5 for Apotheosis late.' },
      { ability: 'Scoundrel', note: 'One point for Adrenaline.' },
      { ability: 'Two-Handed', note: 'Crit multiplier with a two-handed weapon once Warfare is capped.' },
    ],
    civilAbilities: ['Persuasion', 'Telekinesis'],
    keyTalents: ['Executioner', 'Hothead', 'Ambidextrous', 'Five-Star Diner'],
    earlyGame: {
      levelRange: 'Fort Joy, Levels 1–4',
      skillbooks: ['Chicken Claw', 'Tentacle Lash', 'Bull Horns', 'Battering Ram', 'Battle Stomp', 'Adrenaline'],
      gear: [
        'Two-handed weapon with Strength scaling',
        'Strength plate armour for Physical Armour',
        '+Polymorph or +Warfare gear where available',
      ],
      notes: [
        'Bull Horns grants the Bull Rush charge — a cheap gap-closer that hits everything in its path.',
        'Tentacle Lash disarms enemies once their Physical Armour is gone.',
        'Keep Warfare ahead of Polymorph; Polymorph dips are for skills, not damage.',
      ],
    },
    coreSkills: {
      midGame: ['Spread Your Wings', 'Chameleon Cloak', 'Medusa Head', 'Heart of Steel', 'Whirlwind', 'Crippling Blow', 'Phoenix Dive', 'Flay Skin', 'Skin Graft'],
      lateGame: ['Apotheosis', 'Onslaught', 'Overpower'],
    },
    combatLoop: [
      'Spread Your Wings or Phoenix Dive early to bypass terrain and reach backline targets.',
      'Battering Ram knocks enemies down once Physical Armour is low; Bull Rush (from Bull Horns) reaches the backline and applies Bleeding, not knockdown.',
      'Tentacle Lash or Chicken Claw an armourless enemy before it acts.',
      'Skin Graft resets your cooldowns for a second burst turn. Apotheosis (Polymorph 5, 2 AP, 3 SP) late cuts the Source cost of every skill by 3 (to 0) and boosts attributes — it does not touch cooldowns, so chain Source skills like Onslaught under it.',
      'Medusa Head petrifies a group with depleted Magic Armour — only worth slotting if a magic ally strips it.',
    ],
    synergies: [
      'Fits physical parties: knockdown, disarm and Chicken Claw all check Physical Armour (Medusa Head is the exception).',
      'Medusa Head pairs with magic allies who strip Magic Armour.',
      'Flay Skin lowers enemy resistances for the whole party.',
    ],
    originFits: ['fane', 'beast', 'red-prince'],
    originNotes:
      'Fane’s Time Warp, Ingenious and Play Dead suit any build, a shapeshifter included. Beast (Dwarf Sturdy; Petrifying Touch checks Magic Armour) and the Red Prince (Dragon’s Blaze) bring strong melee racials.',
    difficulty: 'moderate',
    loneWolfNotes:
      'Polymorph is NOT doubled by Lone Wolf, so its free attribute point is a poor investment — buy only the Polymorph levels a skill needs. Put the doubled points into Warfare (5 invested = 10) and Scoundrel (1 invested = 2).',
    relatedEntryIds: [
      'u-a1-sundering-cleaver',
      'u-a2-an-mey-falin',
      'u-a4-rutoma-rivelleis',
      'u-a4-last-one-standing',
      'u-a4-dora-rav',
    ],
  },
  {
    id: 'build-necro-death-knight',
    name: 'Necro-Warfare Death Knight',
    role: 'physical',
    tagline: 'Self-healing Strength melee that turns damage dealt into Vitality and Magic Armour.',
    damageTypes: ['Physical'],
    primaryAttributes: ['Strength', 'Wits', 'Memory'],
    attributeNotes:
      'Strength first, Wits second. Memory for the utility Necromancer skills (Bone Cage, Living on the Edge, Death Wish, Shackles of Pain). No Constitution — Necromancer lifesteal refills Vitality faster than extra max HP.',
    combatAbilities: [
      { ability: 'Warfare', note: 'Raise to 10 first: it multiplies all physical damage, and more damage means more lifesteal.' },
      { ability: 'Necromancer', note: '2–3 points for the utility skills; every point heals you for a share of the Vitality damage you deal. Necromancer does not raise damage.' },
      { ability: 'Scoundrel', note: 'One point for Adrenaline.' },
      { ability: 'Two-Handed', note: 'Crit multiplier once Warfare is capped.' },
    ],
    civilAbilities: ['Persuasion', 'Telekinesis'],
    keyTalents: ['Executioner', 'Living Armour', 'Five-Star Diner', 'Ambidextrous'],
    earlyGame: {
      levelRange: 'Fort Joy, Levels 1–4',
      skillbooks: ['Battering Ram', 'Battle Stomp', 'Crippling Blow', 'Adrenaline', 'Blood Sucker'],
      gear: [
        'Two-handed weapon with Strength scaling',
        'Strength plate armour',
        '+Necromancer or +Warfare accessories',
      ],
      notes: [
        'Living Armour converts part of every heal into Magic Armour — and Necromancer lifesteal counts as healing, so this build actually feeds it.',
        'Bone Cage (Physical Armour per nearby corpse) and Living on the Edge (cannot drop below 1 Vitality for 2 turns) are Level 9 Adept books — they arrive in Act II, so Fort Joy is plain Warfare plus Blood Sucker.',
        'Stay a Strength warrior: Intelligence-scaling Necromancer damage spells like Grasp of the Starved and Mosquito Swarm do little for this build.',
      ],
    },
    coreSkills: {
      midGame: ['Whirlwind', 'Bone Cage', 'Living on the Edge', 'Death Wish', 'Shackles of Pain', 'Decaying Touch', 'Phoenix Dive', 'Thick of the Fight'],
      lateGame: ['Onslaught', 'Overpower', 'Challenge'],
    },
    combatLoop: [
      'Open with Battering Ram or Battle Stomp into clustered enemies.',
      'Living on the Edge (lasts 2 turns) before diving a group you can’t kill in one round.',
      'Bone Cage after the first kills — it scales with nearby corpses.',
      'Death Wish on the turn you are already low on Vitality, then let lifesteal and Living Armour refill you.',
      'Decaying Touch needs 0 Physical Armour. Undead already take damage from healing; Decaying additionally turns Poison into damage on them, so use it on undead enemies before a Geomancer ally poisons them.',
    ],
    synergies: [
      'Fits all-physical parties; self-sustain reduces the support load.',
      'Shackles of Pain on the biggest hitter discourages the Tactician AI from focusing you.',
      'Works with Huntsman/Scoundrel to keep Physical Armour pressure on one target.',
    ],
    originFits: ['fane', 'red-prince', 'beast'],
    originNotes:
      'Fane is the thematic Necromancer origin and his Time Warp, Ingenious and Play Dead suit any build; remember ally heals hurt him, so lean on lifesteal and Bone Cage instead. Red Prince and Beast offer strong melee racials.',
    difficulty: 'moderate',
    loneWolfNotes:
      'Invest 5 for Warfare 10 and 1–2 for Necromancer 2–4: doubled Necromancer means doubled lifesteal, which with Lone Wolf’s bigger armour pools makes this one of the sturdiest duo builds.',
    relatedEntryIds: [
      'u-a1-the-reckoning',
      'u-a2-mordus-amulet',
      'u-a2-elven-axe',
      'u-a4-devourers-heart',
    ],
  },
  {
    id: 'build-pyro-geo-conjurer',
    name: 'Pyro/Geo Fire-Poison Caster',
    role: 'magical',
    tagline: 'Intelligence caster that blasts Magic Armour with fire, poison and armour-piercing statuses.',
    damageTypes: ['Fire', 'Poison', 'Earth'],
    primaryAttributes: ['Intelligence', 'Wits', 'Memory'],
    attributeNotes:
      'Intelligence every level; Wits for crit (Savage Sortilege) and initiative. Memory for core spells. No Constitution.',
    combatAbilities: [
      { ability: 'Pyrokinetic', note: 'Fire damage multiplier and the core damage spells.' },
      { ability: 'Geomancer', note: 'Poison/Earth damage, Worm Tremor, Fortify and surfaces.' },
      { ability: 'Aerotheurge', note: 'Two points for Teleportation to stack enemies on your fire and poison.' },
      { ability: 'Huntsman', note: '1–2 points for the crafted Throw Explosive Trap (Pyro 1 + Huntsman 1) and Deploy Mass Traps (Pyro 2 + Huntsman 2).' },
      { ability: 'Scoundrel', note: 'One point for Adrenaline.' },
    ],
    civilAbilities: ['Loremaster', 'Persuasion'],
    keyTalents: ['Savage Sortilege', 'Elemental Affinity', 'Torturer', 'Hothead', 'Glass Cannon'],
    earlyGame: {
      levelRange: 'Fort Joy, Levels 1–4',
      skillbooks: ['Searing Daggers', 'Ignition', 'Fossil Strike', 'Poison Dart', 'Throw Explosive Trap', 'Adrenaline'],
      gear: [
        'Wand or staff with fire/poison damage',
        'Intelligence robes or mage armour',
        '+Pyrokinetic or +Geomancer accessories',
      ],
      notes: [
        'Fossil Strike (Earth) and Searing Daggers (Fire) make strong early burst against Magic Armour.',
        'Torturer makes Burning, Poisoned, Bleeding and Entangled ignore armour — your damage-over-time ticks start landing on turn 1.',
        'Elemental Affinity cuts spell AP cost by 1 while you stand on a surface of the spell’s element — stand in your own fire/poison only if you resist it (or are undead in poison).',
        'Glass Cannon (full AP every turn) means armour no longer blocks CC on you — keep distance and Teleportation ready.',
      ],
    },
    coreSkills: {
      midGame: ['Fireball', 'Laser Ray', 'Worm Tremor', 'Poison Wave', 'Acid Spores', 'Impalement', 'Deploy Mass Traps', 'Spontaneous Combustion', 'Fortify', 'Peace of Mind', 'Teleportation'],
      lateGame: ['Epidemic of Fire', 'Meteor Shower', 'Earthquake', 'Supernova', 'Pyroclastic Eruption'],
    },
    combatLoop: [
      'Torturer + Worm Tremor: Entangled ignores armour with Torturer, rooting a whole group for 3 turns through full Magic Armour.',
      'Lay poison with Poison Dart, then ignite it with Searing Daggers or Ignition for explosions; Burning and Poisoned tick through armour thanks to Torturer.',
      'Fireball and Laser Ray strip Magic Armour across a line or cluster; Impalement and Spontaneous Combustion finish priority targets.',
      'Teleportation (and an ally’s Nether Swap) stacks enemies together before Pyroclastic Eruption, Deploy Mass Traps or Supernova.',
      'Keep living allies out of poison clouds before igniting; undead allies like Fane are healed by poison instead.',
    ],
    synergies: [
      'Pairs best with a Master of Sparks Battlemage: both use Fire, so Burning never fights an ally’s Wet.',
      'Keep away from Hydro/Aero targets — Water puts out your fire and Burning evaporates their Wet.',
      'Supports physical allies with Fortify and Peace of Mind.',
    ],
    originFits: ['lohse', 'fane', 'red-prince'],
    originNotes:
      'Lohse is a natural mage; Fane’s Time Warp, Ingenious and Play Dead suit every caster and he is healed by poison. The Red Prince leans into fire with Dragon’s Blaze.',
    difficulty: 'easy',
    loneWolfNotes:
      'Doubling turns 1 invested point into Aerotheurge 2 for Teleportation and Huntsman 2 for Deploy Mass Traps. Lone Wolf and Glass Cannon are exclusive — drop Glass Cannon.',
    relatedEntryIds: [
      'u-a1-turtles-claw',
      'u-a2-homemade-explosives',
      'u-a2-hannags-ring',
      'u-a4-falone-girt',
      'u-a4-loics-discipline',
    ],
  },
  {
    id: 'build-hydro-aero-stormcaller',
    name: 'Hydro/Aero Storm-Freeze Caster',
    role: 'magical',
    tagline: 'Control mage that freezes and shocks enemies while keeping allies safe.',
    damageTypes: ['Water', 'Air'],
    primaryAttributes: ['Intelligence', 'Wits', 'Memory'],
    attributeNotes:
      'Intelligence for damage, Wits for initiative and crits, Memory for a broad toolkit of control skills. No Constitution.',
    combatAbilities: [
      { ability: 'Hydrosophist', note: 'Water damage, Freeze set-ups, healing and Magic Armour restoration.' },
      { ability: 'Aerotheurge', note: 'Air damage, Stuns, Teleportation and Nether Swap.' },
      { ability: 'Scoundrel', note: 'One point for Adrenaline.' },
      { ability: 'Polymorph', note: 'One point for Chameleon Cloak.' },
    ],
    civilAbilities: ['Loremaster', 'Persuasion'],
    keyTalents: ['Savage Sortilege', 'Elemental Affinity', 'Hothead', 'Glass Cannon', 'Far Out Man'],
    earlyGame: {
      levelRange: 'Fort Joy, Levels 1–4',
      skillbooks: ['Hail Strike', 'Electric Discharge', 'Rain', 'Armour of Frost', 'Blinding Radiance'],
      gear: [
        'Wand or staff with water/air damage',
        'Intelligence robes',
        '+Hydrosophist or +Aerotheurge accessories',
      ],
      notes: [
        'Rain + Electric Discharge is the classic early Stun once Magic Armour drops (Wet + Shocked = Stunned).',
        'Frozen needs Wet + Chilled (or Chilled twice) on a target with 0 Magic Armour.',
        'Glass Cannon (full AP every turn) means armour no longer protects you from CC — Armour of Frost on yourself does not help with it.',
      ],
    },
    coreSkills: {
      midGame: ['Ice Fan', 'Winter Blast', 'Pressure Spike', 'Global Cooling', 'Chain Lightning', 'Superconductor', 'Shocking Touch', 'Teleportation', 'Nether Swap', 'Chameleon Cloak'],
      lateGame: ['Hail Storm', 'Thunderstorm', 'Closed Circuit', 'Tornado', 'Deep Freeze'],
    },
    combatLoop: [
      'Use Rain or Winter Blast to create water/ice surfaces under enemies.',
      'Strip Magic Armour with Hail Strike and Ice Fan (Pressure Spike joins from Level 9).',
      'Follow with Electric Discharge or Chain Lightning to Stun.',
      'Freeze or Stun the priority target before it acts.',
      'Use Armour of Frost or Restoration to protect allies.',
    ],
    synergies: [
      'Pairs with a Summoner or physical damage; work a different cluster from any fire caster so Wet and Burning never cancel.',
      'Enables physical allies by locking down casters.',
      'Teleportation and Nether Swap provide positioning tools.',
    ],
    originFits: ['lohse', 'fane', 'ifan'],
    originNotes:
      'Lohse is a natural caster; Fane’s Time Warp, Ingenious and Play Dead suit every caster. Ifan can pivot into Hydro/Aero if you want his story in a magic party.',
    difficulty: 'moderate',
    loneWolfNotes:
      'Doubled Hydro/Aero reach Master-tier requirements early. Lone Wolf replaces Glass Cannon (mutually exclusive); Polymorph is not doubled, so Chameleon Cloak still costs a full point.',
    relatedEntryIds: [
      'u-a1-radekas-thorn',
      'u-a1-amulet-of-the-deep',
      'u-a3-divine-reckoning',
      'u-a4-shattergrasp',
      'u-a4-confiscated-ancient-empire-air-staff',
    ],
  },
  {
    id: 'build-incarnate-summoner',
    name: 'Incarnate Summoner',
    role: 'magical',
    tagline: 'Rushes Summoning 10 for the Incarnate Champion and buffs it with infusions.',
    damageTypes: ['Physical', 'Fire', 'Water', 'Poison', 'Air'],
    primaryAttributes: ['Wits', 'Memory', 'Intelligence'],
    attributeNotes:
      'Summons scale with Summoning and your level, not your attributes. Wits so you act first and summon before enemies move; Memory for infusions; Intelligence only for your own spells. No Constitution.',
    combatAbilities: [
      { ability: 'Summoning', note: 'Rush to 10: at Summoning 10 the Incarnate becomes the Incarnate Champion, the strongest summon in the game.' },
      { ability: 'Pyrokinetic', note: 'One point for Fire Infusion, Haste and Peace of Mind; more for Necrofire Infusion late.' },
      { ability: 'Aerotheurge', note: 'Two points for Teleportation; also unlocks the Electric and Cursed Electric Infusions.' },
    ],
    civilAbilities: ['Persuasion', 'Loremaster'],
    keyTalents: ['Mnemonic', 'Far Out Man', 'Five-Star Diner'],
    earlyGame: {
      levelRange: 'Fort Joy, Levels 1–4',
      skillbooks: ['Conjure Incarnate', 'Elemental Totem', 'Dimensional Bolt', 'Farsight Infusion', 'Fire Infusion', 'Power Infusion'],
      gear: [
        'Gear with +Summoning',
        'Wits and Memory accessories',
        'Any wand — your own damage is a bonus, not the plan',
      ],
      notes: [
        'Blood Incarnate: Conjure Incarnate on a blood surface for a Physical Incarnate — the strongest Act I summon, and it hits Physical Armour alongside your melee.',
        'Farsight Infusion (Level 1) turns the Incarnate into a ranged attacker; Power Infusion (Level 4) adds a big damage buff.',
        'Fire Infusion is crafted from a non-Source Summoning book plus a non-Source Pyrokinetic book; put 1 point in Pyrokinetic to cast it.',
        'Skip Savage Sortilege: it only lets your own spells crit — the Incarnate and Totems never benefit.',
      ],
    },
    coreSkills: {
      midGame: ['Supercharger', 'Soul Mate', 'Rallying Cry', 'Shadow Infusion', 'Planar Gateway', 'Haste', 'Teleportation'],
      lateGame: ['Cursed Electric Infusion', 'Necrofire Infusion', 'Warp Infusion', 'Dominate Mind', 'Cannibalise'],
    },
    combatLoop: [
      'Summon the Incarnate before or on turn 1 on the surface that sets its element (blood for Physical).',
      'Infuse it immediately — Power/Farsight early, Cursed Electric, Necrofire or Warp Infusion late.',
      'Rallying Cry restores your summons’ Vitality and Magic Armour (it adds no damage) — use it to keep the Incarnate standing; Soul Mate shares healing with an ally.',
      'Supercharger destroys the buffed summon at the end of its next turn: use it only on a disposable summon (Bone Widow, Bloated Corpse, Elemental Totem), an Incarnate about to expire, or to finish a fight — never on a fresh Source-infused Incarnate Champion while Conjure Incarnate is on cooldown.',
      'Drop Elemental Totems at chokepoints to soak attacks and add damage.',
      'Dominate Mind a stripped enemy to turn it against its allies.',
    ],
    synergies: [
      'Summons serve as frontline bodies and draw Tactician AI focus away from squishy allies.',
      'Pairs with a Hydro/Aero caster: both work at range and the Incarnate does not care which surface it fights on.',
      'Planar Gateway repositions summons or allies.',
    ],
    originFits: ['ifan', 'lohse', 'fane'],
    originNotes:
      'Ifan’s Summon Ifan’s Soul Wolf scales with Summoning (it can’t be out alongside his Incarnate). Lohse and Fane can easily pivot into Summoning, and Fane’s Time Warp doubles your buff turn.',
    difficulty: 'easy',
    loneWolfNotes:
      'Lone Wolf reaches Summoning 10 by investing only 5 — the Incarnate Champion comes online in Act I instead of Act II. One point reaches Aerotheurge 2 for Teleportation.',
    relatedEntryIds: [
      'u-a2-chamore-doran',
      'u-a2-sourcerers-ring',
      'u-a4-ruvola',
      'u-a4-band-of-the-faithful',
    ],
  },
  {
    id: 'build-necro-blood-mage',
    name: 'Necromancer Blood Mage',
    role: 'hybrid',
    tagline: 'Intelligence caster dealing Warfare-scaled Physical damage with blood magic and corpse explosions.',
    damageTypes: ['Physical'],
    primaryAttributes: ['Intelligence', 'Wits', 'Memory'],
    attributeNotes:
      'Necromancer spells scale with Intelligence but deal Physical damage, so they hit Physical Armour alongside your melee. Wits for initiative, Memory for a deep spell bar. No Constitution.',
    combatAbilities: [
      { ability: 'Warfare', note: 'Raise to 10 first: it multiplies all Physical damage, Necromancer spells and Corpse Explosions included.' },
      { ability: 'Necromancer', note: '2–3 points for skills and lifesteal; it does not scale spell damage.' },
      { ability: 'Pyrokinetic', note: '1 point for Corpse Explosion (Pyro 1 + Necro 1), 2 for Mass Corpse Explosion (Pyro 2 + Necro 2).' },
      { ability: 'Scoundrel', note: 'One point for Adrenaline.' },
      { ability: 'Hydrosophist', note: 'One point for the crafted Raining Blood (Hydro 1 + Necro 1); 3 late for Blood Storm.' },
      { ability: 'Polymorph', note: '3 for Skin Graft, 5 late for Apotheosis.' },
    ],
    civilAbilities: ['Loremaster', 'Persuasion'],
    keyTalents: ['Elemental Affinity', 'Savage Sortilege', 'Executioner', 'Hothead'],
    earlyGame: {
      levelRange: 'Fort Joy, Levels 1–4',
      skillbooks: ['Mosquito Swarm', 'Raining Blood', 'Blood Sucker', 'Corpse Explosion', 'Bouncing Shield', 'Adrenaline'],
      gear: [
        'Wand plus shield — Bouncing Shield is a strong Act I–II Warfare filler',
        'Intelligence armour',
        '+Necromancer or +Warfare accessories',
      ],
      notes: [
        'Elemental Affinity is the #1 talent: standing in blood cuts Necromancer spell costs by 1 AP, and Raining Blood or Elf Flesh Sacrifice makes the blood.',
        'Raining Blood is crafted from two non-Source books, one Necromancer and one Hydrosophist (a Source book as one of the two crafts Blood Storm instead).',
        'Never take Leech — it drinks the blood puddles your Elemental Affinity needs.',
        'Corpse Explosion (Pyro 1 + Necro 1) turns every kill into AoE Physical damage that Warfare multiplies.',
      ],
    },
    coreSkills: {
      midGame: ['Infect', 'Shackles of Pain', 'Mass Corpse Explosion', 'Death Wish', 'Bone Cage', 'Living on the Edge', 'Last Rites', 'Skin Graft'],
      lateGame: ['Grasp of the Starved', 'Blood Storm', 'Apotheosis'],
    },
    combatLoop: [
      'Raining Blood (or Flesh Sacrifice as an Elf) to put blood under you, then cast at −1 AP from Elemental Affinity.',
      'Mosquito Swarm and Bouncing Shield strip Physical Armour on the party’s focus target.',
      'Corpse Explosion / Mass Corpse Explosion on the first corpses for AoE Physical damage.',
      'Shackles of Pain on a dangerous enemy mirrors damage you take onto it; the Tactician AI recognises the link and avoids hitting you — use it to deter focus fire, or to mirror your own self-damage (Flesh Sacrifice) onto the target.',
      'Grasp of the Starved or Blood Storm late: Apotheosis drops their Source cost by 3 (to 0), and Skin Graft resets cooldowns for a second rotation.',
    ],
    synergies: [
      'Fits all-physical parties as a ranged Physical damage dealer with zero gear overlap (Intelligence gear).',
      'Melee allies’ kills feed Corpse Explosion.',
      'Living on the Edge and Bone Cage cover the party’s lack of a dedicated healer.',
    ],
    originFits: ['sebille', 'fane', 'lohse'],
    originNotes:
      'Sebille is the strongest Blood Mage: Elf Flesh Sacrifice costs 0 AP, gives +1 AP and +10% damage, and creates the blood surface for Elemental Affinity. Fane is the thematic necromancer and his Time Warp, Ingenious and Play Dead suit any caster. Lohse can pivot into blood magic.',
    difficulty: 'moderate',
    loneWolfNotes:
      'Every dip halves in cost — 1 point each for Pyro 2, Hydro 2 and Necro 2 — except Polymorph, which is not doubled: Skin Graft still costs 3 and Apotheosis 5 invested points.',
    relatedEntryIds: [
      'u-a2-danna-dumora',
      'u-a2-mordus-amulet',
      'u-a4-ave-layal',
      'u-a4-last-one-standing',
    ],
  },
  {
    id: 'build-hydro-battle-medic',
    name: 'Hydro/Geo Armour & CC-Cleanse Support',
    role: 'support',
    tagline: 'Prevents CC with proactive armour and cleanses it when it lands — reactive healing comes last.',
    damageTypes: ['Water'],
    primaryAttributes: ['Wits', 'Memory', 'Intelligence'],
    attributeNotes:
      'Armour restoration scales with Hydrosophist (Magic) and Geomancer (Physical); neither uses Intelligence, which only raises Water damage. Wits first so you act before enemies and armour up the target they will hit; Memory for a full support bar.',
    combatAbilities: [
      { ability: 'Hydrosophist', note: 'Armour of Frost, Cryogenic Stasis, Magic Armour restoration and healing; 3 for Arcane Stitch (a Hydrosophist 3 Source skillbook).' },
      { ability: 'Geomancer', note: 'Fortify and Mend Metal restore Physical Armour for melee allies.' },
      { ability: 'Huntsman', note: 'One point for First Aid — a cheap CC cleanse.' },
      { ability: 'Summoning', note: 'Two points for Soul Mate (Summoning 2).' },
      { ability: 'Necromancer', note: 'Two points for Living on the Edge (Necromancer 2).' },
    ],
    civilAbilities: ['Persuasion', 'Loremaster'],
    keyTalents: ['Mnemonic', 'Far Out Man', 'Five-Star Diner', 'Elemental Affinity'],
    earlyGame: {
      levelRange: 'Fort Joy, Levels 1–4',
      skillbooks: ['Armour of Frost', 'Fortify', 'First Aid', 'Rain', 'Restoration'],
      gear: [
        'Wand or staff with water damage',
        'Wits accessories for initiative',
        '+Hydrosophist or +Geomancer accessories',
      ],
      notes: [
        'Tactician enemies kill with CC, not damage: Armour of Frost and Fortify on the ally they are about to hit beats any heal afterwards.',
        'First Aid strips common CC and bleeds from allies — keep it on the hotbar from Level 1. (Cleanse Wounds is crafted from Hydrosophist 1 + Warfare 1 books and needs a Warfare point, so this build skips it.)',
        'Restoration heals over time; undead allies (Fane) are damaged by it — heal them with poison instead.',
      ],
    },
    coreSkills: {
      midGame: ['Cryogenic Stasis', 'Arcane Stitch', 'Soul Mate', 'Mend Metal', 'Living on the Edge', 'Healing Ritual', 'Winter Blast'],
      lateGame: ['Deep Freeze', 'Hail Storm'],
    },
    combatLoop: [
      'Before enemies act, Armour of Frost or Fortify whoever the Tactician AI will target next (usually the lowest-armour ally in reach).',
      'Cleanse CC immediately with First Aid so the ally keeps its turn.',
      'Cryogenic Stasis or Living on the Edge on an ally who would otherwise die.',
      'Soul Mate a frontliner so heals and Arcane Stitch go further.',
      'Spare AP goes into Winter Blast or Rain to set up Freezes for the party.',
    ],
    synergies: [
      'Pairs with any comp; armour restoration is always useful.',
      'Rain combos with Aero for stuns.',
      'Remember undead allies (Fane) are damaged by healing — heal them with poison instead.',
    ],
    originFits: ['lohse', 'beast', 'custom'],
    originNotes:
      'Lohse fits the support role; Beast’s Dwarf Petrifying Touch adds Magic-Armour CC (Earth damage). A Custom character brings Dome of Protection, a ground-zone armour restore that is ideal for this build.',
    difficulty: 'easy',
    loneWolfNotes:
      'One invested point covers Summoning 2 (Soul Mate), Necromancer 2 (Living on the Edge) or Huntsman 2 under Lone Wolf, and doubled Hydro/Geo restore armour far harder. In a duo, armour the partner proactively — they are the AI’s only other target.',
    relatedEntryIds: [
      'u-a1-migos-ring',
      'u-a1-commander-of-the-tides',
      'u-a2-captain-ablewethers-hat',
      'u-a2-glowing-idol-of-rebirth',
      'u-a4-lucians-divine-staff',
    ],
  },
  {
    id: 'build-leadership-aero-enabler',
    name: 'Aero/Utility Enabler',
    role: 'support',
    tagline: 'Repositioner and buffer who controls where every fight happens.',
    damageTypes: ['Air'],
    primaryAttributes: ['Wits', 'Memory', 'Intelligence'],
    attributeNotes:
      'Wits for initiative so you reposition before enemies act, Memory for a wide utility bar, Intelligence for Air damage. No Constitution.',
    combatAbilities: [
      { ability: 'Aerotheurge', note: 'Priority #1: Teleportation, Nether Swap, Uncanny Evasion and Air damage.' },
      { ability: 'Huntsman', note: 'Two points for the crafted Evasive Aura (Aero 2 + Huntsman 2).' },
      { ability: 'Pyrokinetic', note: 'One or two points for Haste and Peace of Mind.' },
      { ability: 'Leadership', note: 'Secondary: the aura only reaches allies within 8m, which clumps the party for enemy AoE — invest only after the rest.' },
    ],
    civilAbilities: ['Persuasion', 'Bartering'],
    keyTalents: ['Far Out Man', 'Mnemonic', 'Elemental Affinity', 'Five-Star Diner'],
    earlyGame: {
      levelRange: 'Fort Joy, Levels 1–4',
      skillbooks: ['Teleportation', 'Uncanny Evasion', 'Haste', 'Peace of Mind', 'Blinding Radiance'],
      gear: [
        'Intelligence robes',
        'Wits accessories',
        'Gloves of Teleportation for a second Teleportation charge',
      ],
      notes: [
        'Teleportation pulls key enemies into melee or drops them into hazards.',
        'Haste gives an ally extra AP; Peace of Mind boosts its attributes and protects it from mind-affecting CC.',
        'Blinding Radiance is a 5m melee-range AoE and only applies Blinded to enemies at 0 Magic Armour.',
      ],
    },
    coreSkills: {
      midGame: ['Nether Swap', 'Evasive Aura', 'Favourable Wind', 'Chain Lightning', 'Pressure Spike'],
      lateGame: ['Thunderstorm', 'Tornado', 'Closed Circuit'],
    },
    combatLoop: [
      'Haste or Peace of Mind on the main damage dealer before it acts.',
      'Teleportation to pull an enemy into melee range or a hazard.',
      'Nether Swap to rescue a CC’d ally or swap an enemy into your killing zone.',
      'Evasive Aura on a threatened group, Uncanny Evasion on yourself.',
      'Use Thunderstorm late for area pressure.',
    ],
    synergies: [
      'Makes physical carries far stronger with Haste and Peace of Mind.',
      'Repositions enemies for burst and AoE combos.',
      'Leadership aura benefits any comp, but spread out against AoE-heavy fights.',
    ],
    originFits: ['lohse', 'ifan', 'fane', 'custom'],
    originNotes:
      'Lohse and Ifan are Humans, so Encourage stacks with your buffs. Fane’s Time Warp grants a whole extra buff turn. A Custom character adds Dome of Protection for armour restoration in an area.',
    difficulty: 'moderate',
    loneWolfNotes:
      'One invested point = Aerotheurge 2 or Huntsman 2 under Lone Wolf, so the Level 1–4 books (Teleportation, Uncanny Evasion, Haste, Peace of Mind) are all usable in Fort Joy. Nether Swap (a Level 9 book) and Evasive Aura (crafted with a Source book) still wait until Level 9+ vendors unlock. Leadership is far weaker with only one ally to buff.',
    relatedEntryIds: [
      'u-a1-gloves-of-teleportation',
      'u-a1-gawins-robe',
      'u-a2-captains-compass-amulet',
      'u-a4-gloves-of-the-faithful',
      'u-a4-three-sisters',
    ],
  },
  {
    id: 'build-retribution-tank',
    name: 'Tactician Shield Bruiser / Lone Wolf Retribution',
    role: 'support',
    tagline: 'Shield fighter that deals real damage — Retribution only shines in a Lone Wolf duo.',
    damageTypes: ['Physical'],
    primaryAttributes: ['Strength', 'Wits', 'Constitution', 'Memory'],
    attributeNotes:
      'Strength for damage and plate; Constitution only up to the minimum your shield requires. Bouncing Shield scales with the shield’s armour, not an attribute. Wits for initiative.',
    combatAbilities: [
      { ability: 'Warfare', note: 'Raise first: Bouncing Shield, Battering Ram and Overpower are all Physical damage.' },
      { ability: 'Single-Handed', note: 'Damage and accuracy with a one-handed weapon (shield allowed).' },
      { ability: 'Retribution', note: 'Reflects part of received damage — mainly worthwhile in a double-Retribution Lone Wolf duo.' },
      { ability: 'Geomancer', note: 'One or two points for Fortify, Mend Metal and Reactive Armour.' },
      { ability: 'Perseverance', note: 'Restores armour after CC ends; only with spare points.' },
    ],
    civilAbilities: ['Persuasion', 'Telekinesis'],
    keyTalents: ['Five-Star Diner', 'Executioner', 'Picture of Health', 'Opportunist'],
    earlyGame: {
      levelRange: 'Fort Joy, Levels 1–4',
      skillbooks: ['Bouncing Shield', 'Fortify', 'Battering Ram', 'Battle Stomp', 'Crippling Blow'],
      gear: [
        'Shield with high Physical Armour',
        'One-handed weapon',
        'Strength plate armour; Constitution only to meet the shield requirement',
      ],
      notes: [
        'Honest warning: the Tactician AI ignores high-armour targets in a 4-person party, so a pure tank gets skipped and Retribution never triggers. Build for damage first.',
        'Shields Up needs no skillbook — it is granted while a shield is equipped.',
        'Bouncing Shield is strong Act I–II damage while keeping a shield.',
      ],
    },
    coreSkills: {
      midGame: ['Deflective Barrier', 'Provoke', 'Mend Metal', 'Reactive Armour', 'Whirlwind', 'Phoenix Dive'],
      lateGame: ['Overpower', 'Onslaught', 'Thick of the Fight'],
    },
    combatLoop: [
      'Position at a chokepoint in front of squishy allies.',
      'Bouncing Shield or Battering Ram to strip Physical Armour on the party’s focus target.',
      'Deflective Barrier against ranged-heavy encounters.',
      'Provoke is unreliable on Tactician — Taunted is blocked by armour like other CC, so it only works on stripped enemies.',
      'Reactive Armour was nerfed in DE (20% of Physical Armour as damage, 2 AP, 6-turn cooldown, and it hits allies and you): use it only when you are surrounded by enemies alone.',
    ],
    synergies: [
      'Best as half of a Lone Wolf duo with a second Retribution character: the AI can no longer avoid both.',
      'Pairs with armour supports to keep Physical Armour high.',
      'Overpower finishes stripped elites.',
    ],
    originFits: ['beast', 'red-prince'],
    originNotes:
      'Beast’s Dwarf Sturdy adds Vitality and Dodging (his Petrifying Touch is Magic-Armour CC), and the Red Prince’s Lizard Dragon’s Blaze adds a fire opener.',
    difficulty: 'moderate',
    loneWolfNotes:
      'This is where Retribution shines: Lone Wolf’s doubled points and +armour/Vitality make two Retribution characters impossible for the AI to avoid. Invest 5 for Warfare 10, 5 for Retribution 10 by mid-game.',
    relatedEntryIds: [
      'u-a1-knaap',
      'u-a2-miserys-mirror',
      'u-a3-septas-shield',
      'u-a4-kemms-deflector',
      'u-a4-an-maflin',
    ],
  },
  {
    id: 'build-sparks-battlemage',
    name: 'Master of Sparks Battlemage',
    role: 'magical',
    tagline: 'Intelligence fire staff that turns every Warfare swing into a shower of Fire sparks.',
    damageTypes: ['Fire', 'Physical'],
    primaryAttributes: ['Intelligence', 'Wits', 'Memory'],
    attributeNotes:
      'A Fire staff’s attacks scale with Intelligence, so Warfare weapon skills with it deal Fire damage — Strength is not needed. Wits for crit (Savage Sortilege) and initiative; Memory for both skill schools.',
    combatAbilities: [
      { ability: 'Pyrokinetic', note: 'Main damage multiplier for the staff, the sparks and every Fire spell.' },
      { ability: 'Warfare', note: '2 points early for Sparking Swings (Pyro 1 + War 1), Master of Sparks (Pyro 2 + War 2), Whirlwind and Blitz Attack; 3 late for Onslaught (Warfare 3, 4 AP, 2 SP). More Warfare does not raise Fire damage.' },
      { ability: 'Scoundrel', note: 'One point for Adrenaline.' },
      { ability: 'Polymorph', note: 'One point for Bull Horns and Chameleon Cloak.' },
      { ability: 'Two-Handed', note: 'Crit multiplier for the staff after Pyrokinetic is high.' },
    ],
    civilAbilities: ['Persuasion', 'Loremaster'],
    keyTalents: ['Savage Sortilege', 'Executioner', 'Hothead', 'Ambidextrous'],
    earlyGame: {
      levelRange: 'Fort Joy, Levels 1–4',
      skillbooks: ['Sparking Swings', 'Whirlwind', 'Bull Horns', 'Searing Daggers', 'Adrenaline', 'Haste'],
      gear: [
        'Fire staff — the whole build keys off its element',
        'Intelligence armour',
        '+Pyrokinetic accessories',
      ],
      notes: [
        'Sparking Swings is crafted from a Pyrokinetic and a Warfare book: each weapon hit sends fire sparks to nearby enemies.',
        'Savage Sortilege lets the sparks and your spells crit — this build is the main reason to take it.',
        'Executioner fuels Whirlwind chains; Ambidextrous makes grenades and scrolls cheaper because the staff leaves the off-hand empty.',
      ],
    },
    coreSkills: {
      midGame: ['Master of Sparks', 'Blitz Attack', 'Chameleon Cloak', 'Phoenix Dive', 'Fireball', 'Peace of Mind'],
      lateGame: ['Onslaught', 'Epidemic of Fire', 'Supernova'],
    },
    combatLoop: [
      'Bull Rush or Phoenix Dive into the enemy cluster.',
      'Master of Sparks, then Whirlwind: every target hit throws sparks at others nearby.',
      'Blitz Attack bounces between enemies, each hit spawning more sparks.',
      'Kill a stripped enemy for Executioner and spend the AP on another Whirlwind; Adrenaline on the turn you can wipe a group.',
      'Chameleon Cloak out if you end a turn surrounded; Onslaught and Supernova late for Source turns.',
    ],
    synergies: [
      'Perfect partner for the Pyro/Geo caster: both deal Fire, so no surface conflict.',
      'Fills the melee slot of an all-magic party while stripping Magic Armour.',
      'Haste from an enabler means two Master of Sparks rotations in one round.',
    ],
    originFits: ['red-prince', 'lohse', 'fane', 'ifan'],
    originNotes:
      'The Red Prince’s Lizard Dragon’s Blaze fits the fire theme naturally. Fane’s Time Warp grants a second Whirlwind turn; Lohse and Ifan both pivot easily into a staff battlemage.',
    difficulty: 'moderate',
    loneWolfNotes:
      'One invested point = Warfare 2 for Master of Sparks, and doubled Pyrokinetic hits 10 by Act II. Polymorph is not doubled, so Bull Horns/Chameleon Cloak still cost a full point.',
    relatedEntryIds: [
      'u-a1-alexandars-staff',
      'u-a2-firewaters-staff',
      'u-a2-flashing-footsteps',
      'u-a4-fiery-inferno',
    ],
  },
];
