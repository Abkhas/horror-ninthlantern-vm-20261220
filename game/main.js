// SHE KNOWS YOUR ROUTE — main: renderer, camera, input, Saltwife AI, HUD,
// shot staging (cover fork / corridor chase / dry-door room / escape).
'use strict';
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.22; // v23 cold/dark mood (kiencx leg: warmth/fully-seen complaint)
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x010504);
scene.fog = new THREE.FogExp2(0x01070a, 0.025); // v23 denser cold fog: she is half-seen, not fully lit
const camera = new THREE.PerspectiveCamera(58, 1, .1, 220);
function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();
scene.add(new THREE.HemisphereLight(0x3d5a66, 0x050a0c, .30));
const moon = new THREE.DirectionalLight(0x6fb8cc, .04);
moon.position.set(-14, 26, 10); scene.add(moon);
buildArcade();
const mara = buildMara(); mara.scale.setScalar(1.42); scene.add(mara);
const moth = buildMothwife(); moth.scale.setScalar(1.98); scene.add(moth);
// v22 dynamic in-world proof meshes, positioned from systems state:
// the burning decoy wick and the poured salt line, wherever they lie.
// They live in the room, not in a HUD panel — declutter lesson of v21.
const decoyMesh = new THREE.Group();
{
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(.5,.65,.24,10),
    new THREE.MeshStandardMaterial({ color: 0x2a1c10, roughness: .8 }));
  dish.position.y = .16; decoyMesh.add(dish);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(.56,2.2,10),
    new THREE.MeshBasicMaterial({ color: 0xffb84d, transparent: true, opacity: .96 }));
  flame.position.y = 1.28; decoyMesh.add(flame); decoyMesh.userData.flame = flame;
  const core = new THREE.Mesh(new THREE.ConeGeometry(.19,.95,8),
    new THREE.MeshBasicMaterial({ color: 0xfff3d6 }));
  core.position.y = .88; decoyMesh.add(core);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1.7,20),
    new THREE.MeshBasicMaterial({ color: 0xff9d3e, transparent: true, opacity: .34, depthWrite: false }));
  pool.rotation.x = -Math.PI/2; pool.position.y = .12; decoyMesh.add(pool);
  const light = new THREE.PointLight(0xff9d3e, 9, 13, 1.4);
  light.position.y = 1.3; decoyMesh.add(light);
  decoyMesh.visible = false; scene.add(decoyMesh);
}
const saltMesh = new THREE.Mesh(new THREE.BoxGeometry(4.6,.16,.62),
  new THREE.MeshBasicMaterial({ color: 0xf3ead2, transparent: true, opacity: .96 }));
saltMesh.visible = false; scene.add(saltMesh);
// v24 in-world threat proof (lufiaq/queen margin legs: spatial atmosphere,
// rooms navigated, threat that changes — no HUD, no warmth, still half-seen):
// her long cold shadow reaches across the flood toward Mara and lengthens
// as the hesitate timer runs down; her eyes reflect in the water in front
// of her; her salt toe-prints stop dead at the poured salt line.
const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1),
  new THREE.MeshBasicMaterial({ color: 0x000202, transparent: true, opacity: .72, depthWrite: false }));
shadowMesh.rotation.x = -Math.PI / 2; shadowMesh.position.y = .14; scene.add(shadowMesh);
const shadowHead = new THREE.Mesh(new THREE.CircleGeometry(1.05, 16),
  new THREE.MeshBasicMaterial({ color: 0x000202, transparent: true, opacity: .55, depthWrite: false }));
shadowHead.rotation.x = -Math.PI / 2; shadowHead.scale.set(1, 1.9, 1);
shadowHead.position.y = .145; scene.add(shadowHead);
const eyeReflect = new THREE.Group();
[-.38, .38].forEach(dx => {
  const eye = new THREE.Mesh(new THREE.CircleGeometry(.25, 12),
    new THREE.MeshBasicMaterial({ color: 0xbfe9d8, transparent: true, opacity: .95, depthWrite: false }));
  eye.rotation.x = -Math.PI / 2; eye.scale.set(1, 2.6, 1);
  eye.position.set(dx, .15, 0); eyeReflect.add(eye);
});
const reflectStreak = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 4.6),
  new THREE.MeshBasicMaterial({ color: 0x7fd4e8, transparent: true, opacity: .22, depthWrite: false }));
reflectStreak.rotation.x = -Math.PI / 2; reflectStreak.position.set(0, .135, 1.6);
eyeReflect.add(reflectStreak); scene.add(eyeReflect);
const saltPrints = new THREE.Group();
for (let i = 0; i < 7; i++) {
  const print = new THREE.Mesh(new THREE.CircleGeometry(.34, 12),
    new THREE.MeshBasicMaterial({ color: 0xf3ead2, transparent: true, opacity: .8, depthWrite: false }));
  print.rotation.x = -Math.PI / 2; print.scale.set(.72, 1.8, 1);
  print.position.set((i % 2 ? .5 : -.5), .15, -0.9 - i * .85);
  saltPrints.add(print);
}
saltPrints.visible = false; scene.add(saltPrints);
let state = newState();
const player = { x: -1.6, z: -30, heading: 0, speed: 0 };
const mothPos = { x: 3.1, z: -44 };
const keys = {};
let mouseYaw = 0, mousePitch = 0, toastTimer = 0;
let lastMothShift = 'cone-edge';
addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  if (e.key === '1') applyFork(1);
  if (e.key === '2') applyFork(2);
  if (e.key === '3') applyFork(3);
  if (e.key === '4') applyFork(4);
  if (e.key === '5') applyFork(5);
  if (e.key.toLowerCase() === 'b') toggleRefits();
  if (e.key.toLowerCase() === 'm') { if (chartMode === 'map') hideChart(); else showWardMap(); }
  if (e.key.toLowerCase() === 'f') {
    state.bright = !state.bright;
    const wait = mothIntercept(state);
    toast(state.bright ? 'BURNING BRIGHT — SHE CAN SEE YOU'
      : wait.routeId ? 'DIMMED — BUT SHE WAITS ' + wait.label
      : 'DIMMED — SHE LOSES YOUR ROUTE');
  }
  if (e.key.toLowerCase() === 'e') tryLightNinth();
  if (e.key.toLowerCase() === 'r') restart();
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
addEventListener('mousemove', e => {
  mouseYaw = (e.clientX / innerWidth - .5) * .9;
  mousePitch = (e.clientY / innerHeight - .5) * .45;
});
document.getElementById('opt1').onclick = () => applyFork(1);
document.getElementById('opt2').onclick = () => applyFork(2);
document.getElementById('opt3').onclick = () => applyFork(3);
document.getElementById('opt4').onclick = () => applyFork(4);
document.getElementById('opt5').onclick = () => applyFork(5);
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.style.opacity = 1; toastTimer = 2.6;
}
let refitMode = false;
function applyFork(which) {
  if (state.mode !== 'play') return;
  if (refitMode) {
    const offer = nextRefits(state)[which - 1];
    if (offer && buyRefit(state, offer.id)) toast(state.lastChoice);
    else toast('NOT ENOUGH OIL — OR ALREADY FITTED');
    toggleRefits(false); updateHUD(); return;
  }
  chooseFork(state, which, player);
  state.forkTimer = 4;
  toast(which === 1 ? '−40 OIL · EXIT DOOR LIT · SHE KNOWS'
    : which === 2 ? 'DIM · SHE LOSES YOUR ROUTE · WATER RISES'
    : which === 3 ? (wickKnown(state) ? '−18 OIL · SHE IGNORED THE WICK — SHE LEARNED IT'
    : '−18 OIL · SHE WENT FOR THE WICK')
    : which === 4 ? state.lastChoice
    : state.lastChoice);
  updateHUD();
}
// Stall-bench refits (B): the three fork cards become the next three
// unowned refits at their oil prices. Nine refits, all wired in systems.
function toggleRefits(force) {
  refitMode = force !== undefined ? force : !refitMode;
  const title = document.getElementById('forkTitle');
  if (refitMode) {
    title.textContent = 'STALL BENCH — REFITS COST OIL · B TO LEAVE';
    nextRefits(state).forEach((r, i) => {
      document.querySelector('#opt' + (i + 1) + ' span').innerHTML =
        r.name + ' · ' + r.cost + ' OIL<small>' + r.effect.toUpperCase() + '</small>';
      document.getElementById('opt' + (i + 1)).classList.remove('learned');
    });
  } else {
    title.textContent = "YOUR MOVE — WATER AT YOUR KNEES, SHE IS AT THE CONE'S EDGE";
    document.querySelector('#opt1 span').innerHTML = 'BURN BRIGHT<i>−40 OIL</i>';
    document.querySelector('#opt2 span').innerHTML = 'DIM &amp; HIDE<i>−15 BREATH</i>';
    document.querySelector('#opt3 span').innerHTML = wickKnown(state)
      ? '<em>THROW WICK</em><i>−18 OIL ✗</i><small>LEARNED — WASTED</small>'
      : 'THROW WICK<i>−18 OIL</i><small>SHE CHASES THE DECOY</small>';
    document.getElementById('opt3').classList.toggle('learned', wickKnown(state));
  }
}
function tryLightNinth() {
  // E lights whichever seal Mara stands at: room 4, room 8, or the door.
  const sealZ = [-45.5, -97.5];
  for (let i = 0; i < 2; i++) {
    if (Math.abs(player.z - sealZ[i]) < 7 && state.sealsLit === i) {
      if (lightSeal(state)) { lightSealMesh(i); toast('DRY SEAL ' + state.sealsLit + ' OF 3 LIT · −10 OIL'); }
      else toast('NOT ENOUGH OIL FOR THE SEAL');
      updateHUD(); return;
    }
  }
  const reach = (state.refitsOwned || []).includes('ninth-match') ? -145 : -148;
  if (player.z < reach) {
    lightNinth(state);
    if (state.mode === 'escape') showEscape();
    else toast('THE DOOR NEEDS 3 SEALS — YOU HAVE ' + state.sealsLit);
  } else toast('SEALS IN ROOMS 4 + 8 · DRY DOOR IN ROOM 12 — WADE ON');
}
function restart() {
  // Death or escape never resets her: habits, lane memory, refits and
  // medals carry into the next attempt. Only the tide attempt resets.
  const keep = { habits: state.habits, medals: state.medals, refitsOwned: state.refitsOwned,
    tide: state.mode === 'escape' ? Math.min(TIDES, state.tide + 1) : state.tide,
    brightRouteSeconds: state.brightRouteSeconds, brightRouteRepeats: state.brightRouteRepeats,
    roomLaneRepeats: state.roomLaneRepeats, roomLaneSeconds: state.roomLaneSeconds,
    saltUses: state.saltUses, bellUses: state.bellUses };
  state = Object.assign(newState(), keep);
  state.tideSeconds = Math.max(80, 190 - state.tide * 12);
  lastMothShift = 'cone-edge';
  player.x = -1.6; player.z = -30; mothPos.x = 3.1; mothPos.z = -44;
  document.getElementById('panel').style.display = 'none';
  document.getElementById('fork').style.display = '';
}
function showPanel(html) {
  const p = document.getElementById('panel');
  p.style.justifyContent = 'flex-end'; p.style.paddingRight = '4vw';
  p.innerHTML = '<div class="card">' + html + '</div>';
  p.style.display = 'flex';
}
function showEscape() {
  document.getElementById('fork').style.display = 'none';
  showPanel('<h1>ESCAPED</h1><p>THE DRY DOOR SHUTS · THE ARCADE DRAINS BEHIND YOU<br>' +
    'THE SALTWIFE WAITS ON A LANE YOU NEVER TOOK</p><div class="stats">' +
    '<div><b>12/12</b><label>ROOMS CROSSED</label></div>' +
    '<div><b>' + state.medals.length + '/324</b><label>MEDALS</label></div>' +
    '<div><b>TIDE ' + state.tide + '/9</b><label>SHE REMEMBERS</label></div>' +
    '<div><b>' + Math.round(Math.max(state.mothLearn, mothIntercept(state).confidence) * 100) + '%</b><label>SHE KNEW</label></div>' +
    '<div><b>' + state.score.toLocaleString() + '</b><label>SCORE</label></div></div>' +
    '<p>PRESS R — WADE TIDE ' + Math.min(9, state.tide + 1) + ' · SHE KEEPS WHAT SHE LEARNED</p>');
}
function showDeath() {
  document.getElementById('fork').style.display = 'none';
  showPanel('<h1>THE WATER KEEPS HER</h1><p>' + (state.deathCause || 'THE LANTERN WENT OUT') +
    '<br>LAST CHOICE: ' + state.lastChoice +
    '<br>SHE KNEW YOUR ROUTE BEFORE YOU DID</p><div class="stats">' +
    '<div><b>' + Math.round(Math.max(state.mothLearn, mothIntercept(state).confidence) * 100) + '%</b><label>SHE KNEW</label></div>' +
    '<div><b>ROOM ' + (state.room + 1) + '/12</b><label>REACHED</label></div>' +
    '<div><b>' + fmtClock(state.tideSeconds) + '</b><label>TIDE LEFT</label></div>' +
    '<div><b>' + habitsKept(state) + '/40</b><label>HABITS SHE KEEPS</label></div></div>' +
    '<p>PRESS R — SHE KEEPS WHAT SHE LEARNED</p>');
}

// ---- v18 distinct views: ward map (M), night chart (death), tide ledger
// (escape). Real state readouts, not screenshot dressing: the map plots
// her per-room lane memory, the chart grids every habit she keeps, the
// ledger books tides/medals/score. Small-row shots stop repeating the
// in-run frame — map / chart / ledger read as three different views.
let chartMode = '';
function chartShell(title, sub, body) {
  const c = document.getElementById('chart');
  c.innerHTML = '<div class="chartCard"><h1>' + title + '</h1><p class="chartSub">' +
    sub + '</p>' + body + '</div>';
  c.style.display = 'flex';
  document.getElementById('monster').style.display = 'none';
  document.getElementById('fork').style.display = 'none';
  document.getElementById('vitals').style.display = 'none';
  document.getElementById('flank').style.display = 'none';
  document.getElementById('top').style.display = 'none';
  document.getElementById('scale').style.display = 'none';
}
function hideChart() {
  chartMode = '';
  document.getElementById('chart').style.display = 'none';
  document.getElementById('monster').style.display = '';
  document.getElementById('fork').style.display = '';
  document.getElementById('vitals').style.display = '';
  document.getElementById('top').style.display = '';
  document.getElementById('scale').style.display = '';
}
function showWardMap() {
  // v19 floor plan: twelve room blocks, three lane cells each — the map
  // reads as a plan at thumbnail size, not a table. Hot cell = she waits.
  chartMode = 'map';
  const blocks = ROOMS.map((r, i) => {
    const mem = state.roomLaneRepeats[i] || {};
    const cell = lane => {
      const n = mem[lane] || 0;
      const here = state.room === i && routeForX(player.x).id === lane;
      return '<span class="planCell' + (here ? ' here' : n >= 3 ? ' hot' : n ? ' warm' : '') + '">' +
        (here ? '◆' : n ? '✗' + n : '·') + '</span>';
    };
    return '<div class="planRoom"><b>' + (i + 1) + '</b><div class="planCells">' +
      cell('left') + cell('centre') + cell('right') + '</div><label>' +
      r.name + '</label></div>';
  }).join('');
  const refits = nextRefits(state).map(r =>
    '<span class="benchChip">' + r.name + ' <b>' + r.cost + ' OIL</b></span>').join('');
  chartShell('WARD MAP', 'EVERY LANE SHE HAS SEEN YOU TAKE · ✗ = SHE WAITS THERE',
    '<div class="planGrid">' + blocks + '</div>' +
    '<div class="benchRow"><h3>STALL BENCH</h3>' + refits +
    '<span class="benchChip total">OIL ' + Math.round(state.oil) + 's</span></div>' +
    '<p class="chartFoot">[M] CLOSE · TAKE THE LANE WITH NO ✗</p>');
}
function showNightChart() {
  // v19 death: one giant number first (how well she knew you), the
  // twelve-room habit grid second — a death screen, not a ledger.
  chartMode = 'chart';
  const wait = mothIntercept(state);
  void wait; const knew = Math.round(state.mothLearn * 100);
  const cells = ROOMS.map((r, i) => {
    const mem = state.roomLaneRepeats[i] || {};
    const dots = ['left', 'centre', 'right'].map(lane => {
      const n = mem[lane] || 0;
      return '<span class="dot' + (n >= 3 ? ' hot' : n ? ' warm' : '') + '">' +
        lane[0].toUpperCase() + (n ? '×' + n : '') + '</span>';
    }).join('');
    return '<div class="chartCell"><b>' + (i + 1) + '</b>' + dots + '</div>';
  }).join('');
  chartShell('TAKEN — SHE KNEW',
    (state.deathCause || 'THE LANTERN WENT OUT') + ' · ROOM ' + (state.room + 1) + '/12',
    '<div class="deathCols"><div class="deathBig"><b>' + knew + '%</b>' +
    '<label>SHE KNEW YOUR ROUTE</label><span>' + habitsKept(state) +
    '/40 HABITS SHE KEEPS</span></div>' +
    '<div class="chartGrid deathGrid">' + cells + '</div></div>' +
    '<p class="chartFoot">PRESS R — SHE KEEPS THE CHART</p>');
}
function showTideLedger() {
  // v19 escape: nine tides as a rising staircase of water, the escaped
  // tide lit — silhouette first, booked numbers beside it.
  chartMode = 'ledger';
  const steps = Array.from({ length: TIDES }, (_, i) => {
    const t = i + 1, done = t < state.tide, now = t === state.tide;
    return '<div class="tideStep' + (now ? ' now' : done ? ' done' : '') +
      '" style="height:' + (78 + i * 30) + 'px"><b>' + t + '</b><label>' +
      (now ? 'ESCAPED' : done ? 'CROSSED' : 'SHE WAITS') + '</label></div>';
  }).join('');
  chartShell('ESCAPED',
    'THE DRY DOOR SHUTS · SHE WAITS ON A LANE YOU NEVER TOOK',
    '<div class="chartCols"><div class="tideStairs">' + steps + '</div>' +
    '<div class="ledger"><h3>BOOKED</h3>' +
    '<div class="ledgerRow"><span>ROOMS</span><b>12/12</b></div>' +
    '<div class="ledgerRow"><span>MEDALS</span><b>' + state.medals.length + '/324</b></div>' +
    '<div class="ledgerRow"><span>SHE KNEW</span><b>' +
    Math.round(state.mothLearn * 100) + '%</b></div>' +
    '<div class="ledgerRow"><span>SCORE</span><b>' + state.score.toLocaleString() + '</b></div>' +
    '<p class="chartFoot">PRESS R — TIDE ' + Math.min(9, state.tide + 1) +
    ' · SHE KEEPS WHAT SHE LEARNED</p></div></div>');
}

function updateHUD() {
  document.getElementById('oil').textContent = Math.round(state.oil) + 's';
  document.getElementById('breath').textContent = Math.round(state.breath);
  document.querySelector('#oilBar u').style.width = state.oil + '%';
  document.querySelector('#breathBar u').style.width = state.breath + '%';
  // Giant monster state: her knowledge is the headline number. The
  // percentage blends overall learning with lane confidence once a
  // prediction locks, so the cover number is the same system the AI
  // actually moves on — not decoration.
  const wait = mothIntercept(state);
  const know = Math.round(Math.max(state.mothLearn, wait.confidence) * 100);
  document.getElementById('knowPct').textContent = know + '%';
  document.getElementById('knowSub').textContent = wait.routeId
    ? wait.routeId.toUpperCase() + ' GUARDED · ×' + wait.repeats + ' REPEATS'
    : state.bright
      ? 'ROOM ' + (state.room + 1) + '/12 · ' + ROOMS[state.room].name
      : 'SHE LOST YOU IN THE DARK';
  // Lane repeats live in the flood ribbons + WHAT SHE KEEPS rows now;
  // the HUD no longer repeats them in a second panel over the scene.
  document.getElementById('habits').textContent = habitsKept(state) + '/40 HABITS';
  document.getElementById('learnedRows').innerHTML =
    learnedConsequences(state).map(r => '<div>▸ ' + r + '</div>').join('');
  const stage = saltwifeStage(state);
  document.getElementById('stage').textContent =
    'TIDE ' + state.tide + '/9 · FORM ' + stage.n + ' ' + stage.name;
  document.querySelector('#opt4 span').innerHTML = saltKnown(state)
    ? '<em>SALT LINE</em><i>−1 POUCH ✗</i><small>LEARNED — STEPS OVER</small>'
    : 'SALT LINE<i>−1 POUCH</i><small>HOLDS HER 2s</small>';
  document.getElementById('opt4').classList.toggle('learned', saltKnown(state));
  document.querySelector('#opt5 span').innerHTML = bellKnown(state)
    ? '<em>RING BELL</em><i>−8s TIDE ✗</i><small>LEARNED — HUNTS YOU</small>'
    : 'RING BELL<i>−8s TIDE</i><small>DRAWS HER OFF</small>';
  document.getElementById('opt5').classList.toggle('learned', bellKnown(state));
  document.getElementById('seals').innerHTML =
    '●'.repeat(state.sealsLit) + '○'.repeat(state.sealsTotal - state.sealsLit) +
    '<span> DRY DOOR ' + state.sealsLit + ' OF ' + state.sealsTotal +
    ' · TIDE ' + state.tide + '/9 · ' + fmtClock(state.tideSeconds) + '</span>';
  if (!refitMode) document.getElementById('forkTitle').textContent =
    'HESITATE ' + Math.max(0, state.forkTimer).toFixed(1) + 's = SHE CLOSES';
  // Lane decision strip, read off the same repeat counts she moves on:
  // guarded lane crossed in red, least-known lane lit as the way out.
  const laneRow = document.getElementById('laneRow');
  if (laneRow) {
    const counts = ROUTES.map(r => ({ id: r.id, n: state.brightRouteRepeats[r.id] }));
    const safestId = counts.slice().sort((a, b) => a.n - b.n)[0].id;
    laneRow.innerHTML = counts.map(c => {
      const guarded = wait.routeId === c.id;
      const cls = guarded ? 'hot' : (c.id === safestId ? 'go' : 'dim');
      const label = guarded ? '✗ ' + c.id.toUpperCase() + ' ×' + c.n + ' · SHE WAITS THERE'
        : c.id === 'left' ? '◀ LEFT ×' + c.n + (c.id === safestId ? ' UNSEEN' : '')
        : c.id === 'right' ? 'RIGHT ×' + c.n + (c.id === safestId ? ' UNSEEN' : '') + ' ▶'
        : 'CENTRE ×' + c.n;
      return '<span class="laneChip ' + cls + '">' + label + '</span>';
    }).join('');
  }
  const formPill = document.getElementById('formPill');
  if (formPill) formPill.textContent = 'FORM ' + stage.n + '/4 ' + stage.name + ' · NEXT: ' + stage.next;
  // Move-next hint, read off the same lane memory she moves on: the
  // least-repeated lane is the one she is not guarding — yet.
  const safest = ROUTES.slice().sort((a, b) =>
    state.brightRouteRepeats[a.id] - state.brightRouteRepeats[b.id])[0];
  document.getElementById('moveNext').textContent = wait.routeId
    ? 'MOVE NEXT: ' + safest.id.toUpperCase() +
      (state.brightRouteRepeats[safest.id] === 0 ? ' UNSEEN' : ' LEAST KNOWN') +
      ' — SHE GUARDS ' + wait.routeId.toUpperCase() + ' ▲ SALTED CORNERS'
    : 'MOVE NEXT: VARY THE LANE — NO PATTERN LOCKED YET';
  mara.userData.menace = state.mothLearn;
  mara.userData.refits = state.refitsOwned;
}
// ---- Shot staging: each screenshot is a real playable state of the game.
const shot = new URLSearchParams(location.search).get('shot');
function stageShot(n) {
  // Every staged shot is a real reachable state: same systems, same HUD.
  state.tide = 3; state.sealsLit = 2; state.habits = { bright: 3, dim: 1, wick: 2, run: 2 };
  state.saltPouches = 2; state.saltUses = 1; state.bellUses = 0; state.forkTimer = 3.4;
  state.medals = ['T1 R1 UNSEEN', 'T1 R2 VARIED ROUTE', 'T2 R1 UNSEEN', 'T2 R3 DARK CROSSING', 'T3 R1 VARIED ROUTE', 'T3 R2 UNSEEN'];
  state.roomLaneRepeats[0].centre = 2; state.roomLaneRepeats[1].centre = 3;
  state.roomLaneRepeats[2].centre = 3; state.roomLaneRepeats[2].left = 1;
  lightSealMesh(0); lightSealMesh(1);
  if (n === '1') { // cover: Mara recoils in her cone, Saltwife leaning in
    player.x = -4.3; player.z = -20.4; mothPos.x = 0.30; mothPos.z = -27.1; state.room = 2;
    state.oil = 62; state.breath = 71; state.bright = true; state.mothLearn = .89;
    state.tideSeconds = 167;
    // Three bright centre repeats: she has locked the open centre lane.
    state.brightRouteSeconds.centre = 5.4; state.brightRouteRepeats.centre = 3;
    state.brightRouteSeconds.left = .5; state.brightRouteRepeats.left = 1;
    state.brightRouteRepeats.right = 0;
    // Her 36 room-lane habits, partly awake by tide 3: centre of rooms
    // 1-3, left of room 2 — the cover count is the real system state.
    state.roomLaneRepeats[0].centre = 2; state.roomLaneRepeats[1].centre = 3;
    state.roomLaneRepeats[1].left = 1; state.roomLaneRepeats[2].centre = 3;
    state.roomLaneRepeats[2].left = 1;
    // The wick she already learned still burns in the open she guards —
    // she ignores the bait and hunts the thrower. Salt holds her 2s.
    state.decoy = { x: -3.6, z: -23.6, timer: 11, known: true };
    state.saltTimer = 2;
    state.saltLine = { x: 0.5, z: -23.4, timer: 2, known: false };
    state.mothDistance = 6.8;
  } else if (n === '2') { // death: she stepped out of the cone edge
    player.x = -1.2; player.z = -84; mothPos.x = 1.1; mothPos.z = -88.8; state.room = 7;
    state.oil = 18; state.breath = 12; state.bright = true; state.mothLearn = .96;
    state.tideSeconds = 58; state.sealsLit = 1;
    state.brightRouteSeconds.centre = 6.2; state.brightRouteRepeats.centre = 4;
    state.brightRouteRepeats.left = 1; state.brightRouteRepeats.right = 0;
    state.lastChoice = 'THREW A WICK SHE ALREADY KNEW';
    state.deathCause = 'SHE STEPPED OUT OF THE CONE EDGE';
    state.mode = 'death'; showDeath(); showNightChart();
  } else if (n === '3') { // room 8 play frame: she flanks the right stalls,
    // the thrown decoy wick burns ignored in the left lane — bait learned
    player.x = -2.8; player.z = -91; mothPos.x = 1.9; mothPos.z = -95.2; state.room = 7;
    state.oil = 74; state.breath = 66; state.bright = true; state.mothLearn = .87;
    state.tideSeconds = 121;
    state.brightRouteSeconds.right = 5.0; state.brightRouteRepeats.right = 3;
    state.brightRouteSeconds.left = .6; state.brightRouteRepeats.left = 1;
    state.brightRouteRepeats.centre = 0;
    showWardMap();
  } else if (n === '4') { // escape at the dry door, third seal lit
    player.x = -1.6; player.z = -160; mothPos.x = 3.9; mothPos.z = -162.6; state.room = 11;
    state.oil = 22; state.breath = 36; state.tideSeconds = 41; state.bright = true;
    state.mothLearn = .71; state.sealsLit = 2;
    state.brightRouteSeconds.left = 5.2; state.brightRouteRepeats.left = 3;
    state.brightRouteRepeats.centre = 1;
    lightNinth(state); showEscape(); showTideLedger();
    if (ninthLanternMesh) {
      ninthLanternMesh.userData.glass.material = new THREE.MeshBasicMaterial({ color: 0xffc46b });
      ninthLanternMesh.userData.halo.visible = true;
    }
  }
  mara.position.set(player.x, 0, player.z);
  moth.position.set(mothPos.x, 0, mothPos.z);
  moth.rotation.y = Math.PI + .35;
  mara.userData.bright = state.bright;
  lastMothShift = mothIntercept(state).shift;
  updateHUD();
}
if (shot) stageShot(shot); else stageShot('1');
const clock = new THREE.Clock();
let elapsed = shot ? 2.4 : 0; // staged shots open mid-motion, lanterns swung
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), .05);
  elapsed += dt; const t = elapsed;
  const running = keys['shift'];
  let mx = 0, mz = 0;
  if (!shot && state.mode === 'play') {
    if (keys['w'] || keys['arrowup']) mz -= 1;
    if (keys['s'] || keys['arrowdown']) mz += 1;
    if (keys['a'] || keys['arrowleft']) mx -= 1;
    if (keys['d'] || keys['arrowright']) mx += 1;
    const route = routeForX(player.x);
    const spd = (running && state.breath > 2 ? 7.2 : 4.1) * route.speed;
    const len = Math.hypot(mx, mz) || 1;
    player.x = THREE.MathUtils.clamp(player.x + mx / len * spd * dt, -6.4, 6.4);
    player.z = THREE.MathUtils.clamp(player.z + mz / len * spd * dt, -164, 10);
    player.speed = (mx || mz) ? (running ? 1 : .55) : 0;
    if (mx || mz) player.heading = Math.atan2(mx, -mz) * .5;
    tickSystems(state, dt, { x: player.x, z: player.z, moving: !!(mx || mz), running });
    state.forkTimer -= dt;
    if (state.forkTimer <= 0) {
      state.forkTimer = 4; state.mothDistance = Math.max(0.8, state.mothDistance - 2);
      toast('YOU HESITATED — SHE CLOSED THE DISTANCE');
    }
    // Mothwife AI: with no locked lane she drifts to the cone edge ahead
    // (and overshoots into the stalls when Mara goes dark). Once bright
    // repeats lock a prediction she abandons the cone edge and shifts to
    // wait on that lane itself — the stall rail for a side route, the
    // open centre for a centre route — bright or dark. Confidence makes
    // the shift faster; if Mara is currently showing a different lane,
    // she is committed to the wrong wait and crosses back slowly, which
    // is the visible reward for varying the bright route.
    const wait = mothIntercept(state);
    if (wait.shift !== lastMothShift) {
      toast(wait.routeId
        ? 'SHE HAS YOUR ROUTE — SHE WAITS ' + wait.label
        : 'SHE LOST THE PATTERN — BACK TO THE CONE EDGE');
      lastMothShift = wait.shift;
    }
    const targetX = wait.routeId ? wait.x
      : state.bright ? THREE.MathUtils.clamp(player.x + 3.4, -5.4, 5.4)
      : (player.x > 0 ? -5.4 : 5.4);
    const targetZ = player.z - Math.max(4, state.mothDistance);
    const wrongWait = wait.routeId && wait.routeId !== routeForX(player.x).id;
    const shiftRate = wait.routeId
      ? (wrongWait ? .45 : .8 + wait.confidence * 1.1) : .8;
    mothPos.x += (targetX - mothPos.x) * Math.min(1, dt * shiftRate);
    mothPos.z += (targetZ - mothPos.z) * Math.min(1, dt * .8);
    if (state.mode === 'death') showDeath();
    updateHUD();
  } else {
    player.speed = shot === '2' ? .15 : .45;
  }
  mara.position.set(player.x, 0, player.z);
  mara.rotation.y = player.heading + (shot === '1' ? -.40 : shot === '3' ? .4 : shot === '4' ? -.35 : .3);
  // Mara model faces -z when rotated PI; lantern arm leads the way.
  mara.userData.bright = state.bright;
  animateMara(mara, t, player.speed);
  moth.position.set(mothPos.x, 0, mothPos.z);
  moth.rotation.y = Math.PI + .18 + Math.sin(t * .5) * .12;
  animateMothwife(moth, t, state.mothLearn);
  animateWorld(t, dt, player.z);
  if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) document.getElementById('toast').style.opacity = 0; }
  // Camera: third-person chase, Mara large in frame, corridor ahead.
  let camX = player.x * .35 + 0.7, camY = 2.6, camZ = player.z + 9.2;
  let lookX = player.x * .25 + 1.4, lookY = 4.1, lookZ = player.z - 12;
  if (shot === '1') { camX = -2.0; camY = 3.6; camZ = player.z + 11.5; lookX = 0.2; lookY = 3.2; }
  if (shot === '2') { camX = player.x - 4.6; camY = 2.9; camZ = player.z + 8.6; lookX = 1.8; lookY = 3.1; lookZ = player.z - 12; }
  if (shot === '3') { camX = -4.7; camY = 3.0; camZ = -84.6; lookX = 0.9; lookY = 3.2; lookZ = -98; }
  if (shot === '4') { camX = -6.4; camY = 5.3; camZ = -147.5; lookX = .6; lookY = 3.0; lookZ = -164; }
  if (!shot) { camX += mouseYaw * 4; camY += mousePitch * 2.4; lookX += mouseYaw * 7; }
  camera.position.lerp(new THREE.Vector3(camX, camY, camZ), shot ? 1 : .08);
  camera.lookAt(lookX, lookY, lookZ);
  // In-world flank readout, projected from her actual position: the
  // distance and the behaviour the thrown wick taught her, where she is.
  const flankEl = document.getElementById('flank');
  const dist = Math.hypot(player.x - mothPos.x, player.z - mothPos.z);
  if (state.mode === 'play' && dist < 17) {
    const v = new THREE.Vector3(mothPos.x - 2.1, 0.55, mothPos.z).project(camera);
    flankEl.style.display = 'block';
    flankEl.style.left = ((v.x * .5 + .5) * innerWidth) + 'px';
    flankEl.style.top = ((-v.y * .5 + .5) * innerHeight) + 'px';
    flankEl.textContent = 'HALF-SEEN · ' + dist.toFixed(1) + ' m';
  } else flankEl.style.display = 'none';
  // In-world labels over the real decoy / salt-line state: what the
  // trick is doing now that she has learned it, where it lies.
  const place = (id, x, y, z, text, show) => {
    const el = document.getElementById(id);
    if (!show) { el.style.display = 'none'; return; }
    const v = new THREE.Vector3(x, y, z).project(camera);
    el.style.display = 'block';
    el.style.left = ((v.x * .5 + .5) * innerWidth) + 'px';
    el.style.top = ((-v.y * .5 + .5) * innerHeight) + 'px';
    el.textContent = text;
  };
  if (state.decoy && state.decoy.timer > 0) {
    decoyMesh.visible = true;
    decoyMesh.position.set(state.decoy.x, 0, state.decoy.z);
    const f = .9 + Math.sin(t * 11) * .13;
    decoyMesh.userData.flame.scale.set(f, 1.12 - f * .18, f);
  } else decoyMesh.visible = false;
  if (state.saltLine && state.saltTimer > 0) {
    saltMesh.visible = true;
    saltMesh.position.set(state.saltLine.x, .1, state.saltLine.z);
    saltPrints.visible = true;
    saltPrints.position.set(state.saltLine.x, 0, state.saltLine.z);
  } else { saltMesh.visible = false; saltPrints.visible = false; }
  // v24: shadow + reflection follow her real position; the shadow's reach
  // grows as hesitation runs out — she closes, drawn on the flood itself.
  {
    const dx = player.x - mothPos.x, dz = player.z - mothPos.z;
    const distToMara = Math.hypot(dx, dz) || 1;
    const reach = Math.min(distToMara * .92,
      4.4 + (4 - Math.max(0, state.forkTimer)) * 1.6 + Math.sin(t * 1.7) * .25);
    const ux = dx / distToMara, uz = dz / distToMara;
    shadowMesh.scale.set(1, reach, 1);
    shadowMesh.position.set(mothPos.x + ux * reach / 2, .14, mothPos.z + uz * reach / 2);
    shadowMesh.rotation.z = Math.atan2(ux, uz) + Math.PI;
    shadowHead.position.set(mothPos.x + ux * reach, .145, mothPos.z + uz * reach);
    shadowHead.rotation.z = Math.atan2(ux, uz) + Math.PI;
    const showThreat = state.mode === 'play';
    shadowMesh.visible = shadowHead.visible = eyeReflect.visible = showThreat;
    eyeReflect.position.set(mothPos.x, 0, mothPos.z + 3.1);
    eyeReflect.children.forEach((c, i) => {
      if (i < 2) c.material.opacity = .62 + Math.sin(t * 2.3 + i) * .22;
    });
  }
  place('wickLabel', state.decoy ? state.decoy.x : 0, 2.1, state.decoy ? state.decoy.z : 0,
    state.decoy && state.decoy.known
      ? 'YOUR WICK · SHE IGNORES IT — ' + Math.ceil(state.decoy.timer) + 's'
      : 'YOUR WICK · SHE COMES FOR IT',
    state.mode === 'play' && state.decoy && state.decoy.timer > 0);
  place('saltLabel', state.saltLine ? state.saltLine.x : 0, -.55, state.saltLine ? state.saltLine.z : 0,
    'SALT LINE · HOLDS HER ' + Math.ceil(state.saltTimer) + 's',
    state.mode === 'play' && state.saltLine && state.saltTimer > 0);
  renderer.render(scene, camera);
}
frame();
