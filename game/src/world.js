// GREYMAW v6b — "TWO LIGHTS, TWO HUNTS".
// world.js — one job: the night world. Ground, treeline, the painted
// campfire (7 elements), the stake wall, the signal beacon, fog and sky.
// Everything is built from primitives + canvas textures the code paints
// itself; no external assets.
(function () {
  function canvasTexture(w, h, draw) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    var t = new THREE.CanvasTexture(c);
    return t;
  }

  function groundTexture() {
    return canvasTexture(512, 512, function (g, w, h) {
      var rg = g.createRadialGradient(256, 256, 20, 256, 256, 256);
      rg.addColorStop(0, '#4a3421');
      rg.addColorStop(0.35, '#33261a');
      rg.addColorStop(0.7, '#1c1a16');
      rg.addColorStop(1, '#101018');
      g.fillStyle = rg; g.fillRect(0, 0, w, h);
      var rng = window.GREYMAW_RNG.makeRng(7);
      var i;
      for (i = 0; i < 900; i++) {
        g.fillStyle = 'rgba(' + (20 + rng.int(0, 40)) + ',' + (16 + rng.int(0, 26)) + ',' + (10 + rng.int(0, 18)) + ',0.5)';
        g.fillRect(rng.range(0, w), rng.range(0, h), rng.range(1, 4), rng.range(1, 3));
      }
      // faint pine-needle drifts
      for (i = 0; i < 60; i++) {
        g.fillStyle = 'rgba(40,52,30,0.35)';
        g.beginPath(); g.ellipse(rng.range(0, w), rng.range(0, h), rng.range(8, 26), rng.range(3, 7), rng.range(0, 3), 0, 6.29); g.fill();
      }
    });
  }

  function flameTexture() {
    return canvasTexture(128, 256, function (g, w, h) {
      var grad = g.createLinearGradient(0, h, 0, 0);
      grad.addColorStop(0, 'rgba(255,190,60,0.95)');
      grad.addColorStop(0.45, 'rgba(255,120,20,0.9)');
      grad.addColorStop(0.8, 'rgba(200,40,10,0.55)');
      grad.addColorStop(1, 'rgba(120,10,0,0)');
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(w / 2, 4);
      g.bezierCurveTo(w * 0.86, h * 0.35, w * 0.72, h * 0.62, w * 0.62, h);
      g.bezierCurveTo(w * 0.55, h * 0.92, w * 0.45, h * 0.92, w * 0.38, h);
      g.bezierCurveTo(w * 0.28, h * 0.62, w * 0.14, h * 0.35, w / 2, 4);
      g.fill();
      // white-hot core
      var core = g.createRadialGradient(w / 2, h * 0.82, 2, w / 2, h * 0.82, 34);
      core.addColorStop(0, 'rgba(255,250,220,0.98)');
      core.addColorStop(0.5, 'rgba(255,220,120,0.75)');
      core.addColorStop(1, 'rgba(255,180,60,0)');
      g.fillStyle = core;
      g.beginPath(); g.arc(w / 2, h * 0.82, 34, 0, 6.29); g.fill();
    });
  }

  function glowTexture() {
    return canvasTexture(256, 256, function (g, w, h) {
      var rg = g.createRadialGradient(128, 128, 4, 128, 128, 128);
      rg.addColorStop(0, 'rgba(255,170,60,0.85)');
      rg.addColorStop(0.4, 'rgba(255,120,30,0.4)');
      rg.addColorStop(0.75, 'rgba(180,70,15,0.12)');
      rg.addColorStop(1, 'rgba(120,40,5,0)');
      g.fillStyle = rg; g.fillRect(0, 0, w, h);
    });
  }

  function smokeTexture() {
    return canvasTexture(128, 128, function (g, w, h) {
      var rg = g.createRadialGradient(64, 64, 4, 64, 64, 64);
      rg.addColorStop(0, 'rgba(150,150,160,0.5)');
      rg.addColorStop(0.6, 'rgba(120,120,135,0.22)');
      rg.addColorStop(1, 'rgba(100,100,120,0)');
      g.fillStyle = rg; g.fillRect(0, 0, w, h);
    });
  }

  function buildGround(scene) {
    var geo = new THREE.CircleGeometry(42, 48);
    var mat = new THREE.MeshStandardMaterial({ map: groundTexture(), roughness: 1, metalness: 0 });
    var ground = new THREE.Mesh(geo, mat);
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    return ground;
  }

  function buildTrees(scene, rng) {
    var group = new THREE.Group();
    var trunkMat = new THREE.MeshStandardMaterial({ color: 0x2a1f16, roughness: 1 });
    var pineMat = new THREE.MeshStandardMaterial({ color: 0x14261a, roughness: 1 });
    var pineMat2 = new THREE.MeshStandardMaterial({ color: 0x0f1f16, roughness: 1 });
    var i, a, r, h, x, z;
    for (i = 0; i < 46; i++) {
      a = rng.range(0, Math.PI * 2);
      r = rng.range(19, 38);
      h = rng.range(4.5, 9);
      x = Math.cos(a) * r; z = Math.sin(a) * r;
      var tree = new THREE.Group();
      var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, h * 0.35, 5), trunkMat);
      trunk.position.y = h * 0.17;
      tree.add(trunk);
      var j, cone;
      for (j = 0; j < 3; j++) {
        cone = new THREE.Mesh(new THREE.ConeGeometry(h * 0.22 * (1 - j * 0.22), h * 0.42, 6), j % 2 ? pineMat : pineMat2);
        cone.position.y = h * (0.35 + j * 0.22);
        tree.add(cone);
      }
      tree.position.set(x, 0, z);
      tree.rotation.y = rng.range(0, 6.28);
      group.add(tree);
    }
    scene.add(group);
    return group;
  }

  // The painted fire: 3 asymmetric tongues + white-hot core + glow pool +
  // 20 embers + 3 smoke puffs + 8-stone circle + 4 logs + a point light.
  function buildFire(scene, x, z) {
    var group = new THREE.Group();
    group.position.set(x, 0, z);
    var flameTex = flameTexture();
    var tongueMat = new THREE.MeshBasicMaterial({ map: flameTex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
    var tongues = [[0, 1.5, 0.9, 0], [0.5, 1.15, 0.7, 0.6], [-0.45, 1.3, 0.75, -0.5]];
    var i, t;
    for (i = 0; i < tongues.length; i++) {
      t = tongues[i];
      var tongue = new THREE.Mesh(new THREE.PlaneGeometry(t[2], t[1]), tongueMat);
      tongue.position.set(t[0], t[1] * 0.5 + 0.08, 0);
      tongue.rotation.y = t[3];
      group.add(tongue);
    }
    // glow pool on the ground (the fire's light, painted)
    var glow = new THREE.Mesh(new THREE.CircleGeometry(3.4, 32),
      new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, depthWrite: false }));
    glow.rotation.x = -Math.PI / 2; glow.position.y = 0.02;
    group.add(glow);
    // stone circle: 8 stones
    var stoneMat = new THREE.MeshStandardMaterial({ color: 0x5a564e, roughness: 1 });
    for (i = 0; i < 8; i++) {
      var a = (i / 8) * Math.PI * 2;
      var stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), stoneMat);
      stone.position.set(Math.cos(a) * 0.95, 0.12, Math.sin(a) * 0.95);
      stone.rotation.set(i, i * 0.7, 0);
      stone.scale.set(1, 0.7, 1);
      group.add(stone);
    }
    // 4 logs, crossed
    var logMat = new THREE.MeshStandardMaterial({ color: 0x4a2c14, roughness: 1 });
    for (i = 0; i < 4; i++) {
      var log = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.5, 6), logMat);
      log.rotation.z = Math.PI / 2;
      log.rotation.y = i * 0.8;
      log.position.y = 0.12 + (i % 2) * 0.12;
      group.add(log);
    }
    // 20 embers, rising
    var rng = window.GREYMAW_RNG.makeRng(11);
    var emberGeo = new THREE.BufferGeometry();
    var pos = new Float32Array(20 * 3);
    for (i = 0; i < 20; i++) {
      pos[i * 3] = rng.range(-0.5, 0.5);
      pos[i * 3 + 1] = rng.range(0.3, 2.6);
      pos[i * 3 + 2] = rng.range(-0.5, 0.5);
    }
    emberGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var embers = new THREE.Points(emberGeo, new THREE.PointsMaterial({ color: 0xffa030, size: 0.09, transparent: true, opacity: 0.95 }));
    group.add(embers);
    // 3 smoke puffs
    var smokeMat = new THREE.MeshBasicMaterial({ map: smokeTexture(), transparent: true, depthWrite: false, opacity: 0.7 });
    for (i = 0; i < 3; i++) {
      var puff = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), smokeMat);
      puff.position.set((i - 1) * 0.35, 2.6 + i * 0.7, -0.2);
      group.add(puff);
    }
    // the light itself
    var light = new THREE.PointLight(0xff8c2e, 60, 20, 1.8);
    light.position.set(0, 1.2, 0);
    group.add(light);
    scene.add(group);
    return group;
  }

  // The firelight ring: a gold ring LINE + glow disc ON THE GROUND, radius
  // = the live firelight radius (9m / 7m / 5m). The ring IS the system.
  function buildFireRing(scene, cx, cz, radius) {
    var group = new THREE.Group();
    var ring = new THREE.Mesh(new THREE.RingGeometry(radius - 0.14, radius + 0.14, 64),
      new THREE.MeshBasicMaterial({ color: 0xd4a017, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03;
    group.add(ring);
    var disc = new THREE.Mesh(new THREE.CircleGeometry(radius, 48),
      new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, opacity: 0.5, depthWrite: false }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.025;
    group.add(disc);
    group.position.set(cx, 0, cz);
    scene.add(group);
    return group;
  }

  // The stake wall: an arc of wooden stakes around the camp. state:
  // 'intact' | 'cracked' (some stakes tilt) | 'broken' (a breach + fallen).
  function buildWall(scene, cx, cz, radius, state) {
    var group = new THREE.Group();
    var woodMat = new THREE.MeshStandardMaterial({ color: 0x5a3d22, roughness: 1 });
    var woodMat2 = new THREE.MeshStandardMaterial({ color: 0x6b4a28, roughness: 1 });
    var rng = window.GREYMAW_RNG.makeRng(23);
    var i, a;
    for (i = 0; i < 26; i++) {
      a = -0.9 + (i / 25) * (Math.PI * 2 + 1.8);
      // the breach: a gap in the north arc when broken
      if (state === 'broken' && a > 1.1 && a < 1.7) continue;
      var stake = new THREE.Group();
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 2.2, 5), i % 2 ? woodMat : woodMat2);
      post.position.y = 1.1;
      stake.add(post);
      var tip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.45, 5), i % 2 ? woodMat : woodMat2);
      tip.position.y = 2.4;
      stake.add(tip);
      var tilt = 0;
      if (state === 'cracked' && i % 5 === 0) tilt = 0.28;
      if (state === 'broken' && i % 4 === 0) tilt = 0.5;
      stake.rotation.z = tilt * (i % 2 ? 1 : -1);
      stake.position.set(cx + Math.cos(a) * radius, 0, cz + Math.sin(a) * radius);
      stake.rotation.y = -a;
      group.add(stake);
      // fallen stakes at the breach
      if (state === 'broken' && (a > 1.0 && a < 1.8) && i % 2 === 0) {
        var fallen = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 2.0, 5), woodMat);
        fallen.rotation.z = Math.PI / 2 - 0.2;
        fallen.rotation.y = rng.range(0, 3);
        fallen.position.set(cx + Math.cos(a) * (radius + rng.range(-0.6, 0.6)), 0.1, cz + Math.sin(a) * (radius + rng.range(-0.6, 0.6)));
        group.add(fallen);
      }
    }
    scene.add(group);
    return group;
  }

  // The signal beacon: a stone tower on a rise, with a fire bowl on top.
  function buildBeacon(scene, x, z, lit) {
    var group = new THREE.Group();
    group.position.set(x, 0, z);
    var stoneMat = new THREE.MeshStandardMaterial({ color: 0x4a4a52, roughness: 1 });
    var tower = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.4, 4.2, 7), stoneMat);
    tower.position.y = 2.1;
    group.add(tower);
    var bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.45, 0.5, 7),
      new THREE.MeshStandardMaterial({ color: 0x2c2c30, roughness: 0.8, metalness: 0.4 }));
    bowl.position.y = 4.4;
    group.add(bowl);
    if (lit) {
      var flame = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.3),
        new THREE.MeshBasicMaterial({ map: flameTexture(), transparent: true, side: THREE.DoubleSide, depthWrite: false }));
      flame.position.y = 5.2;
      group.add(flame);
      var glow = new THREE.Mesh(new THREE.CircleGeometry(2.2, 24),
        new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, opacity: 0.6, depthWrite: false }));
      glow.rotation.x = -Math.PI / 2; glow.position.y = 0.04;
      group.add(glow);
      var light = new THREE.PointLight(0xff9c3a, 40, 14, 1.8);
      light.position.y = 5;
      group.add(light);
    }
    scene.add(group);
    return group;
  }

  // Thick fog: exponential fog + drifting translucent fog planes the beam
  // cuts through.
  function buildFog(scene, rng) {
    scene.fog = new THREE.FogExp2(0x0a0e1a, 0.03);
    var group = new THREE.Group();
    var mat = new THREE.MeshBasicMaterial({ map: smokeTexture(), transparent: true, opacity: 0.28, depthWrite: false });
    var i;
    for (i = 0; i < 7; i++) {
      var plane = new THREE.Mesh(new THREE.PlaneGeometry(rng.range(9, 16), rng.range(3, 5)), mat);
      plane.position.set(rng.range(-16, 16), rng.range(0.8, 2.6), rng.range(-14, 6));
      plane.rotation.y = rng.range(0, 3.14);
      group.add(plane);
    }
    scene.add(group);
    return group;
  }

  function buildSky(scene) {
    scene.background = new THREE.Color(0x070a14);
    var rng = window.GREYMAW_RNG.makeRng(31);
    var starGeo = new THREE.BufferGeometry();
    var pos = new Float32Array(160 * 3);
    var i;
    for (i = 0; i < 160; i++) {
      var a = rng.range(0, Math.PI * 2);
      var r = rng.range(28, 40);
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = rng.range(10, 30);
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xcdd8ff, size: 0.14, transparent: true, opacity: 0.8 })));
    // a low pale moon
    var moon = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24),
      new THREE.MeshBasicMaterial({ color: 0xe8ecf5, transparent: true, opacity: 0.9, fog: false }));
    moon.position.set(-26, 17, -30);
    moon.lookAt(0, 0, 0);
    scene.add(moon);
    scene.add(new THREE.AmbientLight(0x2a3450, 0.9));
    var moonlight = new THREE.DirectionalLight(0x8fa0c8, 0.5);
    moonlight.position.set(-10, 18, -8);
    scene.add(moonlight);
  }

  var WORLD = {
    buildGround: buildGround, buildTrees: buildTrees, buildFire: buildFire,
    buildFireRing: buildFireRing, buildWall: buildWall, buildBeacon: buildBeacon,
    buildFog: buildFog, buildSky: buildSky,
    flameTexture: flameTexture, glowTexture: glowTexture
  };
  if (typeof window !== 'undefined') window.GREYMAW_WORLD = WORLD;
  if (typeof module !== 'undefined') module.exports = WORLD;
})();
