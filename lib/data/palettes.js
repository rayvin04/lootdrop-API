// Colors used to paint the pixel-art icons.
// Material ramps are [shade, main, highlight]. Two-color ramps are [dark, main].

export const FIXED = {
  outline: '#1b1424',
  white: '#ffffff',
  glass: '#cde8f0',
  string: '#e8e0d0',
};

export const MATERIALS = {
  // metals
  iron: ['#4b515e', '#7c8595', '#b8c0cc'],
  bronze: ['#7a4520', '#b56f34', '#e3a462'],
  steel: ['#46546e', '#7d90b0', '#cbd8ec'],
  silver: ['#7a8193', '#b7bfcf', '#f2f5fb'],
  gold: ['#a0661a', '#e0a526', '#ffe27a'],
  obsidian: ['#2b1f3d', '#4b3a66', '#8a74b0'],
  crystal: ['#2f7fb0', '#5cc6e8', '#c9f4ff'],
  mithril: ['#3f8a86', '#86d2c8', '#e4fff9'],
  // woods
  oak: ['#6b3d22', '#9a5b32', '#c88a52'],
  ash: ['#8a6a45', '#b89468', '#e0c49a'],
  yew: ['#7a3a1a', '#a8562c', '#d4844e'],
  ebony: ['#2a1d1a', '#4a3530', '#7a5e52'],
  elderwood: ['#3d5a3a', '#5f8a55', '#9cc48a'],
  dragonbone: ['#a89c80', '#d8ccb0', '#fbf5e6'],
  // other
  parchment: ['#b89a68', '#e6d2a4', '#fbf1d8'],
};

// Potion liquids (also [shade, main, highlight]).
export const LIQUIDS = {
  healing: ['#8a1028', '#e0304e', '#ff8a9a'],
  mana: ['#1a3a9a', '#3a6ae8', '#8ab0ff'],
  fire: ['#a8240c', '#f0641e', '#ffc04a'],
  ice: ['#2f78c4', '#6cc4ff', '#d8f4ff'],
  poison: ['#3d8a1f', '#7fd636', '#d4ff8a'],
  lightning: ['#b89a12', '#f5df3a', '#fffbc4'],
  holy: ['#d0a840', '#ffe58a', '#fffbea'],
  shadow: ['#4a1f78', '#8a45c9', '#d2a8ff'],
  nature: ['#2f6a2a', '#74b84a', '#c4ec8a'],
};

// Secondary parts: grips, shield paint, corks, scroll rods. [dark, main]
export const SECONDARY = {
  grip: {
    leather: ['#4a2c18', '#7a4a2a'],
    redwrap: ['#6e1a24', '#b8323f'],
    bluewrap: ['#1e3a7a', '#3a6ad0'],
    blackwrap: ['#1e1a24', '#3a3444'],
    whitewrap: ['#a8a4a0', '#e8e4dc'],
  },
  paint: {
    red: ['#6e1a24', '#b8323f'],
    blue: ['#1e3a7a', '#3a6ad0'],
    green: ['#1f5a2a', '#3a9a4a'],
    purple: ['#4a2070', '#7a40b0'],
    wood: ['#6b3d22', '#9a5b32'],
    black: ['#1e1a24', '#3a3444'],
  },
  haft: {
    oak: ['#6b3d22', '#9a5b32'],
    darkwood: ['#3d2414', '#5e3a22'],
    ash: ['#8a6a45', '#b89468'],
    redwrap: ['#6e1a24', '#b8323f'],
  },
  cork: { cork: ['#7a5530', '#b88a55'] },
  rod: { rod: ['#4a2c18', '#7a4a2a'] },
  none: { none: ['#1b1424', '#1b1424'] },
};

// Gems: element colors first, plain gems for items without an element. [dark, main]
export const GEMS = {
  fire: ['#a8240c', '#f0641e'],
  ice: ['#2f78c4', '#6cc4ff'],
  poison: ['#3d8a1f', '#7fd636'],
  lightning: ['#b89a12', '#f5df3a'],
  holy: ['#d0a840', '#ffe58a'],
  shadow: ['#4a1f78', '#8a45c9'],
  nature: ['#2f6a2a', '#5fb84a'],
  ruby: ['#8a1028', '#e0304e'],
  sapphire: ['#1a3a9a', '#3a6ae8'],
  emerald: ['#0f6a3a', '#2ec46a'],
  amethyst: ['#5a2090', '#a050e0'],
};

export const PLAIN_GEMS = ['ruby', 'sapphire', 'emerald', 'amethyst'];

// Glow color for epic and legendary icons.
export const AURA = {
  epic: { color: '#a855f7', opacity: 0.35 },
  legendary: { color: '#ff9f1c', opacity: 0.45 },
};
