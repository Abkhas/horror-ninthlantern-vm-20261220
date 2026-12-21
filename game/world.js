// SHE KNOWS YOUR ROUTE — world: flooded market arcade, stalls, arches,
// rain, reflective floodwater, three readable lanes, fork doors, dry door.
// The lanes are physical: amber ribbons in the flood show the routes she
// can learn, and white salt footprints mark the lane she already waits on.
'use strict';
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}
function stoneTexture() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#17302c'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const v = 18 + ((x * 37 + y * 61) % 26);
      g.fillStyle = `rgb(${v},${v + 26},${v + 22})`;
      g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
      g.fillStyle = 'rgba(255,220,150,.06)'; g.fillRect(x * 64 + 2, y * 64 + 2, 60, 7);
    }
    g.strokeStyle = 'rgba(0,0,0,.65)'; g.lineWidth = 3;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); }
  });
}
function awningTexture(c1, c2) {
  return canvasTex(128, 128, (g, w, h) => {
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? c1 : c2; g.fillRect(i * 16, 0, 16, h); }
    g.fillStyle = 'rgba(0,0,0,.28)'; for (let i = 0; i < 40; i++) g.fillRect((i * 53) % w, (i * 91) % h, 9, 22);
  });
}
function signTexture(text, sub, fg, bg) {
  const t = canvasTex(512, 160, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = fg; g.lineWidth = 7; g.strokeRect(9, 9, w - 18, h - 18);
    g.fillStyle = fg; g.textAlign = 'center'; g.font = '900 34px Georgia,serif';
    g.fillText(text, w / 2, 74);
    g.font = '700 22px Arial'; g.fillText(sub, w / 2, 122);
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
function box(w, h, d, mat, x, y, z, parent) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  (parent || scene).add(m); return m;
}
function cyl(rt, rb, h, mat, x, y, z, parent, seg) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 14), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  (parent || scene).add(m); return m;
}
const MAT = {};
function buildMaterials() {
  MAT.stone = new THREE.MeshStandardMaterial({ map: stoneTexture(), roughness: .55, metalness: .25 });
  MAT.stone.map.repeat.set(3, 60);
  MAT.wall = new THREE.MeshStandardMaterial({ color: 0x2e5a4e, roughness: .9 });
  MAT.wallDark = new THREE.MeshStandardMaterial({ color: 0x1a3d36, roughness: .95 });
  MAT.wood = new THREE.MeshStandardMaterial({ color: 0x5a3a1e, roughness: .85 });
  MAT.woodDark = new THREE.MeshStandardMaterial({ color: 0x33200f, roughness: .9 });
  MAT.brass = new THREE.MeshStandardMaterial({ color: 0xc9973f, roughness: .35, metalness: .85 });
  MAT.iron = new THREE.MeshStandardMaterial({ color: 0x2a3138, roughness: .5, metalness: .7 });
  MAT.glowAmber = new THREE.MeshBasicMaterial({ color: 0xffc46b });
  MAT.glowPale = new THREE.MeshBasicMaterial({ color: 0xfff0c8 });
  MAT.awnings = [
    new THREE.MeshStandardMaterial({ map: awningTexture('#7a2e22', '#d8c49a'), roughness: .9, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ map: awningTexture('#14524c', '#d8c49a'), roughness: .9, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ map: awningTexture('#27436e', '#c8b088'), roughness: .9, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ map: awningTexture('#5e2a52', '#d8c49a'), roughness: .9, side: THREE.DoubleSide }),
  ];
  MAT.crate = new THREE.MeshStandardMaterial({ color: 0x6e4c26, roughness: .9 });
  MAT.sack = new THREE.MeshStandardMaterial({ color: 0x9a8a68, roughness: 1 });
  MAT.jar = new THREE.MeshStandardMaterial({ color: 0x7a4a2e, roughness: .6 });
}
const hangingLanterns = [], splashRings = [], bells = [], decoyWicks = [];
let rainLines, rainPos, exitDoorGlow, forkBrightDoor, forkDarkDoor, ninthLanternMesh;
function makeLantern(scale) {
  const g = new THREE.Group();
  const cap = cyl(.16, .22, .12, MAT.iron, 0, .34, 0, g, 8);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(.19, .23, .52, 10),
    new THREE.MeshBasicMaterial({ color: 0xff9d2e, transparent: true, opacity: .95 }));
  glass.position.y = 0; g.add(glass);
  const core = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 8), MAT.glowPale);
  g.add(core);
  cyl(.22, .16, .1, MAT.iron, 0, -.32, 0, g, 8);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + .4;
    box(.035, .62, .035, MAT.iron, Math.cos(a) * .22, 0, Math.sin(a) * .22, g);
  }
  const halo = new THREE.Mesh(new THREE.SphereGeometry(.55, 14, 10),
    new THREE.MeshBasicMaterial({ color: 0xff9d2e, transparent: true, opacity: .10, depthWrite: false }));
  g.add(halo);
  g.scale.setScalar(scale || 1);
  g.userData.glass = glass; g.userData.halo = halo;
  return g;
}
function reflectionStreak(x, z, len, color, opacity) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.55, len),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, .035, z); scene.add(m); return m;
}
function buildArcade() {
  buildMaterials();
  // Flooded reflective floor: dark wet stone under a translucent water skin.
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(17, 190), MAT.stone);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -78); floor.receiveShadow = true; scene.add(floor);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(17, 190),
    new THREE.MeshStandardMaterial({ color: 0x0a3532, roughness: .08, metalness: .85, transparent: true, opacity: .45 }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, .045, -78); water.receiveShadow = true; scene.add(water);
  // Walls + vaulted ceiling ribs.
  box(1.2, 11, 190, MAT.wallDark, -8.6, 5.5, -78);
  box(1.2, 11, 190, MAT.wallDark, 8.6, 5.5, -78);
  const ceil = box(18.4, .6, 190, MAT.wallDark, 0, 10.6, -78); ceil.castShadow = false;
  // Arches every room, with room signs and a hanging bell.
  ROOMS.forEach((room, i) => {
    const z = room.z - 6.5;
    box(1.1, 9.4, 1.1, MAT.wall, -7.6, 4.7, z);
    box(1.1, 9.4, 1.1, MAT.wall, 7.6, 4.7, z);
    const lintel = box(16.4, 1.5, 1.1, MAT.wall, 0, 9.2, z);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 1.15),
      new THREE.MeshBasicMaterial({ map: signTexture('ROOM ' + (i + 1) + ' · ' + room.name, room.note.toUpperCase(), '#ffd98a', '#0a201c'), color: 0x6b6050 }));
    sign.position.set(-4.9, 8.9, z + .58); scene.add(sign);
    // Bell on a rope at the arch corner.
    const bellG = new THREE.Group(); bellG.position.set(i % 2 ? 6.4 : -6.4, 8.4, z);
    cyl(.03, .03, 1.4, MAT.woodDark, 0, -.7, 0, bellG, 6);
    const bell = cyl(.14, .42, .62, MAT.brass, 0, -1.65, 0, bellG, 14);
    const clap = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 8), MAT.iron);
    clap.position.y = -2.0; bellG.add(clap);
    scene.add(bellG); bells.push(bellG);
    void lintel; void bell;
  });
  // Market stalls both sides: counter, posts, striped awning, goods.
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? 1 : -1;
    const z = 8 - Math.floor(i / 2) * 13.5 - (side > 0 ? 5 : 0);
    const x = side * 7.05; if (z < -136) continue;
    const stall = new THREE.Group(); stall.position.set(x, 0, z); stall.rotation.y = side > 0 ? -0.06 : 0.06;
    box(3.4, 1.15, 5.2, MAT.wood, 0, .58, 0, stall);
    box(3.7, .16, 5.5, MAT.woodDark, 0, 1.22, 0, stall);
    [[-1.55, -2.45], [1.55, -2.45], [-1.55, 2.45], [1.55, 2.45]].forEach(p =>
      cyl(.07, .07, 3.6, MAT.woodDark, p[0], 1.8, p[1], stall, 8));
    const awn = box(2.6, .14, 5.0, MAT.awnings[i % 4], -side * .05, 4.95, 0, stall);
    awn.rotation.z = side * .08;
    // Goods: crates, sacks, jars, cloth bolts — half drowned.
    box(.9, .9, .9, MAT.crate, -0.9, 1.75, -1.5, stall);
    box(.75, .75, .75, MAT.crate, -0.85, 2.55, -1.45, stall);
    const sack = new THREE.Mesh(new THREE.SphereGeometry(.55, 10, 8), MAT.sack);
    sack.scale.y = .8; sack.position.set(.8, 1.65, .6); sack.castShadow = true; stall.add(sack);
    cyl(.3, .42, .95, MAT.jar, .7, 1.78, -1.1, stall, 10);
    cyl(.24, .34, .8, MAT.jar, 1.15, 1.7, 1.7, stall, 10);
    const bolt = cyl(.22, .22, 2.4, MAT.awnings[(i + 1) % 4], -.6, 1.55, 1.6, stall, 10);
    bolt.rotation.x = Math.PI / 2;
    // Barrels in the flood beside the stall.
    cyl(.46, .4, 1.15, MAT.wood, -side * 1.95, .5, 1.8, stall, 12);
    cyl(.4, .36, 1.0, MAT.woodDark, -side * 1.9, .42, -1.6, stall, 12);
    scene.add(stall);
  }
  // Hanging lanterns on chains down the centre, swinging.
  for (let i = 0; i < 15; i++) {
    const z = 1 - i * 11.5, x = (i % 2 ? 2.7 : -2.7);
    const pivot = new THREE.Group(); pivot.position.set(x, 10.3, z);
    cyl(.025, .025, 3.4, MAT.iron, 0, -1.7, 0, pivot, 6);
    const lan = makeLantern(1.25); lan.position.y = -3.75; pivot.add(lan);
    lan.userData.glass.material = new THREE.MeshBasicMaterial({ color: 0x6a4218, transparent: true, opacity: .55 });
    lan.userData.halo.visible = false;
    scene.add(pivot);
    hangingLanterns.push({ pivot, phase: i * 1.37 });
    reflectionStreak(x, z + 1.2, 5.5, 0xff9d2e, .07);
    if (i % 3 === 0) {
      const p = new THREE.PointLight(0xffa63e, 0.62, 18, 1.5);
      p.position.set(x, 6.4, z); scene.add(p);
    }
  }
  // The priced fork made physical: bright exit door left, dark hide-curtain right.
  const forkZ = -42.5;
  forkBrightDoor = new THREE.Group(); forkBrightDoor.position.set(-3.4, 0, forkZ);
  box(3.7, 6.4, .5, MAT.woodDark, 0, 3.2, 0, forkBrightDoor);
  exitDoorGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 5.6),
    new THREE.MeshBasicMaterial({ color: 0x9a6a34 }));
  exitDoorGlow.position.set(0, 2.95, .28);
  [-.95,0,.95].forEach(mx=>box(.14,5.6,.1,MAT.woodDark,mx,2.95,.34,forkBrightDoor));
  box(2.9,.16,.1,MAT.woodDark,0,4.6,.34,forkBrightDoor); forkBrightDoor.add(exitDoorGlow);
  const exitSign = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 1.34),
    new THREE.MeshBasicMaterial({ map: signTexture('EXIT →', 'BURN BRIGHT · −40 OIL', '#2a1602', '#ffd98a') }));
  exitSign.position.set(0, 7.05, .3); forkBrightDoor.add(exitSign);
  scene.add(forkBrightDoor); reflectionStreak(-3.4, forkZ + 3.4, 7, 0xffe9b0, .30);
  forkDarkDoor = new THREE.Group(); forkDarkDoor.position.set(3.6, 0, forkZ);
  box(3.7, 6.4, .5, MAT.wallDark, 0, 3.2, 0, forkDarkDoor);
  const curtain = box(2.9, 5.6, .18, new THREE.MeshStandardMaterial({ color: 0x101a2e, roughness: 1 }), 0, 2.55, .3, forkDarkDoor);
  curtain.position.y=2.95; curtain.castShadow = false;
  const hideSign = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 1.34),
    new THREE.MeshBasicMaterial({ map: signTexture('HIDE', 'DIM · +DARK · WATER RISES', '#bfe9d8', '#0a1420') }));
  hideSign.position.set(0, 7.05, .3); forkDarkDoor.add(hideSign);
  scene.add(forkDarkDoor);
  // Ninth lantern room: ring of eight lit stands + the dark ninth, centre.
  const roomZ = -158;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const x = Math.cos(a) * 4.6, z = roomZ + Math.sin(a) * 4.6;
    cyl(.09, .13, 2.1, MAT.iron, x, 1.05, z, scene, 8);
    const lan = makeLantern(1.35); lan.position.set(x, 2.55, z); scene.add(lan);
    reflectionStreak(x, z + 1, 3.6, 0xff9d2e, .22);
  }
  cyl(.16, .22, 2.9, MAT.brass, 0, 1.45, roomZ, scene, 10);
  ninthLanternMesh = makeLantern(2.45);
  ninthLanternMesh.position.set(0, 3.7, roomZ);
  ninthLanternMesh.userData.glass.material = new THREE.MeshBasicMaterial({ color: 0x24333a, transparent: true, opacity: .85 });
  ninthLanternMesh.userData.halo.visible = false;
  scene.add(ninthLanternMesh);
  const ninthSign = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 2.4),
    new THREE.MeshBasicMaterial({ map: signTexture('THE DRY DOOR', 'PRESS E · BEFORE SHE LEARNS YOU', '#ffd98a', '#0a201c') }));
  ninthSign.position.set(0, 8.3, roomZ - 5.5); scene.add(ninthSign);
  const roomLight = new THREE.PointLight(0xffa63e, 2.4, 34, 1.3);
  roomLight.position.set(0, 5.5, roomZ); scene.add(roomLight);
  // Escape door beyond the ninth lantern, dawn behind it.
  const dawn = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 7.6),
    new THREE.MeshBasicMaterial({ color: 0xffd9a0 }));
  [-1.7,0,1.7].forEach(mx=>box(.22,7.6,.18,MAT.woodDark,mx,3.8,roomZ-9.35));
  box(5.4,.24,.18,MAT.woodDark,0,5.6,roomZ-9.35);
  dawn.position.set(0, 3.8, roomZ - 9.6); scene.add(dawn);
  box(.5, 8.2, .6, MAT.woodDark, -3, 4.1, roomZ - 9.4);
  box(.5, 8.2, .6, MAT.woodDark, 3, 4.1, roomZ - 9.4);
  box(6.6, .6, .6, MAT.woodDark, 0, 8.2, roomZ - 9.4);
  reflectionStreak(0, roomZ - 6, 8, 0xffe3ae, .3);
  // Half-seen staging: a drowned stall post + hanging net stand between
  // the crossing and the centre lane, so she is read through/around
  // them — one eye and the reaching hand in the cone, the rest withheld.
  const post = box(1.55, 9.5, .9, MAT.woodDark, 4.9, 4.75, -26.4);
  post.rotation.y = .18;
  box(2.6, .35, .5, MAT.woodDark, 4.2, 8.6, -26.4).rotation.z = -.06;
  const veilNet = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 4.6, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x0a201c, wireframe: true, transparent: true, opacity: .5, side: THREE.DoubleSide }));
  veilNet.position.set(4.35, 5.4, -26.0); veilNet.rotation.y = .35;
  scene.add(veilNet);
  // v16: drowned shop doorway framing the centre lane — she waits
  // inside its dark mouth, half in cone light, half withheld.
  box(.55, 8.6, .8, MAT.woodDark, -1.15, 4.3, -29.6);
  box(.55, 8.6, .8, MAT.woodDark, 3.55, 4.3, -29.6);
  box(5.3, .65, .8, MAT.woodDark, 1.2, 8.55, -29.6);
  box(4.6, 8.2, .25, new THREE.MeshStandardMaterial({ color: 0x02090a, roughness: 1 }), 1.2, 4.1, -30.35);
  const doorSign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.0),
    new THREE.MeshBasicMaterial({ map: signTexture('CENTRE LANE', 'SHE WAITS HERE ×3', '#ffd98a', '#2a0d05'), color: 0xa89880 }));
  doorSign.position.set(1.2, 7.55, -29.15); scene.add(doorSign);
  // Lived-in shelf wall left foreground: jars, sacks, folded cloth.
  for (let r = 0; r < 3; r++) {
    box(3.6, .16, .8, MAT.wood, -6.9, 1.4 + r * 1.55, -24.5);
    for (let j = 0; j < 5; j++) {
      const jar = cyl(.20, .26, .62, j % 2 ? MAT.jar : MAT.sack, -8.25 + j * .68, 1.82 + r * 1.55, -24.5, scene, 10);
      jar.rotation.y = j * .7;
    }
  }
  buildCampaign();
  buildRouteRibbons();
  buildLearnedLedge();
  buildSeals(); buildForeground();
  buildRain(); buildSplashes();
}
// v27 campaign/meta proof as objects in the room, not a ledger panel:
// a nine-lantern tide arc over her doorway (tides 1-2 crossed amber,
// tide 3 burning red now, 4-9 cold glass she still waits in), four
// veil-masks of her forms on the left wall (three pale, the fourth
// dark with red eyes), and three brass dry-seal discs by the door
// (two lit). The campaign arc is architecture Mara wades under.
function buildCampaign() {
  const rope = box(8.2, .05, .05, MAT.iron, 0, 8.98, -28.7);
  rope.castShadow = false;
  for (let i = 0; i < 9; i++) {
    const x = -3.6 + i * .9;
    const y = 8.02 + .42 * (1 - Math.pow(x / 3.6, 2));
    cyl(.02, .02, 8.98 - y, MAT.iron, x, (8.98 + y) / 2 + .18, -28.7, scene, 5);
    const lan = makeLantern(i === 2 ? 1.55 : 1.12);
    lan.position.set(x, y, -28.7);
    if (i === 2) { // tide 3, now: she is learning in this one
      lan.userData.glass.material = new THREE.MeshBasicMaterial({ color: 0xff5a2a });
      lan.userData.halo.material = new THREE.MeshBasicMaterial({ color: 0xff5a2a, transparent: true, opacity: .20, depthWrite: false });
      const p = new THREE.PointLight(0xff6a3a, 3.2, 15, 1.5);
      p.position.set(x, y, -27.6); scene.add(p);
    } else if (i > 2) { // tides not yet waded: cold, unlit, waiting
      lan.userData.glass.material = new THREE.MeshBasicMaterial({ color: 0x35665e, transparent: true, opacity: .95 });
      lan.userData.halo.material = new THREE.MeshBasicMaterial({ color: 0x2a9d7a, transparent: true, opacity: .07, depthWrite: false });
    }
    scene.add(lan);
    reflectionStreak(x, -26.4, 3.4, i === 2 ? 0xff5a2a : 0xff9d2e, i < 3 ? .20 : .04);
  }
  // Her four forms as veil-masks hung on the left wall, growing darker.
  const maskCols = [0x9fb8a8, 0x7d9a8c, 0x5f7a6e, 0x24333a];
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group();
    const z = -20.6 - i * 2.05;
    g.position.set(-7.55, 6.15, z); g.rotation.y = .52;
    const face = new THREE.Mesh(new THREE.SphereGeometry(.52, 14, 12),
      new THREE.MeshStandardMaterial({ color: maskCols[i], roughness: .85 }));
    face.scale.set(.82, 1.28, .5); g.add(face);
    const veil = new THREE.Mesh(new THREE.ConeGeometry(.62, 1.7, 12, 1, true),
      new THREE.MeshStandardMaterial({ color: i === 3 ? 0x10181c : 0x2a3d38, roughness: 1, side: THREE.DoubleSide, transparent: true, opacity: .92 }));
    veil.position.y = -1.25; g.add(veil);
    [-.17, .17].forEach(ex => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(.075, 8, 8),
        new THREE.MeshBasicMaterial({ color: i === 3 ? 0xff3a1e : 0x0a1410 }));
      eye.position.set(ex, .12, .24); g.add(eye);
    });
    cyl(.025, .025, 1.1, MAT.iron, 0, 1.05, 0, g, 5);
    scene.add(g);
  }
  // Three dry-seal discs stacked by her doorway: two lit, one cold.
  for (let i = 0; i < 3; i++) {
    const y = 6.3 - i * 1.3;
    const disc = cyl(.56, .56, .12, MAT.brass, 3.95, y, -27.9, scene, 20);
    disc.rotation.x = Math.PI / 2;
    const core = new THREE.Mesh(new THREE.CircleGeometry(.36, 20),
      new THREE.MeshBasicMaterial({ color: i < 2 ? 0xffc46b : 0x1d3a3a }));
    core.position.set(3.95, y, -27.82); scene.add(core);
  }
}
function buildRouteRibbons() {
  // Three lanes she can learn, drawn in the flood itself: left rail,
  // open centre, right stalls. The centre ribbon burns red-amber and
  // carries her salt footprints — she already waits on that lane.
  const lanes = [
    { x: -4.6, color: 0x2a9d7a, opacity: .20 },
    { x: 0, color: 0xff5a2a, opacity: .26 },
    { x: 4.6, color: 0x37c48d, opacity: .24 },
  ];
  lanes.forEach(lane => {
    const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 150),
      new THREE.MeshBasicMaterial({ color: lane.color, transparent: true, opacity: lane.opacity, depthWrite: false }));
    ribbon.rotation.x = -Math.PI / 2;
    ribbon.position.set(lane.x, .075, -72);
    scene.add(ribbon);
    for (let i = 0; i < 22; i++) {
      const tick = new THREE.Mesh(new THREE.PlaneGeometry(2.3, .22),
        new THREE.MeshBasicMaterial({ color: lane.color, transparent: true, opacity: .5, depthWrite: false }));
      tick.rotation.x = -Math.PI / 2;
      tick.position.set(lane.x, .085, 2 - i * 6.8);
      scene.add(tick);
    }
  });
  // Hanging lane signs over the ribbons at the fork: the route choice
  // is signage in the arcade, not a HUD table — centre crossed, right open.
  [['LEFT ×1', 'SHE GLANCED HERE', '#bfe9d8', '#0a201c', -4.6],
   ['CENTRE ×3 ✗', 'SHE WAITS HERE', '#fff3d6', '#4a1206', 0],
   ['RIGHT ×0', 'UNSEEN — GO', '#04100f', '#ffd98a', 4.6]].forEach(([t, sub, fg, bg, x]) => {
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.15, 0.99),
      new THREE.MeshBasicMaterial({ map: signTexture(t, sub, fg, bg), color: 0x4c4438, side: THREE.DoubleSide }));
    sign.position.set(x === 4.6 ? 4.0 : x, x === 0 ? 7.7 : 6.3, -31); scene.add(sign);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 2.2, 5),
      new THREE.MeshBasicMaterial({ color: 0x2a1c10 }));
    rope.position.set(x === 4.6 ? 4.0 : x, (x === 0 ? 7.7 : 6.3) + 1.6, -31); scene.add(rope);
  });
  // Her salt footprints, alternating down the predicted centre lane.
  for (let i = 0; i < 16; i++) {
    const print = new THREE.Mesh(new THREE.CircleGeometry(.50, 12),
      new THREE.MeshBasicMaterial({ color: 0xf3ead2, transparent: true, opacity: .45, depthWrite: false }));
    print.rotation.x = -Math.PI / 2;
    print.scale.set(.72, 1.7, 1);
    print.position.set((i % 2 ? .55 : -.55), .095, -18 - i * 4.6);
    scene.add(print);
  }
  // Ambush corners salted in the flood: red X marks where the centre
  // lane narrows — she marked them, Mara can read them before she steps.
  [-24.5, -31, -38, -88, -95, -102].forEach(z => [-1.35, 1.35].forEach(x => {
    [Math.PI / 4, -Math.PI / 4].forEach(a => {
      const bar = new THREE.Mesh(new THREE.PlaneGeometry(1.15, .20),
        new THREE.MeshBasicMaterial({ color: 0xff3b1f, transparent: true, opacity: .55, depthWrite: false }));
      bar.rotation.x = -Math.PI / 2; bar.rotation.z = a;
      bar.position.set(x, .11, z); scene.add(bar);
    });
  }));
  // Her flank path in the flood: amber salt dots arc from the ignored
  // decoy wick toward where Mara threw it — she no longer goes to the
  // bait, she goes to the thrower. The mechanic, drawn in the water.
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const dot = new THREE.Mesh(new THREE.CircleGeometry(.27, 10),
      new THREE.MeshBasicMaterial({ color: 0xffb84d, transparent: true, opacity: .95, depthWrite: false }));
    dot.rotation.x = -Math.PI / 2;
    dot.position.set(-3.6 + t * 3.4, .13, -30.5 + Math.sin(t * Math.PI) * 2.4 + t * 1.6);
    scene.add(dot);
  }
  // Thrown decoy wicks still burning in the left lane — bait she has
  // already learned to ignore, left alight as proof of the trick.
  [[-3.4, -26.5], [-3.6, -95]].forEach(([x, z]) => {
    const g = new THREE.Group();
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(.42, .55, .22, 10),
      new THREE.MeshStandardMaterial({ color: 0x2a1c10, roughness: .8 }));
    dish.position.y = .16; g.add(dish);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(.30, 1.15, 10),
      new THREE.MeshBasicMaterial({ color: 0xffb84d, transparent: true, opacity: .95 }));
    flame.position.y = .85; g.add(flame);
    const core = new THREE.Mesh(new THREE.ConeGeometry(.15, .7, 8),
      new THREE.MeshBasicMaterial({ color: 0xfff3d6 }));
    core.position.y = .72; g.add(core);
    const light = new THREE.PointLight(0xff9d3e, 2.2, 12, 1.4);
    light.position.y = 1.1; g.add(light);
    g.position.set(x, 0, z); scene.add(g);
    decoyWicks.push({ flame, core, light, phase: Math.random() * 6 });
  });
}
function buildRain() {
  const N = 900; rainPos = new Float32Array(N * 6);
  for (let i = 0; i < N; i++) {
    const x = (Math.random() - .5) * 30, y = Math.random() * 16, z = 16 - Math.random() * 90;
    rainPos.set([x, y, z, x + .12, y - .55, z], i * 6);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  rainLines = new THREE.LineSegments(geo,
    new THREE.LineBasicMaterial({ color: 0x9fd8cc, transparent: true, opacity: .34 }));
  scene.add(rainLines);
}
function buildSplashes() {
  for (let i = 0; i < 26; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.32, .022, 6, 22),
      new THREE.MeshBasicMaterial({ color: 0xbfe9d8, transparent: true, opacity: .5, depthWrite: false }));
    ring.rotation.x = Math.PI / 2;
    ring.position.set((Math.random() - .5) * 13, .07, 10 - Math.random() * 80);
    ring.userData.phase = Math.random();
    scene.add(ring); splashRings.push(ring);
  }
}
function animateWorld(t, dt, focusZ) {
  hangingLanterns.forEach(h => {
    h.pivot.rotation.z = Math.sin(t * 1.15 + h.phase) * .13;
    h.pivot.rotation.x = Math.cos(t * .9 + h.phase) * .09;
  });
  bells.forEach((b, i) => { b.rotation.z = Math.sin(t * 1.7 + i * 2.1) * .07; });
  decoyWicks.forEach(w => {
    const f = .86 + Math.sin(t * 11 + w.phase) * .14 + Math.sin(t * 23 + w.phase) * .07;
    w.flame.scale.set(f, 1.15 - f * .22, f); w.core.scale.setScalar(f);
    w.light.intensity = 8 + Math.sin(t * 13 + w.phase) * 2.2;
  });
  splashRings.forEach(r => {
    const p = (t * .7 + r.userData.phase) % 1;
    r.scale.setScalar(.5 + p * 1.7);
    r.material.opacity = .5 * (1 - p);
    if (r.position.z > focusZ + 16) r.position.z -= 80;
    if (r.position.z < focusZ - 70) r.position.z += 80;
  });
  if (rainLines) {
    const arr = rainLines.geometry.attributes.position.array;
    for (let i = 0; i < arr.length; i += 6) {
      arr[i + 1] -= dt * 13; arr[i + 4] -= dt * 13;
      if (arr[i + 1] < 0) { const y = 13 + Math.random() * 4; arr[i + 1] = y; arr[i + 4] = y - .55; arr[i + 2] = focusZ + 14 - Math.random() * 80; arr[i + 5] = arr[i + 2]; }
    }
    rainLines.geometry.attributes.position.needsUpdate = true;
  }
  if (exitDoorGlow) exitDoorGlow.material.color.setHSL(.11, .85, .78 + Math.sin(t * 2.2) * .05);
}

// Two dry-seal lanterns mid-arcade (rooms 4 and 8); the ninth lantern at
// the dry door is the third seal. Unlit seals are cold glass on a stand
// with a priced sign, so the 2-of-3 pips on the HUD are places, not text.
const sealMeshes = [];
function buildSeals() {
  [{ z: -45.5, n: 1 }, { z: -97.5, n: 2 }].forEach(seal => {
    cyl(.16, .22, 2.9, MAT.brass, 5.6, 1.45, seal.z, scene, 10);
    const lan = makeLantern(2.0);
    lan.position.set(5.6, 3.6, seal.z);
    lan.userData.glass.material = new THREE.MeshBasicMaterial({ color: 0x24333a, transparent: true, opacity: .85 });
    lan.userData.halo.visible = false;
    scene.add(lan); sealMeshes.push(lan);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.44),
      new THREE.MeshBasicMaterial({ map: signTexture('DRY SEAL ' + seal.n + ' OF 3', 'PRESS E · −10 OIL · SHE WATCHES', '#ffd98a', '#0a201c') }));
    sign.position.set(5.6, 6.1, seal.z + .4); scene.add(sign);
    reflectionStreak(5.6, seal.z + 2.6, 5, 0x9fd8cc, .16);
  });
}
function lightSealMesh(i) {
  const lan = sealMeshes[i];
  if (!lan) return;
  lan.userData.glass.material = new THREE.MeshBasicMaterial({ color: 0xffc46b });
  lan.userData.halo.visible = true;
}
// Lived-in foreground: the market was abandoned mid-evening — crates,
// hanging nets, an overturned table, jars and a drowned chair crowd the
// bottom corners of the frame instead of empty street.
function buildForeground() {
  const spots = [
    { x: -6.2, z: -13 }, { x: 6.4, z: -16 }, { x: -6.5, z: -34 },
    { x: 6.2, z: -58 }, { x: -6.3, z: -82 }, { x: 6.5, z: -112 },
  ];
  spots.forEach((sp, i) => {
    const g = new THREE.Group(); g.position.set(sp.x, 0, sp.z);
    g.rotation.y = (i % 3 - 1) * .35;
    box(1.15, 1.15, 1.15, MAT.crate, 0, .55, 0, g);
    box(.9, .9, .9, MAT.crate, .25, 1.55, -.15, g);
    const sack = new THREE.Mesh(new THREE.SphereGeometry(.62, 10, 8), MAT.sack);
    sack.scale.y = .75; sack.position.set(-.95, .42, .5); sack.castShadow = true; g.add(sack);
    cyl(.34, .46, 1.1, MAT.jar, 1.0, .55, .55, g, 10);
    cyl(.26, .36, .85, MAT.jar, 1.45, .42, -.2, g, 10);
    // Overturned table, legs in the air.
    const table = new THREE.Group(); table.position.set(-.4, .1, -1.7); table.rotation.z = Math.PI;
    box(1.9, .12, 1.1, MAT.wood, 0, .75, 0, table);
    [[-.8, -.42], [.8, -.42], [-.8, .42], [.8, .42]].forEach(l =>
      cyl(.05, .05, .75, MAT.woodDark, l[0], .38, l[1], table, 6));
    g.add(table);
    // Hanging fishing net between two posts, sagging into the flood.
    cyl(.05, .05, 3.4, MAT.woodDark, -1.3, 1.7, 1.5, g, 6);
    cyl(.05, .05, 3.4, MAT.woodDark, 1.3, 1.7, 1.5, g, 6);
    const net = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.2, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0x9fd8cc, wireframe: true, transparent: true, opacity: .34, side: THREE.DoubleSide }));
    const pos = net.geometry.attributes.position;
    for (let v = 0; v < pos.count; v++) {
      const x = pos.getX(v);
      pos.setY(v, pos.getY(v) - (1 - Math.pow(x / 1.3, 2)) * .38);
    }
    net.position.set(0, 1.95, 1.5); g.add(net);
    scene.add(g);
  });
}

// v28 learned ledge: the route she learned is a physical place — a
// salt-crusted stone ledge across the centre lane at her doorway,
// three chalk route tallies cut into its face, her white footprints
// worn into the flood leading to it. No panel: Mara reads the floor.
function buildLearnedLedge() {
  const slab = box(3.6, .55, 1.5, MAT.stone || MAT.wood, 0, .28, -25.9);
  slab.castShadow = false;
  const crust = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.5),
    new THREE.MeshBasicMaterial({ color: 0xf3ead2, transparent: true, opacity: .8, depthWrite: false }));
  crust.rotation.x = -Math.PI / 2; crust.position.set(0, .57, -25.9); scene.add(crust);
  // Three red chalk tallies on the ledge face: centre taken thrice.
  [-1.0, 0, 1.0].forEach(x => {
    const tally = new THREE.Mesh(new THREE.PlaneGeometry(.3, 1.3),
      new THREE.MeshBasicMaterial({ color: 0xff3b1f, transparent: true, opacity: .9, depthWrite: false }));
    tally.rotation.x = -.5; tally.position.set(x, .62, -25.05); scene.add(tally);
  });
  // Chalk route line in the flood, Mara's own repeated path to the ledge.
  for (let i = 0; i < 7; i++) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(.34, 1.15),
      new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: .55, depthWrite: false }));
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(Math.sin(i * 1.1) * .5, .12, -17.5 - i * 1.25); scene.add(dash);
  }
}
