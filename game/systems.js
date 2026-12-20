// THE NINTH LANTERN — systems: oil, breath, lanterns, rooms, routes, refits.
// Mara Venn, night watchman of the flooded market arcade, carries eight lit
// lanterns on her frame. The ninth hangs dark in the last room. Light it
// before the tide bell and the arcade drains; fail, and the water — or the
// tall Mothwife who haunts the edge of every light cone — takes her.
'use strict';
const ROOMS = [
  { name: 'THE GATE STALLS', z: 0, note: 'canvas awnings, ankle water' },
  { name: 'SALT STALLS', z: -26, note: 'salt sacks swell and split' },
  { name: 'THE DROWNED CROSSING', z: -52, note: 'three routes fork here' },
  { name: 'BELL FOUNDRY', z: -78, note: 'small bells ring underwater' },
  { name: 'MOTH LOFT', z: -104, note: 'her wings brush the rafters' },
  { name: 'THE LONG ARCADE', z: -130, note: 'every lantern swings at once' },
  { name: 'NINTH LANTERN ROOM', z: -156, note: 'the dark lantern waits' },
];
const ROUTES = [
  { id: 'left', name: 'LEFT ARCADE', x: -4.6, speed: 0.92, oilRate: 0.7, cover: 'stalls break her line of sight' },
  { id: 'centre', name: 'FLOODED CENTRE', x: 0, speed: 1.0, oilRate: 1.0, cover: 'fast wading, nowhere to hide' },
  { id: 'right', name: 'RIGHT STALLS', x: 4.6, speed: 0.85, oilRate: 0.55, cover: 'dark, slow, she loses the scent' },
];
const REFITS = [
  { id: 'wide-wick', name: 'WIDE WICK', cost: 18, effect: 'cone +35% wider, oil burns faster' },
  { id: 'sealed-flask', name: 'SEALED FLASK', cost: 22, effect: '+30 oil, wading splashes less' },
  { id: 'moth-veil', name: 'MOTH VEIL', cost: 26, effect: 'she needs 2s longer to learn a route' },
  { id: 'bell-rope', name: 'BELL ROPE', cost: 14, effect: 'ring to freeze her for 4s, once a room' },
  { id: 'dry-boots', name: 'DRY BOOTS', cost: 16, effect: 'breath drains half as fast running' },
  { id: 'ninth-match', name: 'NINTH MATCH', cost: 30, effect: 'light the 9th from 3m farther away' },
];
const FORKS = [
  { room: 2, bright: 'BURN BRIGHT — see the exit door, −40 oil, she sees you', dim: 'DIM & HIDE — +dark, she loses your route, water rises' },
  { room: 4, bright: 'BURN BRIGHT — read the bell marks, −25 oil', dim: 'DIM & HIDE — feel the wall, breath −15' },
  { room: 6, bright: 'BURN BRIGHT — light the 9th now, −40 oil', dim: 'DIM & HIDE — wait out her pass, tide +20s' },
];
function newState() {
  return {
    oil: 62, breath: 71, lanternsLit: 8, lanternsTotal: 9,
    room: 2, route: 'centre', bright: true, tideSeconds: 167,
    mothLearn: 0.45, mothDistance: 14, deaths: 0, escapes: 0,
    refitsOwned: ['sealed-flask'], mode: 'play', forkPending: true,
    waterDepth: 0.42, score: 21860,
  };
}
function routeForX(x) {
  if (x < -2.4) return ROUTES[0];
  if (x > 2.4) return ROUTES[2];
  return ROUTES[1];
}
function roomForZ(z) {
  let idx = 0;
  ROOMS.forEach((r, i) => { if (z <= r.z + 13) idx = i; });
  return Math.min(idx, ROOMS.length - 1);
}
// One second of simulation. Bright light reveals the exit and feeds her
// learning; dim light starves both. Running spends breath, wading deep
// water spends it faster, and the tide never stops.
function tickSystems(s, dt, input) {
  if (s.mode !== 'play') return s;
  const route = routeForX(input.x);
  s.route = route.id;
  s.room = roomForZ(input.z);
  s.tideSeconds = Math.max(0, s.tideSeconds - dt);
  s.waterDepth = 0.42 + (167 - s.tideSeconds) * 0.004;
  const burn = (s.bright ? 1.55 : 0.42) * route.oilRate;
  s.oil = Math.max(0, s.oil - burn * dt);
  if (input.running && input.moving) s.breath = Math.max(0, s.breath - 7.5 * dt);
  else if (input.moving) s.breath = Math.max(0, s.breath - 1.6 * dt);
  else s.breath = Math.min(100, s.breath + 5.5 * dt);
  // She learns the route you repeat in bright light; darkness unteaches her.
  if (s.bright && input.moving) s.mothLearn = Math.min(1, s.mothLearn + 0.028 * dt);
  else s.mothLearn = Math.max(0, s.mothLearn - 0.045 * dt);
  const mothSpeed = 0.55 + s.mothLearn * 1.5 + (s.bright ? 0.35 : -0.3);
  s.mothDistance = Math.max(0, s.mothDistance - mothSpeed * dt + (input.moving ? 1.9 * dt * route.speed : 0));
  if (s.oil <= 0) { s.mode = 'death'; s.deathCause = 'THE LAST LANTERN DROWNED IN ITS OWN OIL'; }
  if (s.breath <= 0) { s.mode = 'death'; s.deathCause = 'THE WATER TOOK HER BREATH'; }
  if (s.mothDistance <= 0.6) { s.mode = 'death'; s.deathCause = 'SHE STEPPED OUT OF THE CONE EDGE'; }
  if (s.tideSeconds <= 0) { s.mode = 'death'; s.deathCause = 'THE TIDE BELL RANG OVER A DARK ARCADE'; }
  return s;
}
function chooseFork(s, which) {
  if (which === 1) { s.bright = true; s.oil = Math.max(0, s.oil - 40); s.mothLearn = Math.min(1, s.mothLearn + 0.18); }
  else { s.bright = false; s.mothLearn = Math.max(0, s.mothLearn - 0.35); s.tideSeconds = Math.max(0, s.tideSeconds - 12); s.mothDistance += 5; }
  s.forkPending = false;
  return s;
}
function lightNinth(s) {
  if (s.lanternsLit < 9 && s.oil >= 10) {
    s.lanternsLit = 9; s.oil -= 10; s.mode = 'escape'; s.escapes += 1;
    s.score += Math.round(s.tideSeconds * 40 + s.oil * 25 + s.breath * 10);
  }
  return s;
}
function fmtClock(sec) {
  const m = Math.floor(sec / 60), ss = Math.floor(sec % 60);
  return m + ':' + String(ss).padStart(2, '0');
}
