// GREYMAW v6b — "TWO LIGHTS, TWO HUNTS".
// data.js — one job: the game's data. No logic lives here, only tables
// the sim and the renderers read: 44 recipes, 9 creatures, 2 wraiths,
// the 7 days, the companion, and the one save state (DAY 7, 20:00).
(function () {
  var RECIPES = [
    // TOOLS (11)
    { id: 'axe', name: 'PINE AXE', group: 'TOOLS', cost: { wood: 2, stone: 1 }, effect: '+6 WOOD per chop' },
    { id: 'torch', name: 'PINE TORCH', group: 'TOOLS', cost: { wood: 1, herbs: 1 }, effect: '+2m light, carries fire' },
    { id: 'spear', name: 'HUNTING SPEAR', group: 'TOOLS', cost: { wood: 2, stone: 1, bone: 1 }, effect: 'thrown, −12 damage' },
    { id: 'lantern', name: 'STORM LANTERN', group: 'TOOLS', cost: { iron: 1, oil: 2 }, effect: 'beam reveals wraiths' },
    { id: 'snare', name: 'HARE SNARE', group: 'TOOLS', cost: { wood: 1, herbs: 1 }, effect: '+1 MEAT a night' },
    { id: 'knife', name: 'FLINT KNIFE', group: 'TOOLS', cost: { stone: 2 }, effect: '+1 HIDE per wolf' },
    { id: 'hammer', name: 'STONE HAMMER', group: 'TOOLS', cost: { wood: 1, stone: 2 }, effect: 'builds twice as fast' },
    { id: 'saw', name: 'BONE SAW', group: 'TOOLS', cost: { bone: 2, stone: 1 }, effect: '+2 WOOD per tree' },
    { id: 'net', name: 'FISH NET', group: 'TOOLS', cost: { herbs: 2 }, effect: '+2 FISH a dawn' },
    { id: 'horn', name: 'PACK HORN', group: 'TOOLS', cost: { bone: 1, wood: 1 }, effect: 'pack falls back 5m' },
    { id: 'lens', name: 'EMBER LENS', group: 'TOOLS', cost: { shard: 1, iron: 1 }, effect: 'beam +6 DMG/S' },
    // STRUCTURES (13)
    { id: 'campfire', name: 'CAMPFIRE', group: 'STRUCTURES', cost: { wood: 4, stone: 3 }, effect: 'firelight ring 9m' },
    { id: 'wall', name: 'STAKE WALL', group: 'STRUCTURES', cost: { wood: 3 }, effect: 'pack −5m, blocks lunges' },
    { id: 'shelter', name: 'LEAN-TO SHELTER', group: 'STRUCTURES', cost: { wood: 5, herbs: 2 }, effect: 'restores WARMTH' },
    { id: 'beacon', name: 'SIGNAL BEACON', group: 'STRUCTURES', cost: { wood: 6, stone: 4 }, effect: 'BEACON 3/5, calls the dawn' },
    { id: 'store', name: 'STORES CACHE', group: 'STRUCTURES', cost: { wood: 3, stone: 1 }, effect: 'holds 12 STORES' },
    { id: 'trap', name: 'FOX TRAP', group: 'STRUCTURES', cost: { wood: 2, bone: 1 }, effect: 'stops the thief' },
    { id: 'brazier', name: 'IRON BRAZIER', group: 'STRUCTURES', cost: { iron: 2, stone: 2 }, effect: 'second fire, +3m ring' },
    { id: 'lookout', name: 'PINE LOOKOUT', group: 'STRUCTURES', cost: { wood: 8 }, effect: 'sees the pack at 20m' },
    { id: 'smoker', name: 'MEAT SMOKER', group: 'STRUCTURES', cost: { wood: 2, stone: 2 }, effect: 'MEAT never spoils' },
    { id: 'well', name: 'RAIN WELL', group: 'STRUCTURES', cost: { stone: 5 }, effect: '+1 WARMTH a night' },
    { id: 'fence', name: 'THORN FENCE', group: 'STRUCTURES', cost: { wood: 4, herbs: 2 }, effect: 'slows the pack' },
    { id: 'kiln', name: 'CHARCOAL KILN', group: 'STRUCTURES', cost: { stone: 4, wood: 3 }, effect: 'WOOD burns twice as long' },
    { id: 'shrine', name: 'DAWN SHRINE', group: 'STRUCTURES', cost: { shard: 2, stone: 3 }, effect: 'wraiths cannot enter' },
    // FOOD (10)
    { id: 'roast', name: 'ROAST BERRIES', group: 'FOOD', cost: { berries: 3 }, effect: '+12 HUNGER' },
    { id: 'stew', name: 'PINE STEW', group: 'FOOD', cost: { meat: 1, herbs: 2 }, effect: '+25 HUNGER' },
    { id: 'jerky', name: 'WOLF JERKY', group: 'FOOD', cost: { meat: 2 }, effect: '+18 HUNGER, keeps 3 days' },
    { id: 'tea', name: 'HERB TEA', group: 'FOOD', cost: { herbs: 2 }, effect: '+10 WARMTH' },
    { id: 'fishstew', name: 'FISH STEW', group: 'FOOD', cost: { fish: 2, herbs: 1 }, effect: '+20 HUNGER' },
    { id: 'bread', name: 'BARK BREAD', group: 'FOOD', cost: { berries: 2, herbs: 1 }, effect: '+8 HUNGER' },
    { id: 'tonic', name: 'EMBER TONIC', group: 'FOOD', cost: { herbs: 3, berries: 1 }, effect: '+15 HEALTH' },
    { id: 'smoked', name: 'SMOKED FISH', group: 'FOOD', cost: { fish: 1, wood: 1 }, effect: '+14 HUNGER' },
    { id: 'broth', name: 'BONE BROTH', group: 'FOOD', cost: { bone: 1, herbs: 1 }, effect: '+10 HEALTH' },
    { id: 'feast', name: 'PACK FEAST', group: 'FOOD', cost: { meat: 2, fish: 1, berries: 2 }, effect: '+40 HUNGER' },
    // GEAR (10)
    { id: 'cloak', name: 'WOLF CLOAK', group: 'GEAR', cost: { hide: 2 }, effect: '+10 WARMTH' },
    { id: 'boots', name: 'HIDE BOOTS', group: 'GEAR', cost: { hide: 1, bone: 1 }, effect: 'move 20% faster' },
    { id: 'gloves', name: 'EMBER GLOVES', group: 'GEAR', cost: { hide: 1, herbs: 1 }, effect: 'feed fire twice as fast' },
    { id: 'quiver', name: 'SPEAR QUIVER', group: 'GEAR', cost: { wood: 2, hide: 1 }, effect: 'carry +4 SPEARS' },
    { id: 'charm', name: 'WRAITH CHARM', group: 'GEAR', cost: { shard: 1, bone: 1 }, effect: 'wraiths −6 DMG' },
    { id: 'pack', name: 'FORAGER PACK', group: 'GEAR', cost: { hide: 2, wood: 1 }, effect: 'carry +10 WOOD' },
    { id: 'mask', name: 'GREYMAW MASK', group: 'GEAR', cost: { hide: 2, bone: 2 }, effect: 'wolves hesitate 1s' },
    { id: 'flask', name: 'OIL FLASK', group: 'GEAR', cost: { iron: 1 }, effect: 'carry +4 OIL' },
    { id: 'rope', name: 'PINE ROPE', group: 'GEAR', cost: { herbs: 3 }, effect: 'climb, +2m sight' },
    { id: 'dawnlantern', name: 'DAWN LANTERN', group: 'GEAR', cost: { shard: 4, iron: 2 }, effect: 'beam 24 DMG/S' }
  ];

  var CREATURES = [
    { id: 'greymaw', name: 'GREYMAW', kind: 'boss', size: 1.8, coat: 0xe8e8e8, eyes: 0xffd23f, trait: 'torn ear, scarred flank' },
    { id: 'rust', name: 'RUST', kind: 'wolf', size: 1.0, coat: 0x8a4b2a, eyes: 0xffb347, trait: 'prowling low' },
    { id: 'sable', name: 'SABLE', kind: 'wolf', size: 1.1, coat: 0x2b2b33, eyes: 0xff5a3c, trait: 'lunging first' },
    { id: 'frost', name: 'FROST', kind: 'wolf', size: 0.9, coat: 0xb8c4cc, eyes: 0x7fd4ff, trait: 'stalking wide' },
    { id: 'bristle', name: 'BRISTLE', kind: 'wolf', size: 1.2, coat: 0x5a4632, eyes: 0xffd23f, trait: 'bristling, hackles up' },
    { id: 'ashen', name: 'ASHEN', kind: 'wolf', size: 0.85, coat: 0x6e6e6e, eyes: 0xc0c0ff, trait: 'howling, head high' },
    { id: 'kraa', name: 'KRAA', kind: 'wolf', size: 0.95, coat: 0x3d2f23, eyes: 0xff9f1c, trait: 'circling left' },
    { id: 'viper', name: 'VIPER', kind: 'wolf', size: 0.8, coat: 0x4a3b2a, eyes: 0x9dff57, trait: 'slinking through fog' },
    { id: 'fox', name: 'THE FOX', kind: 'thief', size: 0.85, coat: 0xc46a2a, eyes: 0xffe08a, trait: 'steals the stores' }
  ];

  var WRAITHS = [
    { id: 'wraith1', name: 'THE PALE WRAITH', kind: 'wraith', size: 2.2, trait: 'fears only lantern light' },
    { id: 'wraith2', name: 'THE HOLLOW WRAITH', kind: 'wraith', size: 2.0, trait: 'fears only lantern light' }
  ];

  var DAYS = [
    { day: 1, note: 'first night, the fire is small' },
    { day: 2, note: 'the pack finds the smoke' },
    { day: 3, note: 'GREYMAW circles at 14m' },
    { day: 4, note: 'the fox takes 2 stores' },
    { day: 5, note: 'a wraith crosses the fog' },
    { day: 6, note: 'the wall cracks at the north stake' },
    { day: 7, note: 'the longest night, dawn in 1:58' }
  ];

  var COMPANION = { name: 'BISCUIT', line: 'WOOF! — the pack is circling.' };

  var SAVE = {
    day: 7, time: '20:00', night: 7,
    vitals: { health: 87, hunger: 78, warmth: 76, oil: 78 },
    beacon: 3, beaconMax: 5,
    wood: 24, stone: 17, berries: 12, herbs: 9, fish: 6, meat: 4, stores: 12, foxTook: 2,
    inHand: 'SPEAR', spearDurability: 34, spearMax: 45,
    lanternTier: 2, beamDmg: 12, beamNext: { name: 'DAWN LANTERN', shard: '4/6', iron: '2/4' }
  };

  var DATA = { RECIPES: RECIPES, CREATURES: CREATURES, WRAITHS: WRAITHS, DAYS: DAYS, COMPANION: COMPANION, SAVE: SAVE };
  if (typeof window !== 'undefined') window.GREYMAW_DATA = DATA;
  if (typeof module !== 'undefined') module.exports = DATA;
})();
