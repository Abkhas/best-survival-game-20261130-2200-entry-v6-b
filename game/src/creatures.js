// GREYMAW v6b — "TWO LIGHTS, TWO HUNTS".
// creatures.js — one job: the creatures. Each is built from primitives
// with a silhouette you can tell apart at a glance: GREYMAW a giant white
// alpha (1.8x, torn ear, scar), seven named wolves each a different size,
// coat, eye colour and posture, two wraiths as tall dark silhouettes, Ash
// with spear + lantern, and the fox thief with a log in its jaws.
(function () {
  function mat(color, opts) {
    var o = opts || {};
    return new THREE.MeshStandardMaterial({
      color: color, roughness: o.roughness === undefined ? 0.9 : o.roughness,
      metalness: 0, transparent: !!o.transparent, opacity: o.opacity === undefined ? 1 : o.opacity,
      emissive: o.emissive || 0x000000, emissiveIntensity: o.emissiveIntensity || 1
    });
  }

  function eye(color) {
    return new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8),
      new THREE.MeshBasicMaterial({ color: color }));
  }

  // A wolf: body, head, snout, 2 ears, tail, 4 legs, glowing eyes.
  // posture: 'prowl' (low), 'lunge' (front down), 'stalk' (head high),
  // 'bristle' (hackles), 'howl' (head up), 'circle' (side-on), 'slink' (flat).
  function buildWolf(c, posture) {
    var s = c.size;
    var g = new THREE.Group();
    var coat = mat(c.coat);
    var body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.62, 0.55), coat);
    body.position.y = 0.62;
    g.add(body);
    var chest = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.55, 0.5), coat);
    chest.position.set(0.8, 0.6, 0);
    g.add(chest);
    var head = new THREE.Group();
    head.position.set(1.05, 0.92, 0);
    var skull = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.4), coat);
    head.add(skull);
    var snout = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.24), coat);
    snout.position.set(0.36, -0.08, 0);
    head.add(snout);
    var earL = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 4), coat);
    earL.position.set(-0.08, 0.3, 0.13);
    head.add(earL);
    var earR = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 4), coat);
    earR.position.set(-0.08, 0.3, -0.13);
    head.add(earR);
    var eL = eye(c.eyes); eL.position.set(0.22, 0.08, 0.14); head.add(eL);
    var eR = eye(c.eyes); eR.position.set(0.22, 0.08, -0.14); head.add(eR);
    g.add(head);
    var tail = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.12), coat);
    tail.position.set(-0.95, 0.72, 0);
    tail.rotation.z = 0.5;
    g.add(tail);
    var legMat = coat;
    var legPos = [[0.55, 0.18], [0.55, -0.18], [-0.55, 0.18], [-0.55, -0.18]];
    var i;
    for (i = 0; i < 4; i++) {
      var leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 0.12), legMat);
      leg.position.set(legPos[i][0], 0.28, legPos[i][1]);
      g.add(leg);
    }
    // posture
    if (posture === 'prowl') { g.rotation.z = 0; head.position.y = 0.78; tail.rotation.z = 0.2; }
    if (posture === 'lunge') { g.rotation.z = -0.16; head.position.y = 0.7; head.position.x = 1.2; }
    if (posture === 'stalk') { head.position.y = 1.05; }
    if (posture === 'bristle') {
      var hackles = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 0.3), mat(0x1a1a1a));
      hackles.position.set(-0.1, 1.0, 0);
      g.add(hackles);
    }
    if (posture === 'howl') { head.rotation.z = 0.6; head.position.y = 1.1; }
    if (posture === 'slink') { g.scale.y = 0.85; head.position.y = 0.8; }
    // GREYMAW: torn ear + scar
    if (c.id === 'greymaw') {
      earR.scale.set(0.6, 0.55, 0.6);
      earR.rotation.z = 0.5;
      var scar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.06), mat(0x8a2a2a));
      scar.position.set(0.2, 0.75, 0.29);
      scar.rotation.z = 0.5;
      g.add(scar);
    }
    g.scale.setScalar(s);
    return g;
  }

  // A wraith: a tall dark cloak silhouette with a hood and burning eyes.
  // It does not fear fire — only lantern light hurts it.
  function buildWraith(w, fading) {
    var g = new THREE.Group();
    var cloakMat = mat(0x0a0a12, { transparent: true, opacity: fading ? 0.3 : 0.85, roughness: 1 });
    var cloak = new THREE.Mesh(new THREE.ConeGeometry(0.85, 3.4, 7), cloakMat);
    cloak.position.y = 1.7;
    g.add(cloak);
    var hood = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), cloakMat);
    hood.position.y = 3.3;
    hood.scale.set(1, 1.15, 1);
    g.add(hood);
    var face = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 8), mat(0x000000, { transparent: true, opacity: fading ? 0.3 : 0.9 }));
    face.position.set(0.12, 3.3, 0);
    g.add(face);
    var eL = eye(0x9fd4ff); eL.position.set(0.36, 3.42, 0.14); eL.scale.setScalar(1.6); g.add(eL);
    var eR = eye(0x9fd4ff); eR.position.set(0.36, 3.42, -0.14); eR.scale.setScalar(1.6); g.add(eR);
    // tattered hem: small dark planes
    var i;
    for (i = 0; i < 5; i++) {
      var rag = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.5), cloakMat);
      rag.position.set(-0.6 + i * 0.3, 0.3, 0.7);
      rag.rotation.set(0.2, i * 0.5, 0.3);
      g.add(rag);
    }
    g.scale.setScalar(w.size / 2.2);
    return g;
  }

  // Ash: the woodcutter-forager. Cloak body, head, a spear in one hand
  // and the storm lantern in the other. Small against the fire glow.
  function buildAsh() {
    var g = new THREE.Group();
    var cloak = mat(0x5a3d22);
    var body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 0.95, 7), cloak);
    body.position.y = 0.75;
    g.add(body);
    var head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), mat(0xd8a878));
    head.position.y = 1.42;
    g.add(head);
    var hood = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.5, 7), cloak);
    hood.position.y = 1.6;
    g.add(hood);
    // spear, held high in the right hand
    var spear = new THREE.Group();
    var shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.1, 6), mat(0x6b4a28));
    spear.add(shaft);
    var tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.35, 6), mat(0xb8b8c0, { roughness: 0.4 }));
    tip.position.y = 1.2;
    spear.add(tip);
    spear.position.set(0.42, 1.0, 0);
    spear.rotation.z = -0.35;
    g.add(spear);
    // the storm lantern, held low in the left hand — the second light
    var lamp = new THREE.Group();
    var frame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.16), mat(0x2c2c30, { roughness: 0.5 }));
    lamp.add(frame);
    var pane = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.12),
      new THREE.MeshBasicMaterial({ color: 0xffd88a }));
    lamp.add(pane);
    var glow = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffc860, transparent: true, opacity: 0.35 }));
    lamp.add(glow);
    lamp.position.set(-0.42, 0.72, 0.1);
    g.add(lamp);
    // a small point light at the lantern so the hand reads
    var light = new THREE.PointLight(0xffc860, 8, 6, 2);
    light.position.set(-0.42, 0.9, 0.1);
    g.add(light);
    return g;
  }

  // The fox thief: small, rust-red, a log in its jaws, by the woodpile.
  function buildFox() {
    var g = new THREE.Group();
    var coat = mat(0xc46a2a);
    var body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.32, 0.28), coat);
    body.position.y = 0.32;
    g.add(body);
    var head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.26), coat);
    head.position.set(0.45, 0.45, 0);
    g.add(head);
    var snout = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.14), mat(0x8a4a1a));
    snout.position.set(0.66, 0.4, 0);
    g.add(snout);
    var earL = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 4), coat);
    earL.position.set(0.38, 0.65, 0.1);
    g.add(earL);
    var earR = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 4), coat);
    earR.position.set(0.38, 0.65, -0.1);
    g.add(earR);
    var eL = eye(0xffe08a); eL.position.set(0.56, 0.5, 0.1); g.add(eL);
    var eR = eye(0xffe08a); eR.position.set(0.56, 0.5, -0.1); g.add(eR);
    var tail = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.7, 6), mat(0xe8e0d0));
    tail.position.set(-0.55, 0.35, 0);
    tail.rotation.z = 1.1;
    g.add(tail);
    var i, legPos = [[0.22, 0.1], [0.22, -0.1], [-0.22, 0.1], [-0.22, -0.1]];
    for (i = 0; i < 4; i++) {
      var leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.08), mat(0x5a3d22));
      leg.position.set(legPos[i][0], 0.15, legPos[i][1]);
      g.add(leg);
    }
    // the stolen log in its jaws
    var log = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 6), mat(0x4a2c14));
    log.rotation.z = Math.PI / 2;
    log.rotation.y = 0.4;
    log.position.set(0.75, 0.32, 0);
    g.add(log);
    g.scale.setScalar(0.85);
    return g;
  }

  var CREATURES = {
    buildWolf: buildWolf, buildWraith: buildWraith, buildAsh: buildAsh, buildFox: buildFox
  };
  if (typeof window !== 'undefined') window.GREYMAW_CREATURES = CREATURES;
  if (typeof module !== 'undefined') module.exports = CREATURES;
})();
