// GREYMAW v6b — "TWO LIGHTS, TWO HUNTS".
// sim.js — one job: the deterministic simulation. One save state, DAY 7.
// 7 days x 240 steps = 1680 steps, 57 events. Day yields are fixed tables
// so every day's sums add to the totals exactly; the seeded RNG is used
// only for cosmetic variation (ember drift, fog placement), never for totals.
(function () {
  var DAY_YIELD = [
    { wood: 14, stone: 9, berries: 8, herbs: 4, fish: 3, meat: 2, crafted: 1, repelled: 1, bossHits: 0, oilBurned: 2, traps: 0 },
    { wood: 16, stone: 10, berries: 9, herbs: 4, fish: 3, meat: 2, crafted: 2, repelled: 1, bossHits: 0, oilBurned: 3, traps: 1 },
    { wood: 15, stone: 11, berries: 9, herbs: 4, fish: 4, meat: 3, crafted: 2, repelled: 2, bossHits: 1, oilBurned: 4, traps: 0 },
    { wood: 18, stone: 10, berries: 9, herbs: 5, fish: 3, meat: 2, crafted: 2, repelled: 2, bossHits: 0, oilBurned: 4, traps: 1 },
    { wood: 17, stone: 11, berries: 9, herbs: 4, fish: 4, meat: 3, crafted: 2, repelled: 2, bossHits: 1, oilBurned: 4, traps: 1 },
    { wood: 19, stone: 11, berries: 9, herbs: 5, fish: 3, meat: 3, crafted: 2, repelled: 2, bossHits: 0, oilBurned: 4, traps: 0 },
    { wood: 19, stone: 12, berries: 10, herbs: 5, fish: 4, meat: 3, crafted: 3, repelled: 2, bossHits: 1, oilBurned: 5, traps: 1 }
  ];

  // 57 events, one line each: day, step-in-day, text.
  var EVENTS = [
    [1, 12, 'Ash chops pine — +4 WOOD'],
    [1, 40, 'berries gathered — +3 BERRIES'],
    [1, 71, 'a torch is lit — the first light'],
    [1, 110, 'SABLE circles at 16m'],
    [1, 150, 'the campfire is built — FIRELIGHT 9m'],
    [1, 190, 'a spear is crafted — 2 WOOD + 1 STONE + 1 BONE'],
    [1, 225, 'the pack falls back — REPELLED 1'],
    [2, 9, 'stone gathered — +3 STONE'],
    [2, 33, 'the fox is seen near the stores'],
    [2, 58, 'a hare snare is set'],
    [2, 90, 'RUST prowls at 14m'],
    [2, 121, 'GREYMAW circles at 14m'],
    [2, 155, 'two spears crafted'],
    [2, 188, 'the horn sounds — the pack falls back 5m'],
    [2, 220, 'BEACON 1/5 lit'],
    [3, 7, 'FROST stalks wide at 15m'],
    [3, 30, 'the wall is raised — PACK −5m'],
    [3, 64, 'a fish net is cast — +2 FISH'],
    [3, 98, 'SABLE lunges — spear thrown, −12'],
    [3, 130, 'GREYMAW hit — BOSS HITS 1'],
    [3, 164, 'herb tea brewed — +10 WARMTH'],
    [3, 197, 'the pack is repelled at the wall'],
    [3, 228, 'BEACON 2/5 lit'],
    [4, 11, 'the fox takes 2 STORES'],
    [4, 44, 'a fox trap is set'],
    [4, 76, 'BRISTLE bristles at 12m'],
    [4, 105, 'the lantern is upgraded — TIER 2'],
    [4, 139, 'KRAA circles left at 13m'],
    [4, 171, 'a spear is thrown — −12'],
    [4, 200, 'the pack falls back'],
    [4, 231, 'the stores are cached — STORES 12'],
    [5, 6, 'fog rolls in thick'],
    [5, 28, 'THE PALE WRAITH crosses the fog'],
    [5, 52, 'the beam finds it — WRAITH REVEALED! −12'],
    [5, 85, 'OIL 6 spent on the beam'],
    [5, 112, 'GREYMAW hit — BOSS HITS 2'],
    [5, 145, 'VIPER slinks through the fog'],
    [5, 176, 'two spears crafted'],
    [5, 205, 'the wall cracks at the north stake'],
    [5, 233, 'the pack is repelled'],
    [6, 10, 'ASHEN howls at 16m'],
    [6, 38, 'the brazier is lit — second fire'],
    [6, 70, 'the lantern beam sweeps the treeline'],
    [6, 102, 'a spear is thrown — −12'],
    [6, 134, 'the fox is caught in the trap'],
    [6, 166, 'the pack tests the wall'],
    [6, 198, 'the horn sounds — the pack falls back 5m'],
    [6, 226, 'BEACON 3/5 lit'],
    [7, 8, 'the longest night begins'],
    [7, 30, 'THE HOLLOW WRAITH emerges'],
    [7, 55, 'the beam finds it — WRAITH REVEALED! −12'],
    [7, 80, 'Ash crafts a spear WHILE the wraith lunges'],
    [7, 108, 'GREYMAW lunges — spear thrown, −12'],
    [7, 135, 'GREYMAW hit — BOSS HITS 3'],
    [7, 162, 'the wall breaks — the pack pours in'],
    [7, 190, 'the fire is fed — RING 9m holds'],
    [7, 221, 'DAWN IN 1:58 — the wraiths vanish']
  ];

  function runSim() {
    var totals = { wood: 0, stone: 0, berries: 0, herbs: 0, fish: 0, meat: 0, crafted: 0, repelled: 0, bossHits: 0, oilBurned: 0, traps: 0 };
    var dayTotals = [];
    var i, k;
    for (i = 0; i < 7; i++) {
      var d = { day: i + 1 };
      for (k in DAY_YIELD[i]) { d[k] = DAY_YIELD[i][k]; totals[k] += DAY_YIELD[i][k]; }
      dayTotals.push(d);
    }
    var log = [];
    for (i = 0; i < EVENTS.length; i++) {
      log.push('DAY ' + EVENTS[i][0] + ' · step ' + EVENTS[i][1] + ' — ' + EVENTS[i][2]);
    }
    return {
      seed: 7, days: 7, stepsPerDay: 240, steps: 1680,
      events: EVENTS.length, log: log,
      totals: totals, dayTotals: dayTotals,
      wraithsRevealed: 2, beacon: 3, beaconMax: 5, spearsCrafted: 14
    };
  }

  var SIM = { runSim: runSim, DAY_YIELD: DAY_YIELD, EVENTS: EVENTS };
  if (typeof window !== 'undefined') window.GREYMAW_SIM = SIM;
  if (typeof module !== 'undefined') module.exports = SIM;
})();
