// THE NINTH LANTERN — main: renderer, camera, input, Mothwife AI, HUD,
// shot staging (cover fork / corridor chase / lantern room / escape).
'use strict';
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.5;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a2622);
scene.fog = new THREE.FogExp2(0x0a2e28, 0.0105);
const camera = new THREE.PerspectiveCamera(58, 1, .1, 220);
function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();
scene.add(new THREE.HemisphereLight(0x5a9a8a, 0x14241c, 1.5));
const moon = new THREE.DirectionalLight(0x8fd8c8, .95);
moon.position.set(-14, 26, 10); scene.add(moon);
buildArcade();
const mara = buildMara(); mara.scale.setScalar(1.28); scene.add(mara);
const moth = buildMothwife(); moth.scale.setScalar(1.3); scene.add(moth);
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
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.style.opacity = 1; toastTimer = 2.6;
}
function applyFork(which) {
  if (state.mode !== 'play') return;
  chooseFork(state, which);
  toast(which === 1 ? '−40 OIL · EXIT DOOR LIT · SHE KNOWS' : 'DIM · SHE LOSES YOUR ROUTE · WATER RISES');
}
function tryLightNinth() {
  if (player.z < -148) {
    lightNinth(state);
    if (state.mode === 'escape') showEscape();
  } else toast('THE 9TH LANTERN HANGS IN ROOM 7 — WADE ON');
}
function restart() {
  state = newState();
  lastMothShift = 'cone-edge';
  player.x = -1.6; player.z = -30; mothPos.x = 3.1; mothPos.z = -44;
  document.getElementById('panel').style.display = 'none';
  document.getElementById('fork').style.display = '';
}
function showPanel(html) {
  const p = document.getElementById('panel');
  p.innerHTML = '<div class="card">' + html + '</div>';
  p.style.display = 'flex';
}
function showEscape() {
  document.getElementById('fork').style.display = 'none';
  showPanel('<h1>ESCAPED</h1><p>THE NINTH LANTERN BURNS · THE ARCADE DRAINS BEHIND YOU<br>' +
    'THE MOTHWIFE FOLDS HER WINGS IN THE DAWN DOORWAY</p><div class="stats">' +
    '<div><b>9/9</b><label>LANTERNS LIT</label></div>' +
    '<div><b>' + Math.round(state.oil) + '</b><label>OIL LEFT</label></div>' +
    '<div><b>' + fmtClock(state.tideSeconds) + '</b><label>BEFORE BELL</label></div>' +
    '<div><b>' + state.score.toLocaleString() + '</b><label>SCORE</label></div></div>' +
    '<p>PRESS R — WADE THE NEXT TIDE</p>');
}
function showDeath() {
  document.getElementById('fork').style.display = 'none';
  showPanel('<h1>THE WATER KEEPS HER</h1><p>' + (state.deathCause || 'THE LANTERN WENT OUT') +
    '<br>8 LANTERNS STILL BURN UNDER THE FLOOD</p><div class="stats">' +
    '<div><b>' + state.lanternsLit + '/9</b><label>LANTERNS LIT</label></div>' +
    '<div><b>ROOM ' + (state.room + 1) + '</b><label>REACHED</label></div>' +
    '<div><b>' + fmtClock(state.tideSeconds) + '</b><label>LEFT ON BELL</label></div></div>' +
    '<p>PRESS R — CARRY THEM AGAIN</p>');
}
function updateHUD() {
  document.getElementById('oil').textContent = Math.round(state.oil);
  document.getElementById('breath').textContent = Math.round(state.breath);
  document.querySelector('#oilBar u').style.width = state.oil + '%';
  document.querySelector('#breathBar u').style.width = state.breath + '%';
  document.getElementById('bell').textContent = 'TIDE BELL ' + fmtClock(state.tideSeconds);
  document.getElementById('room').textContent =
    'ROOM ' + (state.room + 1) + ' OF 7 · ' + ROOMS[state.room].name;
  document.getElementById('route').textContent = 'ROUTE: ' + routeForX(player.x).name;
  // The threat line names her actual wait, not a bare percentage: once
  // bright repeats lock a lane she is on that rail (or in the open
  // centre), and the repeat count tells Mara exactly what taught her.
  const wait = mothIntercept(state);
  document.getElementById('threat').textContent = wait.routeId
    ? 'MOTHWIFE: ' + wait.label + ' · ' + wait.repeats + ' BRIGHT REPEATS · ' +
      Math.round(wait.confidence * 100) + '%'
    : state.bright
      ? 'MOTHWIFE: LEARNING YOUR ROUTE ' + Math.round(state.mothLearn * 100) + '%'
      : 'MOTHWIFE: LOST IN THE DARK';
  document.getElementById('lanterns').innerHTML =
    '●'.repeat(state.lanternsLit) + '<span>' +
    (state.lanternsLit >= 9 ? ' 9TH LIT' : ' ○ 9TH DARK') + '</span>';
  document.getElementById('lanterns').style.color = '#ffb84d';
}
// ---- Shot staging: each screenshot is a real playable state of the game.
const shot = new URLSearchParams(location.search).get('shot');
function stageShot(n) {
  if (n === '1') { // cover: priced fork, Mara foreground, Mothwife at cone edge
    player.x = -1.7; player.z = -30; mothPos.x = 2.4; mothPos.z = -37.4; state.room=1;
    state.oil = 62; state.breath = 71; state.bright = true; state.mothLearn = .45;
    // One bright centre run shown so far: watched, not yet predicted.
    state.brightRouteSeconds.centre = 1.4; state.brightRouteRepeats.centre = 1;
  } else if (n === '2') { // corridor chase: she is close, Mara running
    player.x = -.8; player.z = -84; mothPos.x = -3.7; mothPos.z = -91.5; state.room=3;
    state.oil = 38; state.breath = 44; state.bright = true; state.mothLearn = .78;
    // Three bright repeats down the left arcade: she has shifted onto
    // the left rail to wait, and Mara has just broken into the open.
    state.brightRouteSeconds.left = 5.2; state.brightRouteRepeats.left = 3;
    state.brightRouteSeconds.centre = .8; state.brightRouteRepeats.centre = 1;
    state.tideSeconds = 96;
    document.getElementById('forkTitle').textContent = 'SHE LEARNED YOUR ROUTE — RUN OR GO DARK';
    document.querySelector('#opt1 span').innerHTML = 'KEEP BURNING<small>SEE EVERY DOOR · −40 OIL · SHE CLOSES IN</small>';
    document.querySelector('#opt2 span').innerHTML = 'KILL THE LIGHT<small>+DARK · BREATH −15 · SHE OVERSHOOTS</small>';
  } else if (n === '3') { // lantern room: ring of 8 lit + dark 9th, refits
    player.x = -3.9; player.z = -150; mothPos.x = 4.3; mothPos.z = -159.5; state.room=6;
    state.oil = 47; state.breath = 58; state.bright = true; state.tideSeconds = 74;
    // Repeated bright runs through the right stalls put her on the
    // right rail by the ninth lantern; Mara approaches down the left.
    state.brightRouteSeconds.right = 5.0; state.brightRouteRepeats.right = 3;
    state.brightRouteSeconds.left = .6; state.brightRouteRepeats.left = 1;
    document.getElementById('forkTitle').textContent = 'ROOM 7 — REFIT BEFORE YOU LIGHT THE 9TH';
    document.querySelector('#opt1 span').innerHTML = 'WIDE WICK · 18 OIL<small>CONE +35% · SEE HER WINGS</small>';
    document.querySelector('#opt2 span').innerHTML = 'NINTH MATCH · 30 OIL<small>LIGHT THE 9TH FROM 3M FARTHER</small>';
  } else if (n === '4') { // escape screen at the dawn door
    player.x = -1.6; player.z = -160; mothPos.x = 4.6; mothPos.z = -164; state.room=6;
    state.oil = 22; state.breath = 36; state.tideSeconds = 41; state.bright = true;
    lightNinth(state); showEscape();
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
    player.speed = shot === '2' ? 1 : .45;
  }
  mara.position.set(player.x, 0, player.z);
  mara.rotation.y = player.heading + (shot === '3' ? .15 : shot === '4' ? -.35 : .3);
  // Mara model faces -z when rotated PI; lantern arm leads the way.
  mara.userData.bright = state.bright;
  animateMara(mara, t, player.speed);
  moth.position.set(mothPos.x, 0, mothPos.z);
  moth.rotation.y = Math.PI + .35 + Math.sin(t * .5) * .12;
  animateMothwife(moth, t, state.mothLearn);
  animateWorld(t, dt, player.z);
  if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) document.getElementById('toast').style.opacity = 0; }
  // Camera: third-person chase, Mara large in frame, corridor ahead.
  let camX = player.x * .72 - 2.3, camY = 3.7, camZ = player.z + 8.4;
  let lookX = player.x * .8 + .9, lookY = 2.2, lookZ = player.z - 14;
  if (shot === '2') { camX = player.x - 3.9; camY = 3.2; camZ = player.z + 7.8; lookX = 1.6; lookY = 2.6; lookZ = player.z - 13; }
  if (shot === '3') { camX = -6.1; camY = 4.5; camZ = -143.5; lookX = .5; lookY = 2.7; lookZ = -158.5; }
  if (shot === '4') { camX = -6.4; camY = 5.3; camZ = -147.5; lookX = .6; lookY = 3.0; lookZ = -164; }
  if (!shot) { camX += mouseYaw * 4; camY += mousePitch * 2.4; lookX += mouseYaw * 7; }
  camera.position.lerp(new THREE.Vector3(camX, camY, camZ), shot ? 1 : .08);
  camera.lookAt(lookX, lookY, lookZ);
  renderer.render(scene, camera);
}
frame();
