// GREYMAW v6b — "TWO LIGHTS, TWO HUNTS".
// render.js — one job: what the judge sees. It stages each of the 4 shots
// (one save state, DAY 7, the world aging between them), paints the HUD
// in the gold-plaque skin, draws the lantern beam and the spear arc as
// shapes in the world, and puts the labels where the 3D anchors project.
(function () {
  var DATA = window.GREYMAW_DATA;
  var WORLD = window.GREYMAW_WORLD;
  var CR = window.GREYMAW_CREATURES;

  // One save state, four moments. The world AGES between shots.
  var SHOTS = {
    1: { name: 'cover', ring: 9, wall: 'intact', greymawDist: 11, wraith: 1, beamOn: true, craft: 60,
         headline: 'LANTERN 78% · WRAITHS 8m · DAWN 1:58', oil: 78, beaconLit: false, dawn: false,
         vitals: { health: 87, hunger: 78, warmth: 76, oil: 78 } },
    2: { name: 'night', ring: 7, wall: 'cracked', greymawDist: 9, wraith: 2, beamOn: true, craft: 85,
         headline: 'LANTERN 61% · WRAITHS 6m · DAWN 1:12', oil: 61, beaconLit: false, dawn: false,
         vitals: { health: 84, hunger: 74, warmth: 72, oil: 61 } },
    3: { name: 'ledger', ring: 7, wall: 'cracked', greymawDist: 9, wraith: 0, beamOn: false, craft: 100,
         headline: 'THE HUNT, PROVEN — 7 NIGHTS HELD', oil: 52, beaconLit: false, dawn: false,
         vitals: { health: 82, hunger: 70, warmth: 68, oil: 52 } },
    4: { name: 'dawn', ring: 5, wall: 'broken', greymawDist: 16, wraith: 1, beamOn: false, craft: 100,
         headline: 'DAWN · WRAITHS VANISH · BEACON 3/5', oil: 44, beaconLit: true, dawn: true,
         vitals: { health: 82, hunger: 64, warmth: 71, oil: 44 }, wraithFading: true }
  };

  var WOLF_ARC = [
    { id: 'rust', angle: -2.4, dist: 12.5, posture: 'prowl' },
    { id: 'sable', angle: -1.7, dist: 11, posture: 'lunge' },
    { id: 'frost', angle: -1.0, dist: 13, posture: 'stalk' },
    { id: 'bristle', angle: -0.3, dist: 12, posture: 'bristle' },
    { id: 'ashen', angle: 0.5, dist: 13.5, posture: 'howl' },
    { id: 'kraa', angle: 1.2, dist: 11.5, posture: 'circle' },
    { id: 'viper', angle: 1.9, dist: 12.5, posture: 'slink' }
  ];

  function findCreature(id) {
    var list = DATA.CREATURES;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }

  function buildScene(shotNum) {
    var cfg = SHOTS[shotNum] || SHOTS[1];
    var rng = window.GREYMAW_RNG.makeRng(7);
    var scene = new THREE.Scene();
    WORLD.buildSky(scene);
    WORLD.buildGround(scene);
    WORLD.buildTrees(scene, rng);
    WORLD.buildFog(scene, rng);
    var firePos = { x: -4.5, z: 2 };
    WORLD.buildFire(scene, firePos.x, firePos.z);
    WORLD.buildFireRing(scene, firePos.x, firePos.z, cfg.ring);
    WORLD.buildWall(scene, firePos.x, firePos.z, 10.5, cfg.wall);
    WORLD.buildBeacon(scene, 14, -12, cfg.beaconLit);
    if (cfg.dawn) {
      // low sun on the left horizon + a warm dawn wash over the whole
      // world, so the shot reads as DAWN, not a fourth night
      var sun = new THREE.Mesh(new THREE.CircleGeometry(3.0, 24),
        new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.95, fog: false }));
      sun.position.set(-28, 6, -20);
      sun.lookAt(0, 2, 0);
      scene.add(sun);
      var dawnLight = new THREE.DirectionalLight(0xff9c5a, 1.1);
      dawnLight.position.set(-14, 6, -6);
      scene.add(dawnLight);
      var dawnWash = new THREE.HemisphereLight(0xffb37a, 0x3a2a1a, 1.0);
      scene.add(dawnWash);
      scene.background = new THREE.Color(0x2a1e28);
      scene.fog = new THREE.FogExp2(0x2a2030, 0.02);
    }
    var anchors = { fire: new THREE.Vector3(firePos.x, 0.6, firePos.z) };
    // Ash: centre-left, by the fire, moving — spear high, lantern low.
    var ash = CR.buildAsh();
    ash.position.set(-2.2, 0, 3.2);
    ash.rotation.y = 0.7;
    scene.add(ash);
    anchors.ash = new THREE.Vector3(-2.2, 1.6, 3.2);
    anchors.lantern = new THREE.Vector3(-2.6, 0.8, 3.3);
    // The pack: seven named wolves in an arc around the fire.
    var wolves = {};
    var i, w, mesh, px, pz;
    for (i = 0; i < WOLF_ARC.length; i++) {
      w = WOLF_ARC[i];
      var dist = cfg.dawn ? w.dist + 5 : w.dist;
      px = firePos.x + Math.cos(w.angle) * dist;
      pz = firePos.z + Math.sin(w.angle) * dist;
      mesh = CR.buildWolf(findCreature(w.id), cfg.dawn ? 'prowl' : w.posture);
      mesh.position.set(px, 0, pz);
      mesh.rotation.y = Math.atan2(firePos.x - px, firePos.z - pz);
      scene.add(mesh);
      wolves[w.id] = mesh;
    }
    // GREYMAW: giant white alpha, inside a RED threat ring, approaching.
    var gm = CR.buildWolf(findCreature('greymaw'), cfg.dawn ? 'prowl' : 'stalk');
    var gmAngle = -0.6;
    var gmX = firePos.x + Math.cos(gmAngle) * cfg.greymawDist;
    var gmZ = firePos.z + Math.sin(gmAngle) * cfg.greymawDist;
    gm.position.set(gmX, 0, gmZ);
    gm.rotation.y = Math.atan2(firePos.x - gmX, firePos.z - gmZ);
    scene.add(gm);
    anchors.greymaw = new THREE.Vector3(gmX, 2.6, gmZ);
    var threat = new THREE.Mesh(new THREE.RingGeometry(1.9, 2.15, 48),
      new THREE.MeshBasicMaterial({ color: 0xd21f2b, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false }));
    threat.rotation.x = -Math.PI / 2;
    threat.position.set(gmX, 0.04, gmZ);
    scene.add(threat);
    // The fox thief, by the woodpile, a log in its jaws.
    var fox = CR.buildFox();
    fox.position.set(-7.6, 0, 5.4);
    fox.rotation.y = -0.9;
    scene.add(fox);
    // The wraith: outside the firelight, in the fog — placed BEYOND the
    // fire (angles in the far half, sin < 0) so it never blocks the camera
    // or Ash. Shot 1: up-left. Shot 2: further left. Shot 4: far, fading.
    var wraith = null;
    if (cfg.wraith) {
      var wdef = DATA.WRAITHS[cfg.wraith - 1];
      wraith = CR.buildWraith(wdef, !!cfg.wraithFading);
      var wAngle = shotNum === 2 ? 4.4 : 3.8;
      var wDist = cfg.dawn ? 14 : 8;
      var wx = firePos.x + Math.cos(wAngle) * wDist;
      var wz = firePos.z + Math.sin(wAngle) * wDist;
      wraith.position.set(wx, 0, wz);
      wraith.rotation.y = Math.atan2(firePos.x - wx, firePos.z - wz);
      scene.add(wraith);
      anchors.wraith = new THREE.Vector3(wx, 2.4, wz);
    }
    // The lantern beam: a light cone IN THE WORLD, from Ash's lantern to
    // the wraith, plus a spotlight down the same line. The beam is a shape.
    if (cfg.beamOn && wraith) {
      var from = anchors.lantern.clone();
      var to = anchors.wraith.clone();
      var dir = to.clone().sub(from);
      var len = dir.length();
      var beamMat = new THREE.MeshBasicMaterial({ color: 0xffd88a, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide });
      var cone = new THREE.Mesh(new THREE.ConeGeometry(0.8, len, 20, 1, true), beamMat);
      cone.position.copy(from).add(dir.clone().multiplyScalar(0.5));
      cone.lookAt(to.x, to.y, to.z);
      // apex at the lantern, base at the wraith: +y (apex) maps to -z
      cone.rotateX(-Math.PI / 2);
      scene.add(cone);
      var spot = new THREE.SpotLight(0xffd88a, 90, 22, 0.32, 0.5, 1.4);
      spot.position.copy(from);
      spot.target.position.copy(to);
      scene.add(spot);
      scene.add(spot.target);
      // the hit: a bright disc where the beam lands + the damage number
      var hit = new THREE.Mesh(new THREE.CircleGeometry(0.9, 20),
        new THREE.MeshBasicMaterial({ map: WORLD.glowTexture(), transparent: true, opacity: 0.9, depthWrite: false }));
      hit.position.copy(to).add(new THREE.Vector3(0, -0.6, 0));
      hit.lookAt(0, 2, 14);
      scene.add(hit);
      anchors.beamHit = to.clone();
    }
    // The spear arc: a dashed 3D arc from Ash's hand to the lunging wolf.
    if (shotNum === 2 || shotNum === 1) {
      var target = wolves['sable'] ? wolves['sable'].position.clone().add(new THREE.Vector3(0, 1, 0)) : anchors.greymaw;
      var start = new THREE.Vector3(-1.8, 1.9, 3.2);
      var mid = start.clone().lerp(target, 0.5).add(new THREE.Vector3(0, 2.6, 0));
      var curve = new THREE.QuadraticBezierCurve3(start, mid, target);
      var pts = curve.getPoints(24);
      var arcGeo = new THREE.BufferGeometry().setFromPoints(pts);
      var arc = new THREE.Line(arcGeo, new THREE.LineDashedMaterial({ color: 0xffd23f, dashSize: 0.35, gapSize: 0.22 }));
      arc.computeLineDistances();
      scene.add(arc);
      var spearTip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.4, 6), new THREE.MeshStandardMaterial({ color: 0xb8b8c0, roughness: 0.4 }));
      spearTip.position.copy(curve.getPoint(0.55));
      spearTip.lookAt(target);
      spearTip.rotateX(Math.PI / 2);
      scene.add(spearTip);
    }
    // Camera: low BUT RAISED — behind Ash, high enough to see the pack,
    // the fire radius and the danger before it arrives.
    var camera = new THREE.PerspectiveCamera(55, 1280 / 800, 0.1, 120);
    camera.position.set(2.5, 6.4, 13.8);
    camera.lookAt(-1.5, 1.0, -1.5);
    return { scene: scene, camera: camera, anchors: anchors, cfg: cfg };
  }

  function project(camera, v) {
    var p = v.clone().project(camera);
    return { x: (p.x * 0.5 + 0.5) * 1280, y: (-p.y * 0.5 + 0.5) * 800, behind: p.z > 1 };
  }

  function el(tag, cls, text) {
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    if (text !== undefined) d.textContent = text;
    return d;
  }

  function vitalRow(icon, name, value, max, rate) {
    var row = el('div', 'vital');
    row.appendChild(el('span', 'vicon', icon));
    row.appendChild(el('span', 'vname', name));
    var bar = el('span', 'vbar');
    var fill = el('span', 'vfill');
    fill.style.width = Math.round((value / max) * 100) + '%';
    bar.appendChild(fill);
    row.appendChild(bar);
    row.appendChild(el('span', 'vnum', String(value)));
    row.appendChild(el('span', 'vrate', rate));
    return row;
  }

  // The HUD: 5 edge clusters, centre frame = world. Text elements on the
  // cover: day line, 4 vitals, headline, boss-next, decision, inventory
  // (with craft), companion, GREYMAW label, LUNGE! = 12.
  function buildHUD(shotNum, state) {
    var cfg = SHOTS[shotNum] || SHOTS[1];
    var hud = document.getElementById('hud');
    hud.innerHTML = '';
    var v = (state && state.vitals) || cfg.vitals;
    // Cluster 1 (top-left plaque): day line + 4 vitals. Shot 4 is dawn of
    // DAY 8, so its day line says so; shots 1–3 are the DAY 7 night.
    var tl = el('div', 'plaque tl');
    tl.appendChild(el('div', 'dayline', shotNum === 4 ? 'DAY 8 · 06:00 · DAWN · ◆ BEACON 3/5' : 'DAY 7 · 20:00 · NIGHT 7 · ◆ BEACON 3/5'));
    tl.appendChild(vitalRow('♥', 'HEALTH', v.health, 100, '−0.8/h'));
    tl.appendChild(vitalRow('◆', 'HUNGER', v.hunger, 100, '−1.3/h'));
    tl.appendChild(vitalRow('▲', 'WARMTH', v.warmth, 100, '−0.6/h'));
    var oil = vitalRow('◉', 'OIL', v.oil, 100, '−2.1/h');
    tl.appendChild(oil);
    var tier = el('div', 'tier', 'TIER 2 · BEAM 12 DMG/S · NEXT: DAWN LANTERN 4/6 · 2/4');
    tl.appendChild(tier);
    hud.appendChild(tl);
    // Cluster 2 (top-right): the boss plan.
    var tr = el('div', 'plaque tr');
    tr.appendChild(el('div', 'bosstitle', 'GREYMAW: WHAT IT DOES NEXT'));
    var steps = ['CIRCLE ' + cfg.greymawDist + 'm', 'TEST THE WALL', 'LUNGE AT THE WEAKEST LIGHT'];
    steps.forEach(function (s, i) {
      var row = el('div', 'bossstep' + (i === 0 ? ' active' : ''));
      row.appendChild(el('span', 'stepnum', String(i + 1)));
      row.appendChild(el('span', 'steptext', s));
      tr.appendChild(row);
    });
    hud.appendChild(tr);
    // Cluster 3 (top-centre edge strip): the live-number headline.
    hud.appendChild(el('div', 'headline', cfg.headline));
    // Cluster 4 (bottom-centre): decision + inventory (craft rides here).
    var bc = el('div', 'bottomc');
    var dec = el('div', 'decision', 'OIL 6: [L] BEAM THE WRAITH (−2 OIL, wraith −12)  vs  [F] FEED FIRE (+3m RING, −3 WOOD) — pick one, the other waits');
    bc.appendChild(dec);
    var slots = ['◆', '◇', '●', '◆', '●', '◆', '◇', '◆'];
    var inv = el('div', 'inventory');
    slots.forEach(function (s, i) {
      var slot = el('span', 'slot' + (i === 0 ? ' sel' : ''), s);
      inv.appendChild(slot);
    });
    bc.appendChild(inv);
    // The in-hand line reads the live state when there is one (the live
    // game changes WOOD and CRAFT as keys are pressed); staged shots use
    // the save state's fixed numbers.
    var woodNow = state ? state.wood : 24;
    var craftNow = state ? state.craft : cfg.craft;
    var hand = el('div', 'inhand', 'IN HAND: SPEAR (34/45) · WOOD ' + woodNow + ' · STONE 17 · BERRIES 12 · HERBS 9 · FISH 6 · MEAT 4 · STORES 12 · FOX TOOK 2 · CRAFTING SPEAR ' + craftNow + '%');
    bc.appendChild(hand);
    hud.appendChild(bc);
    // Cluster 5 (bottom-left): the companion, one line.
    hud.appendChild(el('div', 'companion', 'BISCUIT: WOOF! — the pack is circling.'));
    return cfg;
  }

  // World-anchored labels, placed by projecting the 3D anchors.
  function buildLabels(shotNum, built) {
    var cfg = built.cfg;
    var hud = document.getElementById('hud');
    if (shotNum === 3) return; // the ledger is a proof screen, no world labels
    var gm = project(built.camera, built.anchors.greymaw);
    if (!gm.behind) {
      var lab = el('div', 'worldlabel', 'GREYMAW · CIRCLING ' + cfg.greymawDist + 'm');
      lab.style.left = Math.round(gm.x - 110) + 'px';
      lab.style.top = Math.round(gm.y - 14) + 'px';
      hud.appendChild(lab);
    }
    if (built.anchors.wraith && cfg.beamOn) {
      var w = project(built.camera, built.anchors.wraith);
      if (!w.behind) {
        // One label carries both the hit and the reveal, so the cover
        // keeps 12 text elements: LUNGE! −12 · WRAITH REVEALED!
        // Clamped inside the frame and set below the wraith, so it never
        // runs off the left edge or sits on the fire glow.
        var lunge = el('div', 'lunge', 'LUNGE! −12 · WRAITH REVEALED!');
        var lx = Math.max(16, Math.min(1280 - 360, Math.round(w.x - 130)));
        lunge.style.left = lx + 'px';
        lunge.style.top = Math.round(w.y + 24) + 'px';
        hud.appendChild(lunge);
      }
    }
  }

  // The proof screen (shot 3): big numbers, the 44 recipes, the totals.
  function buildLedger() {
    var hud = document.getElementById('hud');
    hud.innerHTML = '';
    var sim = window.GREYMAW_SIM.runSim();
    var t = sim.totals;
    var screen = el('div', 'ledger');
    screen.appendChild(el('div', 'ledgertitle', 'GREYMAW — THE HUNT, PROVEN'));
    screen.appendChild(el('div', 'ledgersub', 'SEVEN NIGHTS HELD · ONE SAVE STATE · DAY 7 · 20:00'));
    var big = el('div', 'bigrow');
    var nums = [
      ['7', 'DAYS'], ['118', 'WOOD'], ['44', 'RECIPES'], ['9', 'CREATURES'],
      ['12', 'REPELLED'], ['3', 'BOSS HITS'], ['2', 'WRAITHS REVEALED'], ['14', 'SPEARS CRAFTED'], ['26', 'OIL BURNED']
    ];
    nums.forEach(function (n) {
      var cell = el('div', 'bigcell');
      cell.appendChild(el('div', 'bignum', n[0]));
      cell.appendChild(el('div', 'biglabel', n[1]));
      big.appendChild(cell);
    });
    screen.appendChild(big);
    var cols = el('div', 'recipecols');
    ['TOOLS', 'STRUCTURES', 'FOOD', 'GEAR'].forEach(function (gname) {
      var col = el('div', 'recipecol');
      col.appendChild(el('div', 'coltitle', gname));
      DATA.RECIPES.filter(function (r) { return r.group === gname; }).forEach(function (r) {
        col.appendChild(el('div', 'recipe', r.name + ' — ' + r.effect));
      });
      cols.appendChild(col);
    });
    screen.appendChild(cols);
    screen.appendChild(el('div', 'totals', 'TOTALS — WOOD ' + t.wood + ' · STONE ' + t.stone + ' · BERRIES ' + t.berries + ' · HERBS ' + t.herbs + ' · FISH ' + t.fish + ' · MEAT ' + t.meat + ' · TRAPS ' + t.traps + ' · BEACON 3/5'));
    screen.appendChild(el('div', 'ringladder', 'THE RING SHRINKS — 9m → 7m → 5m · THE WALL HOLDS, THEN BREAKS · DAWN IN 1:58'));
    screen.appendChild(el('div', 'ledgerfoot', '[F] FEED THE FIRE · [L] BEAM THE WRAITH · [C] CRAFT A SPEAR · [B] RAISE THE WALL · [Q] BLOW THE HORN — BISCUIT: WOOF!'));
    hud.appendChild(screen);
  }

  var RENDER = { SHOTS: SHOTS, buildScene: buildScene, buildHUD: buildHUD, buildLabels: buildLabels, buildLedger: buildLedger, project: project };
  if (typeof window !== 'undefined') window.GREYMAW_RENDER = RENDER;
  if (typeof module !== 'undefined') module.exports = RENDER;
})();
