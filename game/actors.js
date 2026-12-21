// SHE KNOWS YOUR ROUTE — actors: Mara Venn (wading legs, swinging arm,
// one carried light) and the Saltwife (impossibly tall, half-seen, salt
// wings, long arms) who stands where the light cone ends, on your lane.
'use strict';
function actorMat(color, rough) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough == null ? .85 : rough });
}
function buildMara() {
  const g = new THREE.Group();
  const coat = actorMat(0xb85a30), coatDark = actorMat(0x6e2c20);
  const skin = actorMat(0xd9a37e, .65), scarfM = actorMat(0xffc46b, .9);
  const trouser = actorMat(0x22343c), boot = actorMat(0x1a120a);
  // Wading legs (animated swing, boots break the flood surface).
  const legL = new THREE.Group(), legR = new THREE.Group();
  legL.position.set(-.17, 1.02, 0); legR.position.set(.17, 1.02, 0);
  cyl(.13, .16, .95, trouser, 0, -.45, 0, legL, 10);
  cyl(.13, .16, .95, trouser, 0, -.45, 0, legR, 10);
  box(.2, .14, .42, boot, 0, -.95, -.08, legL);
  box(.2, .14, .42, boot, 0, -.95, -.08, legR);
  g.add(legL, legR);
  // Long watchman's coat, flared skirt in the water.
  const skirt = cyl(.34, .62, 1.05, coatDark, 0, 1.28, 0, g, 14);
  const torso = cyl(.3, .38, .95, coat, 0, 2.12, 0, g, 14);
  box(.66, .13, .5, actorMat(0x2a1602), 0, 1.72, 0, g); // belt
  const buckle = box(.18, .16, .06, MAT.brass, 0, 1.72, -.27, g);
  // Head, wide-brim hat, amber scarf streaming.
  const head = new THREE.Mesh(new THREE.SphereGeometry(.27, 18, 14), skin);
  head.position.y = 2.92; head.castShadow = true; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(.285, 18, 12, 0, Math.PI * 2, 0, 1.5), actorMat(0x2e1a10));
  hair.position.y = 2.97; g.add(hair);
  cyl(.34, .37, .07, actorMat(0x5a3a1e), 0, 3.13, 0, g, 20); // brim
  cyl(.27, .31, .34, actorMat(0x96602e), 0, 3.3, 0, g, 16);  // crown
  const scarf = box(.38, 1.15, .16, scarfM, .20, 2.2, .44, g);
  scarf.rotation.x = .12;
  const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(.24, .1, 8, 16), scarfM);
  scarfRing.rotation.x = Math.PI / 2; scarfRing.position.y = 2.68; g.add(scarfRing);
  // Left arm back for balance; right arm forward holding the lantern high.
  const armL = new THREE.Group(); armL.position.set(-.38, 2.48, 0);
  const upperL = cyl(.1, .12, .78, coat, 0, -.36, 0, armL, 10);
  const handL = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 8), skin);
  handL.position.y = -.8; armL.add(handL);
  armL.rotation.z = .5; armL.rotation.x = .45; g.add(armL);
  const armR = new THREE.Group(); armR.position.set(.38, 2.48, 0);
  cyl(.1, .12, .78, coat, 0, -.36, 0, armR, 10);
  const handR = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 8), skin);
  handR.position.y = -.8; armR.add(handR);
  armR.rotation.z = -.55; armR.rotation.x = -1.15; g.add(armR);
  // The carried lantern at the end of her raised arm.
  const lantern = makeLantern(1.8);
  lantern.position.set(1.28, 2.58, -.66); g.add(lantern);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(.48,16,12),
    new THREE.MeshBasicMaterial({color:0xffb84d,transparent:true,opacity:.12,depthWrite:false,blending:THREE.AdditiveBlending}));
  halo.position.copy(lantern.position); g.add(halo);
  // Frame of eight lit lanterns on her back — her cargo and her clock.
  const frame = new THREE.Group(); frame.position.set(0, 2.0, .52); frame.scale.setScalar(.44);
  box(.1, 1.5, .1, MAT.iron, -.55, 0, 0, frame);
  box(.1, 1.5, .1, MAT.iron, .55, 0, 0, frame);
  box(1.25, .1, .1, MAT.iron, 0, .72, 0, frame);
  box(1.25, .1, .1, MAT.iron, 0, -.1, 0, frame);
  const frameLanterns = [];
  for (let i = 0; i < 8; i++) {
    const x = -.42 + (i % 4) * .28, y = i < 4 ? .34 : -.48;
    const mini = makeLantern(.66); mini.position.set(x*1.25, y, .1);
    frame.add(mini); frameLanterns.push(mini);
  }
  g.add(frame);
  // Lantern light: point glow + the visible cone she walks inside.
  const glow = new THREE.PointLight(0xffa63e, 5.2, 30, 1.25);
  glow.position.copy(lantern.position); g.add(glow);
  const spot = new THREE.SpotLight(0xffc46b, 12.5, 46, .50, .62, 1.0);
  spot.position.copy(lantern.position);
  spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024);
  g.add(spot); g.add(spot.target);
  spot.target.position.set(.4, .4, -16);
  // v14: the cone IS the mechanic — apex at Mara's lantern, base thrown
  // ahead onto the lane she guards. Fresnel shader: bright wedge edges,
  // clear centre, axial fade, so the triangle reads at 384 and 192.
  const coneMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uOpacity: { value: .9 }, uColor: { value: new THREE.Color(0xffa63e) } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec2 vUv;' +
      'void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.0);' +
      ' vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz);' +
      ' gl_Position=projectionMatrix*mv; }',
    fragmentShader: 'uniform float uOpacity; uniform vec3 uColor;' +
      'varying vec3 vN; varying vec3 vV; varying vec2 vUv;' +
      'void main(){ float fr=pow(1.0-abs(dot(normalize(vN),normalize(vV))),2.6);' +
      ' float axial=mix(.15,1.0,vUv.y); float a=(fr*1.15+.035)*axial*uOpacity;' +
      ' gl_FragColor=vec4(uColor,a); }' });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(2.25, 9.8, 32, 1, true), coneMat);
  cone.rotation.x = Math.PI / 2 - .06; // apex (+y) -> +z end, at the lantern; base thrown -z
  cone.position.set(1.24, 2.42, -5.3); g.add(cone);
  const coneCore = new THREE.Mesh(new THREE.ConeGeometry(1.5, 9.4, 24, 1, true),
    coneMat.clone());
  coneCore.material.uniforms.uOpacity.value = .45;
  coneCore.rotation.x = Math.PI / 2 - .06;
  coneCore.position.set(1.24, 2.42, -5.15); g.add(coneCore);
  // Lit pool where the cone lands on the flood — traversal proof.
  const pool = new THREE.Mesh(new THREE.CircleGeometry(2.5, 28),
    new THREE.MeshBasicMaterial({ color: 0xff9d2e, transparent: true, opacity: .34, depthWrite: false, blending: THREE.AdditiveBlending }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(1.24, .09, -8.6);
  pool.scale.set(1, 1.25, 1); g.add(pool);
  // Reflection blob + wading wake under her.
  const refl = new THREE.Mesh(new THREE.CircleGeometry(1.15, 20),
    new THREE.MeshBasicMaterial({ color: 0xff9d2e, transparent: true, opacity: .30, depthWrite: false }));
  refl.rotation.x = -Math.PI / 2; refl.position.y = .06; refl.scale.set(1, 1.9, 1); g.add(refl);
  void skirt; void torso; void buckle; void upperL;
  const ripples = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(.84, 1.0, 28),
      new THREE.MeshBasicMaterial({ color: 0xbfe9d8, transparent: true, opacity: .35, depthWrite: false, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = .07; g.add(ring); ripples.push(ring);
  }
  g.userData = { legL, legR, armL, armR, lantern, glow, spot, cone, coneCore, pool, frameLanterns, scarf, ripples };
  return g;
}
function animateMara(mara, t, speed) {
  const u = mara.userData;
  const swing = Math.sin(t * (4 + speed * 3)) * (.25 + speed * .3);
  u.legL.rotation.x = swing; u.legR.rotation.x = -swing;
  u.armL.rotation.x = .45 - swing * .7;
  u.armR.rotation.x = -1.15 + Math.sin(t * 2.1) * .06;
  mara.position.y = Math.abs(Math.sin(t * (4 + speed * 3))) * .07 * (0.4 + speed);
  u.lantern.rotation.z = Math.sin(t * 2.3) * .14;
  u.lantern.rotation.x = Math.cos(t * 1.9) * .1;
  u.scarf.rotation.x = .12 + Math.sin(t * 3.1) * .1;
  // Recoil: the nearer she is, the more Mara leans away from her own light.
  const recoil = mara.userData.menace || 0;
  mara.rotation.x = -0.13 * recoil;
  u.armL.rotation.z = .5 + recoil * .55; // free arm thrown back for balance
  u.frameLanterns.forEach((l, i) => { l.rotation.z = Math.sin(t * 2.6 + i) * .12; });
  const flicker = .92 + Math.sin(t * 11) * .04 + Math.sin(t * 23.7) * .04;
  u.glow.intensity = 5.2 * flicker * (mara.userData.bright === false ? .45 : 1.25);
  u.spot.intensity = 10.5 * flicker * (mara.userData.bright === false ? .35 : 1.3);
  const bright = mara.userData.bright !== false;
  u.cone.material.uniforms.uOpacity.value = bright ? .34 : .10; // v33 subtraction: cone quieter, threat reads through it
  if (u.coneCore) u.coneCore.material.uniforms.uOpacity.value = bright ? .16 : .05;
  if (u.pool) u.pool.material.opacity = bright ? .24 : .05;
  const wide = (mara.userData.refits || []).includes('wide-wick') ? 1.35 : 1;
  u.cone.scale.set(wide, bright ? 1 : .55, wide);
  (u.ripples || []).forEach((ring, i) => {
    const ph = (t * .55 + i / 3) % 1;
    ring.scale.setScalar(.7 + ph * 1.9); ring.material.opacity = .38 * (1 - ph);
  });
}
function buildMothwife() {
  const g = new THREE.Group();
  const dress = new THREE.MeshStandardMaterial({ color: 0x122c38, roughness: .95, emissive: 0x0b2029, emissiveIntensity: .38 }); // v33 salt-glow rim: silhouette reads half in shadow, never fully lit
  const dressPale = new THREE.MeshStandardMaterial({ color: 0x1e3c48, roughness: .9, emissive: 0x10262f, emissiveIntensity: .38 });
  const skinPale = new THREE.MeshStandardMaterial({ color: 0x8fa89a, roughness: .7 });
  // Impossibly tall: 4.6m of dress, torso, long neck, pale oval head.
  const skirt = cyl(.40, 1.02, 2.9, dress, 0, 1.45, 0, g, 16);
  const torso = cyl(.26, .4, 1.25, dressPale, 0, 3.35, 0, g, 14);
  // Salt-white apron panel down her front: she was a stallwife once,
  // and the lantern catches the apron before it catches her face.
  const apron = box(.42, 2.7, .07, new THREE.MeshStandardMaterial({ color: 0x8a744a, roughness: .95, emissive: 0x33270f, emissiveIntensity: .40 }), 0, 2.0, -.60, g);
  apron.rotation.x = .10;
  const sash = box(.95,.20,.09,new THREE.MeshStandardMaterial({color:0x5a1f24,roughness:.9}),0,3.05,-.58,g);
  sash.rotation.z=.55; sash.rotation.x=.08;
  [-.42,-.2,.2,.42].forEach((fx,i)=>{
    const fold=box(.09,2.5,.05,new THREE.MeshStandardMaterial({color:0x142c3a,roughness:1}),fx,1.55,-.66+Math.abs(fx)*.35,g);
    fold.rotation.x=.12; fold.rotation.z=(i-1.5)*.05;
  });
  // Torn apron hem: three uneven salt-stained strips.
  [-.18,0,.18].forEach((fx,i)=>{
    const strip=box(.15,.5+i*.18,.04,new THREE.MeshStandardMaterial({color:0xbfae87,roughness:1}),fx,.72-i*.08,-.72,g);
    strip.rotation.x=.18; strip.rotation.z=(i-1)*.12;
  });
  const collar = new THREE.Mesh(new THREE.TorusGeometry(.3, .11, 8, 18),
    new THREE.MeshStandardMaterial({ color: 0xe9e2cc, roughness: .95 }));
  collar.rotation.x = Math.PI / 2 - .25; collar.position.y = 3.92; g.add(collar);
  cyl(.1, .13, .55, skinPale, 0, 4.2, 0, g, 10); // neck
  const head = new THREE.Mesh(new THREE.SphereGeometry(.43, 18, 14),
    new THREE.MeshStandardMaterial({ color: 0xb4c8b6, roughness: .65, emissive: 0x2c4034, emissiveIntensity: .45 }));
  head.scale.set(.82, 1.35, .9); head.position.y = 4.78; head.castShadow = true; g.add(head);
  // Dark hair veil falling past her shoulders.
  const veil = cyl(.27, .48, 1.55, new THREE.MeshStandardMaterial({ color: 0x05080c, roughness: 1, transparent: true, opacity: .97 }), 0, 3.62, .2, g, 14);
  // Two small amber eyes — the only part the cone ever catches first.
  [-.12, .12].forEach(x => {
    const socket = new THREE.Mesh(new THREE.SphereGeometry(.085, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0x060a0c }));
    socket.scale.set(1.15, 1.5, .45); socket.position.set(x*1.25, 4.90, -.34); g.add(socket);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.038, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffc46b }));
    eye.position.set(x*1.25, 4.90, -.42); g.add(eye);
    const eyeHalo = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffb84d, transparent: true, opacity: .20, depthWrite: false }));
    eyeHalo.position.copy(eye.position); g.add(eyeHalo);
  });
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0x0a0406 }));
  mouth.scale.set(1.05, 1.9, .4); mouth.position.set(0, 4.42, -.35); g.add(mouth);
  const mouthLip = new THREE.Mesh(new THREE.TorusGeometry(.085, .018, 6, 14),
    new THREE.MeshBasicMaterial({ color: 0x5a2e33 }));
  mouthLip.scale.set(.95, 1.7, 1); mouthLip.position.set(0, 4.42, -.38); g.add(mouthLip);
  // Wet hair curtain over her left half: half-seen, one eye in the cone.
  const curtain = box(.20,1.55,.08,new THREE.MeshStandardMaterial({color:0x04070a,roughness:1,transparent:true,opacity:.94}),-.30,4.28,-.26,g);
  curtain.rotation.z=.10; curtain.rotation.x=.06;
  const curtain2 = box(.09,1.05,.06,new THREE.MeshStandardMaterial({color:0x0a1218,roughness:1,transparent:true,opacity:.9}),-.17,4.45,-.32,g);
  curtain2.rotation.z=-.16;
  // Salt tear streaks from both sockets to her chin.
  [-.15,.15].forEach(x=>{
    const tear=box(.045,.62,.02,new THREE.MeshBasicMaterial({color:0xf3ead2,transparent:true,opacity:.55}),x,4.52,-.39,g);
    tear.rotation.z=x*.4;
  });
  // Hair strands framing the face + cheek shadow: a person, not a pillar.
  [-1, 1].forEach(side => {
    for (let i = 0; i < 3; i++) {
      const strand = cyl(.022, .04, 1.15 - i * .16,
        new THREE.MeshStandardMaterial({ color: 0x05080c, roughness: 1 }),
        side * (.24 + i * .05), 4.32 - i * .07, -.20 + i * .05, g, 6);
      strand.rotation.z = side * (.10 + i * .07);
    }
    const cheek = new THREE.Mesh(new THREE.CircleGeometry(.11, 10),
      new THREE.MeshBasicMaterial({ color: 0x39504c, transparent: true, opacity: .35, depthWrite: false }));
    cheek.scale.set(.7, 1.4, 1); cheek.position.set(side * .19, 4.62, -.27);
    cheek.rotation.y = side * .5; g.add(cheek);
  });
  // Salt handprints on the apron — she has grabbed at the stall before.
  [[-.18, 2.55], [.2, 1.75]].forEach(([hx, hy]) => {
    const palm = new THREE.Mesh(new THREE.CircleGeometry(.13, 10),
      new THREE.MeshBasicMaterial({ color: 0x8a6a3a, transparent: true, opacity: .5, depthWrite: false }));
    palm.scale.set(.8, 1.25, 1); palm.position.set(hx, hy, -.67); palm.rotation.x = .10; g.add(palm);
    for (let f = 0; f < 4; f++) {
      const fp = new THREE.Mesh(new THREE.CircleGeometry(.032, 6), palm.material);
      fp.scale.y = 2.2; fp.position.set(hx + (f - 1.5) * .07, hy + .22, -.67); g.add(fp);
    }
  });
  // Moth wings: translucent, veined, folded like a cloak.
  const wingMat = new THREE.MeshStandardMaterial({ color: 0xcbb488, roughness: .6, transparent: true, opacity: .30, side: THREE.DoubleSide, depthWrite: false });
  const wings = [];
  [-1, 1].forEach(side => {
    const wing = new THREE.Mesh(new THREE.CircleGeometry(.72, 20, 0, Math.PI * 1.15), wingMat);
    wing.scale.set(1, 1.45, 1);
    wing.position.set(side * 1.05, 3.1, .62);
    wing.rotation.set(.1, side * 1.3, side * 2.25);
    g.add(wing); wings.push(wing);
    const spotMark = new THREE.Mesh(new THREE.CircleGeometry(.3, 14),
      new THREE.MeshBasicMaterial({ color: 0xffc46b, transparent: true, opacity: .18, side: THREE.DoubleSide, depthWrite: false }));
    spotMark.position.set(side * 1.55, 3.8, .8); spotMark.rotation.y = side * .85;
    g.add(spotMark);
  });
  // Long arms hanging past her knees, fingers like twigs.
  const arms = [];
  [-1, 1].forEach(side => {
    const arm = new THREE.Group(); arm.position.set(side * .36, 3.85, 0);
    cyl(.11, .13, 1.9, new THREE.MeshStandardMaterial({color:0x16303e,roughness:.95}), 0, -.92, 0, arm, 8);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(.17, 10, 8), skinPale);
    hand.scale.y = 1.7; hand.position.y = -1.95; arm.add(hand);
    for (let f = 0; f < 4; f++) {
      const finger = cyl(.026, .016, .55, skinPale, (f - 1.5) * .07, -2.32, 0, arm, 5);
      finger.rotation.z = (f - 1.5) * .16;
    }
    arm.rotation.z = side * .17;
    g.add(arm); arms.push(arm);
  });
  // Wet hem: a dark glossy tide-line where the flood soaks her dress,
  // salt crust speckling the skirt above it. She wades; she is not dry.
  const hem = cyl(.8, .9, .85, new THREE.MeshStandardMaterial({ color: 0x060d12, roughness: .18, metalness: .35 }), 0, .42, 0, g, 16);
  void hem;
  for (let i = 0; i < 26; i++) {
    const a = i * 2.39996, r = .55 + (i % 5) * .11;
    const crust = new THREE.Mesh(new THREE.CircleGeometry(.05 + (i % 3) * .025, 6),
      new THREE.MeshBasicMaterial({ color: 0xf3ead2, transparent: true, opacity: .75, depthWrite: false }));
    crust.position.set(Math.cos(a) * r, .75 + (i % 7) * .3, Math.sin(a) * r);
    crust.lookAt(crust.position.x * 2, crust.position.y, crust.position.z * 2);
    g.add(crust);
  }
  // Half-seen rim: a cold edge light that only ever outlines one side.
  const rim = new THREE.PointLight(0x7fd4e8, 11, 26, 1.1); // v23 cold rim, not warm amber
  rim.position.set(-2.2, 3.6, -1.5); g.add(rim);
  const refl = new THREE.Mesh(new THREE.CircleGeometry(1.3, 20),
    new THREE.MeshBasicMaterial({ color: 0x0a1418, transparent: true, opacity: .55, depthWrite: false }));
  refl.rotation.x = -Math.PI / 2; refl.position.y = .055; refl.scale.set(1, 2.1, 1); g.add(refl);
  void skirt; void torso; void veil;
  const ripples = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(.86, 1.03, 30),
      new THREE.MeshBasicMaterial({ color: 0x9fe8d8, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = .07; g.add(ring); ripples.push(ring);
  }
  // Salt line she poured across the lane she waits on + her footprints.
  const saltLine = box(3.8,.06,.26,new THREE.MeshBasicMaterial({color:0xf3ead2,transparent:true,opacity:.95}),0,.09,-2.7,g);
  saltLine.rotation.y=.12;
  for(let i=0;i<6;i++){
    const fp=new THREE.Mesh(new THREE.CircleGeometry(.14,10),
      new THREE.MeshBasicMaterial({color:0xf3ead2,transparent:true,opacity:.55-i*.06,depthWrite:false}));
    fp.rotation.x=-Math.PI/2; fp.scale.set(.7,1.6,1);
    fp.position.set((i%2?.28:-.28),.08,-1.2-i*.5); g.add(fp);
  }
  // Drips falling from her reaching fingers and apron hem.
  const drips = [];
  for (let i = 0; i < 7; i++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(.024, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xcfeee2, transparent: true, opacity: .8 }));
    drop.scale.y = 2.4; g.add(drop); drips.push(drop);
  }
  g.userData = { wings, arms, head, ripples, drips };
  return g;
}
function animateMothwife(moth, t, menace) {
  const u = moth.userData;
  moth.position.y = Math.sin(t * 1.3) * .09; // she glides, feet never splash
  // Mid-stride lean toward Mara: she is coming, not posing. The lean and
  // the reaching arm both deepen with how well she knows the route.
  moth.rotation.x = .10 + menace * .16 + Math.sin(t * 1.3) * .025;
  moth.rotation.z = Math.sin(t * .9) * .035;
  u.wings.forEach((w, i) => { w.rotation.y = (i ? 1 : -1) * (1.3 + Math.sin(t * 2.4 + i) * .13 * (0.5 + menace)); });
  // Left arm reaches forward into the lantern cone, fingers first;
  // right arm trails behind her stride.
  u.arms[0].rotation.x = .82 + menace * .30 + Math.sin(t * 1.6) * .08;
  u.arms[0].rotation.z = -.28;
  u.arms[1].rotation.x = -.45 + Math.sin(t * 1.1 + 2.4) * .12;
  u.head.rotation.z = Math.sin(t * .7) * .09;
  u.head.rotation.y = Math.sin(t * .45) * .05; // eyes are separate meshes: keep face aligned
  u.head.rotation.x = .18 + menace * .22; // face tipped down at Mara
  (u.ripples || []).forEach((ring, i) => {
    const ph = (t * .4 + i / 3) % 1;
    ring.scale.setScalar(.9 + ph * 2.4); ring.material.opacity = .30 * (1 - ph);
  });
  (u.drips || []).forEach((drop, i) => {
    const ph = (t * .7 + i * .37) % 1;
    drop.position.set(-.55 + (i % 3) * .18, 2.1 - ph * 2.0, -.75 - (i % 2) * .2);
    drop.material.opacity = .85 * (1 - ph * .6);
  });
}
