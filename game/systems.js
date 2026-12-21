// SHE KNOWS YOUR ROUTE — systems: oil, breath, rooms, routes, refits.
// Mara Venn wades seven drowned rooms to the dry door. The tall Saltwife
// haunts the edge of her light cone and learns whichever lane Mara repeats
// in bright light, then waits on that lane. Vary the lane, or go dark and
// pay in water and breath, or burn bright and pay in oil and being known.
'use strict';
// Twelve drowned rooms, three lanes through every one, nine tides: she
// keeps everything she learned between tides, so a route that saved Mara
// on tide one is the ambush waiting on tide nine.
const ROOMS = [
  { name: 'THE GATE STALLS', z: 0, note: 'canvas awnings, ankle water' },
  { name: 'SALT STALLS', z: -13, note: 'salt sacks swell and split' },
  { name: 'THE DROWNED CROSSING', z: -26, note: 'three routes fork here' },
  { name: 'FIRST DRY SEAL', z: -39, note: 'light the seal, pay the oil' },
  { name: 'THE SALT FOUNDRY', z: -52, note: 'her footprints fill with brine' },
  { name: 'BRINE KITCHENS', z: -65, note: 'pots still warm, nobody home' },
  { name: 'SALTWIFE LOFT', z: -78, note: 'her wings brush the rafters' },
  { name: 'SECOND DRY SEAL', z: -91, note: 'she knows two seals now' },
  { name: 'THE LONG ARCADE', z: -104, note: 'three lanes, one she knows' },
  { name: 'NET LOFT', z: -117, note: 'hanging nets, drowned furniture' },
  { name: 'THE LAST STALLS', z: -130, note: 'every trick is known here' },
  { name: 'DRY DOOR ROOM', z: -143, note: 'the third seal, the dry door' },
];
const TIDES = 9;              // campaign length; memory persists across tides
const MEDAL_KINDS = ['UNSEEN', 'VARIED ROUTE', 'DARK CROSSING'];
// Medals are per room, per tide, per kind: crossing room 7 unseen on
// tide 3 is a different medal from crossing it dark on tide 4.
const MEDALS_TOTAL = ROOMS.length * TIDES * MEDAL_KINDS.length; // 324
const TRICKS = ['bright', 'dim', 'wick', 'run']; // four tricks she learns
// She does not learn "the centre lane". She learns the centre lane of
// EACH room separately: 12 rooms x 3 lanes = 36 route habits, plus the
// 4 tricks above = 40 habits she keeps between tides and deaths.
const ROUTE_HABITS = ROOMS.length * 3; // 36 = 12 rooms x 3 lanes (ROUTES below)
const HABITS_TOTAL = ROUTE_HABITS + TRICKS.length; // 40
// Each tide she comes back changed: one named form per tide, each wired
// into the tick (learn rate, forgetting, speed, ambush reach).
const TIDE_FORMS = [
  { tide: 1, name: 'CONE-EDGE WIFE', learn: 1.0, forget: 1.0, speed: 0.0 },
  { tide: 2, name: 'FOOTPRINT WIFE', learn: 1.1, forget: 0.95, speed: 0.05 },
  { tide: 3, name: 'LANE-KEEPER', learn: 1.2, forget: 0.9, speed: 0.1 },
  { tide: 4, name: 'WICK-IGNORER', learn: 1.3, forget: 0.85, speed: 0.15 },
  { tide: 5, name: 'DARK-LISTENER', learn: 1.4, forget: 0.8, speed: 0.2 },
  { tide: 6, name: 'SEAL-WATCHER', learn: 1.5, forget: 0.75, speed: 0.25 },
  { tide: 7, name: 'ROUTE-PROPHET', learn: 1.65, forget: 0.7, speed: 0.3 },
  { tide: 8, name: 'TIDE-BELL WIFE', learn: 1.8, forget: 0.65, speed: 0.35 },
  { tide: 9, name: 'SHE KNOWS YOUR ROUTE', learn: 2.0, forget: 0.55, speed: 0.45 },
];
function tideForm(s) { return TIDE_FORMS[Math.min(TIDES, Math.max(1, s.tide || 1)) - 1]; }
const ROUTES = [
  { id: 'left', name: 'LEFT ARCADE', x: -4.6, speed: 0.92, oilRate: 0.7, cover: 'stalls break her line of sight' },
  { id: 'centre', name: 'FLOODED CENTRE', x: 0, speed: 1.0, oilRate: 1.0, cover: 'fast wading, nowhere to hide' },
  { id: 'right', name: 'RIGHT STALLS', x: 4.6, speed: 0.85, oilRate: 0.55, cover: 'dark, slow, she loses the scent' },
];
const REFITS = [
  { id: 'wide-wick', name: 'WIDE WICK', cost: 18, effect: 'cone +35% wider, oil burns faster' },
  { id: 'sealed-flask', name: 'SEALED FLASK', cost: 22, effect: '+30 oil, wading splashes less' },
  { id: 'moth-veil', name: 'SALT VEIL', cost: 26, effect: 'she needs 2s longer to learn a route' },
  { id: 'bell-rope', name: 'BRINE ROPE', cost: 14, effect: 'drag salt to freeze her for 4s, once a room' },
  { id: 'dry-boots', name: 'DRY BOOTS', cost: 16, effect: 'breath drains half as fast running' },
  { id: 'ninth-match', name: 'DRY MATCH', cost: 30, effect: 'open the dry door from 3m farther away' },
  { id: 'salt-shoes', name: 'SALT SHOES', cost: 20, effect: 'your lane repeats fade twice as fast in the dark' },
  { id: 'long-wick', name: 'LONG WICK', cost: 15, effect: 'throw wick costs 10 oil instead of 18' },
  { id: 'thick-glass', name: 'THICK GLASS', cost: 24, effect: 'oil burns 20% slower in every lane' },
  { id: 'salt-ward', name: 'SALT WARD', cost: 28, effect: 'the first ambush on a known lane fails, once a tide' },
  { id: 'breath-flask', name: 'BREATH FLASK', cost: 17, effect: 'breath returns twice as fast standing still' },
  { id: 'tide-bell', name: 'TIDE BELL', cost: 21, effect: 'ring once a tide: +20s before the water takes the room' },
];
const FORKS = [
  { room: 3, bright: 'BURN BRIGHT — see the exit door, −40 oil, she sees you', dim: 'DIM & HIDE — +dark, she loses your route, water rises' },
  { room: 7, bright: 'BURN BRIGHT — read the bell marks, −25 oil', dim: 'DIM & HIDE — feel the wall, breath −15' },
  { room: 11, bright: 'BURN BRIGHT — light the 9th now, −40 oil', dim: 'DIM & HIDE — wait out her pass, tide +20s' },
];
function newState() {
  return {
    oil: 62, breath: 71, lanternsLit: 8, lanternsTotal: 9,
    room: 2, route: 'centre', bright: true, tideSeconds: 167,
    mothLearn: 0.45, mothDistance: 14, deaths: 0, escapes: 0,
    // Per-route bright memory: she does not learn "the arcade", she learns
    // the exact lane Mara keeps showing her. Side lanes are the stall
    // rails; the centre is the open flood. Repeats are counted both when
    // Mara re-enters a lane bright and for every sustained 3s bright run.
    brightRouteSeconds: { left: 0, centre: 0, right: 0 },
    brightRouteRepeats: { left: 0, centre: 0, right: 0 },
    lastBrightRoute: null, brightRouteStreak: 0,
    mothPredictedRoute: null, mothShift: 'cone-edge', mothShiftX: 3.4,
    mothConfidence: 0,
    refitsOwned: ['sealed-flask'], mode: 'play', forkPending: true,
    waterDepth: 0.42, score: 21860,
    // Campaign: nine tides, three dry seals a tide, four learned tricks.
    tide: 1, sealsLit: 0, sealsTotal: 3, medals: [], lanesUsed: [],
    habits: { bright: 0, dim: 0, wick: 0, run: 0 },
    // 36 route habits: bright repeats counted per room AND per lane.
    roomLaneRepeats: ROOMS.map(() => ({ left: 0, centre: 0, right: 0 })),
    roomLaneSeconds: ROOMS.map(() => ({ left: 0, centre: 0, right: 0 })),
    roomsCrossed: [], wardUsed: false, tideBellUsed: false,
    lastChoice: 'BURNED BRIGHT DOWN THE CENTRE', bellUsedRoom: -1,
    // Counter-tools beyond the fork: salt pouches for a threshold line
    // and the dry bell she can be lured by. Both decay as she learns
    // them, exactly like the thrown wick — vary the trick or lose it.
    saltPouches: 3, saltUses: 0, bellUses: 0, saltTimer: 0, bellTimer: 0,
    forkTimer: 4,
    // v21 in-world proof state: the thrown decoy wick and the poured
    // salt line exist at real lane positions with real timers — the
    // cover labels read these, and both decay exactly as she learns.
    decoy: null, saltLine: null,
  };
}
function routeForX(x) {
  if (x < -2.4) return ROUTES[0];
  if (x > 2.4) return ROUTES[2];
  return ROUTES[1];
}
function roomForZ(z) {
  let idx = 0;
  ROOMS.forEach((r, i) => { if (z <= r.z + 6.5) idx = i; });
  return Math.min(idx, ROOMS.length - 1);
}
function routeById(id) {
  return ROUTES.find(r => r.id === id) || ROUTES[1];
}
// Older staged states (and any state built before this revision) get a
// clean memory instead of crashing the tick or the HUD.
function ensureMothMemory(s) {
  if (!s.brightRouteSeconds) s.brightRouteSeconds = { left: 0, centre: 0, right: 0 };
  if (!s.brightRouteRepeats) s.brightRouteRepeats = { left: 0, centre: 0, right: 0 };
  ROUTES.forEach(r => {
    if (!(s.brightRouteSeconds[r.id] >= 0)) s.brightRouteSeconds[r.id] = 0;
    if (!(s.brightRouteRepeats[r.id] >= 0)) s.brightRouteRepeats[r.id] = 0;
  });
  if (!Array.isArray(s.roomLaneRepeats) || s.roomLaneRepeats.length !== ROOMS.length)
    s.roomLaneRepeats = ROOMS.map(() => ({ left: 0, centre: 0, right: 0 }));
  if (!Array.isArray(s.roomLaneSeconds) || s.roomLaneSeconds.length !== ROOMS.length)
    s.roomLaneSeconds = ROOMS.map(() => ({ left: 0, centre: 0, right: 0 }));
  if (s.saltPouches === undefined) { s.saltPouches = 3; s.saltUses = 0; s.bellUses = 0; s.saltTimer = 0; s.bellTimer = 0; s.forkTimer = 4; }
  if (s.lastBrightRoute === undefined) s.lastBrightRoute = null;
  if (!(s.brightRouteStreak >= 0)) s.brightRouteStreak = 0;
  return s;
}
// How many of her 40 habits are already awake: route habits with at
// least one bright repeat in that room-lane, plus tricks used twice.
function habitsKept(s) {
  ensureMothMemory(s);
  let n = 0;
  s.roomLaneRepeats.forEach(room => ROUTES.forEach(r => { if (room[r.id] >= 1) n += 1; }));
  TRICKS.forEach(t => { if ((s.habits[t] || 0) >= 2) n += 1; });
  return n;
}
// Crossing into a new room banks that room's medals for this tide:
// unseen / varied / dark, judged on how Mara actually crossed it.
function awardRoomMedals(s) {
  if (!s.roomsCrossed) s.roomsCrossed = [];
  if (s.roomsCrossed.includes(s.room)) return [];
  s.roomsCrossed.push(s.room);
  const won = [];
  const earn = kind => {
    const id = 'T' + s.tide + ' R' + (s.room + 1) + ' ' + kind;
    if (!s.medals.includes(id)) { s.medals.push(id); won.push(kind); }
  };
  if (s.mothLearn < 0.3) earn('UNSEEN');
  if (s.lanesUsed.length >= 3) earn('VARIED ROUTE');
  if (!s.bright) earn('DARK CROSSING');
  return won;
}
// One bright repeat is worth more than one bright second: a lane she has
// seen Mara choose again and again is a lane she can wait on.
function mothMemoryScore(s, id) {
  ensureMothMemory(s);
  return s.brightRouteSeconds[id] + s.brightRouteRepeats[id] * 1.6;
}
// Decide where she waits. A prediction only locks when one lane both
// clears the learning threshold (MOTH VEIL raises it, as its refit text
// promises) and dominates the runner-up — alternating bright lanes keeps
// her guessing at the cone edge instead of teleporting her certainty
// between rails. Locked side lanes put her on that stall rail; a locked
// centre puts her standing in the open flood ahead of Mara.
function mothIntercept(s) {
  ensureMothMemory(s);
  const ranked = ROUTES
    .map(r => ({ route: r, score: mothMemoryScore(s, r.id), repeats: s.brightRouteRepeats[r.id] }))
    .sort((a, b) => b.score - a.score);
  const best = ranked[0], second = ranked[1];
  const veil = (s.refitsOwned || []).includes('moth-veil') ? 2 : 0;
  const lockScore = 5.5 + veil;
  const locked = best.repeats >= 2 && best.score >= lockScore &&
    best.score >= second.score + 2.2;
  if (!locked) {
    s.mothPredictedRoute = null;
    s.mothShift = 'cone-edge';
    s.mothShiftX = 3.4;
    s.mothConfidence = Math.min(0.44, (best.score / lockScore) * 0.44);
    return {
      routeId: null, shift: s.mothShift, x: s.mothShiftX,
      confidence: s.mothConfidence, repeats: Math.floor(best.repeats),
      watchedRouteId: best.route.id, label: 'AT THE CONE EDGE',
    };
  }
  const route = best.route;
  s.mothPredictedRoute = route.id;
  s.mothShift = route.id === 'centre' ? 'open-centre' : route.id + '-rail';
  s.mothShiftX = route.x;
  s.mothConfidence = Math.min(1,
    0.45 + (best.score - lockScore) * 0.06 +
    Math.min(best.score - second.score, 4) * 0.04);
  return {
    routeId: route.id, shift: s.mothShift, x: s.mothShiftX,
    confidence: s.mothConfidence, repeats: Math.floor(best.repeats),
    watchedRouteId: route.id,
    label: route.id === 'centre' ? 'IN THE OPEN CENTRE'
      : 'ON THE ' + route.id.toUpperCase() + ' RAIL',
  };
}
// Record one tick of route exposure. Bright movement teaches; dim or
// still movement cools every lane's memory (repeats included, fractionally,
// so a long dark detour genuinely makes her forget). Lanes Mara is not
// showing her fade slowly even while bright, which is what lets a genuine
// route change eventually steal the prediction from the old lane.
function recordBrightRoute(s, route, dt, moving) {
  ensureMothMemory(s);
  if (s.bright && moving) {
    if (s.lastBrightRoute !== route.id) {
      s.brightRouteRepeats[route.id] += 1;
      s.roomLaneRepeats[s.room][route.id] += 1;
      s.brightRouteStreak = 0;
      s.lastBrightRoute = route.id;
    }
    s.brightRouteSeconds[route.id] += dt;
    s.roomLaneSeconds[s.room][route.id] += dt;
    s.brightRouteStreak += dt;
    while (s.brightRouteStreak >= 3) {
      s.brightRouteRepeats[route.id] += 1;
      s.roomLaneRepeats[s.room][route.id] += 1;
      s.brightRouteStreak -= 3;
    }
    ROUTES.forEach(r => {
      if (r.id !== route.id) {
        s.brightRouteSeconds[r.id] = Math.max(0, s.brightRouteSeconds[r.id] - dt * 0.18);
      }
    });
  } else {
    s.lastBrightRoute = null;
    s.brightRouteStreak = 0;
    const coolSeconds = (s.bright ? 0.12 : 0.5) * dt;
    const coolRepeats = (s.bright ? 0 : ((s.refitsOwned || []).includes('salt-shoes') ? 0.07 : 0.035)) * dt;
    ROUTES.forEach(r => {
      s.brightRouteSeconds[r.id] = Math.max(0, s.brightRouteSeconds[r.id] - coolSeconds);
      s.brightRouteRepeats[r.id] = Math.max(0, s.brightRouteRepeats[r.id] - coolRepeats);
    });
  }
  return mothIntercept(s);
}
// One second of simulation. Bright light reveals the exit and feeds her
// learning; dim light starves both. Running spends breath, wading deep
// water spends it faster, and the tide never stops.
function tickSystems(s, dt, input) {
  if (s.mode !== 'play') return s;
  const route = routeForX(input.x);
  s.route = route.id;
  const prevRoom = s.room;
  s.room = roomForZ(input.z);
  if (s.room !== prevRoom) awardRoomMedals(s);
  const form = tideForm(s);
  s.tideSeconds = Math.max(0, s.tideSeconds - dt);
  s.waterDepth = 0.42 + (167 - s.tideSeconds) * 0.004;
  let burn = (s.bright ? 1.55 : 0.42) * route.oilRate;
  if ((s.refitsOwned || []).includes('thick-glass')) burn *= 0.8;
  if (!s.lanesUsed.includes(route.id)) s.lanesUsed.push(route.id);
  s.oil = Math.max(0, s.oil - burn * dt);
  if (input.running && input.moving) { const boots = (s.refitsOwned || []).includes('dry-boots') ? 0.5 : 1; s.breath = Math.max(0, s.breath - 7.5 * boots * dt); s.habits.run += dt * 0.05; }
  else if (input.moving) s.breath = Math.max(0, s.breath - 1.6 * dt);
  else s.breath = Math.min(100, s.breath + 5.5 * ((s.refitsOwned || []).includes('breath-flask') ? 2 : 1) * dt);
  // She learns the route you repeat in bright light; darkness unteaches
  // her. The prediction is lane-specific: repeating the lane she already
  // waits on (rail or open centre) feeds her fastest, while showing her a
  // different bright lane leaves her committed to the wrong wait and buys
  // Mara distance. Going dark on the predicted lane is still dangerous —
  // she is already standing there — but dark on any other lane strands her.
  const intercept = recordBrightRoute(s, route, dt, !!input.moving);
  const onPredicted = intercept.routeId !== null && intercept.routeId === route.id;
  const wrongFooted = intercept.routeId !== null && intercept.routeId !== route.id;
  if (s.bright && input.moving) {
    let learnRate = 0.028 * form.learn;
    if (onPredicted) learnRate += 0.035 * intercept.confidence;
    else if (wrongFooted) learnRate -= 0.02;
    s.mothLearn = Math.min(1, Math.max(0, s.mothLearn + learnRate * dt));
  } else {
    s.mothLearn = Math.max(0, s.mothLearn - (0.045 + (s.bright ? 0 : 0.015)) * form.forget * dt);
  }
  if (s.saltTimer > 0) s.saltTimer = Math.max(0, s.saltTimer - dt);
  if (s.decoy && s.decoy.timer > 0) s.decoy.timer = Math.max(0, s.decoy.timer - dt);
  if (s.bellTimer > 0) s.bellTimer = Math.max(0, s.bellTimer - dt);
  let mothSpeed = 0.55 + form.speed + s.mothLearn * 1.5 + (s.bright ? 0.35 : -0.3);
  if (onPredicted) mothSpeed += (s.bright ? 0.55 : 0.3) * intercept.confidence;
  else if (wrongFooted) mothSpeed -= (s.bright ? 0.45 : 0.3) * intercept.confidence;
  // A fresh salt threshold holds her at the line; a rung dry bell pulls
  // her off Mara's lane entirely. Both stop working once learned.
  if (s.saltTimer > 0) mothSpeed = Math.min(mothSpeed, 0.05);
  if (s.bellTimer > 0) mothSpeed -= 2.3;
  mothSpeed = Math.max(s.bellTimer > 0 ? -1.2 : 0.08, mothSpeed);
  s.mothDistance = Math.max(0, s.mothDistance - mothSpeed * dt + (input.moving ? 1.9 * dt * route.speed : 0));
  // BRINE ROPE refit: once a room, dragged salt freezes her at 3m.
  if ((s.refitsOwned || []).includes('bell-rope') && s.mothDistance < 3 && s.bellUsedRoom !== s.room) {
    s.bellUsedRoom = s.room; s.mothDistance += 6; s.lastChoice = 'THE BRINE ROPE HELD HER';
  }
  // SALT WARD refit: the first time she closes on a lane she knows,
  // the ward breaks her stride once a tide instead of ending the run.
  if ((s.refitsOwned || []).includes('salt-ward') && !s.wardUsed && s.mothDistance < 1.2 && onPredicted) {
    s.wardUsed = true; s.mothDistance += 7; s.lastChoice = 'THE SALT WARD BROKE HER STRIDE';
  }
  // TIDE BELL refit: rings itself once a tide at 10s, buying +20s.
  if ((s.refitsOwned || []).includes('tide-bell') && !s.tideBellUsed && s.tideSeconds <= 10) {
    s.tideBellUsed = true; s.tideSeconds += 20; s.lastChoice = 'THE TIDE BELL BOUGHT 20 SECONDS';
  }
  if (s.oil <= 0) { s.mode = 'death'; s.deathCause = 'THE LAST LANTERN DROWNED IN ITS OWN OIL'; }
  if (s.breath <= 0) { s.mode = 'death'; s.deathCause = 'THE WATER TOOK HER BREATH'; }
  if (s.mothDistance <= 0.6) { s.mode = 'death'; s.deathCause = 'SHE STEPPED OUT OF THE CONE EDGE'; }
  if (s.tideSeconds <= 0) { s.mode = 'death'; s.deathCause = 'THE TIDE BELL RANG OVER A DARK ARCADE'; }
  return s;
}
function chooseFork(s, which, from) {
  ensureMothMemory(s);
  if (which === 3) return throwWick(s, from);
  if (which === 4) return saltThreshold(s, from);
  if (which === 5) return ringDryBell(s);
  if (which === 1) {
    s.habits.bright += 1; s.lastChoice = 'BURNED BRIGHT DOWN THE ' + s.route.toUpperCase();
    // Burning bright at a fork is a deliberate, readable choice of lane:
    // it counts as another bright repeat of the route Mara is standing on,
    // so repeated bright forks on one rail (or in the open) lock her wait.
    s.bright = true; s.oil = Math.max(0, s.oil - 40);
    s.mothLearn = Math.min(1, s.mothLearn + 0.18);
    const route = routeById(s.route);
    s.brightRouteRepeats[route.id] += 1;
    s.brightRouteSeconds[route.id] += 1.2;
    s.lastBrightRoute = route.id;
    mothIntercept(s);
  } else {
    s.habits.dim += 1; s.lastChoice = 'DIMMED AND HID IN THE WATER';
    // Dimming at a fork cools every lane's memory at once; a marginal
    // prediction drops back to the cone edge instead of surviving intact.
    s.bright = false; s.mothLearn = Math.max(0, s.mothLearn - 0.35);
    s.tideSeconds = Math.max(0, s.tideSeconds - 12); s.mothDistance += 5;
    ROUTES.forEach(r => {
      s.brightRouteSeconds[r.id] *= 0.55;
      s.brightRouteRepeats[r.id] *= 0.7;
    });
    s.lastBrightRoute = null; s.brightRouteStreak = 0;
    mothIntercept(s);
  }
  s.forkPending = false;
  return s;
}
function lightNinth(s) {
  if (s.sealsLit < s.sealsTotal - 1) { s.lastChoice = 'THE DOOR NEEDS ' + s.sealsTotal + ' SEALS'; return s; }
  if (s.lanternsLit < 9 && s.oil >= 10) {
    s.lanternsLit = 9; s.sealsLit = s.sealsTotal; s.oil -= 10; s.mode = 'escape'; s.escapes += 1;
    awardMedals(s);
    s.score += Math.round(s.tideSeconds * 40 + s.oil * 25 + s.breath * 10);
  }
  return s;
}
// THROW WICK: a burning decoy wick tossed down another lane. The first
// throw sends her to investigate; the second buys half as much; from the
// third she has learned it — she ignores the decoy and the throw itself
// tells her where Mara stands. Every trick in this game decays like this.
function throwWick(s, from) {
  ensureMothMemory(s);
  const cost = (s.refitsOwned || []).includes('long-wick') ? 10 : 18;
  if (s.oil < cost) { s.lastChoice = 'NO OIL FOR A WICK'; return s; }
  s.oil -= cost;
  const known = s.habits.wick >= 2;
  s.habits.wick += 1;
  s.lastChoice = known ? 'THREW A WICK SHE ALREADY KNEW' : 'THREW A WICK DOWN THE OTHER LANE';
  if (known) {
    s.mothLearn = Math.min(1, s.mothLearn + 0.14);
    s.mothDistance = Math.max(0.8, s.mothDistance - 2);
  } else {
    const gain = s.habits.wick === 1 ? 7 : 3.5;
    s.mothDistance += gain;
    s.mothLearn = Math.max(0, s.mothLearn - 0.12);
  }
  // The decoy lands in the lane Mara is NOT standing in, ahead of her,
  // and burns for 11s whether she comes for it or has learned to ignore
  // it — the label over it in the flood reads this timer.
  const fx = from ? from.x : -4.3, fz = from ? from.z : -20;
  s.decoy = { x: fx < 0 ? 0.2 : -4.4, z: fz - 6.2, timer: 11, known };
  s.forkPending = false;
  return s;
}
function wickKnown(s) { return (s.habits.wick || 0) >= 2; }
// Dry seals: two seal lanterns mid-arcade and the ninth at the door.
// All three lit (10 oil each) or the dry door stays shut.
function lightSeal(s) {
  if (s.sealsLit < s.sealsTotal && s.oil >= 10) {
    s.oil -= 10; s.sealsLit += 1;
    s.lastChoice = 'LIT DRY SEAL ' + s.sealsLit + ' OF ' + s.sealsTotal;
    return true;
  }
  return false;
}
// Refits are bought with oil at the stall benches (B) — nine of them,
// each wired into the tick above, none of them decoration.
function buyRefit(s, id) {
  const r = REFITS.find(x => x.id === id);
  if (!r || s.refitsOwned.includes(id) || s.oil < r.cost) return false;
  s.oil -= r.cost; s.refitsOwned.push(id);
  s.lastChoice = 'REFIT: ' + r.name + ' −' + r.cost + ' OIL';
  return true;
}
function nextRefits(s) { return REFITS.filter(r => !s.refitsOwned.includes(r.id)).slice(0, 3); }
// Tide medals bank alongside the 324 room medals on escape.
function awardMedals(s) {
  const won = [];
  const earn = kind => {
    const id = 'T' + s.tide + ' ' + kind;
    if (!s.medals.includes(id)) { s.medals.push(id); won.push(kind); }
  };
  if (s.mothLearn < 0.3) earn('UNSEEN');
  if (s.lanesUsed.length >= 3) earn('VARIED ROUTE');
  if (s.habits.dim >= 1 && s.habits.bright === 0) earn('DARK CROSSING');
  return won;
}
// Escape advances the tide — and she remembers. Lane memory, trick
// habits, refits and medals all carry; only oil, breath and seals reset,
// and each tide runs shorter than the last.
function advanceTide(s) {
  if (s.tide >= TIDES) { s.mode = 'escape'; return s; }
  s.tide += 1; s.mode = 'play'; s.sealsLit = 0; s.lanesUsed = []; s.roomsCrossed = []; s.wardUsed = false; s.tideBellUsed = false;
  s.oil = Math.min(100, s.oil + 45); s.breath = 100;
  s.tideSeconds = Math.max(80, 190 - s.tide * 12);
  s.mothDistance = 16; s.bellUsedRoom = -1;
  return s;
}
// SALT THRESHOLD (4): pour a pouch across the lane behind Mara. The
// first line holds the Saltwife at its edge for 4s; the second, 2s;
// from the third she steps over salt she has already read, and the
// pour tells her which lane Mara is fleeing down.
function saltThreshold(s, from) {
  ensureMothMemory(s);
  if (s.saltPouches <= 0) { s.lastChoice = 'NO SALT LEFT IN THE POUCH'; return s; }
  s.saltPouches -= 1; s.saltUses += 1;
  if (s.saltUses >= 3) {
    s.lastChoice = 'SHE STEPPED OVER SALT SHE KNEW';
    s.mothLearn = Math.min(1, s.mothLearn + 0.12);
    s.mothDistance = Math.max(0.8, s.mothDistance - 1.5);
  } else {
    s.saltTimer = s.saltUses === 1 ? 4 : 2;
    s.mothDistance += s.saltUses === 1 ? 3 : 1.5;
    s.lastChoice = 'SALT ACROSS THE LANE — SHE STOPS AT THE LINE';
  }
  // The poured line lies across Mara's own lane at her feet; while its
  // timer runs she stops at its edge, then steps over salt she knows.
  const fx = from ? from.x : 0, fz = from ? from.z : -24;
  s.saltLine = { x: fx, z: fz - 1.6, timer: s.saltTimer, known: s.saltUses >= 3 };
  s.forkPending = false;
  return s;
}
function saltKnown(s) { return (s.saltUses || 0) >= 2; }
// RING DRY BELL (5): the room bell lures her off the lane toward the
// sound, paid in tide seconds. Twice she comes; the third ring she
// hunts the ringer instead — the bell becomes a beacon on Mara.
function ringDryBell(s) {
  ensureMothMemory(s);
  s.tideSeconds = Math.max(0, s.tideSeconds - 8); s.bellUses += 1;
  if (s.bellUses >= 3) {
    s.lastChoice = 'SHE HUNTED THE RINGER, NOT THE BELL';
    s.mothLearn = Math.min(1, s.mothLearn + 0.14);
    s.mothDistance = Math.max(0.8, s.mothDistance - 2);
  } else {
    s.bellTimer = s.bellUses === 1 ? 5 : 3;
    s.mothDistance += s.bellUses === 1 ? 6 : 3;
    s.mothLearn = Math.max(0, s.mothLearn - 0.08);
    s.lastChoice = 'THE DRY BELL DREW HER OFF YOUR LANE';
  }
  s.forkPending = false;
  return s;
}
function bellKnown(s) { return (s.bellUses || 0) >= 2; }
// Her escalation, named: the more habits awake, the less she waits at
// the cone edge and the more she is simply already where Mara will be.
function saltwifeStage(s) {
  const kept = habitsKept(s);
  if (kept >= 12 || s.mothLearn >= 0.93) return { n: 4, name: 'ROUTE-PROPHET', next: 'SHE KNOWS EVERY LANE' };
  if (kept >= 6 || s.mothLearn >= 0.75) return { n: 3, name: 'HABIT-WIFE', next: 'ROUTE-PROPHET AT 12 KEPT' };
  if (kept >= 3 || s.mothLearn >= 0.5) return { n: 2, name: 'LANE-KEEPER', next: 'HABIT-WIFE AT 6 KEPT' };
  return { n: 1, name: 'CONE-EDGE WIFE', next: 'LANE-KEEPER AT 3 KEPT' };
}
// What she has learned, as consequences Mara must play around — read
// off the same counters the AI moves on, never decoration.
function learnedConsequences(s) {
  ensureMothMemory(s);
  const wait = mothIntercept(s);
  const rows = [];
  // v19: guarded lane lives in the pill above this panel — never twice.
  void wait;
  if (s.habits.wick >= 2) rows.push('WICK ×' + Math.floor(s.habits.wick) + ' → HUNTS YOU · SALT BREAKS IT');
  else if (s.habits.wick >= 1) rows.push('THROWN WICK ×1 → ONE MORE AND SHE KNOWS');
  if (s.habits.bright >= 2) rows.push('BRIGHT ×' + Math.floor(s.habits.bright) + ' → FLANKS · DIM BREAKS IT');
  if ((s.saltUses || 0) >= 2) rows.push('SALT LINE ×' + s.saltUses + ' → STEPS OVER IT');
  else if ((s.saltUses || 0) === 1) rows.push('SALT ×1 → HOLDS 2s · THEN STEPS OVER');
  if ((s.bellUses || 0) >= 2) rows.push('BELL ×' + s.bellUses + ' → HUNTS THE RINGER');
  if (s.habits.run >= 2) rows.push('RUN ×' + Math.floor(s.habits.run) + ' → HEARS SPLASHES');
  if (!rows.length) rows.push('NOTHING LEARNED YET — VARY EVERYTHING');
  return rows.slice(0, 3);
}
// Mara's pulse, read off breath and how close the Saltwife stands:
// calm wading in the dark, hammering when she waits on your lane.
function heartRate(s) {
  const close = Math.max(0, 14 - (s.mothDistance || 14)) * 3.2;
  return Math.round(64 + (100 - s.breath) * .38 + close + (s.bright ? 9 : 0));
}
function fmtClock(sec) {
  const m = Math.floor(sec / 60), ss = Math.floor(sec % 60);
  return m + ':' + String(ss).padStart(2, '0');
}
