// All the words and numbers used to build items. Everything here is original text,
// so it's safe to use however you like.

export const RARITIES = [
  { name: 'common', chance: 50, color: '#a0a0a0', mult: 1.0, level: [1, 15], effectChance: 0.1, elementChance: 0.15 },
  { name: 'uncommon', chance: 25, color: '#4ccf5a', mult: 1.25, level: [5, 25], effectChance: 0.3, elementChance: 0.35 },
  { name: 'rare', chance: 15, color: '#3d8bff', mult: 1.5, level: [15, 35], effectChance: 0.6, elementChance: 0.55 },
  { name: 'epic', chance: 8, color: '#a855f7', mult: 2.0, level: [30, 50], effectChance: 0.9, elementChance: 0.8 },
  { name: 'legendary', chance: 2, color: '#ff9f1c', mult: 2.6, level: [45, 60], effectChance: 1.0, elementChance: 1.0 },
];

export const RARITY_NAMES = RARITIES.map((r) => r.name);

export const ELEMENTS = ['fire', 'ice', 'poison', 'lightning', 'holy', 'shadow', 'nature'];

// stats: [min, max, scale] — "level" stats grow with level and rarity, "rarity" stats only with rarity.
export const TYPES = {
  sword: {
    category: 'weapon', material: 'metal', secondary: 'grip', baseValue: 40,
    bases: ['Sword', 'Blade', 'Longsword', 'Broadsword', 'Saber', 'Greatsword'],
    stats: { attack: [8, 14, 'level'], speed: [4, 8, 'rarity'] },
  },
  axe: {
    category: 'weapon', material: 'metal', secondary: 'haft', baseValue: 38,
    bases: ['Axe', 'Hatchet', 'Battleaxe', 'Cleaver', 'Greataxe'],
    stats: { attack: [10, 16, 'level'], critChance: [2, 5, 'rarity'] },
  },
  bow: {
    category: 'weapon', material: 'wood', secondary: 'grip', baseValue: 36,
    bases: ['Bow', 'Longbow', 'Shortbow', 'Recurve Bow', 'Warbow'],
    stats: { attack: [7, 12, 'level'], range: [20, 30, 'rarity'] },
  },
  staff: {
    category: 'magic', material: 'wood', secondary: 'grip', baseValue: 45,
    bases: ['Staff', 'Rod', 'Scepter', 'Stave', 'Branch'],
    stats: { magic: [9, 15, 'level'], mana: [10, 20, 'level'] },
  },
  dagger: {
    category: 'weapon', material: 'metal', secondary: 'grip', baseValue: 30,
    bases: ['Dagger', 'Knife', 'Dirk', 'Stiletto', 'Shiv'],
    stats: { attack: [5, 9, 'level'], speed: [8, 12, 'rarity'], critChance: [4, 8, 'rarity'] },
  },
  shield: {
    category: 'armor', material: 'metal', secondary: 'paint', baseValue: 35,
    bases: ['Shield', 'Buckler', 'Kite Shield', 'Tower Shield', 'Bulwark'],
    stats: { defense: [8, 14, 'level'], block: [5, 10, 'rarity'] },
  },
  helmet: {
    category: 'armor', material: 'metal', secondary: 'paint', baseValue: 32,
    bases: ['Helmet', 'Helm', 'Greathelm', 'Visor', 'Coif'],
    stats: { defense: [5, 10, 'level'], health: [10, 25, 'level'] },
  },
  potion: {
    category: 'potion', material: 'liquid', secondary: 'cork', baseValue: 12,
    bases: ['Potion'],
    stats: {}, // decided by potion kind, see item.js
  },
  ring: {
    category: 'trinket', material: 'metal', secondary: 'none', baseValue: 50,
    bases: ['Ring', 'Band', 'Signet', 'Loop'],
    stats: {}, // two random attributes, see item.js
  },
  scroll: {
    category: 'magic', material: 'paper', secondary: 'rod', baseValue: 25,
    bases: ['Scroll'],
    stats: { magic: [10, 18, 'level'], uses: [1, 2, 'rarity'] },
  },
};

export const TYPE_NAMES = Object.keys(TYPES);

// Materials available for each rarity: { material: weight }
export const MATERIAL_TIERS = {
  metal: {
    common: { iron: 3, bronze: 2 },
    uncommon: { iron: 1, bronze: 1, steel: 2 },
    rare: { steel: 2, silver: 2 },
    epic: { silver: 1, gold: 2, obsidian: 2 },
    legendary: { mithril: 2, crystal: 2, obsidian: 1, gold: 1 },
  },
  wood: {
    common: { oak: 3, ash: 2 },
    uncommon: { ash: 2, yew: 2 },
    rare: { yew: 2, ebony: 2 },
    epic: { ebony: 2, elderwood: 2 },
    legendary: { elderwood: 2, dragonbone: 2 },
  },
};

export const MATERIAL_LABELS = {
  iron: 'Iron', bronze: 'Bronze', steel: 'Steel', silver: 'Silver', gold: 'Golden',
  obsidian: 'Obsidian', crystal: 'Crystal', mithril: 'Mithril',
  oak: 'Oak', ash: 'Ash', yew: 'Yew', ebony: 'Ebony', elderwood: 'Elderwood', dragonbone: 'Dragonbone',
};

export const QUALITY_WORDS = {
  metal: ['Rusty', 'Dented', 'Plain', 'Worn', 'Sturdy', 'Simple', 'Chipped'],
  wood: ['Plain', 'Worn', 'Splintered', 'Simple', 'Sturdy', 'Knotted'],
};

export const PREFIXES = {
  fire: ['Blazing', 'Ember', 'Infernal', 'Scorching', 'Molten', 'Flameforged'],
  ice: ['Frostbite', 'Glacial', 'Frozen', 'Wintry', 'Rimebound', 'Icy'],
  poison: ['Venomous', 'Toxic', 'Blighted', 'Noxious', "Viper's"],
  lightning: ['Thundering', "Stormcaller's", 'Crackling', 'Shocking', 'Tempest'],
  holy: ['Blessed', 'Radiant', 'Sacred', 'Divine', 'Hallowed'],
  shadow: ['Cursed', 'Shadow', 'Nightfall', 'Umbral', 'Dread'],
  nature: ['Verdant', 'Thorned', 'Wildwood', 'Mossy', "Druid's"],
  none: ['Ancient', 'Heroic', 'Gleaming', 'Masterwork', 'Forgotten', 'Royal', 'Vicious', 'Balanced', 'Runed', 'Fabled'],
};

export const SUFFIXES = {
  fire: ['of Embers', 'of the Phoenix', 'of the Inferno', 'of Ash'],
  ice: ['of the Frozen North', 'of Winter', 'of the Glacier', 'of Frost'],
  poison: ['of the Serpent', 'of Plague', 'of the Swamp', 'of Venom'],
  lightning: ['of the Storm', 'of Thunder', 'of the Sky', 'of Sparks'],
  holy: ['of the Dawn', 'of Light', 'of the Saints', 'of Mercy'],
  shadow: ['of the Void', 'of Shadows', 'of the Forgotten', 'of Night'],
  nature: ['of the Grove', 'of Thorns', 'of the Wild', 'of Spring'],
  none: ['of the Wanderer', 'of Kings', 'of Valor', 'of the Bear', 'of the Fox', 'of Ages', 'of the Lost Legion'],
};

// Legendary items get a unique name: first part + second part, e.g. "Frostfang".
export const UNIQUE_FIRST = {
  fire: ['Ember', 'Blaze', 'Ash', 'Sun', 'Cinder'],
  ice: ['Frost', 'Rime', 'Winter', 'Snow', 'Hail'],
  poison: ['Venom', 'Blight', 'Viper', 'Rot', 'Fester'],
  lightning: ['Storm', 'Thunder', 'Spark', 'Sky', 'Bolt'],
  holy: ['Dawn', 'Star', 'Halo', 'Lumen', 'Grace'],
  shadow: ['Void', 'Night', 'Grave', 'Doom', 'Soul'],
  nature: ['Thorn', 'Wild', 'Oak', 'Moss', 'Bloom'],
};

export const UNIQUE_SECOND = {
  weapon: ['fang', 'reaver', 'breaker', 'bane', 'edge', 'bite', 'cleaver'],
  armor: ['ward', 'guard', 'wall', 'shell', 'keeper'],
  magic: ['song', 'caller', 'whisper', 'weaver', 'speaker'],
  trinket: ['heart', 'shard', 'eye', 'tear', 'spark'],
  potion: ['heart'],
};

export const SPELLS = {
  fire: ['Fireball', 'Flame Wall', 'Meteor'],
  ice: ['Frost Nova', 'Blizzard', 'Ice Lance'],
  poison: ['Toxic Cloud', 'Plague', 'Acid Rain'],
  lightning: ['Chain Lightning', 'Thunderclap', 'Static Field'],
  holy: ['Healing Light', 'Smite', 'Resurrection'],
  shadow: ['Curse', 'Shadow Step', 'Soul Drain'],
  nature: ['Entangle', 'Regrowth', 'Summon Wolves'],
  none: ['Teleportation', 'Identify', 'Magic Missile', 'Haste', 'Recall'],
};

export const SCROLL_WORDS = { common: 'Faded', uncommon: '', rare: 'Arcane', epic: 'Ancient' };
export const POTION_SIZES = { common: 'Minor', uncommon: 'Lesser', rare: 'Greater', epic: 'Superior', legendary: 'Supreme' };
export const ELIXIR_NOUNS = {
  fire: 'Flames', ice: 'Frost', poison: 'Venom', lightning: 'Storms', holy: 'Light', shadow: 'Shadows', nature: 'Growth',
};

export const RING_ATTRIBUTES = ['strength', 'agility', 'intelligence', 'luck', 'vitality'];

// Effects: [text, min, max]. {n} is replaced by a number scaled by rarity.
export const EFFECTS = {
  weapon: {
    fire: [['Sets enemies ablaze for {n} damage per second', 2, 5], ['+{n}% fire damage', 5, 12]],
    ice: [['+{n}% chance to freeze enemies', 4, 8], ['Slows enemies by {n}%', 8, 15]],
    poison: [['Poisons enemies for {n} damage over 5 seconds', 5, 12], ['+{n}% chance to weaken enemies', 4, 9]],
    lightning: [['+{n}% chance to chain lightning to nearby enemies', 4, 9], ['+{n}% attack speed', 4, 10]],
    holy: [['+{n}% damage against undead', 8, 16], ['Heals you for {n}% of damage dealt', 2, 5]],
    shadow: [['+{n}% critical damage from stealth', 10, 20], ['Drains {n} health per hit', 1, 4]],
    nature: [['Regenerate {n} health per second', 1, 3], ['+{n}% chance to entangle enemies', 4, 9]],
    none: [['+{n}% critical hit chance', 2, 6], ['+{n}% attack speed', 3, 8], ['Knocks enemies back', 0, 0], ['+{n} gold per kill', 1, 4]],
  },
  armor: {
    fire: [['+{n}% fire resistance', 8, 15], ['Burns attackers for {n} damage', 2, 6]],
    ice: [['+{n}% frost resistance', 8, 15], ['Chills attackers, slowing them by {n}%', 6, 12]],
    poison: [['+{n}% poison resistance', 8, 15], ['Immune to poison', 0, 0]],
    lightning: [['+{n}% movement speed', 3, 7], ['Shocks attackers for {n} damage', 2, 6]],
    holy: [['Regenerate {n} health per second', 1, 3], ['+{n}% resistance to curses', 10, 20]],
    shadow: [['+{n}% chance to dodge', 3, 7], ['Turn invisible for {n} seconds after blocking', 1, 2]],
    nature: [['+{n} maximum health', 10, 25], ['+{n}% healing received', 5, 12]],
    none: [['+{n} armor', 3, 8], ['+{n}% block chance', 2, 6], ['Reduces fall damage by {n}%', 10, 20]],
  },
  magic: {
    fire: [['Spells ignite enemies for {n} damage', 3, 7], ['+{n}% fire spell power', 6, 14]],
    ice: [['Spells freeze enemies for {n} seconds', 1, 2], ['+{n}% frost spell power', 6, 14]],
    poison: [['Spells leave a toxic cloud for {n} seconds', 2, 4], ['+{n}% poison spell power', 6, 14]],
    lightning: [['+{n}% cast speed', 4, 10], ['Spells arc to {n} extra enemies', 1, 2]],
    holy: [['Healing spells are {n}% stronger', 8, 16], ['Restores {n} mana when you heal', 2, 6]],
    shadow: [['Spells drain {n} health', 2, 5], ['+{n}% shadow spell power', 6, 14]],
    nature: [['Summons {n} vines to hold enemies', 1, 3], ['Restores {n} mana per second', 1, 3]],
    none: [['+{n}% spell power', 4, 10], ['-{n}% mana cost', 4, 10], ['+{n}% cast speed', 3, 8]],
  },
  trinket: {
    fire: [['+{n}% fire damage', 5, 10]],
    ice: [['+{n}% frost resistance', 8, 15]],
    poison: [['+{n}% poison damage', 5, 10]],
    lightning: [['+{n}% movement speed', 3, 8]],
    holy: [['+{n}% experience gained', 4, 10]],
    shadow: [['+{n}% chance to dodge', 3, 7]],
    nature: [['+{n} health regeneration', 1, 3]],
    none: [['+{n}% gold found', 5, 12], ['+{n}% item find', 3, 8]],
  },
  potion: {
    fire: [['Grants immunity to fire for {n} seconds', 10, 20], ['Your attacks burn for {n} seconds', 5, 10]],
    ice: [['Freezes nearby enemies for {n} seconds', 1, 2], ['+{n}% frost resistance for 60 seconds', 15, 25]],
    poison: [['Coats your weapon in poison for {n} seconds', 15, 30], ['Cures all poisons', 0, 0]],
    lightning: [['+{n}% movement speed for 30 seconds', 10, 20], ['Shocks nearby enemies for {n} damage', 10, 20]],
    holy: [['Removes all curses', 0, 0], ['Revives you once within {n} seconds', 30, 60]],
    shadow: [['Turns you invisible for {n} seconds', 5, 10], ['+{n}% critical chance for 30 seconds', 8, 15]],
    nature: [['Regenerate {n} health per second for 20 seconds', 2, 5], ['Lets you talk to animals for {n} minutes', 1, 3]],
    none: [],
  },
};

export const FLAVOR = {
  fire: [
    'Warm to the touch, even in a blizzard.',
    'Smells faintly of campfire and bad decisions.',
    'Forged in a volcano. Allegedly.',
    'Do not store near the cheese.',
  ],
  ice: [
    'Cold to the touch, even in a volcano.',
    'Leaves a thin layer of frost on everything it touches.',
    'Keeps drinks chilled. Its owner never confirmed this.',
    'You can hear a faint winter wind inside it.',
  ],
  poison: [
    'Do not lick. Seriously.',
    'Slightly sticky. Nobody knows why.',
    'The swamp witch wants it back.',
    'Plants nearby have started to wilt.',
  ],
  lightning: [
    'Your hair stands up when you hold it.',
    'Hums quietly during thunderstorms.',
    'Gives you a tiny shock every morning.',
    'Struck by lightning seven times. It liked it.',
  ],
  holy: [
    'Glows softly in the presence of evil.',
    'A choir sings faintly when you pick it up.',
    'Blessed by a very sleepy priest.',
    'Skeletons get nervous around it.',
  ],
  shadow: [
    'It whispers your name when nobody is around.',
    'Casts no shadow of its own.',
    'The previous owner vanished. Literally.',
    'Darker than it should be, even in sunlight.',
  ],
  nature: [
    'A tiny flower keeps growing on it.',
    'Squirrels follow you around now.',
    'Smells like rain on a forest floor.',
    'Carved from a tree that wanted to help.',
  ],
  none: [
    'Found at the bottom of a very suspicious chest.',
    'The previous owner did not need it anymore.',
    'Still warm from the dragon hoard.',
    'Comes with a lifetime warranty. The lifetime is unknown.',
    'Has seen better days. And worse ones.',
    'A merchant swore it was one of a kind. He had twelve.',
    'There is a small dent shaped like a goblin tooth.',
    'Smells faintly of adventure.',
    'Lighter than it looks.',
    'Somebody carved their initials into it.',
  ],
};
