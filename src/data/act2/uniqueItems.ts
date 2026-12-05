import type { GrimoireEntry } from '../../types/grimoire';

export const ACT2_UNIQUE_ITEMS: GrimoireEntry[] = [
  // =========================================================================
  // FOUR RELICS OF RIVELLON — A VULTURE'S ARMOR (5-PIECE SET, COMPLETE IN ACT II)
  // =========================================================================
  {
    id: 'u-a2-vultures-mask',
    title: 'The Vulture’s Mask',
    subtitle: 'Relic Helmet • Level 14 (Vulture Armour Set)',
    act: 'act2',
    region: 'wrecker-cave',
    category: 'unique-item',
    subCategory: 'Relics of Rivellon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Added in Definitive Edition (Four Relics of Rivellon). Must be crafted from ritual feathers before sailing for the Nameless Isle.',
    requirements: ['crafting', 'source', 'persuasion'],
    coordinates: 'X:217, Y:28',
    statsOrReward:
      'Level 14 Helmet (Req: 13 Finesse) • ~63 Physical Armour, ~36 Magic Armour • +5% Critical Chance, Immunity to Blinded, 1 Empty Rune Slot • Full 5-Piece Set Bonus: locks all pieces to Level 14, grants permanent Flight (Wings) & Farsight (+range), and unlocks the Vulture’s Prayer skill.',
    hint: 'Study dwarven funerary rites across Fort Joy and a witch’s cabin, then prepare a Source-infused offering for an ancient mountain altar.',
    walkthrough: [
      'Read "Dwarven Customs & Traditions" (Act I, High Judge Orivand’s chambers) and "Dwarven Customs & Traditions (Excerpt)" (Act II, Witch’s House in Cloisterwood at X:365, Y:227) to learn the ritual and crafting recipe.',
      'Craft Source-Infused Meat by combining Raw Mutton + Earth Essence + Source Orb.',
      'Travel to the Ancient Altar of Duna overlooking the southwestern bluffs (X:217, Y:28) and place the Source-Infused Meat on the altar to summon Duna’s Undertaker.',
      'Peaceful path (recommended): Select the respectful dwarven rite dialogue options (humbly request a blessing -> bow with arms outstretched -> quietly request the feathers -> plead to save the souls of the fallen) to receive 5 Blessed Vulture Feathers without fighting the Level 15 boss.',
      'Combine 1 Blessed Vulture Feather with any Finesse-requirement leather helmet in the Crafting menu to forge The Vulture’s Mask.',
    ],
    deNotes:
      'Definitive Edition — Four Relics of Rivellon (built-in free update; achievement-safe). Sell all 5 Vulture pieces to Fletcher Corbin Day on the Lady Vengeance before departing Act III to scale the full set to Level 18 for Act IV.',
    relatedIds: [
      'u-a2-vultures-mantle',
      'u-a2-vultures-claws',
      'u-a2-vultures-legs',
      'u-a2-vultures-talons',
    ],
    multiActSet: 'vulture-set',
  },
  {
    id: 'u-a2-vultures-mantle',
    title: 'The Vulture’s Mantle',
    subtitle: 'Relic Chest Armour • Level 14 (Vulture Armour Set)',
    act: 'act2',
    region: 'wrecker-cave',
    category: 'unique-item',
    subCategory: 'Relics of Rivellon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Added in Definitive Edition (Four Relics of Rivellon). Obtain the ritual feathers and craft before leaving Reaper’s Coast.',
    requirements: ['crafting', 'source', 'persuasion'],
    coordinates: 'X:217, Y:28',
    statsOrReward:
      'Level 14 Chest Armour (Req: 13 Finesse) • ~118 Physical Armour, ~73 Magic Armour • +3 Finesse, +4 Initiative, 1 Empty Rune Slot • Full 5-Piece Set Bonus: permanent Flight, permanent Farsight, and Vulture’s Prayer (+15% combat damage on corpse devour).',
    hint: 'Crafted from the same ancient dwarven altar feathers as the rest of the Vulture set, using any light Finesse chest piece as a base.',
    walkthrough: [
      'Acquire the 5 Blessed Vulture Feathers from Duna’s Undertaker at the Altar of Duna (X:217, Y:28) by offering Source-Infused Meat (Raw Mutton + Earth Essence + Source Orb) and completing the peaceful rite (or defeating Duna’s Undertaker in combat and casting Bless on the cursed feathers).',
      'Purchase or loot any ordinary Finesse-requirement leather chest armour.',
      'Combine the Finesse chest armour with 1 Blessed Vulture Feather in the Crafting menu to create The Vulture’s Mantle.',
      'Equip alongside the other 4 Vulture pieces to activate permanent Wings/Flight, Farsight, and Vulture’s Prayer.',
    ],
    deNotes:
      'Definitive Edition — Four Relics of Rivellon. The base armour’s level and rarity do not matter—crafting with a Blessed Vulture Feather always produces the Level 14 unique piece.',
    relatedIds: [
      'u-a2-vultures-mask',
      'u-a2-vultures-claws',
      'u-a2-vultures-legs',
      'u-a2-vultures-talons',
    ],
    multiActSet: 'vulture-set',
  },
  {
    id: 'u-a2-vultures-claws',
    title: 'The Vulture’s Claws',
    subtitle: 'Relic Gloves • Level 14 (Vulture Armour Set)',
    act: 'act2',
    region: 'wrecker-cave',
    category: 'unique-item',
    subCategory: 'Relics of Rivellon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Added in Definitive Edition (Four Relics of Rivellon). Must be crafted from the altar feathers before leaving Reaper’s Coast.',
    requirements: ['crafting', 'source', 'persuasion'],
    coordinates: 'X:217, Y:28',
    statsOrReward:
      'Level 14 Gloves (Req: 13 Finesse) • ~63 Physical Armour, ~36 Magic Armour • +5% Critical Chance, +5% Accuracy, Sets Perforation (adds bonus piercing damage that bypasses Physical Armour on weapon hits) • Full 5-Piece Set Bonus: Flight, Farsight, Vulture’s Prayer.',
    hint: 'Combine one of the blessed feathers from the ancient dwarven altar with any Finesse-requirement gloves.',
    walkthrough: [
      'Complete the Duna’s Undertaker ritual at the Altar of Duna (X:217, Y:28) using Source-Infused Meat to obtain 5 Blessed Vulture Feathers.',
      'Find or buy any Finesse-requirement leather gloves from Driftwood merchants.',
      'Combine those gloves with 1 Blessed Vulture Feather in the Crafting menu to forge The Vulture’s Claws.',
      'Note: If you fought Duna’s Undertaker instead of completing the peaceful rite, drop the Cursed Vulture Feathers and cast Bless on them before crafting.',
    ],
    deNotes:
      'Definitive Edition — Four Relics of Rivellon. Built-in Perforation piercing damage makes these gloves devastating on Huntsman and Scoundrel characters even outside the full set.',
    relatedIds: [
      'u-a2-vultures-mask',
      'u-a2-vultures-mantle',
      'u-a2-vultures-legs',
      'u-a2-vultures-talons',
    ],
    multiActSet: 'vulture-set',
  },
  {
    id: 'u-a2-vultures-legs',
    title: 'The Vulture’s Legs',
    subtitle: 'Relic Leggings • Level 14 (Vulture Armour Set)',
    act: 'act2',
    region: 'wrecker-cave',
    category: 'unique-item',
    subCategory: 'Relics of Rivellon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Added in Definitive Edition (Four Relics of Rivellon). Craft before sailing off Reaper’s Coast.',
    requirements: ['crafting', 'source', 'persuasion'],
    coordinates: 'X:217, Y:28',
    statsOrReward:
      'Level 14 Leggings (Req: 13 Finesse) • +3 Constitution, +2 Huntsman, +1 Ranged • Grants Skill: Dust Blast • Full 5-Piece Set Bonus: Flight, Farsight, Vulture’s Prayer.',
    hint: 'Crafted using one blessed feather from the ancient dwarven altar and any Finesse-requirement leather leggings.',
    walkthrough: [
      'Obtain the 5 Blessed Vulture Feathers from Duna’s Undertaker at the Altar of Duna (X:217, Y:28).',
      'Acquire any base Finesse-requirement leggings (white/common vendor leggings work identically to higher rarities).',
      'Combine the leggings + 1 Blessed Vulture Feather in the Crafting menu to create The Vulture’s Legs.',
      'Use its free Dust Blast skill to strip high-ground accuracy and blind clustered enemies.',
    ],
    deNotes:
      'Definitive Edition — Four Relics of Rivellon. Providing +2 Huntsman, +1 Ranged, and Dust Blast makes this one of the strongest archer leg slots in the entire game.',
    relatedIds: [
      'u-a2-vultures-mask',
      'u-a2-vultures-mantle',
      'u-a2-vultures-claws',
      'u-a2-vultures-talons',
    ],
    multiActSet: 'vulture-set',
  },
  {
    id: 'u-a2-vultures-talons',
    title: 'The Vulture’s Talons',
    subtitle: 'Relic Boots • Level 14 (Vulture Armour Set)',
    act: 'act2',
    region: 'wrecker-cave',
    category: 'unique-item',
    subCategory: 'Relics of Rivellon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Added in Definitive Edition (Four Relics of Rivellon). Craft before leaving Reaper’s Coast to complete the 5-piece set.',
    requirements: ['crafting', 'source', 'persuasion'],
    coordinates: 'X:217, Y:28',
    statsOrReward:
      'Level 14 Boots (Req: 13 Finesse) • ~63 Physical Armour, ~36 Magic Armour • +2 Sneaking, +10% Accuracy • Full 5-Piece Set Bonus: permanent Flight (ignores ground hazards), permanent Farsight, and Vulture’s Prayer.',
    hint: 'Combine your fifth blessed altar feather with any pair of Finesse-requirement leather boots.',
    walkthrough: [
      'Secure the 5 Blessed Vulture Feathers from the Altar of Duna ritual (X:217, Y:28).',
      'Combine any Finesse-requirement leather boots with 1 Blessed Vulture Feather in the Crafting menu to forge The Vulture’s Talons.',
      'Equip all 5 Vulture pieces together to gain permanent Floating/Flight immunity to ground surfaces plus a 1 AP Flight jump every turn.',
    ],
    deNotes:
      'Definitive Edition — Four Relics of Rivellon. Combining the 5 pieces at Level 10–12 (by completing the peaceful ritual early) yields Level 14 armour massively ahead of the Act II curve.',
    relatedIds: [
      'u-a2-vultures-mask',
      'u-a2-vultures-mantle',
      'u-a2-vultures-claws',
      'u-a2-vultures-legs',
    ],
    multiActSet: 'vulture-set',
  },

  // =========================================================================
  // FOUR RELICS OF RIVELLON — ARMOUR OF THE DEVOURER & CONTAMINATION (ACT II PIECES)
  // =========================================================================
  {
    id: 'u-a2-devourers-steps',
    title: 'The Devourer’s Steps',
    subtitle: 'Relic Boots • Level 12 / 20 w/ Set (Armour of the Devourer)',
    act: 'act2',
    region: 'stonegarden',
    category: 'unique-item',
    subCategory: 'Relics of Rivellon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Added in Definitive Edition (Four Relics of Rivellon). Missable Act II piece of the multi-act Devourer set—claim before sailing for the Nameless Isle!',
    requirements: ['spirit-vision', 'persuasion'],
    coordinates: 'X:592, Y:96',
    statsOrReward:
      'Level 12 Boots (Req: 14 Strength) • 48 Physical Armour, 35 Magic Armour • +3 Initiative • Upgrades to Level 20 when all 5 Devourer pieces are completed in Act IV (313 Phys / 226 Mag Armour, +5 Initiative, 1 Empty Rune Slot—the only boots in DOS2 with a rune slot) • Set Bonus (Devourer’s Slumber): marks enemies for bonus damage, lifesteal, and full cooldown reset on kill.',
    hint: 'Search the eastern lizard cremation grounds inside Stonegarden graveyard for a fallen grave-robber and a lingering spirit vision.',
    walkthrough: [
      'Enter Stonegarden graveyard and head toward the lizard cremation area on the eastern side (around X:592, Y:96).',
      'Locate the body of the Shady Digger near the lizard crematorium flames and loot The Devourer’s Steps.',
      'Cast Spirit Vision and interact with the glowing Place of Longing / spirit tied to the boots to witness the fiery lizard dream sequence ("A Hunger from Beyond").',
      'Use Persuasion to resist the Devourer’s influence during the vision if you want to avoid extra Shackles of Pain stacks during the Act IV finale.',
      'Keep The Devourer’s Steps safely in your inventory or Lady Vengeance storage through Acts III–IV so the full 5-piece set awakens to Level 20.',
    ],
    deNotes:
      'Definitive Edition — Four Relics of Rivellon (achievement-safe). Once awakened at Level 20 in Act IV, The Devourer’s Steps gain a Rune Slot—making them uniquely powerful among all boots in DOS2.',
    relatedIds: ['u-a2-flashing-footsteps', 'u-a2-danna-dumora'],
    multiActSet: 'devourer-set',
  },
  {
    id: 'u-a2-gauntlets-of-contamination',
    title: 'Gauntlets of Contamination',
    subtitle: 'Relic Gloves • Level 14 / 19 w/ Set (Contamination Armour Set)',
    act: 'act2',
    region: 'cloisterwood',
    category: 'unique-item',
    subCategory: 'Relics of Rivellon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Added in Definitive Edition (Four Relics of Rivellon). Collect before departing Reaper’s Coast to preserve the multi-act Contamination set.',
    requirements: ['combat'],
    coordinates: 'X:437, Y:319',
    statsOrReward:
      'Level 14 Gloves (Req: 13 Constitution) • 56 Physical Armour, 54 Magic Armour • +15% Poison Resistance, +2 Hydrosophist, +1 Geomancer, 2 Empty Rune Slots • Grants Skill: Siphon Poison • Scales to Level 19 (186 Phys / 179 Mag Armour) when all 5 pieces are equipped in Act IV.',
    hint: 'Follow the trail of the spore-wielding elf north of Driftwood toward the elven camp—or inspect a fallen infected Magister if she never survived Fort Joy.',
    walkthrough: [
      'Route A (Daeyena survived Act I): Travel north of Driftwood near the Elven Camp / Cloisterwood border (X:437, Y:319) where Daeyena holds Magister Carruthers captive.',
      'Speak with Daeyena; she casts Trigger Spores on Magister Carruthers, sprouting the Gauntlets of Contamination before turning hostile with dangerous Retribution-heavy spore plants.',
      'Defeat Daeyena and her summons (avoid blasting the high-Retribution plants with fragile party members) and loot Gauntlets of Contamination (plus Boots/Greaves of Contamination if you spared her in Act I).',
      'Route B (Daeyena died in Act I): Any character can learn Trigger Spores in Act II by reading the Spore Research report near Magister Herman in the Blackpits (X:739, Y:181) (or earlier in Act I by having an Elf eat spore-infected remains). Find Magister Carruthers in the Blackpits (around X:740, Y:174), cast Trigger Spores beside his body, then interact with the corpse twice to claim Gauntlets of Contamination.',
    ],
    deNotes:
      'Definitive Edition — Four Relics of Rivellon. Features 2 Rune Slots on gloves—extraordinarily rare in DOS2—and automatically jumps to Level 19 upon completing the set in Act IV.',
    relatedIds: ['u-a2-cuirass-of-contamination', 'u-a2-an-mey-falin'],
    multiActSet: 'contamination-set',
  },
  {
    id: 'u-a2-cuirass-of-contamination',
    title: 'Cuirass of Contamination',
    subtitle: 'Relic Chest Armour • Level 14 / 19 w/ Set (Contamination Armour Set)',
    act: 'act2',
    region: 'blackpits',
    category: 'unique-item',
    subCategory: 'Relics of Rivellon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Added in Definitive Edition (Four Relics of Rivellon). Collect in the Blackpits before sailing for the Nameless Isle.',
    requirements: ['persuasion', 'combat'],
    coordinates: 'X:739, Y:181',
    statsOrReward:
      'Level 14 Chest Armour (Req: 13 Constitution) • 91 Physical Armour, 90 Magic Armour • +15% Poison Resistance, +2 Hydrosophist, +2 Geomancer, Inflict Poisoned on Contact, Grants Talent: Mnemonic (+3 Memory) • Scales to Level 19 (303 Phys / 297 Mag Armour) with full 5-piece set in Act IV.',
    hint: 'Investigate the hill overlooking the Blackpits where Magisters are quarantining an infected comrade.',
    walkthrough: [
      'Head to the ridge overlooking the Blackpits entrance (around X:739, Y:181) to find Magister Herman watching over an infected Magister (Kammon).',
      'Speak with Magister Herman: either pass Persuasion checks to take custody of the spore-grown chest piece peacefully, or defeat the Magisters in combat.',
      'Loot Cuirass of Contamination and read the nearby Spore Research Report to update "Seed of Power" for Act IV.',
      'Store safely if outleveled—equipping all 5 Contamination pieces in Act IV upgrades the cuirass to Level 19 and activates Rooting Corruption.',
    ],
    deNotes:
      'Definitive Edition — Four Relics of Rivellon. Grants the Mnemonic talent (+3 free Memory slots) while worn, making it a premier caster chestpiece even before Act IV completion.',
    relatedIds: ['u-a2-gauntlets-of-contamination', 'u-a2-armour-of-the-eternals'],
    multiActSet: 'contamination-set',
  },

  // =========================================================================
  // SWORNBREAKER, ANATHEMA COMPONENTS & CRAFTABLE LEGENDARY (ACT II)
  // =========================================================================
  {
    id: 'u-a2-ancient-stone-tablet',
    title: 'Ancient Stone Tablet',
    subtitle: 'Relic Quest Component • Swornbreaker Schematic',
    act: 'act2',
    region: 'blackpits',
    category: 'unique-item',
    subCategory: 'Swornbreaker',
    missable: true,
    cutoff: 'stonegarden-ryker-choice',
    missableWarning:
      'Requested by two different Act II NPCs AND required to forge a multi-act legendary blade—plan your turn-in order carefully before handing it away!',
    requirements: ['combat', 'source', 'thievery'],
    coordinates: 'X:445, Y:660',
    statsOrReward:
      'Unique Swornbreaker Schematic & Crafting Component • Carrying/reading it unlocks the Swornbreaker forging recipe (combines with the Haft and Blade in Act III to forge a character-level Swornbreaker capable of severing a God King Covenant).',
    hint: 'Delve into the buried Ancient Temple beneath the Blackpits Mines and solve the ritual of the Seven Gods guarding an ancient sarcophagus.',
    walkthrough: [
      'Reach the Blackpits Mines and ride the mineshaft / navigate past the Eternal guardians into the Ancient Temple.',
      'Inside the tomb chamber with the Seven Altars, activate the shrines in the order recorded on the nearby corpse’s tome (Amadia -> Tir-Cendelius -> Duna -> Zorl-Stissa -> Xantezza -> Vrogir -> Rhalic) to unlock the Eternal sarcophagus.',
      'Prepare thoroughly before opening the sarcophagus—Eternal Aetera and her Frost Stalkers will ambush you immediately with heavy Aero/Hydro burst damage.',
      'After defeating Aetera, loot the Ancient Stone Tablet resting beside the sarcophagus.',
      'Optimal Turn-In Trick: Hand the Ancient Stone Tablet to Ryker in Stonegarden FIRST for his quest XP/Source ritual; he turns hostile afterward, letting you kill him and loot the tablet straight back off his corpse to deliver to Almira in Paradise Downs (who moves aboard the Lady Vengeance and keeps it ready for Act III!).',
    ],
    deNotes:
      'In DOS2:DE, the Ancient Stone Tablet itself functions as the Swornbreaker Schematic—there is no separate schematic item in Act II. The Haft and Blade are both acquired in Act III (Nameless Isle).',
    relatedIds: [
      'u-a2-armour-of-the-eternals',
      'u-a2-magisters-cloak',
      'u-a2-the-ravisher',
    ],
    multiActSet: 'swornbreaker',
  },
  {
    id: 'u-a2-armour-of-the-eternals',
    title: 'Armour of the Eternals',
    subtitle: 'Craftable Unique Chest Armour • Scales to Crafter Level',
    act: 'act2',
    region: 'blackpits',
    category: 'unique-item',
    subCategory: 'Armor',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'The Eternal Plate ingredient is easy to miss in the Blackpits Mines (it does not always highlight with Alt). Collect before leaving Reaper’s Coast; you can hold off crafting until higher level!',
    requirements: ['crafting', 'source'],
    coordinates: 'X:455, Y:536',
    statsOrReward:
      'Scales to Crafter’s Level (e.g., Level 16: ~280 Phys Armour, ~42 Mag Armour, +74 Max HP) • +20% Air Resistance, +0.2 Movement, Immunity to Stunned, Immunity to Shocked, Inflict Stunned on Contact (melee attackers without armour are stunned), Reflects 10% Melee Damage as Air, 1 Empty Rune Slot.',
    hint: 'Inspect the excavation tables inside the Blackpits Mines carefully—even items that fail to highlight may hold an ancient crafting blueprint and plate.',
    walkthrough: [
      'Enter the Blackpits Mines and reach the Magister excavation camp near the entrance to the Ancient Temple (around X:455, Y:536).',
      'Manually hover over the excavation table to pick up the Eternal Plate (in DE, holding Alt often fails to highlight it) and read the nearby recipe notes.',
      'Collect an Eternal Artefact from the reliquary inside the Ancient Temple further ahead (tip: you can also substitute a Phase Capacitor found in Act III if you want to save your Eternal Artefacts for gear enchanting!).',
      'Combine Eternal Plate + Eternal Artefact (or Phase Capacitor) + Metal Scraps + Source Orb in the Crafting menu.',
      'Scaling tip: Because the resulting armour matches your character’s level at the moment of crafting, you can wait until Level 16+ (or even Act IV Level 20!) to craft a massive endgame version.',
    ],
    deNotes:
      'Built-in Immunity to Stunned/Shocked plus Stunned on Contact makes this one of the strongest melee/tank chestpieces in DOS2—especially if crafted at Level 16 in Act II or saved for Level 20 in Act IV.',
    relatedIds: [
      'u-a2-ancient-stone-tablet',
      'u-a2-magisters-cloak',
      'u-a2-cuirass-of-contamination',
    ],
  },
  {
    id: 'u-a2-unusual-artefact',
    title: 'Unusual Artefact',
    subtitle: 'Unique Quest Component • Two-Part Relic (Hilt)',
    act: 'act2',
    region: 'stonegarden',
    category: 'unique-item',
    subCategory: 'Quest Relic',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Must be recovered from Stonegarden and delivered alongside its Bloodmoon Island counterpart before leaving Reaper’s Coast to unlock a reforged late-game weapon.',
    requirements: ['bless', 'spirit-vision', 'combat'],
    coordinates: 'X:548, Y:145',
    statsOrReward:
      'Unique Quest Relic (First Half of Anathema) • Deliver together with Unusual Blade to Tarquin in Act II ("All in the Family") so he reforges Anathema for you in Act IV.',
    hint: 'Speak with Tarquin outside Stonegarden gates, then investigate a petrified sourceress and the locked family crypt nearby.',
    walkthrough: [
      'Speak to Tarquin outside the Stonegarden graveyard entrance to start "All in the Family".',
      'Enter the nearby gated crypt guarded by the undead hound Andras, cast Bless (or Armour of Frost) on the petrified sourceress Qanna, defeat her, and loot the Shadowed Tomb Key plus the Ripped Page clue (sequence: 2-1-3).',
      'Unlock the Surrey Family Crypt / Shadowed Tomb (X:548, Y:145), cast Spirit Vision to interact with the tomb guardians/switches, and pull the three wall levers in order: Middle (2) -> Left (1) -> Right (3).',
      'Descend into Johanna Surrey’s hidden vault, clear the Clay Sentinels (watch for Petrify), and claim the Unusual Artefact (also grab Brittle Spear from the side chest).',
      'Keep it until you also retrieve the Unusual Blade from Bloodmoon Island, then hand both pieces to Tarquin together.',
    ],
    deNotes:
      'Tarquin will not accept a single piece alone—gather both Unusual Artefact (Stonegarden) and Unusual Blade (Bloodmoon Island) before turning in "All in the Family" so Tarquin stays on the Lady Vengeance.',
    relatedIds: ['u-a2-unusual-blade', 'u-a2-brittle-spear'],
  },
  {
    id: 'u-a2-unusual-blade',
    title: 'Unusual Blade',
    subtitle: 'Unique Quest Component • Two-Part Relic (Blade)',
    act: 'act2',
    region: 'bloodmoon-island',
    category: 'unique-item',
    subCategory: 'Quest Relic',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Must be recovered from Bloodmoon Island and delivered alongside its Stonegarden counterpart before sailing for the Nameless Isle.',
    requirements: ['wits', 'shovel', 'spirit-vision'],
    coordinates: 'X:367, Y:461',
    statsOrReward:
      'Unique Quest Relic (Second Half of Anathema) • Pair with Unusual Artefact from Stonegarden and deliver to Tarquin to unlock Anathema in Act IV.',
    hint: 'Search the northeastern ruins of Bloodmoon Island with high Wits and a shovel to uncover a buried underground archive.',
    walkthrough: [
      'Cross to Bloodmoon Island (via the Spirit Vision invisible bridge north of Cloisterwood or by boat/teleport).',
      'Travel to the northeastern section of the island around X:367, Y:461 with a high-Wits character (cast Peace of Mind if needed) and dig up the concealed hatch leading into the Bloodmoon Archives.',
      'Descend into the Archives, navigate past the side chambers, and pass a second Wits check along the inner wall to spot a hidden room behind a secret switch.',
      'Retrieve the Unusual Blade from the secret chamber (and don’t forget the Green Teleporter Pyramid inside the nearby Tenebrium chest!).',
      'Return to Tarquin with both the Unusual Artefact and Unusual Blade to complete "All in the Family".',
    ],
    deNotes:
      'Missing either Anathema component in Act II permanently prevents Tarquin from forging Anathema in Act IV.',
    relatedIds: ['u-a2-unusual-artefact', 'u-a2-emrach', 'u-a2-reavers-axe'],
  },

  // =========================================================================
  // LADY VENGEANCE & REAPER'S COAST SHORE (BEACHHEAD)
  // =========================================================================
  {
    id: 'u-a2-djinns-scimitar',
    title: 'Djinn’s Scimitar',
    subtitle: 'Unique One-Handed Sword • Scales to Encounter Level',
    act: 'act2',
    region: 'lady-vengeance-act2',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    exclusiveWith: ['u-a2-djinns-gift'],
    missableWarning:
      'Mutually exclusive with Djinn’s Gift (and with fighting the lamp spirit for scaling XP). Requires passing an Intelligence/Persuasion dialogue check.',
    requirements: ['persuasion'],
    coordinates: 'X:193, Y:14',
    statsOrReward:
      'Scales to Encounter Level (typically Level 9+ on arrival; Req: 12 Strength at Lv9) • Physical + Air Damage • +1 Wits, +1 Single-Handed, +1 Aerotheurge.',
    hint: 'Search the sandy southwestern shoreline near the Reaper’s Coast landing point for a half-buried brass lamp.',
    walkthrough: [
      'Explore the southwestern coastal beach of Reaper’s Coast (around X:193, Y:14) and pick up the Ancient Lamp.',
      'Rub the lamp to summon the Djinn ("Wishful Thinking")—both the Djinn’s level and Djinn’s Scimitar scale to your character level when summoned.',
      'Pass the Intelligence / Persuasion dialogue check (Mystic provides alternate dialogue flavour but is not strictly required) to keep the Djinn compliant rather than hostile or tricking you.',
      'Ask for Power (choosing the careful, non-greedy phrasing) to receive Djinn’s Scimitar peacefully.',
      'Alternative note: Asking for Wealth yields Djinn’s Gift instead; attacking the Djinn later in Act II scales his combat XP to your current level.',
    ],
    deNotes:
      'Because choosing Power locks out Djinn’s Gift and the Djinn’s scaling kill XP, decide whether you want this scaling sword (delaying rubbing the lamp yields a higher-level blade!), the 4,770g necklace, or a Level 15–16 XP pinata late in Act II.',
    relatedIds: ['u-a2-djinns-gift', 'u-a2-hanal-lechet'],
  },
  {
    id: 'u-a2-djinns-gift',
    title: 'Djinn’s Gift',
    subtitle: 'Unique Amulet • Level 9 (High-Value Treasure)',
    act: 'act2',
    region: 'lady-vengeance-act2',
    category: 'unique-item',
    subCategory: 'Jewelry',
    missable: true,
    cutoff: 'leave-reapers-coast',
    exclusiveWith: ['u-a2-djinns-scimitar'],
    missableWarning:
      'Mutually exclusive with Djinn’s Scimitar. Choosing the wrong phrasing marks the necklace as stolen and draws guard aggro!',
    requirements: ['persuasion'],
    coordinates: 'X:193, Y:14',
    statsOrReward:
      'Unique Amulet • No combat stats • Base vendor value: 4,770 Gold (sells for even more with high Bartering and Vendor Attitude).',
    hint: 'Wish for wealth—politely and carefully—when you rub the mysterious lamp found along the southwestern shore.',
    walkthrough: [
      'Find the Ancient Lamp on the southwestern Reaper’s Coast shoreline (X:193, Y:14) and rub it to summon the Djinn.',
      'Pass the Intelligence / Persuasion check (Mystic is optional, not strictly required) so the Djinn respects your authority.',
      'Select the Wealth wish with the polite/exact phrasing to receive an unstolen Djinn’s Gift necklace worth 4,770 base gold.',
      'Sell it to a 100-Attitude Driftwood merchant with your highest-Bartering character for a huge early Act II bankroll.',
    ],
    relatedIds: ['u-a2-djinns-scimitar'],
  },

  // =========================================================================
  // DRIFTWOOD — TOWN, SQUARE, UNDERTAVERN, FISHERY & ARENA
  // =========================================================================
  {
    id: 'u-a2-lohars-two-handed-source-hammer',
    title: 'Lohar’s Two-Handed Source Hammer',
    subtitle: 'Unique Two-Handed Mace • Scales on Turn-In',
    act: 'act2',
    region: 'driftwood-town',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Quest reward from the Undertavern crime boss—do not turn him in to the Magisters before claiming this hammer if you want it!',
    requirements: ['combat'],
    coordinates: 'X:154, Y:733',
    statsOrReward:
      'Scales to Character Level on Turn-In (typically Level 10–14) • Physical Damage • +2 Strength, +1 Warfare, +1 Two-Handed, +20% Critical Chance, 15% chance to set Knocked Down (2 turns), 1 Empty Rune Slot • Grants Skills: Onslaught, All In.',
    hint: 'Complete the underground dwarven boss’s investigation into missing shipments and a cave-dwelling operative.',
    walkthrough: [
      'Descend beneath the Black Bull Tavern into the Driftwood Undertavern and speak with Lohar (X:154, Y:733) to start "Shadow Over Driftwood".',
      'Investigate Mordus’s house in Driftwood and track Mordus into Wrecker’s Cave (southwest Reaper’s Bluffs).',
      'Defeat or spare Mordus to obtain Mordus’ Amulet, then return and hand the amulet over to Lohar.',
      'Lohar rewards you with Lohar’s Two-Handed Source Hammer (tip: its level scales to your character when turned in—and you can pickpocket Mordus’ Amulet right back from Lohar afterward!).',
    ],
    deNotes:
      'Widely considered the best two-handed weapon in Act II thanks to +20% Critical Chance, +2 Str, +1 Warfare, +1 Two-Handed, Knockdown proc, and a Rune Slot—plus it scales up if you delay turn-in or use Corbin Day.',
    relatedIds: [
      'u-a2-fancy-dagger',
      'u-a2-mordus-amulet',
      'u-a2-soulforged-blade',
    ],
  },
  {
    id: 'u-a2-fancy-dagger',
    title: 'Fancy Dagger',
    subtitle: 'Unique Dagger • Level 9',
    act: 'act2',
    region: 'driftwood-town',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Obtained from the Undertavern boss before turning against him or leaving Reaper’s Coast.',
    requirements: [],
    coordinates: 'X:154, Y:733',
    statsOrReward:
      'Level 9 One-Handed Dagger (Req: 12 Finesse) • Physical Damage • +1 Finesse, Can Backstab, 1 Empty Rune Slot • Grants Skill: Rupture Tendons.',
    hint: 'Speak with the dwarven crime boss in the Undertavern—especially with a certain bearded companion—about investigating Driftwood’s troubles.',
    walkthrough: [
      'Enter the Driftwood Undertavern beneath the Black Bull Tavern and talk to Lohar (X:154, Y:733).',
      'Agree to assist Lohar with investigating Mordus and the dwarven smuggling plot (bringing Beast unlocks extra dialogue and immediate trust).',
      'Receive the Fancy Dagger from Lohar (or claim/loot it from his quarters if relations turn hostile).',
    ],
    relatedIds: [
      'u-a2-lohars-two-handed-source-hammer',
      'u-a2-venombite',
      'u-a2-terrorbite',
      'u-a2-barans-burning-dagger',
    ],
  },
  {
    id: 'u-a2-glowing-idol-of-rebirth',
    title: 'Glowing Idol of Rebirth',
    subtitle: 'Unique Utility Relic • Auto-Resurrection',
    act: 'act2',
    region: 'driftwood-town',
    category: 'unique-item',
    subCategory: 'Utility',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Must be obtained from a mysterious Undertavern NPC before fighting them (or looted in inert form from their body) and before leaving Reaper’s Coast.',
    requirements: ['thievery', 'crafting'],
    coordinates: 'X:198, Y:752',
    statsOrReward:
      'Unique Inventory Relic • Automatically resurrects the holder upon death for 0 AP with 100% Vitality (0 Armour), transforming into an Ashen Idol of Rebirth • Infinitely rechargeable in Crafting (even mid-combat for 1 AP!) by combining Ashen Idol of Rebirth + Resurrection Scroll.',
    hint: 'Meet the enigmatic velvet-voiced woman lurking in a quiet alcove of the Undertavern and ask for her golden chrysalis.',
    walkthrough: [
      'In the Driftwood Undertavern, speak with Dorotya the Decadent One (X:198, Y:752) to start "A Web of Desire".',
      'Accept her private meeting behind the curtain and select the "Glowing Chrysalis" / golden reward option to receive the Glowing Idol of Rebirth (note: taking her Spider’s Kiss also applies a permanent -2 Constitution penalty).',
      'Multi-Idol Strategy: You can have a thief pickpocket a second Glowing Idol of Rebirth from Dorotya, and/or kill her afterward to loot the Ashen Idol of Rebirth (plus Venombite & Terrorbite), then recharge the Ashen Idol with a Resurrection Scroll.',
      'Honour Mode Note: Does NOT trigger during the final endgame boss encounter in Lucian’s Tomb, and triggering it clears the Act I Attar of the Blood Rose buff.',
    ],
    deNotes:
      'Arguably the single most valuable survival item in Honour Mode—recharging the Ashen Idol + Resurrection Scroll in combat costs only 1 AP instead of 3 AP for a standard Resurrection Scroll.',
    relatedIds: ['u-a2-venombite', 'u-a2-terrorbite'],
  },
  {
    id: 'u-a2-venombite',
    title: 'Venombite',
    subtitle: 'Unique Dagger • Level 9',
    act: 'act2',
    region: 'driftwood-town',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Only drops if you defeat a certain Undertavern NPC in combat—claim their peaceful dialogue rewards BEFORE fighting!',
    requirements: ['combat'],
    coordinates: 'X:198, Y:752',
    statsOrReward:
      'Level 9 One-Handed Dagger (Req: 12 Finesse) • Physical Damage • +1 Summoning, 20% chance to set Poisoned (2 turns), Can Backstab, 1 Empty Rune Slot.',
    hint: 'Wielded by the enigmatic velvet-voiced woman waiting in the far alcove of the Driftwood Undertavern.',
    walkthrough: [
      'First complete "A Web of Desire" with Dorotya in the Driftwood Undertavern (X:198, Y:752) on any characters who want her Spider’s Kiss / Glowing Idol of Rebirth.',
      'Once you have collected her dialogue rewards (and optionally pickpocketed her), engage and defeat Dorotya in combat.',
      'Loot Venombite alongside its twin dagger Terrorbite (and an Ashen Idol of Rebirth) from her corpse.',
    ],
    relatedIds: [
      'u-a2-terrorbite',
      'u-a2-glowing-idol-of-rebirth',
      'u-a2-fancy-dagger',
    ],
  },
  {
    id: 'u-a2-terrorbite',
    title: 'Terrorbite',
    subtitle: 'Unique Dagger • Level 9',
    act: 'act2',
    region: 'driftwood-town',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Only drops by defeating a certain Undertavern NPC in combat; finish their peaceful dialogue rewards first!',
    requirements: ['combat'],
    coordinates: 'X:198, Y:752',
    statsOrReward:
      'Level 9 One-Handed Dagger (Req: 12 Finesse) • Physical Damage • +1 Finesse, 10% chance to set Terrified (1 turn), Can Backstab, 1 Empty Rune Slot.',
    hint: 'Paired twin dagger carried alongside Venombite by the enigmatic woman in the Driftwood Undertavern.',
    walkthrough: [
      'Complete any desired "A Web of Desire" dialogue rewards with Dorotya at X:198, Y:752 inside the Undertavern.',
      'Defeat Dorotya in combat (prepare against her spider transformation and poison/web skills).',
      'Loot Terrorbite and Venombite from her remains.',
    ],
    relatedIds: [
      'u-a2-venombite',
      'u-a2-glowing-idol-of-rebirth',
      'u-a2-fancy-dagger',
    ],
  },
  {
    id: 'u-a2-chamore-doran',
    title: 'Chamore Doran',
    subtitle: 'Unique Wand • Level 9–10',
    act: 'act2',
    region: 'driftwood-town',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Buy, pickpocket, or loot from the Driftwood Square vendor before sailing for the Nameless Isle.',
    requirements: [],
    coordinates: 'X:326, Y:114',
    statsOrReward:
      'Level 9–10 One-Handed Wand (Req: 12 Intelligence) • Air Damage • +2 Intelligence, +1 Aerotheurge, +1 Summoning, +1 Dual Wielding, 20% chance to set Sleeping (1 turn), Immunity to Sleeping, 1 Empty Rune Slot • Grants Skill: Vaporise.',
    hint: 'Check the trade inventory of the shady merchant hawking wares on the edge of Driftwood Square.',
    walkthrough: [
      'Walk into Driftwood Square and locate Trader Ovis (around X:326, Y:114).',
      'Open his trade window to buy Chamore Doran (or pickpocket it while another party member distracts him).',
      'Tip: Its +2 Intelligence, +1 Aerotheurge, +1 Summoning, Sleeping immunity, and Rune Slot make it an outstanding off-hand caster stat-stick for much of Act II.',
    ],
    deNotes:
      'Excellent candidate for the Corbin Day Level 18 upgrade trick if you run an Aerotheurge or Summoner caster.',
    relatedIds: ['u-a2-amadio', 'u-a2-sourcerers-ring'],
  },
  {
    id: 'u-a2-amadio',
    title: 'Amadio',
    subtitle: 'Unique Shield • Level 9',
    act: 'act2',
    region: 'driftwood-town',
    category: 'unique-item',
    subCategory: 'Shield',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Purchase or pickpocket from the Driftwood Square weapon/armour merchant before leaving Reaper’s Coast.',
    requirements: [],
    coordinates: 'X:345, Y:124',
    statsOrReward:
      'Level 9 Shield (Req: 12 Constitution) • +1 Strength, +1 Single-Handed, +1 Polymorph, +5% Dodging, Reflects 10% Melee Damage as Physical, 1 Empty Rune Slot • Grants Skill: Shields Up.',
    hint: 'Browse the stalls of the Warfare and martial gear merchant in Driftwood Square.',
    walkthrough: [
      'Visit Driftwood Square and speak with Trader Haran (X:345, Y:124).',
      'Open his trade stock and purchase Amadio (or steal it with high Thievery).',
      'Equip on a sword-and-board tank or Bouncing Shield Warfare build for early Act II durability and a Rune Slot.',
    ],
    relatedIds: ['u-a2-chamore-doran', 'u-a2-miserys-mirror', 'u-a2-livewood-shield'],
  },
  {
    id: 'u-a2-captain-ablewethers-hat',
    title: 'Captain Ablewether’s Hat',
    subtitle: 'Unique Helmet • Level 9',
    act: 'act2',
    region: 'driftwood-town',
    category: 'unique-item',
    subCategory: 'Armor',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Collect from the upper floor of the Driftwood inn before sailing for the Nameless Isle.',
    requirements: ['thievery'],
    coordinates: 'X:322, Y:98',
    statsOrReward:
      'Level 9 Helmet • 10 Physical Armour • +1 Wits, +1 Hydrosophist, +20% Water Resistance • Grants Skill: Healing Ritual.',
    hint: 'Search the wardrobe inside a haunted sea captain’s rented room upstairs at the Black Bull Tavern.',
    walkthrough: [
      'Enter the Black Bull Tavern in Driftwood Square and climb the stairs to the second floor.',
      'Locate Captain Vonda Ablewether’s room (around X:322, Y:98; tied to the quest "Drowning Her Sorrows").',
      'Open the wardrobe inside her room (sneak if she is watching) to claim Captain Ablewether’s Hat.',
      'Equip for a free Hydrosophist Healing Ritual skill without spending a memory slot.',
    ],
    deNotes:
      'Standalone unique item—not to be confused with the Act I Four Relics of Rivellon "Captain’s Jaunty Hat" from Captain Sech Zapor’s set.',
    relatedIds: ['u-a2-captains-compass-amulet', 'u-a2-baran-leveres-ring-of-bartering'],
  },
  {
    id: 'u-a2-barans-burning-dagger',
    title: 'Baran’s Burning Dagger',
    subtitle: 'Unique Dagger • Level 9',
    act: 'act2',
    region: 'driftwood-town',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Collect upstairs in the Black Bull Tavern before leaving Reaper’s Coast.',
    requirements: ['combat', 'spirit-vision'],
    coordinates: 'X:328, Y:105',
    statsOrReward:
      'Level 9 One-Handed Dagger (Req: 12 Finesse) • ~16–18 Physical + 2–3 Fire Damage • +10% Damage Boost, 10% chance to set Burning (1 turn), Can Backstab, 1 Empty Rune Slot.',
    hint: 'Investigate the suspicious "merchant" and his bodyguards occupying an upstairs room in the Black Bull Tavern.',
    walkthrough: [
      'Go to the second floor of the Black Bull Tavern in Driftwood (around X:328, Y:105) and cast Spirit Vision to uncover the truth behind "Baran Levere" (an imposter named Callo).',
      'Confront and defeat Callo and his henchmen inside the upstairs room (watch for tight quarters and poison/traps).',
      'Loot Baran’s Burning Dagger alongside Baran’s Electrifying Dagger from the fallen imposter.',
    ],
    relatedIds: [
      'u-a2-barans-electrifying-dagger',
      'u-a2-baran-leveres-ring-of-bartering',
      'u-a2-lone-wolfs-mark',
      'u-a2-ornate-dagger',
    ],
  },
  {
    id: 'u-a2-barans-electrifying-dagger',
    title: 'Baran’s Electrifying Dagger',
    subtitle: 'Unique Dagger • Level 9',
    act: 'act2',
    region: 'driftwood-town',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Collect upstairs in the Black Bull Tavern before leaving Reaper’s Coast.',
    requirements: ['combat', 'spirit-vision'],
    coordinates: 'X:328, Y:105',
    statsOrReward:
      'Level 9 One-Handed Dagger (Req: 12 Finesse) • ~16–18 Physical + 2–3 Air Damage • +10% Damage Boost, 5% chance to set Shocked (1 turn), Can Backstab, 1 Empty Rune Slot.',
    hint: 'Dropped alongside its fiery twin by the shady merchant upstairs in the Black Bull Tavern.',
    walkthrough: [
      'Head upstairs in the Black Bull Tavern (X:328, Y:105) and confront the imposter posing as Baran Levere (use Spirit Vision to speak to the real Baran’s ghost first for extra context).',
      'Defeat the imposter and his guards in combat.',
      'Loot Baran’s Electrifying Dagger and pair it with Baran’s Burning Dagger for a strong early Act II dual-wielding rogue setup.',
    ],
    relatedIds: [
      'u-a2-barans-burning-dagger',
      'u-a2-baran-leveres-ring-of-bartering',
      'u-a2-lone-wolfs-mark',
    ],
  },
  {
    id: 'u-a2-baran-leveres-ring-of-bartering',
    title: 'Baran Levere’s Ring of Bartering',
    subtitle: 'Unique Ring • Level 9',
    act: 'act2',
    region: 'driftwood-town',
    category: 'unique-item',
    subCategory: 'Jewelry',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Locked inside an upstairs Black Bull Tavern chest—collect before sailing for the Nameless Isle.',
    requirements: ['thievery'],
    coordinates: 'X:328, Y:105',
    statsOrReward:
      'Level 9 Ring • 15 Magic Armour • +0.5 Movement • Grants Skill: Chicken Claw.',
    hint: 'Inspect the ornate locked chest inside the "merchant’s" private room on the second floor of the Black Bull Tavern.',
    walkthrough: [
      'Enter the upstairs room of the Black Bull Tavern occupied by the imposter posing as Baran Levere (X:328, Y:105).',
      'Either clear the room in combat or sneak past the occupants.',
      'Lockpick the Gaudy Chest inside the room (or use the key looted from the imposter) to claim Baran Levere’s Ring of Bartering.',
    ],
    deNotes:
      'Despite its name, the ring actually grants +0.5 Movement and the Polymorph skill Chicken Claw rather than a Bartering bonus.',
    relatedIds: [
      'u-a2-barans-burning-dagger',
      'u-a2-barans-electrifying-dagger',
      'u-a2-lone-wolfs-mark',
    ],
  },
  {
    id: 'u-a2-lone-wolfs-mark',
    title: 'Lone Wolf’s Mark',
    subtitle: 'Unique Amulet • Level 9–10',
    act: 'act2',
    region: 'driftwood-town',
    category: 'unique-item',
    subCategory: 'Jewelry',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Pickpocket, trade, or loot from an upstairs Black Bull Tavern occupant before leaving Reaper’s Coast.',
    requirements: ['thievery', 'combat'],
    coordinates: 'X:328, Y:105',
    statsOrReward:
      'Level 9–10 Amulet • 25 Magic Armour • +2 Finesse, +1 Huntsman, +1 Loremaster, +1 Lucky Charm, +10% Poison Resistance, 1 Empty Rune Slot • Grants Skill: Gag Order • Utility: wearing it grants peaceful entry past the Lone Wolf guards at the Abandoned Sawmill.',
    hint: 'Carried by a guarded merchant renting a room upstairs in the Black Bull Tavern; its emblem may open doors far to the northeast.',
    walkthrough: [
      'Visit the upstairs room of the Black Bull Tavern (X:328, Y:105) where the imposter posing as Baran Levere resides.',
      'Trade with, pickpocket, or defeat the imposter in combat to obtain Lone Wolf’s Mark.',
      'Equip it on your speaker before approaching the Abandoned Livewood Sawmill—the Lone Wolf gate guards recognize the mark and let you enter peacefully to explore and complete side quests before fighting Roost Anlon.',
    ],
    deNotes:
      'Fantastic early Act II amulet for archers (+2 Finesse, +1 Huntsman, +1 Loremaster, +1 Lucky Charm, Rune Slot, Gag Order) AND a clean peaceful pass into the Sawmill.',
    relatedIds: [
      'u-a2-barans-burning-dagger',
      'u-a2-barans-electrifying-dagger',
      'u-a2-baran-leveres-ring-of-bartering',
      'u-a2-deadeyes-signature-crossbow',
    ],
  },
  {
    id: 'u-a2-ornate-dagger',
    title: 'Ornate Dagger',
    subtitle: 'Unique Dagger • Level 11',
    act: 'act2',
    region: 'driftwood-town',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Tied to a sneaky upper-floor Black Bull Tavern encounter—steal or loot before resolving it and letting the NPC flee.',
    requirements: ['thievery', 'combat'],
    coordinates: 'X:335, Y:98',
    statsOrReward:
      'Level 11 One-Handed Dagger (Req: 12 Finesse) • ~18–19 Physical Damage • 10% chance to set Sleeping (1 turn), Can Backstab.',
    hint: 'Carried by a seductive lizard visitor renting a room upstairs at the Black Bull Tavern.',
    walkthrough: [
      'Speak with Lovrik at the Black Bull Tavern bar to arrange a private tryst upstairs ("Love Has a Price"), or head straight to Zharah’s room on the second floor (around X:335, Y:98).',
      'Either pickpocket the Ornate Dagger directly from Zharah beforehand, or confront and defeat Zharah and her ambushers during the encounter to loot it from her body.',
    ],
    relatedIds: ['u-a2-barans-burning-dagger', 'u-a2-fancy-dagger'],
  },
  {
    id: 'u-a2-vard-dlayal',
    title: 'Vard d’Layal',
    subtitle: 'Unique Bow • Level 9–11',
    act: 'act2',
    region: 'driftwood-town',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Collect from the locked basement in Driftwood before departing Reaper’s Coast.',
    requirements: ['thievery', 'wits'],
    coordinates: 'X:308, Y:152',
    statsOrReward:
      'Level 9–11 Bow (Req: 12 Finesse) • Physical Damage • +165% Critical Damage, +2 Finesse, +1 Necromancer, +15% Life Steal, 1 Empty Rune Slot.',
    hint: 'Break into the locked dwarven townhouse on the western side of Driftwood Square and inspect its hidden basement.',
    walkthrough: [
      'Locate Mordus’s house on the western edge of Driftwood (around X:308, Y:152) and unlock the door (Thievery or via the key obtained from Lohar/Mordus).',
      'Find the concealed trapdoor inside Mordus’s house leading into his underground workshop/cellar.',
      'Unlock the chest inside Mordus’s basement (watch for traps and inspect the skull puzzle nearby) to claim Vard d’Layal.',
    ],
    deNotes:
      'Strong early-Act II archer upgrade with +2 Finesse, +15% Life Steal, +165% Critical Damage, and a Rune Slot.',
    relatedIds: ['u-a2-mordus-amulet', 'u-a2-fingal-boyds-limited-edition', 'u-a2-antler-bow'],
  },
  {
    id: 'u-a2-soulforged-blade',
    title: 'Soulforged Blade',
    subtitle: 'Unique Two-Handed Sword • Level 9–11',
    act: 'act2',
    region: 'driftwood-town',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Sealed inside a Voidwoken-tainted barrel beneath the Driftwood Fishery—collect before leaving Reaper’s Coast.',
    requirements: ['thievery', 'combat'],
    coordinates: 'X:356, Y:82',
    statsOrReward:
      'Level 9–11 Two-Handed Sword (Req: 12 Strength) • ~29–32 Physical Damage at Lv9 • +20% Critical Chance, 160% Critical Damage, 2 Empty Rune Slots • Grants Skill: All In.',
    hint: 'Investigate the basement beneath the Driftwood Fisheries and open the suspiciously sealed Voidwoken shipping barrels.',
    walkthrough: [
      'Enter the Driftwood Fishery along the southern docks (around X:356, Y:82) and descend the hatch into the Fishery Basement (requires sneaking past workers/Magisters or entering via the secret rear entrance).',
      'Locate the sealed, marked smuggling barrel beside the conveyor/storage area (Lockpick Level 3).',
      'Prepare for combat BEFORE opening it—looting the barrel triggers an immediate ambush by Level 11 Volatile and Viscous Voidlings.',
      'Defeat the Voidlings and claim both Soulforged Blade and Soulforged Crossbow from the barrel.',
    ],
    deNotes:
      'With +20% Critical Chance and 2 Empty Rune Slots, Soulforged Blade can hit massive damage multipliers if upgraded via Corbin Day or Sourcerous Sundries.',
    relatedIds: [
      'u-a2-soulforged-crossbow',
      'u-a2-lohars-two-handed-source-hammer',
      'u-a2-homemade-explosives',
    ],
  },
  {
    id: 'u-a2-soulforged-crossbow',
    title: 'Soulforged Crossbow',
    subtitle: 'Unique Crossbow • Level 9–11',
    act: 'act2',
    region: 'driftwood-town',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Found alongside Soulforged Blade inside the trapped Driftwood Fishery cellar barrel—claim before leaving Reaper’s Coast.',
    requirements: ['thievery', 'combat'],
    coordinates: 'X:356, Y:82',
    statsOrReward:
      'Level 9–11 Crossbow (Req: 12 Finesse) • Physical Damage • +165% Critical Damage, +5% Accuracy, -1 Movement, 2 Empty Rune Slots.',
    hint: 'Stashed inside the same sealed smuggling barrel beneath the Driftwood Fisheries as the Soulforged Blade.',
    walkthrough: [
      'Access the basement beneath the Driftwood Fishery (X:356, Y:82).',
      'Unlock the sealed smuggling barrel (Lockpick Level 3) and defeat the Level 11 Voidlings that ambush you.',
      'Loot Soulforged Crossbow alongside Soulforged Blade from the barrel.',
    ],
    deNotes:
      'Scales to your character level when the barrel is first opened—delaying opening the barrel slightly yields a higher-level twin-rune-slot crossbow.',
    relatedIds: [
      'u-a2-soulforged-blade',
      'u-a2-excruciating-echo',
      'u-a2-deadeyes-signature-crossbow',
    ],
  },
  {
    id: 'u-a2-sourcerers-ring',
    title: 'Sourcerer’s Ring',
    subtitle: 'Unique Ring • Level 9',
    act: 'act2',
    region: 'driftwood-town',
    category: 'unique-item',
    subCategory: 'Jewelry',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Located inside the holding cells beneath the Driftwood Magister Barracks—collect before leaving Reaper’s Coast.',
    requirements: ['thievery'],
    coordinates: 'X:365, Y:114',
    statsOrReward:
      'Level 9 Ring • 19 Magic Armour • +1 Intelligence • Grants Skill: Summon Fire Slug.',
    hint: 'Explore the dungeon cells beneath the Magister Barracks in eastern Driftwood.',
    walkthrough: [
      'Enter the Driftwood Magister Barracks (around X:365, Y:114) and head downstairs into the Driftwood Prison / dungeon cells.',
      'Search the cells and confiscated evidence containers (sneaking or after clearing hostile Magisters).',
      'Claim the Sourcerer’s Ring for +1 Intelligence and a free Pyrokinetic Summon Fire Slug skill without spending a memory slot.',
    ],
    relatedIds: ['u-a2-chamore-doran', 'u-a2-copper-ring'],
  },
  {
    id: 'u-a2-homemade-explosives',
    title: 'Homemade Explosives',
    subtitle: 'Unique Grenade • Scales to Thrower Level',
    act: 'act2',
    region: 'driftwood-town',
    category: 'unique-item',
    subCategory: 'Utility',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Must be pickpocketed from the hiding suspect before escorting him safely out of Driftwood (or looted if he dies).',
    requirements: ['thievery', 'wits'],
    coordinates: 'X:360, Y:88',
    statsOrReward:
      'Unique One-Use Fire Grenade • Deals massive AoE Fire damage scaling directly with Thrower Level, Intelligence, and Pyrokinetic—capable of one-shotting clustered bosses.',
    hint: 'Listen carefully for muttering inside the barrels at the Driftwood Fisheries, and check the stowaway’s pockets before helping him escape.',
    walkthrough: [
      'Search the Driftwood Fisheries warehouse (around X:360, Y:88) and inspect the suspicious fish barrel to discover Higba ("Strange Cargo").',
      'Before completing Higba’s escort out of town, have a character distract him in dialogue while a thief pickpockets Homemade Explosives from his inventory (alternatively, it drops if Higba is killed).',
      'Save Homemade Explosives for an Act II–IV boss encounter on a high-Intelligence / high-Pyrokinetic caster for an enormous single-turn AoE burst.',
    ],
    deNotes:
      'If Higba enters combat near you while still carrying Homemade Explosives, he can detonate it and wipe the entire party—pickpocketing it first both secures the nuke and disarms him.',
    relatedIds: ['u-a2-soulforged-blade', 'u-a2-soulforged-crossbow'],
  },

  // =========================================================================
  // DRIFTWOOD FIELDS & WESTERN COAST
  // =========================================================================
  {
    id: 'u-a2-executor-ninyans-axe',
    title: 'Executor Ninyan’s Axe',
    subtitle: 'Unique Two-Handed Axe • Level 9–11',
    act: 'act2',
    region: 'driftwood-fields-west',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'ONLY drops if you fight the gallows executioner outside Driftwood—persuading or bribing her to leave permanently removes her and her axe from the game!',
    requirements: ['combat'],
    coordinates: 'X:272, Y:184',
    statsOrReward:
      'Level 9–11 Two-Handed Axe (scales on encounter) • Physical + Water Damage • +2 Strength, +1 Warfare, +20% Critical Chance, 10% Frozen (1t), 20% Crippled (2t), 10% Chilled (1t) • Grants Skill: All In.',
    hint: 'Carried by the evasive Magister executioner presiding over a hanging just north of the Driftwood entrance bridge.',
    walkthrough: [
      'Cross the main bridge north/northwest out of Driftwood toward the gallows (around X:272, Y:184) where Meistr Siva is suspended in a gibbet.',
      'Do NOT persuade or bribe Executor Ninyan to walk away—doing so makes her vanish permanently along with her weapon.',
      'Engage Executor Ninyan and her Magister escort in combat (note: Ninyan has a permanent Evasive Aura granting +90% Dodging; counter it with Glitter Dust, Spider Legs/Web, Knockdown/Shock spells, or high-accuracy magic/CC!).',
      'Defeat Executor Ninyan, free Meistr Siva, and loot Executor Ninyan’s Axe from Ninyan’s body.',
    ],
    deNotes:
      'Its +20% Critical Chance, +2 Strength, +1 Warfare, and triple CC procs make it one of the strongest early-Act II two-handers if you overcome her Evasive Aura.',
    relatedIds: ['u-a2-hanal-lechet', 'u-a2-lohars-two-handed-source-hammer'],
  },
  {
    id: 'u-a2-hanal-lechet',
    title: 'Hanal Lechet',
    subtitle: 'Unique Two-Handed Axe • Level 10–11',
    act: 'act2',
    region: 'driftwood-fields-west',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Collect from the wrecked caravan chest near the western coast before leaving Reaper’s Coast.',
    requirements: ['thievery'],
    coordinates: 'X:430, Y:50',
    statsOrReward:
      'Level 10–11 Two-Handed Axe (Req: 12 Strength) • Physical + Water Damage • +2 Strength, +1 Constitution, +1 Two-Handed, +1 Hydrosophist, +25% Cleave Damage, 100% chance to set Chilled (1 turn) • Grants Skill: All In.',
    hint: 'Search around an overturned caravan carriage along the southern Reaper’s Coast road for a locked chest and a fallen Magister’s key.',
    walkthrough: [
      'Follow the southern coastal road east/southeast from the Driftwood landing area to the toppled Wrecked Caravan (around X:430, Y:50).',
      'Inspect the dead Magister lying nearby to retrieve the chest key (or unlock the chest directly with Thievery).',
      'Open the locked chest beside the overturned carriage to claim Hanal Lechet.',
      'Pair its guaranteed 100% Chilled proc with Rain or Hydro spells for effortless Frozen crowd control.',
    ],
    relatedIds: ['u-a2-executor-ninyans-axe', 'u-a2-djinns-scimitar'],
  },
  {
    id: 'u-a2-fingal-boyds-limited-edition',
    title: 'A Fingal Boyd’s Limited Edition',
    subtitle: 'Unique Bow • Level 11',
    act: 'act2',
    region: 'driftwood-fields-west',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Requires passing a Persuasion check with a stranded dwarven merchant in Driftwood Meadows and checking back after a stock refresh before leaving Act II.',
    requirements: ['persuasion'],
    coordinates: 'X:457, Y:186',
    statsOrReward:
      'Level 11 Bow (Req: 12 Finesse; scales with character level on refresh) • Physical Damage • 155% Critical Damage, +1 Finesse, +1 Ranged, +15% Earth Resistance, +42 Max HP.',
    hint: 'Help a talkative dwarven bowyer/merchant in Driftwood Meadows near the bridge, persuade him of his craft’s value, and return after leveling up.',
    walkthrough: [
      'Travel east of Driftwood into the Meadows (around X:457, Y:186) and speak with Fingal Boyd.',
      'Pass the Persuasion dialogue check with Fingal Boyd to earn his respect and unlock his special stock.',
      'Wait for a vendor stock refresh (1 real-time hour or after leveling up) and inspect his trade inventory to purchase A Fingal Boyd’s Limited Edition.',
    ],
    deNotes:
      'Notable for its quirky flavor text describing a guitar snare used as a bowstring.',
    relatedIds: ['u-a2-vard-dlayal', 'u-a2-antler-bow', 'u-a2-assassins-bow'],
  },
  {
    id: 'u-a2-copper-ring',
    title: 'Copper Ring',
    subtitle: 'Unique Ring • Level 8',
    act: 'act2',
    region: 'driftwood-fields-west',
    category: 'unique-item',
    subCategory: 'Jewelry',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Do NOT hand this ring permanently to the fisherman if you want to keep it—it is the ONLY ring in DOS2 that grants +1 Persuasion! (You can also pickpocket it back after turning in the quest.)',
    requirements: ['wits', 'combat'],
    coordinates: 'X:245, Y:57',
    statsOrReward:
      'Level 8 Ring • 13 Magic Armour • +1 Persuasion (the ONLY Persuasion ring in the entire game!), +20% Water Resistance.',
    hint: 'Check the shallow coastal water right beside a distraught fisherman searching the shoreline west of Driftwood.',
    walkthrough: [
      'Head to the shoreline west/southwest of Driftwood (around X:245, Y:57) and speak with the fisherman Lagan ("Lost and Found").',
      'Walk to the water’s edge directly in front of Lagan with high Wits (or cast Peace of Mind and hold Alt) to spot the glint of the Copper Ring submerged in the shallows.',
      'Prepare your party BEFORE picking it up—grabbing the Copper Ring immediately triggers an ambush by a Level 10 Voidwoken Deep-Dweller and Voidlings.',
      'After winning the fight, either keep the Copper Ring permanently for its unique +1 Persuasion bonus, or hand it to Lagan for quest XP and immediately pickpocket it back.',
    ],
    deNotes:
      'Because this is the only ring slot item in the entire game with +1 Persuasion, keep it in your party speaker’s bag all the way through Act IV for crucial endgame Persuasion checks.',
    relatedIds: ['u-a2-sourcerers-ring', 'u-a2-captains-compass-amulet'],
  },
  {
    id: 'u-a2-hallas-shiny-ribbon',
    title: 'Halla’s Shiny Ribbon',
    subtitle: 'Unique Belt • Level 14 (Heroes’ Rest)',
    act: 'act2',
    region: 'driftwood-fields-west',
    category: 'unique-item',
    subCategory: 'Armor',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Dig up before departing Reaper’s Coast; part of the 4-hero Stonegarden treasure chain.',
    requirements: ['wits', 'shovel', 'combat'],
    coordinates: 'X:562, Y:458',
    statsOrReward:
      'Level 14 Belt • 60 Physical Armour • +2 Finesse, +20% Poison Resistance, +1 Sneaking, +1 Thievery.',
    hint: 'Awaken the four heroes’ tombs in Stonegarden, then dig for Halla’s buried valuables in the northern farmlands.',
    walkthrough: [
      'Visit the Memorial of Heroes in Stonegarden graveyard and open the four hero sarcophagi ("Heroes’ Rest"), defeating the undead heroes (including Halla) to reveal their buried stashes.',
      'Travel to the farmlands north of Driftwood Fields / Cloisterwood approach at X:562, Y:458.',
      'Spot the buried mound with high Wits (or dig with a Shovel / Lizard claws) to unearth Halla’s Buried Valuables and claim Halla’s Shiny Ribbon.',
    ],
    deNotes:
      'One of the best utility belts in Act II for rogues and pickpockets thanks to +2 Finesse, +1 Sneaking, and +1 Thievery.',
    relatedIds: [
      'u-a2-flashing-footsteps',
      'u-a2-vishas-helm',
      'u-a2-justinias-favour',
      'u-a2-an-mey-falin',
    ],
  },

  // =========================================================================
  // WRECKER'S CAVE & MORDUS'S LAIR (REAPER'S BLUFFS)
  // =========================================================================
  {
    id: 'u-a2-mordus-amulet',
    title: 'Mordus’ Amulet',
    subtitle: 'Unique Amulet • Level 11',
    act: 'act2',
    region: 'wrecker-cave',
    category: 'unique-item',
    subCategory: 'Jewelry',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Used to open a hidden Driftwood basement hatch AND requested by an Undertavern quest giver—use it on the hatch first, or pickpocket it back after turning in the quest!',
    requirements: ['combat', 'thievery'],
    coordinates: 'X:580, Y:545',
    statsOrReward:
      'Level 11 Amulet • +1 Constitution, +1 Necromancer, +20% Fire Resistance, Reflects 10% Melee Damage as Fire, 1 Empty Rune Slot • Quest Utility: opens the spirit-sealed hatch in Mordus’s Driftwood basement.',
    hint: 'Carried by the Source-corrupted dwarf deep inside the Voidwoken caverns of Reaper’s Bluffs.',
    walkthrough: [
      'Travel southwest from Driftwood into Reaper’s Bluffs and enter Wrecker’s Cave (beware the Voidwoken ambush that splits your party upon entering!).',
      'Reunite your party via Teleporter Pyramids or waypoints and push deep into Mordus’s underground Source chamber (around X:580, Y:545).',
      'Defeat Mordus (focus him down quickly before he consumes a corpse to transform into Mordus’Akaim, or keep him knocked down/stunned).',
      'Either kill Mordus and loot Mordus’ Amulet, or spare him in exchange for Source Mastery (he hands over the amulet peacefully, and you can still resolve his fate afterward).',
      'Tip: Use Mordus’ Amulet to open the locked skull hatch in Mordus’s Driftwood cellar, then turn it in to Lohar for Lohar’s Two-Handed Source Hammer—and pickpocket the amulet right back from Lohar if you want to keep wearing it!',
    ],
    relatedIds: [
      'u-a2-lohars-two-handed-source-hammer',
      'u-a2-vard-dlayal',
      'u-a2-miserys-mirror',
      'u-a2-excruciating-echo',
      'u-a2-stormforger',
    ],
  },
  {
    id: 'u-a2-miserys-mirror',
    title: 'Misery’s Mirror',
    subtitle: 'Unique Shield • Level 11',
    act: 'act2',
    region: 'wrecker-cave',
    category: 'unique-item',
    subCategory: 'Shield',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Located inside the sunken laboratory wing of Wrecker’s Cave—collect before leaving Reaper’s Coast.',
    requirements: ['combat'],
    coordinates: 'X:610, Y:529',
    statsOrReward:
      'Level 11 Shield (Req: 12 Constitution) • ~148 Physical Armour, ~86 Magic Armour • 5% Blocking Chance, +1 Strength, +1 Retribution, +5% Dodging, Reflects 20% Melee Damage as Physical, 1 Empty Rune Slot • Grants Skill: Shields Up.',
    hint: 'Explore the dwarven researcher’s side laboratory deep inside Wrecker’s Cave near Mordus’s sanctum.',
    walkthrough: [
      'Navigate through the lower depths of Wrecker’s Cave to Zanisima the Scientist’s laboratory/workshop (around X:610, Y:529).',
      'Clear the nearby Voidwoken and dwarven guards.',
      'Search the containers and weapon racks inside Zanisima’s chamber to loot Misery’s Mirror alongside Excruciating Echo and Stormforger.',
    ],
    deNotes:
      'Renamed from "Metal Shield" (Classic Edition) to "Misery’s Mirror" in Definitive Edition. Its 20% physical damage reflection and +1 Retribution make it a staple for Retribution tank builds.',
    relatedIds: [
      'u-a2-excruciating-echo',
      'u-a2-stormforger',
      'u-a2-mordus-amulet',
      'u-a2-amadio',
    ],
  },
  {
    id: 'u-a2-excruciating-echo',
    title: 'Excruciating Echo',
    subtitle: 'Unique Crossbow • Level 11',
    act: 'act2',
    region: 'wrecker-cave',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Collect from the deep laboratory chests in Wrecker’s Cave before departing Reaper’s Coast.',
    requirements: ['combat'],
    coordinates: 'X:610, Y:529',
    statsOrReward:
      'Level 11 Crossbow (Req: 12 Finesse) • ~42–44 Physical Damage • +5% Accuracy, -1 Movement, 1 Empty Rune Slot • Grants Skill: Arrow Spray.',
    hint: 'Stashed inside a chest within the hidden dwarven scientist’s workshop deep in Wrecker’s Cave.',
    walkthrough: [
      'Reach the underground depths of Wrecker’s Cave and enter Zanisima’s laboratory chamber (X:610, Y:529).',
      'Open the laboratory loot chest to claim Excruciating Echo (alongside Misery’s Mirror and Stormforger nearby).',
      'Use its granted Arrow Spray Source skill at point-blank range against large bosses for devastating physical burst.',
    ],
    relatedIds: [
      'u-a2-miserys-mirror',
      'u-a2-stormforger',
      'u-a2-soulforged-crossbow',
      'u-a2-deadeyes-signature-crossbow',
    ],
  },
  {
    id: 'u-a2-stormforger',
    title: 'Stormforger',
    subtitle: 'Unique One-Handed Mace • Level 11',
    act: 'act2',
    region: 'wrecker-cave',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Hidden behind a movable barrel in the Wrecker’s Cave laboratory—collect before leaving Reaper’s Coast.',
    requirements: ['combat'],
    coordinates: 'X:610, Y:529',
    statsOrReward:
      'Level 11 One-Handed Mace (Req: Strength) • Physical Damage • ~159% Critical Damage • Grants Skill: Closed Circuit (tier-3 Aerotheurge Source nuke!).',
    hint: 'Move the clutter and barrels inside the dwarven scientist’s chamber deep in Wrecker’s Cave to uncover a concealed chest.',
    walkthrough: [
      'Make your way to Zanisima’s laboratory in the depths of Wrecker’s Cave (X:610, Y:529).',
      'Move or destroy the barrel obscuring a tucked-away container in the lab.',
      'Open the chest to retrieve Stormforger—its built-in Closed Circuit Source skill lets even non-Aerotheurge characters unleash massive AoE Air burst and Magic Armour stripping.',
    ],
    relatedIds: ['u-a2-miserys-mirror', 'u-a2-excruciating-echo', 'u-a2-mordus-amulet'],
  },
  {
    id: 'u-a2-stonecrusher-armour',
    title: 'Stonecrusher Armour',
    subtitle: 'Unique Chest Armour • Level 10',
    act: 'act2',
    region: 'wrecker-cave',
    category: 'unique-item',
    subCategory: 'Armor',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Loot from the coastal bluffs outside Wrecker’s Cave before departing Reaper’s Coast.',
    requirements: [],
    coordinates: 'X:171, Y:98',
    statsOrReward:
      'Level 10 Chest Armour (Req: 12 Strength) • +10% Earth Resistance, Reflects 20% Melee Damage as Earth.',
    hint: 'Search the rocky Reaper’s Bluffs terrain outside Wrecker’s Cave for the body of a fallen dwarf.',
    walkthrough: [
      'Explore the rugged hills of Reaper’s Bluffs approaching Wrecker’s Cave (around X:171, Y:98).',
      'Locate the corpse of the Dead Dwarf resting on the ground.',
      'Loot Stonecrusher Armour from the corpse for early Act II Strength armour and melee damage reflection.',
    ],
    relatedIds: ['u-a2-miserys-mirror', 'u-a2-captains-compass-amulet'],
  },
  {
    id: 'u-a2-captains-compass-amulet',
    title: 'Captain’s Compass Amulet',
    subtitle: 'Unique Amulet • Level 12',
    act: 'act2',
    region: 'wrecker-cave',
    category: 'unique-item',
    subCategory: 'Jewelry',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Requires Teleportation or an Undead/Deathfog-immune approach at the coastal shipwreck—collect before leaving Reaper’s Coast! Do NOT hand it away permanently if you want the only +2 Lucky Charm amulet in DOS2.',
    requirements: ['teleport', 'undead'],
    coordinates: 'X:134, Y:110',
    statsOrReward:
      'Level 12 Amulet • 47 Magic Armour • +2 Lucky Charm (the ONLY amulet in the entire game granting +2 Lucky Charm!), +1 Loremaster, +1 Leadership, 1 Empty Rune Slot.',
    hint: 'Inspect the Deathfog-shrouded shipwreck off the western bluffs tied to a grieving sea captain in the Black Bull Tavern.',
    walkthrough: [
      'Optional: Speak to Captain Vonda Ablewether upstairs in the Black Bull Tavern to begin "Drowning Her Sorrows".',
      'Travel to the western shoreline of Reaper’s Bluffs near the wreck of the Peacemaker (around X:134, Y:110), which is choked with lethal Deathfog.',
      'Either send an Undead character (such as Fane) straight through the Deathfog, cast Tornado to disperse it, or use Teleportation to pull the locked chest out of the ship’s wreckage onto safe ground.',
      'Open the chest to claim Captain’s Compass Amulet.',
      'Tip: Keep this amulet on your party’s Lucky Charm character all game—if you hand it to Captain Ablewether for quest XP, you can still pickpocket it back or choose to keep it.',
    ],
    deNotes:
      'The single best Lucky Charm neck piece in the entire game (+2 Lucky Charm + 1 Rune Slot), invaluable from Act II straight through Act IV.',
    relatedIds: ['u-a2-captain-ablewethers-hat', 'u-a2-copper-ring'],
  },

  // =========================================================================
  // STONEGARDEN GRAVEYARD & RYKER'S MANSION
  // =========================================================================
  {
    id: 'u-a2-flashing-footsteps',
    title: 'Flashing Footsteps',
    subtitle: 'Unique Boots • Level 12 (Heroes’ Rest)',
    act: 'act2',
    region: 'stonegarden',
    category: 'unique-item',
    subCategory: 'Armor',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Dig up in Stonegarden before sailing for the Nameless Isle.',
    requirements: ['wits', 'shovel', 'combat'],
    coordinates: 'X:651, Y:200',
    statsOrReward:
      'Level 12 Boots • 17 Physical Armour • +1 Pyrokinetic, +20% Fire Resistance, +0.25 Movement.',
    hint: 'Trigger the Memorial of Heroes tombs in Stonegarden, then search the eastern graveyard grounds for Garrick’s buried stash.',
    walkthrough: [
      'Open the four hero sarcophagi at the Memorial of Heroes in Stonegarden and defeat the resurrected heroes ("Heroes’ Rest") to mark their buried valuables.',
      'Head to the eastern side of Stonegarden graveyard at X:651, Y:200.',
      'Pass the Wits check and dig up Garrick’s Buried Valuables with a Shovel (or Lizard claws) to claim Flashing Footsteps.',
    ],
    relatedIds: [
      'u-a2-hallas-shiny-ribbon',
      'u-a2-vishas-helm',
      'u-a2-justinias-favour',
      'u-a2-devourers-steps',
    ],
  },
  {
    id: 'u-a2-danna-dumora',
    title: 'Danna Dumora',
    subtitle: 'Unique Chest Armour • Level 11',
    act: 'act2',
    region: 'stonegarden',
    category: 'unique-item',
    subCategory: 'Armor',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Dropped by an enemy hidden beneath a southern Stonegarden landmark—claim before departing Reaper’s Coast.',
    requirements: ['spirit-vision', 'combat'],
    coordinates: 'X:510, Y:115',
    statsOrReward:
      'Level 11 Chest Armour (Req: 12 Intelligence) • 14 Physical Armour, 93 Magic Armour • +2 Intelligence, +1 Constitution, +1 Wits, +1 Necromancer, +1 Retribution, +10% Fire Resistance, +10% Air Resistance • Grants Skill: Bone Cage.',
    hint: 'Cast Spirit Vision around the colossal ancient tree in southern Stonegarden to discover a hidden path beneath its roots.',
    walkthrough: [
      'Travel to the giant Elven Ancestor Tree in the southern portion of Stonegarden (around X:510, Y:115).',
      'Cast Spirit Vision to reveal the hidden spirits and access the underground root chamber.',
      'Confront and defeat Ghalann, Scion of the Elves (prepare for undead/nature summons and Necromancer skills).',
      'Loot Danna Dumora from Ghalann’s body.',
    ],
    deNotes:
      'Exceptional mid-game Necromancer/mage robe (+2 Int, +1 Con, +1 Wits, +1 Necromancer, free Bone Cage). Note: distinct from the Act IV dagger "Domoh Dumora".',
    relatedIds: ['u-a2-devourers-steps', 'u-a2-magisters-cloak'],
  },
  {
    id: 'u-a2-antler-bow',
    title: 'Antler Bow',
    subtitle: 'Unique Bow • Level 12',
    act: 'act2',
    region: 'stonegarden',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Requires high Wits and a shovel outside the northern Stonegarden wall—unearth before leaving Reaper’s Coast.',
    requirements: ['wits', 'shovel', 'spirit-vision'],
    coordinates: 'X:543, Y:227',
    statsOrReward:
      'Level 12 Bow (Req: 12 Finesse) • Physical Damage • +1 Finesse, +1 Sneaking, 1 Empty Rune Slot • Grants Skill: Marksman’s Fang.',
    hint: 'Cast Spirit Vision outside the north-central Stonegarden wall near a patch of wildflowers to spot a spectral stag and a bare patch of earth.',
    walkthrough: [
      'Walk along the outside of the north-central Stonegarden graveyard wall near X:543, Y:227.',
      'Optional: Cast Spirit Vision to encounter the Spirit of a Deer ("A Prize Kill"), which hints at the hunter’s buried bow.',
      'Inspect the bare patch of earth amid the flowers with a high-Wits character and dig it up with a Shovel (or Lizard claws) to claim Antler Bow.',
    ],
    relatedIds: [
      'u-a2-assassins-bow',
      'u-a2-fingal-boyds-limited-edition',
      'u-a2-vard-dlayal',
    ],
  },
  {
    id: 'u-a2-brittle-spear',
    title: 'Brittle Spear',
    subtitle: 'Unique Two-Handed Spear • Level 11 (1 Durability)',
    act: 'act2',
    region: 'stonegarden',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Has only 1/1 Durability and shatters permanently after a single weapon swing! Collect from the Surrey vault before leaving Reaper’s Coast.',
    requirements: ['bless', 'spirit-vision', 'combat'],
    coordinates: 'X:548, Y:145',
    statsOrReward:
      'Level 11 Two-Handed Spear (Req: 12 Finesse) • 64–68 Physical Damage (massive spike for Level 11) • Grants Skill: All In • Fragile: 1/1 Durability, unrepairable—breaks permanently after one attack.',
    hint: 'Hidden inside a side chest within Johanna Surrey’s secret underground vault in Stonegarden.',
    walkthrough: [
      'Unlock the Surrey Family Crypt in Stonegarden (X:548, Y:145) during Tarquin’s "All in the Family" quest (using Qanna’s Shadowed Tomb Key and the 2-1-3 lever sequence).',
      'Clear the Clay Sentinels in the lower vault where the Unusual Artefact rests.',
      'Open the side chest inside the vault chamber to obtain Brittle Spear.',
      'Combat tip: Because it shatters after 1 hit, save it for a guaranteed critical Whirlwind or All In burst against a high-priority boss!',
    ],
    relatedIds: ['u-a2-unusual-artefact', 'u-a2-spear-of-foes'],
  },
  {
    id: 'u-a2-assassins-bow',
    title: 'Assassin’s Bow',
    subtitle: 'Unique Bow • Scales on Encounter (Origin Exclusive)',
    act: 'act2',
    region: 'stonegarden',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'EXTREMELY MISSABLE & ORIGIN-LOCKED: Only spawns during a specific Origin companion encounter near Stonegarden AND vanishes if its wielder dies or flees—MUST be pickpocketed mid-combat!',
    requirements: ['origin-only', 'thievery', 'combat'],
    originLock: ['red-prince'],
    coordinates: 'X:580, Y:228',
    statsOrReward:
      'Scales to Encounter Level (Req: 12 Finesse) • Physical Damage • Permanently sets Evading (+90% Dodging!) while equipped.',
    hint: 'Carried by a hostile lizard marksman who confronts The Red Prince near the northern Stonegarden approach—nimble fingers are needed before he vanishes.',
    walkthrough: [
      'Bring The Red Prince in your party to the Stonegarden perimeter near X:580, Y:228 to trigger the Shadow Prince’s Lizard Assassin ambush.',
      'Do NOT kill the Lizard Assassin archer outright—the bow vanishes from his loot table upon death or retreat.',
      'Have a party member with high Thievery sneak behind the Lizard Assassin archer during combat (or before triggering the ambush via unchained stealth) and pickpocket the Assassin’s Bow directly off him.',
      'Equip on an archer (or even a caster/tank stat-stick swap!) for permanent +90% Dodging from the Evading aura.',
    ],
    deNotes:
      'One of the most notorious hidden/missable items in DOS2:DE—permanent Evading (+90% Dodge) is absurdly strong against physical enemies all the way to the endgame.',
    relatedIds: ['u-a2-antler-bow', 'u-a2-fingal-boyds-limited-edition'],
  },

  // =========================================================================
  // CLOISTERWOOD & PALADIN BRIDGEHEAD
  // =========================================================================
  {
    id: 'u-a2-an-mey-falin',
    title: 'An Mey Falin',
    subtitle: 'Unique Belt • Level 13',
    act: 'act2',
    region: 'cloisterwood',
    category: 'unique-item',
    subCategory: 'Armor',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Buy or pickpocket BEFORE finishing the undead Cloisterwood trader’s questline, as completing her quest causes her to vanish (unless you kill her to loot it).',
    requirements: [],
    coordinates: 'X:346, Y:288',
    statsOrReward:
      'Level 13 Belt • 54 Physical Armour • +2 Constitution, +1 Wits, +1 Warfare, +1 Single-Handed, +1 Polymorph, +20% Poison Resistance • Grants Skill: Deflective Barrier.',
    hint: 'Browse the wares of the skeletal librarian/trader lingering in the northwestern ruins of Cloisterwood before finishing her book request.',
    walkthrough: [
      'Travel into Cloisterwood north of Stonegarden / Driftwood Fields and locate Eithne the Trader near the ruined archway (around X:346, Y:288).',
      'Open her trade stock IMMEDIATELY—before bringing her the Corpse Explosion skillbook for "Eithne the Trader"—and purchase An Mey Falin.',
      'Fallback: If you confront and defeat Eithne (or encounter her hostile fate later), An Mey Falin can also be looted from her remains.',
    ],
    deNotes:
      'Widely considered the best physical/Warfare belt in Act II—and a premier candidate to sell to Fletcher Corbin Day before Act IV to scale it to Level 18.',
    relatedIds: [
      'u-a2-hannags-ring',
      'u-a2-gauntlets-of-contamination',
      'u-a2-hallas-shiny-ribbon',
    ],
  },
  {
    id: 'u-a2-hannags-ring',
    title: 'Hannag’s Ring',
    subtitle: 'Unique Ring • Level 13',
    act: 'act2',
    region: 'paradise-downs-sawmill',
    category: 'unique-item',
    subCategory: 'Jewelry',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Collect via the Paradise Downs rescue/investigation or from the nearby supply cart before leaving Reaper’s Coast.',
    requirements: ['combat'],
    coordinates: 'X:656, Y:274',
    statsOrReward:
      'Level 13 Ring • 39 Magic Armour • Grants Skill: Earthquake (Geomancer AoE Earth damage + Knockdown without spending a memory slot).',
    hint: 'Associated with the lizard Source Master hiding in the Cloisterwood ruins and a Voidwoken-besieged farmhouse to the east.',
    walkthrough: [
      'Meet Hannag in the Cloisterwood ruins ("On the Ropes") and explore the Paradise Downs / Gareth’s family farmhouse area.',
      'Option A: Complete "Burying the Past" / clear the Voidwoken infestation around the farmhouse to claim Hannag’s Ring as part of the quest chain.',
      'Option B: Inspect the supply kit beside the wooden cart near X:656, Y:274 (south/east of the Cloisterwood–Paradise Downs border) to retrieve Hannag’s Ring directly.',
    ],
    deNotes:
      'Free Earthquake on a ring slot gives any melee warrior or mage an extra mass-Knockdown skill on demand.',
    relatedIds: ['u-a2-an-mey-falin', 'u-a2-jonathans-gloves', 'u-a2-the-ravisher'],
  },

  // =========================================================================
  // THE BLACKPITS & ANCIENT MINES
  // =========================================================================
  {
    id: 'u-a2-magisters-cloak',
    title: 'Magister’s Cloak',
    subtitle: 'Unique Chest Armour • Level 13',
    act: 'act2',
    region: 'blackpits',
    category: 'unique-item',
    subCategory: 'Armor',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Loot from the White Magister inside the Blackpits Mines before sailing for the Nameless Isle.',
    requirements: ['combat'],
    coordinates: 'X:448, Y:542',
    statsOrReward:
      'Level 13 Chest Armour (Req: 12 Intelligence) • 20 Physical Armour, 156 Magic Armour • +2 Intelligence, +1 Constitution, +20% Air Resistance, 1 Empty Rune Slot.',
    hint: 'Worn by the high-ranking White Magister supervising the excavation deep inside the Blackpits Mines.',
    walkthrough: [
      'Descend into the Blackpits Mines (east of Stonegarden) and push past the Shriekers and cave tunnels toward the Ancient Temple excavation site (around X:448, Y:542).',
      'Defeat the unnamed White Magister and his Magister squad guarding the Ancient Temple entrance inside the Blackpits Mines.',
      'Loot Magister’s Cloak from the fallen White Magister’s corpse.',
    ],
    deNotes:
      'Do not confuse with the Level 4 Act I "Magister’s Mantle" dropped by Magister Dayva at Fort Joy Harbour—this Level 13 cloak packs +2 Int, +1 Con, +20% Air Res, and a Rune Slot.',
    relatedIds: [
      'u-a2-armour-of-the-eternals',
      'u-a2-ancient-stone-tablet',
      'u-a2-danna-dumora',
    ],
  },
  {
    id: 'u-a2-black-ring-blade',
    title: 'Black Ring Blade',
    subtitle: 'Unique One-Handed Sword • Level 15',
    act: 'act2',
    region: 'blackpits',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Acquire from the cellar occupant in the burning Blackpits village before sailing for the Nameless Isle.',
    requirements: ['combat', 'scholar'],
    coordinates: 'X:644, Y:142',
    statsOrReward:
      'Level 15 One-Handed Sword (Req: Strength) • Physical Damage • +1 Single-Handed, +1 Necromancer • Inflicts Decaying (1 turn) on hit.',
    hint: 'Deal with the Magisters throwing firebombs at a house in the Blackpits village, then descend into the cellar beneath.',
    walkthrough: [
      'Head to the Blackpits village near X:644, Y:142 where three Magisters are attempting to smoke a suspect out of a burning house ("No Way Out").',
      'Defeat or bypass the Magisters outside and enter the house’s cellar to meet Owin Anchoret.',
      'Either persuade Owin to surrender his weapon using Scholar or Barbarian tag dialogue options, or defeat him in combat to loot the Black Ring Blade.',
    ],
    relatedIds: ['u-a2-vishas-helm', 'u-a2-cuirass-of-contamination'],
  },
  {
    id: 'u-a2-vishas-helm',
    title: 'Visha’s Helm',
    subtitle: 'Unique Helmet • Level 13 (Heroes’ Rest)',
    act: 'act2',
    region: 'blackpits',
    category: 'unique-item',
    subCategory: 'Armor',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Dig up near the Blackpits southern coast before departing Reaper’s Coast.',
    requirements: ['wits', 'shovel', 'combat'],
    coordinates: 'X:729, Y:53',
    statsOrReward:
      'Level 13 Helmet (Req: 12 Strength) • 72 Physical Armour, 12 Magic Armour • +1 Warfare, +20% Earth Resistance.',
    hint: 'After awakening the four heroes in Stonegarden, search the rocky southern edge of the Blackpits for Vydia’s buried stash.',
    walkthrough: [
      'Open all four sarcophagi at the Memorial of Heroes in Stonegarden and defeat the undead heroes ("Heroes’ Rest").',
      'Travel to the southeastern edge of the Blackpits near X:729, Y:53.',
      'Detect the dirt mound with high Wits and dig up Vydia’s Buried Valuables with a Shovel (or Lizard claws) to retrieve Visha’s Helm.',
    ],
    relatedIds: [
      'u-a2-flashing-footsteps',
      'u-a2-hallas-shiny-ribbon',
      'u-a2-justinias-favour',
    ],
  },

  // =========================================================================
  // PARADISE DOWNS & LONE WOLF SAWMILL
  // =========================================================================
  {
    id: 'u-a2-antique-armour',
    title: 'Antique Armour',
    subtitle: 'Unique Chest Armour • Level 14',
    act: 'act2',
    region: 'paradise-downs-sawmill',
    category: 'unique-item',
    subCategory: 'Armor',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Loot from the Decay-ravaged hills of Paradise Downs before sailing for the Nameless Isle.',
    requirements: ['combat'],
    coordinates: 'X:628, Y:410',
    statsOrReward:
      'Level 14 Chest Armour (Req: 13 Strength) • ~171 Physical Armour, ~25 Magic Armour • +3 Constitution, +3 Memory, +3 Perseverance, -0.5 Movement, Sets Grounded (immune to Teleportation / Nether Swap!), 1 Empty Rune Slot.',
    hint: 'Search the blighted ruins and hillsides of Paradise Downs near the Harbinger’s territory for an overlooked chest.',
    walkthrough: [
      'Venture into the cursed/decayed hillsides of Paradise Downs (watch out for the Level 15 Harbinger of Doom and decaying terrain).',
      'Locate the chest tucked into the eastern slope at approximately X:628, Y:410.',
      'Open the chest to loot Antique Armour—its permanent Grounded status stops enemies from teleporting your frontline tank out of position.',
    ],
    relatedIds: ['u-a2-the-ravisher', 'u-a2-emrach'],
  },
  {
    id: 'u-a2-jonathans-gloves',
    title: 'Jonathan’s Gloves',
    subtitle: 'Unique Gloves • Level 13',
    act: 'act2',
    region: 'paradise-downs-sawmill',
    category: 'unique-item',
    subCategory: 'Armor',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Tied to Gareth’s family farm encounter in Paradise Downs—collect before departing Reaper’s Coast.',
    requirements: ['combat'],
    coordinates: 'X:695, Y:276',
    statsOrReward:
      'Level 13 Light Gloves (Req: 12 Finesse) • 37 Physical Armour, 22 Magic Armour (DE) • +10% Poison Resistance.',
    hint: 'Check the grounds around Gareth’s family farmhouse in Paradise Downs during "Burying the Past".',
    walkthrough: [
      'Travel to the Pryce family farmhouse in Paradise Downs (around X:695, Y:276) during Gareth’s "Burying the Past" storyline.',
      'If White Magister Jonathan killed Gareth’s parents before you stopped him at the farm, Jonathan’s Gloves can be found lying on the ground near a tree outside the farmhouse.',
      'Alternatively, if you intercept and defeat White Magister Jonathan directly during the encounter, loot them from his body.',
    ],
    deNotes:
      'Armor values were adjusted in Definitive Edition (37 Phys / 22 Mag vs 49 Phys / 29 Mag in Classic Edition).',
    relatedIds: ['u-a2-hannags-ring', 'u-a2-justinias-favour'],
  },
  {
    id: 'u-a2-the-ravisher',
    title: 'The Ravisher',
    subtitle: 'Unique Ring • Level 1',
    act: 'act2',
    region: 'paradise-downs-sawmill',
    category: 'unique-item',
    subCategory: 'Jewelry',
    missable: true,
    cutoff: 'stonegarden-ryker-choice',
    missableWarning:
      'Reward for delivering the ancient Blackpits tablet to the secluded Paradise Downs quest giver—turn the tablet in at Stonegarden FIRST so you can loot it back for this reward (or pickpocket it back if delivered in reverse)!',
    requirements: ['combat', 'source'],
    coordinates: 'X:602, Y:445',
    statsOrReward:
      'Level 1 Ring • 2 Magic Armour • +1 Necromancer • Grants Skill: Dominate Mind (Summoning Charm skill without investing in Summoning!).',
    hint: 'After lifting the Decay curse for the couple in northern Paradise Downs ("Unlikely Lovers"), fulfill their follow-up request for an ancient relic from the Blackpits.',
    walkthrough: [
      'Enter the ruined cottage in Paradise Downs (around X:602, Y:445) and speak with Almira and Mihaly, then defeat the Harbinger of Doom to complete "Unlikely Lovers" and unlock Almira’s follow-up quest ("Almira’s Request").',
      'Retrieve the Ancient Stone Tablet from Eternal Aetera’s tomb inside the Blackpits Mines Ancient Temple.',
      'Turn-In Order Warning: If you also want Ryker’s Source ritual and quest XP in Stonegarden, deliver the Ancient Stone Tablet to Ryker FIRST—he turns hostile afterward, letting you defeat him and loot the tablet straight back off his corpse. (If you turn it in to Almira first instead, you can still pickpocket it back from her.)',
      'Deliver the Ancient Stone Tablet to Almira (in Paradise Downs or aboard the Lady Vengeance) to complete "Almira’s Request" and receive The Ravisher.',
    ],
    deNotes:
      'Despite being a Level 1 ring with only 2 Magic Armour, its +1 Necromancer and free Dominate Mind make it a potent utility ring for charming Magic-Armour-stripped bosses without investing in Summoning.',
    relatedIds: ['u-a2-antique-armour', 'u-a2-ancient-stone-tablet', 'u-a2-hannags-ring'],
  },
  {
    id: 'u-a2-deadeyes-signature-crossbow',
    title: 'Deadeye’s Signature Crossbow',
    subtitle: 'Unique Crossbow • Level 14',
    act: 'act2',
    region: 'paradise-downs-sawmill',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Loot from the elite Lone Wolf sniper at the Abandoned Sawmill before leaving Reaper’s Coast.',
    requirements: ['combat'],
    coordinates: 'X:500, Y:488',
    statsOrReward:
      'Level 14 Crossbow (Req: 13 Finesse) • Physical Damage • +3 Finesse, +1 Huntsman, +5% Critical Chance, +5% Accuracy, -1 Movement, 1 Empty Rune Slot.',
    hint: 'Carried by a sharp-eyed Lone Wolf marksman patrolling the Abandoned Livewood Sawmill.',
    walkthrough: [
      'Enter the Abandoned Livewood Sawmill north of Paradise Downs (tip: wearing Lone Wolf’s Mark or bringing Ifan grants peaceful entry so you can position freely before combat).',
      'Locate the elite sniper Deadeye patrolling near the sawmill yard / gatehouse (around X:500, Y:488; tied to "An Eye for an Eye").',
      'Defeat Deadeye in combat (be mindful of his high-ground sightlines and nearby Lone Wolf reinforcements) and loot Deadeye’s Signature Crossbow from his body.',
    ],
    deNotes:
      'Widely considered the best Act II crossbow (+3 Finesse, +1 Huntsman, +5% Crit, +5% Accuracy, Rune Slot)—an A-tier candidate for Fletcher Corbin Day’s Level 18 Act IV upgrade.',
    relatedIds: [
      'u-a2-lone-wolfs-mark',
      'u-a2-excruciating-echo',
      'u-a2-soulforged-crossbow',
      'u-a2-elven-axe',
    ],
  },
  {
    id: 'u-a2-firewaters-staff',
    title: 'Firewater’s Staff',
    subtitle: 'Unique Two-Handed Staff • Level 14',
    act: 'act2',
    region: 'paradise-downs-sawmill',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Dropped by a Lone Wolf pyromancer at the Abandoned Sawmill—collect before departing Reaper’s Coast.',
    requirements: ['combat'],
    coordinates: 'X:492, Y:462',
    statsOrReward:
      'Level 14 Two-Handed Staff (Req: Intelligence) • Fire Damage • +3 Constitution, +1 Intelligence • Grants Skill: Staff of Magus.',
    hint: 'Wielded by a flame-loving Lone Wolf mage stationed inside the Abandoned Sawmill compound.',
    walkthrough: [
      'Travel to the Abandoned Livewood Sawmill and locate the Lone Wolf mage Firewater (tied to the side encounter "Old Flames", around X:492, Y:462).',
      'Defeat Firewater in combat (prepare Fire Resistance or Water/Frost Armour against Pyrokinetic bursts).',
      'Loot Firewater’s Staff from his corpse.',
    ],
    relatedIds: ['u-a2-deadeyes-signature-crossbow', 'u-a2-elven-axe', 'u-a2-livewood-shield'],
  },
  {
    id: 'u-a2-livewood-shield',
    title: 'Livewood Shield',
    subtitle: 'Unique Shield • Level 14',
    act: 'act2',
    region: 'paradise-downs-sawmill',
    category: 'unique-item',
    subCategory: 'Shield',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Quest reward from the haunted sawmill timber—complete BEFORE turning the Lone Wolf camp permanently hostile!',
    requirements: ['spirit-vision', 'shovel', 'source'],
    coordinates: 'X:498, Y:480',
    statsOrReward:
      'Level 14 Shield (Req: 14 Constitution) • High Physical & Magic Armour • 15% Blocking Chance, +1 Warfare, +1 Perseverance, 1 Empty Rune Slot • Grants Skill: Shields Up.',
    hint: 'Cast Spirit Vision beside the freshly felled livewood log in the middle of the Abandoned Sawmill yard.',
    walkthrough: [
      'Enter the Abandoned Livewood Sawmill peacefully first (using Lone Wolf’s Mark or Ifan) and walk to the large felled livewood log near X:498, Y:480.',
      'Cast Spirit Vision to speak with the trapped elven spirit inside the log ("The Bark’s Bite"), who begs you to deal with the sawmill’s cruel foreman.',
      'Head southwest of the Sawmill bridge (around X:478, Y:374) to locate the Sawmill Foreman’s grave, dig it up with a Shovel (or Lizard claws), cast Spirit Vision to reveal the Spirit of the Sawmill Foreman, and consume his spirit with Source Vampirism.',
      'Return to the Livewood Log spirit to complete "The Bark’s Bite" and receive the Livewood Shield.',
    ],
    deNotes:
      'One of the highest-block shields in Act II (15% Blocking Chance + Warfare + Perseverance + Rune Slot).',
    relatedIds: ['u-a2-amadio', 'u-a2-miserys-mirror', 'u-a2-spear-of-foes'],
  },
  {
    id: 'u-a2-spear-of-foes',
    title: 'Spear of Foes',
    subtitle: 'Unique Two-Handed Spear • Level 14',
    act: 'act2',
    region: 'paradise-downs-sawmill',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Ensure the captured elven seer survives her rescue from the Abandoned Sawmill and escort her safely back to her camp before leaving Act II!',
    requirements: ['combat'],
    coordinates: 'X:435, Y:342',
    statsOrReward:
      'Level 14 Two-Handed Spear (Req: 13 Finesse) • Physical Damage • 2.5m Reach, +10% Critical Chance, 165% Critical Damage, +15% Life Steal, 1 Empty Rune Slot.',
    hint: 'Awarded by the grateful elves north of Cloisterwood once their captured seer is freed from the Lone Wolf Sawmill.',
    walkthrough: [
      'Clear the upper floor of the Abandoned Livewood Sawmill, defeat Roost Anlon and his wolves, and free Saheila ("The Elven Seer").',
      'Escort Saheila safely out of the Sawmill (clear the outer Lone Wolves first so she isn’t killed during the escape!).',
      'Return with Saheila to Tovah at the Elven Camp (around X:435, Y:342) to claim Spear of Foes as your quest reward.',
    ],
    deNotes:
      'Best Act II spear for Finesse melee builds thanks to +10% Crit, +15% Life Steal, 2.5m reach, and a Rune Slot.',
    relatedIds: ['u-a2-brittle-spear', 'u-a2-livewood-shield', 'u-a2-elven-axe'],
  },
  {
    id: 'u-a2-justinias-favour',
    title: 'Justinia’s Favour',
    subtitle: 'Unique Gloves • Level 14 (Heroes’ Rest)',
    act: 'act2',
    region: 'paradise-downs-sawmill',
    category: 'unique-item',
    subCategory: 'Armor',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Dig up near the Sawmill approach before sailing for the Nameless Isle.',
    requirements: ['wits', 'shovel', 'combat'],
    coordinates: 'X:458, Y:394',
    statsOrReward:
      'Level 14 Gloves (Req: 13 Finesse) • 50 Physical Armour, 30 Magic Armour • +20% Air Resistance, +1 Bartering, +1 Lucky Charm.',
    hint: 'Awaken the four Stonegarden heroes, then search the forested trail south of the Abandoned Sawmill for Bromley’s buried stash.',
    walkthrough: [
      'Open all four sarcophagi at the Memorial of Heroes in Stonegarden and defeat the undead heroes ("Heroes’ Rest").',
      'Head to the woodland approach south of the Abandoned Sawmill at X:458, Y:394.',
      'Spot the buried mound with Wits and dig up Bromley’s Buried Valuables using a Shovel (or Lizard claws) to retrieve Justinia’s Favour.',
    ],
    deNotes:
      'Top-tier civil gear swap for trading and looting (+1 Bartering AND +1 Lucky Charm on a single glove slot!).',
    relatedIds: [
      'u-a2-flashing-footsteps',
      'u-a2-hallas-shiny-ribbon',
      'u-a2-vishas-helm',
      'u-a2-captains-compass-amulet',
    ],
  },
  {
    id: 'u-a2-elven-axe',
    title: 'Elven Axe',
    subtitle: 'Unique Two-Handed Axe • Level 15',
    act: 'act2',
    region: 'paradise-downs-sawmill',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Dropped by a fearsome Lone Wolf mini-boss in the southwest sawmill cabin—collect before leaving Reaper’s Coast.',
    requirements: ['combat', 'spirit-vision'],
    coordinates: 'X:468, Y:456',
    statsOrReward:
      'Level 15 Two-Handed Axe (Req: 13 Strength) • 56–64 Physical Damage • +20% Critical Chance, 20% chance to set Bleeding (2 turns), 1 Empty Rune Slot • Grants Skill: All In.',
    hint: 'Check the isolated wooden cabin west of the Abandoned Sawmill’s southern entrance, where a notorious Lone Wolf killer dwells.',
    walkthrough: [
      'Optional: Cast Spirit Vision near the Sawmill grounds to meet the spirit of Paladin Everheart and begin "Finder’s Fee".',
      'Approach the cabin west of the Sawmill’s south gate (around X:468, Y:456) occupied by Mummie Dearest.',
      'Prepare carefully—Mummie Dearest fights with Lone Wolf scaling and hits extremely hard; control her with Knockdown/Chicken Claw/Teleportation.',
      'Defeat Mummie Dearest and loot the Elven Axe from her body.',
    ],
    relatedIds: [
      'u-a2-deadeyes-signature-crossbow',
      'u-a2-firewaters-staff',
      'u-a2-reavers-axe',
    ],
  },

  // =========================================================================
  // BLOODMOON ISLAND
  // =========================================================================
  {
    id: 'u-a2-emrach',
    title: 'Emrach',
    subtitle: 'Unique Chest Armour • Level 15',
    act: 'act2',
    region: 'bloodmoon-island',
    category: 'unique-item',
    subCategory: 'Armor',
    missable: true,
    cutoff: 'bloodmoon-advocate-choice',
    missableWarning:
      'Sold by a dwarven merchant at the Bloodmoon Island demon camp—buy, pickpocket, or loot it before sailing off Reaper’s Coast.',
    requirements: [],
    coordinates: 'X:260, Y:342',
    statsOrReward:
      'Level 15 Heavy Chest Armour (Req: 13 Strength) • ~223–307 Physical Armour, ~31 Magic Armour • +2 Strength, +3 Constitution, +1 Two-Handed, +1 Retribution, +10% Water Resistance, +10% Earth Resistance, +0.25 Movement, 1 Empty Rune Slot.',
    hint: 'Browse the trade inventory of the demonic dwarven merchant camped beside the Advocate on southern Bloodmoon Island.',
    walkthrough: [
      'Cross the river to Bloodmoon Island (via the Spirit Vision invisible bridge or teleport/ferryman) and walk to the Advocate’s southern encampment (around X:260, Y:342).',
      'Speak with Basatan the Wishmaster standing near the Advocate and open his trade window.',
      'Purchase Emrach (or loot it from Basatan’s corpse if you fight the Advocate’s faction).',
      'Early-Act II Power Spike: Because armour has no accuracy penalty for wearing above your character level, rushing to Bloodmoon Island at Level 10–11 to buy Emrach gives a massive Level 15 tank spike.',
    ],
    deNotes:
      'One of the premier Strength chestpieces in Act II (+2 Str, +3 Con, +1 Two-Handed, +1 Retribution, +0.25 Movement, Rune Slot) and an ideal Corbin Day Level 18 upgrade candidate.',
    relatedIds: [
      'u-a2-the-destroyers-gloves',
      'u-a2-reavers-axe',
      'u-a2-unusual-blade',
      'u-a2-antique-armour',
    ],
  },
  {
    id: 'u-a2-the-destroyers-gloves',
    title: 'The Destroyer’s Gloves',
    subtitle: 'Unique Gloves • Level 15',
    act: 'act2',
    region: 'bloodmoon-island',
    category: 'unique-item',
    subCategory: 'Armor',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Loot or pickpocket from the undead Black Ring brute guarding the central Bloodmoon Island tree before leaving Act II.',
    requirements: ['combat'],
    coordinates: 'X:270, Y:412',
    statsOrReward:
      'Level 15 Heavy Gloves (Req: 13 Strength) • ~111 Physical Armour, ~16 Magic Armour • +3 Strength, +10% Fire Resistance, +10% Earth Resistance • Grants Skill: Reactive Armour.',
    hint: 'Worn by a hulking undead Black Ring warrior stationed near the cursed Ancestor Tree at the heart of Bloodmoon Island.',
    walkthrough: [
      'Advance into the center of Bloodmoon Island toward the Cursed Ancestor Tree (around X:270, Y:412).',
      'Locate the Undead Black Ring Destroyer among the Black Ring forces surrounding the tree.',
      'Defeat the Undead Black Ring Destroyer (or sneak up and pickpocket them before combat triggers) to claim The Destroyer’s Gloves.',
    ],
    deNotes:
      'Granting +3 Strength and free Reactive Armour on gloves makes this the premier Level 15 warrior hand slot in Reaper’s Coast.',
    relatedIds: ['u-a2-emrach', 'u-a2-reavers-axe'],
  },
  {
    id: 'u-a2-reavers-axe',
    title: 'Reaver’s Axe',
    subtitle: 'Unique Two-Handed Axe • Level 15',
    act: 'act2',
    region: 'bloodmoon-island',
    category: 'unique-item',
    subCategory: 'Weapon',
    missable: true,
    cutoff: 'leave-reapers-coast',
    missableWarning:
      'Loot from the eastern ruins of Bloodmoon Island before sailing for the Nameless Isle.',
    requirements: [],
    coordinates: 'X:367, Y:468',
    statsOrReward:
      'Level 15 Two-Handed Axe (Req: 13 Strength) • Physical Damage • +1 Two-Handed, +50% Cleave Damage, +20% Critical Chance • Grants Skill: All In.',
    hint: 'Search the body of a fallen Black Ring scout near the eastern shoreline and buried archive ruins of Bloodmoon Island.',
    walkthrough: [
      'Explore the far eastern shoreline of Bloodmoon Island near the buried Archives hatch (around X:367, Y:468).',
      'Locate the corpse of the Dead Black Ring Runner / Reaver resting near the ruins.',
      'Loot Reaver’s Axe—its +50% Cleave Damage and +20% Critical Chance make it a monster for endgame-Act II Whirlwind warriors.',
    ],
    relatedIds: [
      'u-a2-unusual-blade',
      'u-a2-emrach',
      'u-a2-the-destroyers-gloves',
      'u-a2-elven-axe',
    ],
  },
];
