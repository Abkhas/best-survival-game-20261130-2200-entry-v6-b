// GREYMAW v6b — "TWO LIGHTS, TWO HUNTS".
// rng.js — one job: a seeded random source so every run of the game
// (sim, world layout, embers, fog) is identical. mulberry32, seed 7.
(function () {
  function makeRng(seed) {
    var s = seed >>> 0;
    function next() {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    return {
      next: next,
      range: function (a, b) { return a + (b - a) * next(); },
      int: function (a, b) { return Math.floor(a + (b - a + 1) * next()); },
      pick: function (arr) { return arr[Math.floor(next() * arr.length)]; },
      chance: function (p) { return next() < p; }
    };
  }
  if (typeof window !== 'undefined') window.GREYMAW_RNG = { makeRng: makeRng };
  if (typeof module !== 'undefined') module.exports = { makeRng: makeRng };
})();
