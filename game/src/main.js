// GREYMAW v6b — "TWO LIGHTS, TWO HUNTS".
// main.js — one job: boot the game, answer the keys, and stage the shot.
// ?shot=1..4 renders one deterministic moment of the DAY 7 save state
// (the cover and its sisters); no parameter starts the live game, where
// F feeds the fire, L beams the wraith, C crafts a spear, B raises the
// wall and Q blows the horn. No network, no randomness after the seed.
(function () {
  var params = new URLSearchParams(window.location.search);
  var shot = parseInt(params.get('shot') || '0', 10);
  var live = shot < 1 || shot > 4;

  var state = {
    vitals: { health: 87, hunger: 78, warmth: 76, oil: 78 },
    wood: 24, ring: 9, wall: 1, packDist: 11,
    craft: 60, beamTier: 2, log: ['the horn sounds — the pack falls back 5m', 'spear thrown — GREYMAW hit −12']
  };

  function boot() {
    var num = live ? 1 : shot;
    var built = window.GREYMAW_RENDER.buildScene(num);
    var renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(1280, 800);
    renderer.setPixelRatio(1);
    document.getElementById('game').appendChild(renderer.domElement);
    if (num === 3) {
      window.GREYMAW_RENDER.buildLedger();
    } else {
      // staged shots use the shot's own vitals; the live state only
      // drives the live game (no ?shot=), where the keys change it
      window.GREYMAW_RENDER.buildHUD(num, live ? state : null);
      window.GREYMAW_RENDER.buildLabels(num, built);
    }
    renderer.render(built.scene, built.camera);
    // a second frame settles the additive transparencies, then signal ready
    requestAnimationFrame(function () {
      renderer.render(built.scene, built.camera);
      window.__ready = true;
      window.__built = built;
      window.__renderer = renderer;
    });
    if (live) bindKeys(built, renderer);
  }

  function flash(msg) {
    var hud = document.getElementById('hud');
    var old = hud.querySelector('.flash');
    if (old) old.remove();
    var d = document.createElement('div');
    d.className = 'flash';
    d.textContent = msg;
    hud.appendChild(d);
    setTimeout(function () { d.remove(); }, 1600);
  }

  function bindKeys(built, renderer) {
    window.addEventListener('keydown', function (e) {
      var k = e.key.toLowerCase();
      var msg = null;
      if (k === 'f' && state.wood >= 3) {
        state.wood -= 3; state.ring += 3; state.vitals.warmth += 2;
        msg = 'FED THE FIRE — RING +3m · −3 WOOD';
      } else if (k === 'l' && state.vitals.oil >= 2) {
        state.vitals.oil -= 2;
        msg = 'BEAM THE WRAITH — wraith −12 · −2 OIL';
      } else if (k === 'c') {
        state.craft = 100; state.wood -= 2;
        msg = 'SPEAR CRAFTED — 2 WOOD + 1 STONE + 1 BONE';
      } else if (k === 'b' && state.wood >= 3) {
        state.wood -= 3; state.wall += 1; state.packDist += 5;
        msg = 'WALL +1 · −3 WOOD · PACK −5m';
      } else if (k === 'q') {
        state.packDist += 5;
        msg = 'THE HORN SOUNDS — the pack falls back 5m';
      } else {
        return;
      }
      // Rebuild first, then flash: buildHUD clears #hud, so a flash
      // appended before the rebuild would be wiped in the same tick.
      window.GREYMAW_RENDER.buildHUD(1, state);
      window.GREYMAW_RENDER.buildLabels(1, built);
      renderer.render(built.scene, built.camera);
      flash(msg);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
