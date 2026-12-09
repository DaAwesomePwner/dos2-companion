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
      'build-necro-blood-mage',
    ],
    summary:
      'The iconic DE dream team: Strength Knight, Finesse Ranger, Finesse Assassin and an Intelligence Blood Mage all attack Physical Armour with zero gear overlap. Enemies lose one armour pool fast and then eat knockdowns, Chicken Claws and backstabs. The most forgiving way to beat Tactician.',
    strengths: [
      'All damage stacks on one armour pool — CC lands a turn or two earlier than in mixed parties.',
      'Warfare multiplies every member’s damage, the Blood Mage’s Necromancer spells and Corpse Explosions included.',
      'Strength, Finesse and Intelligence gear never compete, so every drop has an owner.',
      'Huge burst with Executioner and Adrenaline turns; fights often end in two rounds.',
    ],
    weaknesses: [
      'High-Dodging enemies and Evasive Aura bosses make the whole party whiff — answer with Glitter Dust, Spider Legs/Webbed and the Blood Mage’s Necromancer spells.',
      'No dedicated healer — rely on Blood Mage lifesteal, Bone Cage, Living on the Edge, First Aid and potions.',
      'Magic CC (sleep, stun, freeze) is rare, so enemy casters must be killed rather than locked down.',
    ],
    tips: [
      'Focus fire: strip one enemy’s Physical Armour completely before moving to the next.',
      'Lead with Battering Ram and Battle Stomp to knock down groups once their Physical Armour is low.',
      'Give the Ranger high ground and the Knight a choke point; the Assassin hunts casters.',
      'The Blood Mage’s Corpse Explosion turns the first kills into AoE damage on the rest of the group.',
      'Teleportation (Aerotheurge 2 on the Knight) pulls ranged enemies into melee.',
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
      'build-sparks-battlemage',
      'build-hydro-aero-stormcaller',
      'build-incarnate-summoner',
    ],
    summary:
      'Every attack targets Magic Armour, so casters can stun, freeze and petrify early. The Master of Sparks Battlemage holds the front line with Fire while the Incarnate Champion soaks attention. Split the party by element: Pyro/Geo and Sparks burn one cluster, Hydro/Aero freezes and shocks another.',
    strengths: [
      'All damage stacks on Magic Armour, enabling stuns and freezes fast.',
      'Area spells and Master of Sparks chains hit clustered enemies for huge value.',
      'The Battlemage and the Incarnate provide a durable frontline without a physical build.',
    ],
    weaknesses: [
      'Elemental resistances on some enemies can blunt damage.',
      'Fire and Water cancel each other: Burning evaporates Wet and Rain puts out fire, so careless targeting wastes turns.',
      'Squishy casters need good positioning and armour restore.',
    ],
    tips: [
      'Target and cluster separation: Pyro/Geo + Sparks on one enemy group, Hydro/Aero + Incarnate on another, so Wet and Burning never fight each other.',
      'Focus Magic Armour on one priority target per pair before switching.',
      'Coordinate surfaces: water + air for stuns on the Hydro side, poison + fire for explosions on the Pyro side.',
      'Use the Incarnate and Elemental Totems to absorb enemy attention.',
      'Keep Teleportation and Nether Swap ready to pull enemies into the right pair’s kill zone.',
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
      'build-sparks-battlemage',
    ],
    summary:
      'Two physical and two Fire-aligned magic damage dealers. The Pyro/Geo caster and the Master of Sparks Battlemage share one element, so there are no Wet-vs-Burning clashes. Flexible against varied resistances, but requires disciplined focus fire to avoid splitting armour damage.',
    strengths: [
      'Can adapt to enemies with high Physical or Magic Armour.',
      'Access to both physical and magical CC.',
      'Pure fire/earth magic pair — Burning, Poisoned and explosions all stack on the same targets.',
    ],
    weaknesses: [
      'Armour damage is split, slowing CC if focus fire slips.',
      'Fire-resistant enemies blunt the magic pair; the physical pair must carry those fights.',
      'Gear spread across Strength, Finesse and Intelligence.',
    ],
    tips: [
      'Physical pair targets Physical Armour; magic pair targets Magic Armour on a separate enemy.',
      'Assign each pair a single target until its armour is gone, then CC it.',
      'Keep the Knight and Ranger out of the Pyro/Geo caster’s fire and poison surfaces.',
      'Prefer a Hydro/Aero caster plus Summoner as the magic pair if you want Freeze and Stun instead — just never mix Hydro/Aero with Pyro on the same targets.',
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
      'Weak to Magic CC and to high-Dodging enemies.',
      'No dedicated healer; relies on potions and burst.',
    ],
    tips: [
      'Both characters must take the Lone Wolf talent; it stops working if a third companion joins.',
      'Focus fire one target at a time; Lone Wolf burst can delete it in one round.',
      'Knight opens with Battering Ram/Battle Stomp, Assassin cleans up.',
      'Use Adrenaline and Executioner (+2 AP after a kill) for explosive turns.',
      'Spend Source aggressively; you have fewer characters to share it.',
      'One invested point in Aerotheurge gives the Knight Aerotheurge 2 under Lone Wolf — enough for Teleportation to pull key enemies into melee.',
    ],
  },
  {
    id: 'comp-lone-wolf-magic-duo',
    name: 'Lone Wolf Magic Duo',
    kind: 'lone-wolf',
    partySize: 2,
    loneWolf: true,
    buildIds: ['build-pyro-geo-conjurer', 'build-sparks-battlemage'],
    summary:
      'A Pyro/Geo caster and a Master of Sparks Battlemage who both take the Lone Wolf talent. Both deal Fire, so Burning and Wet never cancel each other, and the Battlemage holds the front while the caster detonates. Lone Wolf doubles invested attribute points (up to 40) and combat ability points (up to 10, Polymorph excluded) while the party has two or fewer members.',
    strengths: [
      'Huge AoE damage from doubled Intelligence and Pyrokinetic.',
      'One element means no surface conflicts — every fire and poison surface helps both characters.',
      'The Battlemage’s melee presence keeps enemies off the caster.',
    ],
    weaknesses: [
      'Fire-resistant enemies (and fire-immune elementals) blunt both characters at once.',
      'Little hard CC beyond Worm Tremor Entangle and knockdowns from Earthquake.',
      'No dedicated healer.',
    ],
    tips: [
      'Both characters must take the Lone Wolf talent and drop Glass Cannon — the two are mutually exclusive.',
      'One invested point = Warfare 2 for Master of Sparks and Aerotheurge 2 for Teleportation under Lone Wolf.',
      'Battlemage dives with Whirlwind + Master of Sparks; the caster follows with Fireball or Pyroclastic Eruption on the same cluster.',
      'Prefer a Hydro/Aero caster with a Summoner instead if you want Freeze/Stun control — never pair Hydro/Aero with Pyro on the same targets.',
      'Keep armour restore ready (Fortify on the Battlemage).',
    ],
  },
];
