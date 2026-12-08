import type { PartyComposition } from '../../types/tacticianBuilds';

export type { PartyCompKind, PartyComposition } from '../../types/tacticianBuilds';

export const PARTY_COMPOSITIONS: PartyComposition[] = [
  {
    id: 'comp-all-physical',
    name: 'All-Physical Strike Team',
    kind: 'all-physical',
    partySize: 4,
    loneWolf: false,
    buildIds: [
      'build-two-handed-knight',
      'build-huntsman-ranger',
      'build-scoundrel-assassin',
      'build-polymorph-shapeshifter',
    ],
    summary:
      'Every character attacks Physical Armour, so enemies lose it fast and then eat knockdowns, disarms and backstabs. The most forgiving way to beat Tactician.',
    strengths: [
      'All damage stacks on one armour pool — CC lands a turn or two earlier than in mixed parties.',
      'Warfare boosts every member’s damage; gear and Strength/Finesse loot is easy to share.',
      'Huge burst with Executioner and Adrenaline turns; fights often end in two rounds.',
    ],
    weaknesses: [
      'Struggles against high Physical Armour bosses and enemies that resist Physical damage.',
      'No built-in healing — rely on potions, First Aid and Bone Cage style self-sustain.',
      'Magic CC (sleep, stun, freeze) is rare, so enemy casters must be killed rather than locked down.',
    ],
    tips: [
      'Focus fire: strip one enemy’s Physical Armour completely before moving to the next.',
      'Lead with Battering Ram and Battle Stomp to knock down groups once their Physical Armour is low.',
      'Give the Ranger high ground and the Knight a choke point; the Assassin hunts casters.',
      'Spend Source on Onslaught or Arrow Storm only when it guarantees kills.',
      'Teleportation (Aerotheurge 2 on anyone) pulls ranged enemies into melee.',
    ],
  },
  {
    id: 'comp-all-magic',
    name: 'All-Magic Elemental Council',
    kind: 'all-magic',
    partySize: 4,
    loneWolf: false,
    buildIds: [
      'build-pyro-geo-conjurer',
      'build-hydro-aero-stormcaller',
      'build-incarnate-summoner',
      'build-leadership-aero-enabler',
    ],
    summary:
      'Every spell targets Magic Armour, so casters can stun, freeze and petrify enemies early. Strong control and area damage with careful surface management.',
    strengths: [
      'All damage stacks on Magic Armour, enabling stuns and freezes fast.',
      'Area spells hit clustered enemies for huge value.',
      'Summons and Leadership buffs provide a durable frontline.',
    ],
    weaknesses: [
      'Elemental resistances on some enemies can blunt damage.',
      'Surface conflicts (fire vs. water) can waste turns.',
      'Squishy casters need good positioning and armour restore.',
    ],
    tips: [
      'Focus Magic Armour on one priority target before switching.',
      'Coordinate surfaces: water + air for stun, poison + fire for explosions.',
      'Use the Incarnate and Elemental Totems to absorb enemy attention.',
      'Save Source for big AoE spells once Magic Armour is low across the group.',
      'Keep Teleportation and Nether Swap ready to separate enemies.',
    ],
  },
  {
    id: 'comp-split-two-two',
    name: 'Balanced 2/2 Split',
    kind: 'split',
    partySize: 4,
    loneWolf: false,
    buildIds: [
      'build-two-handed-knight',
      'build-huntsman-ranger',
      'build-pyro-geo-conjurer',
      'build-hydro-aero-stormcaller',
    ],
    summary:
      'Two physical and two magic damage dealers. Flexible against varied resistances, but requires disciplined focus fire to avoid splitting armour damage.',
    strengths: [
      'Can adapt to enemies with high Physical or Magic Armour.',
      'Access to both physical and magical CC.',
      'Party can split into two duos to handle different targets.',
    ],
    weaknesses: [
      'Armour damage is split, slowing CC if focus fire slips.',
      'Requires coordination to avoid surface conflicts.',
      'Gear spread across both stat types.',
    ],
    tips: [
      'Physical pair targets Physical Armour; magic pair targets Magic Armour on a separate enemy.',
      'Assign each pair a single target until its armour is gone, then CC it.',
      'Use the Hydro caster to restore Magic Armour on the physical frontline.',
      'Avoid fire surfaces when the Hydro/Aero caster is setting up stuns.',
      'Save Source for the pair that can finish the current target.',
    ],
  },
  {
    id: 'comp-lone-wolf-physical-duo',
    name: 'Lone Wolf Physical Duo',
    kind: 'lone-wolf',
    partySize: 2,
    loneWolf: true,
    buildIds: ['build-two-handed-knight', 'build-scoundrel-assassin'],
    summary:
      'Two characters who both take the Lone Wolf talent, focusing Physical Armour. In DE, Lone Wolf doubles invested attribute points (up to 40) and combat ability points (up to 10, Polymorph excluded) and adds AP, Vitality and armour — but only while the party has two or fewer members.',
    strengths: [
      'Lone Wolf bonuses give extra AP and effectively doubled stats, so Warfare hits 10 far earlier.',
      'Both characters strip Physical Armour quickly.',
      'Simple, high-damage approach that scales well with gear.',
    ],
    weaknesses: [
      'Only two characters means fewer actions per round.',
      'Weak to Magic CC and casters with high Physical Armour.',
      'No dedicated healer; relies on potions and burst.',
    ],
    tips: [
      'Both characters must take the Lone Wolf talent; it stops working if a third companion joins.',
      'Focus fire one target at a time; Lone Wolf burst can delete it in one round.',
      'Knight opens with Battering Ram/Battle Stomp, Assassin cleans up.',
      'Use Adrenaline and Executioner (+2 AP after a kill) for explosive turns.',
      'Spend Source aggressively; you have fewer characters to share it.',
      'Put two points in Aerotheurge on the Knight for Teleportation to pull key enemies into melee.',
    ],
  },
  {
    id: 'comp-lone-wolf-magic-duo',
    name: 'Lone Wolf Magic Duo',
    kind: 'lone-wolf',
    partySize: 2,
    loneWolf: true,
    buildIds: ['build-pyro-geo-conjurer', 'build-hydro-aero-stormcaller'],
    summary:
      'Two casters who both take the Lone Wolf talent, focusing Magic Armour and using surfaces for chain CC and AoE damage. Lone Wolf doubles invested attribute points (up to 40) and combat ability points (up to 10, Polymorph excluded) while the party has two or fewer members.',
    strengths: [
      'Huge AoE damage from doubled Intelligence and ability points.',
      'Magic CC lands fast once Magic Armour is gone.',
      'Strong control tools (stun, freeze).',
    ],
    weaknesses: [
      'Fragile if enemies close distance.',
      'Elemental resistances can blunt damage.',
      'Surface conflicts can waste turns.',
    ],
    tips: [
      'Both casters must take Lone Wolf and drop Glass Cannon from their talent list — the two are mutually exclusive.',
      'Focus Magic Armour on the most dangerous enemy before spreading damage.',
      'Use Teleportation (Aerotheurge 2) to keep enemies at range.',
      'Set up water + electricity for stuns, poison + fire for explosions.',
      'Spend Source on area spells when they hit multiple stripped enemies.',
      'Keep armour restore spells ready (Armour of Frost, Fortify).',
    ],
  },
];
