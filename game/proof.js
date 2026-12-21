// SHE KNOWS YOUR ROUTE — systems proof: every distinct system the
// Saltwife runs is a physical thing acting in the flooded arcade, not
// a HUD panel. Route-learning is footprint trails in the water, the
// decoy wick is a thrown arc ending in a flame she ignores, salt is a
// tipped pouch and toe-prints stopping at the line, the habit ledger
// is a chalk tally board she keeps by the doorway, the dry seals are
// two lit lanterns and one dark, and the dry bell hangs on its rope.
'use strict';
function proofDot(x, y, z, r, color, opacity) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 12),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); scene.add(m); return m;
}
// Route-learning: three footprint trails wade the flood toward her
// doorway. The centre trail is trampled white-red — Mara took it
// three bright times and the Saltwife's own prints now fill it back
// toward the camera. Left is a single faint pass; right is untouched
// teal water, the lane she has never seen.
function buildRouteProof() {
  const trails = [
    { x: -4.6, color: 0x9fd8cc, opacity: .22, n: 7 },
    { x: 0, color: 0xe8d9bc, opacity: .40, n: 13 },
    { x: 4.6, color: 0x37c48d, opacity: .14, n: 5 },
  ];
  trails.forEach(trail => {
    for (let i = 0; i < trail.n; i++) {
      const print = proofDot(trail.x + (i % 2 ? .42 : -.42), .12,
        -13.5 - i * 1.55, .32, trail.color, trail.opacity);
      print.scale.set(.60, 1.85, 1);
    }
  });
  // Red salt X where the trampled centre trail meets her doorway:
  // the ambush corner, marked in the water Mara must cross.
  [Math.PI / 4, -Math.PI / 4].forEach(a => {
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(2.0, .34),
      new THREE.MeshBasicMaterial({ color: 0xff3b1f, transparent: true, opacity: .85, depthWrite: false }));
    bar.rotation.x = -Math.PI / 2; bar.rotation.z = a;
    bar.position.set(0, .14, -26.2); scene.add(bar);
  });
}
// Wick + oil: the throw itself, dotted in amber from Mara's raised
// hand down to the decoy flame burning ignored in the open — and the
// oil flask she paid for it with, gauge stripe half gone, at her feet.
function buildWickProof() {
  const from = new THREE.Vector3(-2.85, 3.55, -21.2);
  const to = new THREE.Vector3(-1.6, 1.35, -25.2);
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const p = from.clone().lerp(to, t);
    p.y += Math.sin(t * Math.PI) * 1.95;
    const dot = new THREE.Mesh(new THREE.SphereGeometry(.135, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffc46b, transparent: true, opacity: .95 }));
    dot.position.copy(p); scene.add(dot);
  }
  const flask = new THREE.Group(); flask.position.set(-5.35, 0, -18.6);
  cyl(.30, .36, .95, MAT.brass, 0, .48, 0, flask, 12);
  cyl(.10, .14, .30, MAT.iron, 0, 1.08, 0, flask, 8);
  const gauge = box(.10, .52, .05, MAT.glowAmber, 0, .42, -.34, flask);
  void gauge;
  const spill = proofDot(-5.0, .11, -18.2, .75, 0xff9d3e, .35);
  spill.scale.set(1, 1.5, 1);
  scene.add(flask);
}
// Salt: the tipped pouch at the end of the poured line, crystals
// scattered white, and her long toe-prints coming down the centre
// trail and stopping dead at the line — she is held, visibly.
function buildSaltProof() {
  const pouch = new THREE.Group(); pouch.position.set(2.25, .26, -22.9); pouch.scale.setScalar(1.35);
  pouch.rotation.z = 1.85; pouch.rotation.y = .5;
  const bag = new THREE.Mesh(new THREE.SphereGeometry(.42, 12, 10), MAT.sack);
  bag.scale.set(1, 1.25, 1); bag.castShadow = true; pouch.add(bag);
  cyl(.13, .20, .34, MAT.woodDark, 0, .58, 0, pouch, 8);
  scene.add(pouch);
  for (let i = 0; i < 22; i++) {
    const a = i * 2.39996, r = .25 + (i % 6) * .22;
    proofDot(2.0 + Math.cos(a) * r, .13, -23.3 + Math.sin(a) * r * .55,
      .09 + (i % 3) * .035, 0xffffff, .95);
  }
  for (let i = 0; i < 7; i++) {
    const toe = proofDot(.5 + (i % 2 ? .34 : -.34), .125, -24.6 - i * .95,
      .30, 0xf3ead2, .85 - i * .07);
    toe.scale.set(.62, 1.9, 1);
  }
}
// Habit ledger: her chalk tally board nailed to the doorway post —
// eight habits kept of forty, each a chalk stroke, the wick/bright/
// salt rows crossed as she learned them. A kept book, in the room.
function buildHabitLedger() {
  const tex = canvasTex(512, 640, (g, w, h) => {
    g.fillStyle = '#101a16'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c9973f'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#ffd98a'; g.textAlign = 'center';
    g.font = '900 54px Georgia,serif'; g.fillText('SHE KEEPS', w / 2, 92);
    g.font = '900 96px Georgia,serif'; g.fillStyle = '#fff3d6';
    g.fillText('8 / 40', w / 2, 200);
    g.font = '700 34px Arial'; g.fillStyle = '#bfe9d8';
    g.fillText('HABITS · CENTRE ×3', w / 2, 256);
    const rows = [['WICK ×2', 'IGNORED'], ['CENTRE ×3', 'SHE WAITS'],
      ['SALT ×1', 'HOLDS 2s'], ['RUN ×2', 'HEARS YOU']];
    rows.forEach((row, i) => {
      const y = 340 + i * 72;
      g.textAlign = 'left'; g.font = '900 38px Arial'; g.fillStyle = '#ffd98a';
      g.fillText(row[0], 48, y);
      g.textAlign = 'right'; g.font = '700 32px Arial'; g.fillStyle = '#ff9d7a';
      g.fillText(row[1], w - 48, y);
      g.strokeStyle = 'rgba(243,234,210,.75)'; g.lineWidth = 5;
      for (let s = 0; s < 3 + i; s++) {
        g.beginPath(); g.moveTo(52 + s * 26, y + 14); g.lineTo(64 + s * 26, y + 40); g.stroke();
      }
    });
  });
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  const board = new THREE.Group(); board.position.set(-6.05, 3.45, -22.4); board.scale.setScalar(1.34);
  board.rotation.y = .62; board.rotation.z = -.03;
  box(2.15, 2.75, .14, MAT.woodDark, 0, 0, -.08, board);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 2.55),
    new THREE.MeshBasicMaterial({ map: tex, color: 0xcbbfa5 }));
  board.add(face);
  cyl(.035, .035, 1.1, MAT.woodDark, -.7, 1.85, 0, board, 6);
  cyl(.035, .035, 1.1, MAT.woodDark, .7, 1.85, 0, board, 6);
  scene.add(board);
}
// Dry seals + dry bell: two seal lanterns lit on the doorway posts
// and the third still dark above her — 2 of 3, as places — and the
// brass dry bell on its rope at the right post, ready to ring her off.
function buildSealBellProof() {
  [[-1.15, true], [3.55, true]].forEach(([x]) => {
    const lan = makeLantern(1.35); lan.position.set(x, 4.55, -28.9); scene.add(lan);
    reflectionStreak(x, -26.6, 4.2, 0xffc46b, .30);
  });
  const dark = makeLantern(1.05); dark.position.set(1.2, 8.05, -29.05);
  dark.userData.glass.material = new THREE.MeshBasicMaterial({ color: 0x24333a, transparent: true, opacity: .9 });
  dark.userData.halo.visible = false; scene.add(dark);
  const bellG = new THREE.Group(); bellG.position.set(2.55, 6.35, -26.4); bellG.scale.setScalar(1.35);
  cyl(.035, .035, 2.6, MAT.woodDark, 0, -1.3, 0, bellG, 6);
  const bell = cyl(.20, .58, .85, new THREE.MeshBasicMaterial({ color: 0xd8a84e }), 0, -.55, 0, bellG, 16);
  void bell;
  const clap = new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), MAT.iron);
  clap.position.y = -1.05; bellG.add(clap);
  const ropeEnd = cyl(.05, .07, .5, MAT.sack, 0, -2.75, 0, bellG, 8);
  void ropeEnd;
  scene.add(bellG); bells.push(bellG);
}
// Hearing: Mara's wading throws widening ripple rings across the
// flood — every splash is a sound she has learned to hunt (run x2).
// Rings are real geometry at her boots, widest ring reaching her lane.
function buildNoiseProof() {
  [[.9,.85],[1.7,.65],[2.6,.48],[3.6,.34]].forEach(([r,op]) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r-.11, r, 40),
      new THREE.MeshBasicMaterial({ color: 0xbfe9d8, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI/2; ring.position.set(-4.3, .13, -20.4);
    ring.scale.set(1, .62, 1); scene.add(ring);
  });
  // Her long cold shadow reaching down the centre lane toward Mara:
  // she closes in 3.4s, drawn on the water between them.
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 7.5),
    new THREE.MeshBasicMaterial({ color: 0x01070a, transparent: true, opacity: .55, depthWrite: false }));
  shadow.rotation.x = -Math.PI/2; shadow.rotation.z = .38;
  shadow.position.set(-1.9, .115, -23.6); scene.add(shadow);
}
function buildSystemsProof() {
  buildNoiseProof();
  buildRouteProof();
  buildWickProof();
  buildSaltProof();
  buildHabitLedger();
  buildSealBellProof();
}
