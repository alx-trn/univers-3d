import * as THREE from '../vendor/three.module.js';
import { OrbitControls } from '../vendor/OrbitControls.js';
import {
  LEVELS, SUN, PLANETS, MOON, BELTS, STARS, GALAXY_INFO, LOCAL_GROUP, LOCAL_GROUP_INFO, UNIVERSE,
} from './data.js';
import { planetTexture, sunTexture, cmbTexture, ringTexture, glowTexture, makeNoise } from './textures.js';

const isSmall = Math.min(window.innerWidth, window.innerHeight) < 700;
const DETAIL = isSmall ? 0.65 : 1;

// ---------- Moteur ----------
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x02030a);
const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.01, 6000);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.rotateSpeed = 0.6;
controls.zoomSpeed = 0.9;
controls.screenSpacePanning = true;

const GLOW = glowTexture();
const DOT = glowTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0.6)', 32);

const levels = {};
let current = null;
let selected = null;
const labelsLayer = document.getElementById('labels');

// Coordonnées sphériques -> cartésiennes (y = nord)
function sph(lonDeg, latDeg, r) {
  const lo = THREE.MathUtils.degToRad(lonDeg), la = THREE.MathUtils.degToRad(latDeg);
  return new THREE.Vector3(r * Math.cos(la) * Math.cos(lo), r * Math.sin(la), -r * Math.cos(la) * Math.sin(lo));
}

function gauss(rnd) {
  let u = 0, v = 0;
  while (u === 0) u = rnd();
  while (v === 0) v = rnd();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function makeLevel(id, opts) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);
  const lvl = { id, group, bodies: [], pickables: [], update: () => {}, ...opts };
  levels[id] = lvl;
  return lvl;
}

function addBody(lvl, data, obj, { focus = 5, labelClass = '', pick = null } = {}) {
  const el = document.createElement('button');
  el.className = 'label ' + labelClass;
  el.textContent = data.name;
  el.addEventListener('click', e => { e.stopPropagation(); select(body); });
  labelsLayer.appendChild(el);
  const body = { data, obj, focus, el, level: lvl.id };
  lvl.bodies.push(body);
  if (pick) { pick.userData.body = body; lvl.pickables.push(pick); }
  return body;
}

function sprite(color, scale, opacity = 1, tex = GLOW) {
  const m = new THREE.SpriteMaterial({ map: tex, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending });
  const s = new THREE.Sprite(m);
  s.scale.setScalar(scale);
  return s;
}

function pointsCloud(positions, colors, size, opacity = 1) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const m = new THREE.PointsMaterial({
    size, map: DOT, vertexColors: true, transparent: true, opacity,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true,
  });
  return new THREE.Points(g, m);
}

function circle(radius, color, opacity, segments = 256, dashed = false) {
  const pts = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
  }
  const g = new THREE.BufferGeometry().setFromPoints(pts);
  const m = dashed
    ? new THREE.LineDashedMaterial({ color, transparent: true, opacity, dashSize: radius * 0.04, gapSize: radius * 0.03 })
    : new THREE.LineBasicMaterial({ color, transparent: true, opacity });
  const l = new THREE.LineLoop(g, m);
  if (dashed) l.computeLineDistances();
  return l;
}

// ---------- Fond d'étoiles ----------
const starfield = (() => {
  const N = makeNoise(99);
  const pos = [], col = [];
  const n = Math.round(5000 * DETAIL);
  for (let i = 0; i < n; i++) {
    const u = N.rnd() * 2 - 1, a = N.rnd() * Math.PI * 2, r = 2500;
    const s = Math.sqrt(1 - u * u);
    pos.push(r * s * Math.cos(a), r * u, r * s * Math.sin(a));
    const t = N.rnd(), b = 0.4 + N.rnd() * 0.6;
    const c = t < 0.15 ? [1, 0.75, 0.6] : t < 0.35 ? [0.75, 0.85, 1] : [1, 1, 1];
    col.push(c[0] * b, c[1] * b, c[2] * b);
  }
  const p = pointsCloud(pos, col, 7, 0.9);
  p.material.sizeAttenuation = false;
  p.material.size = 2.2 * Math.min(window.devicePixelRatio, 2) / 2 + 0.6;
  scene.add(p);
  return p;
})();

// ================= 1. Système solaire =================
const J2000 = Date.UTC(2000, 0, 1, 12);
let simDays = (Date.now() - J2000) / 86400000;
let daysPerSecond = 30;

const auToUnits = au => 12 * Math.pow(au, 0.55);
const kmToRadius = km => 0.3 + 0.26 * Math.sqrt(km / 1000);

function buildSolar() {
  const lvl = makeLevel('solar', { camPos: new THREE.Vector3(0, 60, 95), target: new THREE.Vector3(), min: 1.2, max: 400, stars: true });
  const g = lvl.group;

  g.add(new THREE.AmbientLight(0xffffff, 0.09));
  const light = new THREE.PointLight(0xfff2dd, 3.2, 0, 0);
  g.add(light);

  // Soleil
  const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(3, 64, 32), new THREE.MeshBasicMaterial({ map: sunTexture() }));
  g.add(sunMesh);
  const sunGlow = sprite(0xffcc66, 20, 0.85);
  g.add(sunGlow);
  addBody(lvl, SUN, sunMesh, { focus: 14, labelClass: 'big', pick: sunMesh });

  const planets = [];
  PLANETS.forEach((p, i) => {
    const r = kmToRadius(p.radiusKm);
    const dist = auToUnits(p.au);
    const holder = new THREE.Group();
    const tilt = new THREE.Group();
    tilt.rotation.z = THREE.MathUtils.degToRad(p.tilt);
    holder.add(tilt);
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(r, 48, 32),
      new THREE.MeshStandardMaterial({ map: planetTexture(p, i + 11), roughness: 1, metalness: 0 }),
    );
    tilt.add(mesh);
    g.add(holder);

    if (p.id === 'earth') {
      const atmo = sprite(0x6aa8ff, r * 3.2, 0.35);
      holder.add(atmo);
    }
    if (p.rings) {
      const inner = r * (p.rings === 'saturn' ? 1.25 : 1.6), outer = r * (p.rings === 'saturn' ? 2.3 : 2.0);
      const geo = new THREE.RingGeometry(inner, outer, 128, 1);
      const pos = geo.attributes.position, uv = geo.attributes.uv, v = new THREE.Vector3();
      for (let k = 0; k < pos.count; k++) {
        v.fromBufferAttribute(pos, k);
        uv.setXY(k, (v.length() - inner) / (outer - inner), 0.5);
      }
      const ring = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: ringTexture(p.rings), side: THREE.DoubleSide, transparent: true, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2;
      tilt.add(ring);
    }

    const orbit = circle(dist, p.dwarf ? 0x886a55 : 0x3b5a9a, p.dwarf ? 0.35 : 0.45);
    if (p.id === 'pluto') orbit.rotation.x = THREE.MathUtils.degToRad(17); // Pluton : orbite inclinée
    g.add(orbit);

    const body = addBody(lvl, p, holder, { focus: Math.max(r * 6, 3.2), labelClass: p.dwarf ? 'dim' : '', pick: mesh });
    planets.push({ p, holder, mesh, dist, orbit, body, spin: Math.sign(p.day) * 0.4 * Math.pow(10 / Math.abs(p.day), 0.3) });

    if (p.id === 'earth') {
      const moonMesh = new THREE.Mesh(
        new THREE.SphereGeometry(kmToRadius(1737) * 0.55, 32, 16),
        new THREE.MeshStandardMaterial({ map: planetTexture({ type: 'rocky', palette: [[80, 80, 82], [150, 150, 150], [200, 200, 198]] }, 77), roughness: 1 }),
      );
      const moonPivot = new THREE.Group();
      moonPivot.add(moonMesh);
      moonMesh.position.x = 2.0;
      holder.add(moonPivot);
      const mb = addBody(lvl, MOON, moonMesh, { focus: 2.2, labelClass: 'dim small', pick: moonMesh });
      mb.hideFar = 40;
      planets.moon = moonPivot;
    }
  });

  // Ceintures
  const N = makeNoise(5);
  const makeBelt = (au1, au2, n, color, thick) => {
    const pos = [], col = [];
    for (let i = 0; i < n; i++) {
      const au = au1 + (au2 - au1) * Math.pow(N.rnd(), 0.9);
      const r = auToUnits(au), a = N.rnd() * Math.PI * 2;
      pos.push(Math.cos(a) * r, gauss(N.rnd) * thick, Math.sin(a) * r);
      const b = 0.5 + N.rnd() * 0.5;
      col.push(color[0] * b, color[1] * b, color[2] * b);
    }
    const pts = pointsCloud(pos, col, 0.35, 0.9);
    pts.material.blending = THREE.NormalBlending;
    g.add(pts);
    return pts;
  };
  const astBelt = makeBelt(2.2, 3.3, Math.round(3500 * DETAIL), [0.75, 0.68, 0.6], 0.35);
  const kuiper = makeBelt(30, 50, Math.round(5000 * DETAIL), [0.6, 0.7, 0.85], 2.5);
  const a1 = new THREE.Object3D(); a1.position.set(auToUnits(2.75), 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), 2.2);
  const a2 = new THREE.Object3D(); a2.position.set(auToUnits(42), 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.9);
  g.add(a1, a2);
  addBody(lvl, BELTS.asteroid, a1, { focus: 30, labelClass: 'dim small' });
  addBody(lvl, BELTS.kuiper, a2, { focus: 90, labelClass: 'dim small' });

  lvl.update = (dt) => {
    simDays += daysPerSecond * dt;
    planets.forEach(({ p, holder, mesh, dist, spin }) => {
      const L = THREE.MathUtils.degToRad(p.L0 + 360 * simDays / (p.period * 365.25));
      holder.position.set(Math.cos(L) * dist, 0, -Math.sin(L) * dist);
      if (p.id === 'pluto') holder.position.applyAxisAngle(new THREE.Vector3(1, 0, 0), THREE.MathUtils.degToRad(17));
      mesh.rotation.y += spin * dt;
    });
    if (planets.moon) planets.moon.rotation.y = (simDays / 27.32) * Math.PI * 2;
    sunMesh.rotation.y += dt * 0.03;
    astBelt.rotation.y += dt * 0.004 * Math.min(daysPerSecond, 60) / 30;
    kuiper.rotation.y += dt * 0.0006 * Math.min(daysPerSecond, 60) / 30;
    updateDate();
  };
  return lvl;
}

// ================= 2. Étoiles voisines =================
function buildStars() {
  const LY = 4; // unités par année-lumière
  const lvl = makeLevel('stars', { camPos: new THREE.Vector3(40, 70, 120), target: new THREE.Vector3(), min: 2, max: 500, stars: true });
  const g = lvl.group;
  [5, 10, 15, 20, 25, 40].forEach(ly => {
    const c = circle(ly * LY, 0x3a5a8a, ly % 10 === 0 ? 0.45 : 0.25, 160, ly === 40);
    g.add(c);
    const o = new THREE.Object3D(); o.position.set(ly * LY * 0.7071, 0, ly * LY * 0.7071);
    g.add(o);
    const el = document.createElement('div');
    el.className = 'label static';
    el.textContent = `${ly} a.l.`;
    labelsLayer.appendChild(el);
    lvl.bodies.push({ obj: o, el, static: true, level: 'stars' });
  });
  STARS.forEach(s => {
    const p = sph(s.ra * 15, s.dec, s.dist * LY);
    const holder = new THREE.Group();
    holder.position.copy(p);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.35 * s.size, 20, 12), new THREE.MeshBasicMaterial({ color: s.color }));
    holder.add(core, sprite(s.color, 4 * s.size, 0.9));
    g.add(holder);
    if (s.dist > 0) {
      const lineG = new THREE.BufferGeometry().setFromPoints([p, new THREE.Vector3(p.x, 0, p.z)]);
      g.add(new THREE.Line(lineG, new THREE.LineBasicMaterial({ color: 0x5577aa, transparent: true, opacity: 0.35 })));
      const foot = new THREE.Mesh(new THREE.CircleGeometry(0.25, 12), new THREE.MeshBasicMaterial({ color: 0x5577aa, transparent: true, opacity: 0.5, side: THREE.DoubleSide }));
      foot.rotation.x = -Math.PI / 2; foot.position.set(p.x, 0, p.z);
      g.add(foot);
    }
    const hit = new THREE.Mesh(new THREE.SphereGeometry(1.4, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
    holder.add(hit);
    addBody(lvl, s, holder, { focus: 12, labelClass: s.id === 'sol' ? 'here' : '', pick: hit });
  });
  return lvl;
}

// ================= Générateur de galaxies =================
const ARM_K = 4.7; // 1/tan(12°) : angle d'enroulement des bras
const armAngle = (r, k, r0 = 4) => k * Math.PI / 2 + ARM_K * Math.log(r / r0);

function spiralGalaxy({ R = 50, n = 40000, seed = 1, sun = false, armColor = [0.6, 0.75, 1], bulgeColor = [1, 0.85, 0.6], thick = 0.25 }) {
  const N = makeNoise(seed);
  const rnd = N.rnd;
  const s = R / 50;
  const pos = [], col = [];
  const push = (x, y, z, c, b = 1) => { pos.push(x * s, y * s, z * s); col.push(c[0] * b, c[1] * b, c[2] * b); };
  const nArms = Math.round(n * 0.62), nBulge = Math.round(n * 0.14), nDisk = Math.round(n * 0.16), nBar = Math.round(n * 0.08);
  for (let i = 0; i < nArms; i++) {
    const k = rnd() < 0.68 ? (rnd() < 0.5 ? 1 : 3) : (rnd() < 0.5 ? 0 : 2);
    const r = 4 + Math.min(46, -Math.log(1 - rnd() * 0.97) * 13);
    const th = armAngle(r, k);
    const spread = 0.6 + r * 0.03;
    const x = Math.cos(th) * r + gauss(rnd) * spread, z = Math.sin(th) * r + gauss(rnd) * spread;
    const pink = rnd() < 0.06;
    const c = pink ? [1, 0.45, 0.65] : armColor;
    push(x, gauss(rnd) * thick * 1.2, z, c, 0.55 + rnd() * 0.45);
  }
  for (let i = 0; i < nBulge; i++) {
    const r = Math.abs(gauss(rnd)) * 2.4;
    const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, q = Math.sqrt(1 - u * u);
    push(r * q * Math.cos(a), r * u * 0.7, r * q * Math.sin(a), bulgeColor, 0.5 + rnd() * 0.5);
  }
  for (let i = 0; i < nBar; i++) {
    const t = gauss(rnd) * 2.4, w = gauss(rnd) * 0.8;
    const ang = Math.PI / 2;
    push(Math.cos(ang) * t - Math.sin(ang) * w, gauss(rnd) * 0.4, Math.sin(ang) * t + Math.cos(ang) * w, bulgeColor, 0.6 + rnd() * 0.4);
  }
  for (let i = 0; i < nDisk; i++) {
    const r = Math.min(50, -Math.log(1 - rnd() * 0.99) * 11);
    const a = rnd() * Math.PI * 2;
    push(Math.cos(a) * r, gauss(rnd) * thick, Math.sin(a) * r, [0.85, 0.82, 0.8], 0.15 + rnd() * 0.25);
  }
  if (sun) {
    const phi = sunAngle();
    for (let i = 0; i < n * 0.04; i++) {
      const r = 21 + rnd() * 10;
      const th = phi + ARM_K * Math.log(r / 26) * 0.6;
      push(Math.cos(th) * r + gauss(rnd) * 0.8, gauss(rnd) * thick, Math.sin(th) * r + gauss(rnd) * 0.8, armColor, 0.35 + rnd() * 0.4);
    }
  }
  return { pos, col };
}
const sunAngle = () => armAngle(26, 0) + Math.PI / 4;

function irregularGalaxy({ R, n, seed, color }) {
  const N = makeNoise(seed); const rnd = N.rnd;
  const pos = [], col = [];
  const clumps = Array.from({ length: 6 }, () => [gauss(rnd) * R * 0.4, gauss(rnd) * R * 0.15, gauss(rnd) * R * 0.3]);
  for (let i = 0; i < n; i++) {
    const c = clumps[Math.floor(rnd() * clumps.length)];
    pos.push(c[0] + gauss(rnd) * R * 0.3, c[1] + gauss(rnd) * R * 0.12, c[2] + gauss(rnd) * R * 0.25);
    const b = 0.4 + rnd() * 0.6, pink = rnd() < 0.08;
    const cc = pink ? [1, 0.5, 0.7] : color;
    col.push(cc[0] * b, cc[1] * b, cc[2] * b);
  }
  return { pos, col };
}

function ellipticalGalaxy({ R, n, seed, color }) {
  const N = makeNoise(seed); const rnd = N.rnd;
  const pos = [], col = [];
  for (let i = 0; i < n; i++) {
    const r = Math.abs(gauss(rnd)) * R * 0.4;
    const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, q = Math.sqrt(1 - u * u);
    pos.push(r * q * Math.cos(a) * 1.3, r * u * 0.8, r * q * Math.sin(a));
    const b = 0.4 + rnd() * 0.6;
    col.push(color[0] * b, color[1] * b, color[2] * b);
  }
  return { pos, col };
}

// ================= 3. Voie lactée =================
function buildGalaxy() {
  const lvl = makeLevel('galaxy', { camPos: new THREE.Vector3(0, 58, 50), target: new THREE.Vector3(), min: 3, max: 300, stars: true });
  const g = lvl.group;
  const { pos, col } = spiralGalaxy({ n: Math.round(60000 * DETAIL), seed: 3, sun: true });
  g.add(pointsCloud(pos, col, 0.75, 0.85));
  g.add(sprite(0xffd9a0, 22, 0.55));

  // Halo d'amas globulaires
  const N = makeNoise(8);
  const hp = [], hc = [];
  for (let i = 0; i < 160; i++) {
    const r = 4 + Math.abs(gauss(N.rnd)) * 18;
    const u = N.rnd() * 2 - 1, a = N.rnd() * Math.PI * 2, q = Math.sqrt(1 - u * u);
    hp.push(r * q * Math.cos(a), r * u, r * q * Math.sin(a));
    hc.push(1, 0.85, 0.6);
  }
  g.add(pointsCloud(hp, hc, 0.9, 0.8));

  // Centre
  const center = new THREE.Object3D();
  g.add(center);
  const cHit = new THREE.Mesh(new THREE.SphereGeometry(2.5, 12, 8), new THREE.MeshBasicMaterial({ visible: false }));
  center.add(cHit);
  addBody(lvl, GALAXY_INFO.center, center, { focus: 14, pick: cHit });

  // Voie lactée (vue d'ensemble)
  const top = new THREE.Object3D(); top.position.set(0, 12, 0);
  g.add(top);
  addBody(lvl, GALAXY_INFO.milkyway, top, { focus: 110, labelClass: 'big' });

  // Soleil
  const phi = sunAngle();
  const sunPos = new THREE.Vector3(Math.cos(phi) * 26, 0, Math.sin(phi) * 26);
  const sunObj = new THREE.Group(); sunObj.position.copy(sunPos);
  sunObj.add(sprite(0xffee88, 2.2, 1));
  const marker = circle(1.6, 0xffdd55, 0.9, 64);
  sunObj.add(marker);
  g.add(sunObj);
  addBody(lvl, GALAXY_INFO.sun, sunObj, { focus: 10, labelClass: 'here' });

  // Bras
  const armPoint = (k, phiT, rTarget) => {
    let best = null;
    for (let n = -4; n <= 4; n++) {
      const r = 4 * Math.exp((phiT + 2 * Math.PI * n - k * Math.PI / 2) / ARM_K);
      if (r > 6 && r < 48 && (!best || Math.abs(r - rTarget) < Math.abs(best - rTarget))) best = r;
    }
    return new THREE.Vector3(Math.cos(phiT) * best, 0, Math.sin(phiT) * best);
  };
  const armSpots = { perseus: [phi + 0.5, 34], sagittarius: [phi - 0.6, 20], scutum: [phi + Math.PI, 20], norma: [phi + Math.PI * 0.55, 30] };
  GALAXY_INFO.arms.forEach(a => {
    const o = new THREE.Object3D();
    o.position.copy(armPoint(a.arm, ...armSpots[a.id]));
    g.add(o);
    addBody(lvl, a, o, { focus: 35, labelClass: 'dim' }).hideFar = 95;
  });
  const orion = new THREE.Object3D();
  orion.position.copy(sunPos).multiplyScalar(1.12).applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.12);
  g.add(orion);
  addBody(lvl, GALAXY_INFO.orion, orion, { focus: 18, labelClass: 'dim' }).hideFar = 50;

  // Objets remarquables positionnés par longitude galactique depuis le Soleil
  const toCenter = sunPos.clone().negate().normalize();
  const rotDir = new THREE.Vector3(Math.sin(phi), 0, -Math.cos(phi));
  GALAXY_INFO.features.forEach(f => {
    const l = THREE.MathUtils.degToRad(f.l), b = THREE.MathUtils.degToRad(f.b || 0);
    const d = f.dly / 1000;
    const dir = toCenter.clone().multiplyScalar(Math.cos(l)).add(rotDir.clone().multiplyScalar(Math.sin(l))).multiplyScalar(Math.cos(b));
    dir.y = Math.sin(b);
    const o = new THREE.Group();
    o.position.copy(sunPos).addScaledVector(dir, d);
    o.add(sprite(f.id === 'omegacen' ? 0xffe2a8 : f.id === 'crab' ? 0x9fd8ff : 0xff8fb5, 1.4, 0.95));
    g.add(o);
    addBody(lvl, f, o, { focus: 8, labelClass: 'small' }).hideFar = 45;
  });
  lvl.update = dt => { g.rotation.y -= dt * 0.004; };
  lvl.target = new THREE.Vector3();
  return lvl;
}

// ================= 4. Groupe local =================
function buildLocal() {
  const U = 12500; // années-lumière par unité
  const BOOST = 3; // galaxies dessinées 3 fois plus grandes pour être visibles
  const lvl = makeLevel('local', { camPos: new THREE.Vector3(40, 90, 130), target: new THREE.Vector3(-45, -30, -75), min: 3, max: 900, stars: false });
  const g = lvl.group;
  LOCAL_GROUP.forEach((gx, i) => {
    const p = sph(gx.l, gx.b, gx.dist / U);
    const holder = new THREE.Group();
    holder.position.copy(p);
    const R = Math.max(gx.diam / 2 / U * BOOST, 0.4);
    let cloud, n;
    if (gx.kind === 'spiral') {
      n = Math.round((gx.id === 'm33' ? 6000 : 14000) * DETAIL);
      cloud = spiralGalaxy({ R, n, seed: 20 + i, armColor: gx.color.map(c => c * 0.75), bulgeColor: [1, 0.85, 0.6], thick: 0.4 });
    } else if (gx.kind === 'irregular') {
      cloud = irregularGalaxy({ R, n: Math.round(2500 * DETAIL), seed: 20 + i, color: gx.color });
    } else {
      cloud = ellipticalGalaxy({ R, n: Math.round(1500 * DETAIL), seed: 20 + i, color: gx.color });
    }
    const pts = pointsCloud(cloud.pos, cloud.col, Math.max(R * 0.05, 0.12), 1);
    holder.add(pts);
    holder.add(sprite(new THREE.Color(...gx.color), R * 3.2, 0.35));
    if (gx.id === 'm31') holder.rotation.set(1.25, 0.3, 0.2);
    else if (gx.id === 'm33') holder.rotation.set(0.9, -0.4, 0);
    else holder.rotation.set(i * 0.7, i * 1.3, 0);
    const hit = new THREE.Mesh(new THREE.SphereGeometry(Math.max(R * 1.2, 1.2), 10, 8), new THREE.MeshBasicMaterial({ visible: false }));
    holder.add(hit);
    g.add(holder);
    const gb = addBody(lvl, gx, holder, { focus: Math.max(R * 4.5, 3), labelClass: gx.id === 'lg_mw' ? 'here' : gx.kind === 'spiral' ? 'big' : 'small', pick: hit });
    if (['sgrd', 'm32', 'm110', 'smc'].includes(gx.id)) gb.hideFar = 90;
  });
  const lgObj = new THREE.Object3D(); lgObj.position.set(-60, 50, -80);
  g.add(lgObj);
  addBody(lvl, LOCAL_GROUP_INFO, lgObj, { focus: 260, labelClass: 'dim' });
  return lvl;
}

// ================= 5. Univers =================
const logR = dMly => 60 * Math.log10(1 + dMly / 5);

function buildUniverse() {
  const lvl = makeLevel('universe', { camPos: new THREE.Vector3(170, 250, 540), target: new THREE.Vector3(), min: 3, max: 1200, stars: false });
  const g = lvl.group;

  // Toile cosmique stylisée
  const N = makeNoise(31); const rnd = N.rnd;
  const nodes = [];
  for (let i = 0; i < 420; i++) {
    const r = 228 * Math.cbrt(rnd());
    const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, q = Math.sqrt(1 - u * u);
    nodes.push(new THREE.Vector3(r * q * Math.cos(a), r * u, r * q * Math.sin(a)));
  }
  const pos = [], col = [];
  const nPer = Math.round(30 * DETAIL);
  nodes.forEach((a, i) => {
    const near = nodes.map((b, j) => [a.distanceToSquared(b), j]).filter(x => x[1] !== i).sort((x, y) => x[0] - y[0]).slice(0, 3);
    near.forEach(([, j]) => {
      if (j < i) return;
      const b = nodes[j];
      for (let k = 0; k < nPer; k++) {
        const t = rnd();
        const jit = 1.8;
        pos.push(a.x + (b.x - a.x) * t + gauss(rnd) * jit, a.y + (b.y - a.y) * t + gauss(rnd) * jit, a.z + (b.z - a.z) * t + gauss(rnd) * jit);
        const br = 0.35 + rnd() * 0.5;
        col.push(0.55 * br, 0.6 * br, 1 * br);
      }
    });
    for (let k = 0; k < nPer * 1.5; k++) {
      pos.push(a.x + gauss(rnd) * 2.5, a.y + gauss(rnd) * 2.5, a.z + gauss(rnd) * 2.5);
      col.push(1, 0.75, 0.5);
    }
  });
  g.add(pointsCloud(pos, col, 2.2, 0.9));

  // Fond diffus cosmologique
  const cmbR = logR(45700);
  const cmb = new THREE.Mesh(new THREE.SphereGeometry(cmbR, 64, 32), new THREE.MeshBasicMaterial({ map: cmbTexture(), transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false }));
  cmb.renderOrder = -1;
  g.add(cmb);

  UNIVERSE.forEach(o => {
    const holder = new THREE.Group();
    let focus = 30, cls = '';
    if (o.id === 'laniakea') {
      const c = sph(o.dir[0], o.dir[1], logR(220));
      const rad = c.length() * 1.04;
      holder.position.copy(c);
      const shell = new THREE.Mesh(new THREE.SphereGeometry(rad, 48, 24), new THREE.MeshBasicMaterial({ color: 0x7fb0ff, transparent: true, opacity: 0.05, depthWrite: false, blending: THREE.AdditiveBlending }));
      holder.add(shell, circle(rad, 0x8fbfff, 0.5, 200));
      const lab = new THREE.Object3D(); lab.position.set(0, rad * 0.75, 0);
      holder.add(lab);
      g.add(holder);
      addBody(lvl, o, lab, { focus: rad * 3, labelClass: 'big' });
      return;
    }
    if (o.id === 'cmb' || o.id === 'observable' || o.id === 'beyond') {
      const r = o.id === 'beyond' ? cmbR * 1.18 : cmbR;
      holder.position.copy(sph(o.dir[0], o.dir[1], r));
      if (o.id === 'beyond') holder.add(sprite(0xb48cff, 30, 0.6));
      g.add(holder);
      addBody(lvl, o, holder, { focus: o.id === 'beyond' ? 300 : 260, labelClass: o.id === 'beyond' ? 'here' : 'big' });
      return;
    }
    holder.position.copy(o.dist ? sph(o.dir[0], o.dir[1], logR(o.dist)) : new THREE.Vector3());
    if (o.ring) {
      holder.add(circle(26, 0x99aacc, 0.5, 96, true));
      holder.children[0].rotation.x = 1.2;
      cls = 'dim';
    } else {
      holder.add(sprite(o.id === 'u_lg' ? 0xffee99 : o.id === 'gnz11' ? 0xff7a5a : 0xffd2a0, o.id === 'u_lg' ? 6 : 9, 0.95));
    }
    if (o.id === 'u_lg') cls = 'here';
    const hit = new THREE.Mesh(new THREE.SphereGeometry(5, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
    holder.add(hit);
    g.add(holder);
    addBody(lvl, o, holder, { focus, labelClass: cls, pick: hit });
  });
  lvl.update = dt => { cmb.rotation.y += dt * 0.005; };
  return lvl;
}

// ---------- Interface ----------
const panel = document.getElementById('panel');
const listPanel = document.getElementById('list');
const dateEl = document.getElementById('date');
const timeBar = document.getElementById('time');
const scaleEl = document.getElementById('scale');
const tabs = document.getElementById('tabs');

function updateDate() {
  if (current?.id !== 'solar') return;
  const d = new Date(J2000 + simDays * 86400000);
  dateEl.textContent = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

LEVELS.forEach(l => {
  const b = document.createElement('button');
  b.textContent = l.label;
  b.dataset.level = l.id;
  b.addEventListener('click', () => setLevel(l.id));
  tabs.appendChild(b);
});

document.querySelectorAll('#time [data-speed]').forEach(b => b.addEventListener('click', () => {
  daysPerSecond = Number(b.dataset.speed);
  document.querySelectorAll('#time [data-speed]').forEach(x => x.classList.toggle('on', x === b));
}));
document.getElementById('now').addEventListener('click', () => { simDays = (Date.now() - J2000) / 86400000; });

function showPanel(d) {
  panel.querySelector('h2').textContent = d.name;
  panel.querySelector('.sub').textContent = d.subtitle || '';
  const tbl = panel.querySelector('dl');
  tbl.innerHTML = '';
  (d.facts || []).forEach(([k, v]) => {
    const dt = document.createElement('dt'); dt.textContent = k;
    const dd = document.createElement('dd'); dd.textContent = v;
    tbl.append(dt, dd);
  });
  panel.querySelector('.desc').textContent = d.description || '';
  const f = panel.querySelector('.fact');
  f.hidden = !d.fact;
  f.querySelector('span').textContent = d.fact || '';
  panel.scrollTop = 0;
  panel.classList.add('open');
  listPanel.classList.remove('open');
}

document.getElementById('close').addEventListener('click', () => { panel.classList.remove('open'); deselect(); });
document.getElementById('listBtn').addEventListener('click', () => {
  if (listPanel.classList.toggle('open')) { panel.classList.remove('open'); renderList(); }
});
document.getElementById('listClose').addEventListener('click', () => listPanel.classList.remove('open'));
document.getElementById('home').addEventListener('click', () => { deselect(); panel.classList.remove('open'); flyTo(homeView(current), current.target.clone()); });

function renderList() {
  const ul = listPanel.querySelector('ul');
  ul.innerHTML = '';
  current.bodies.filter(b => !b.static).forEach(b => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.innerHTML = `<strong></strong><small></small>`;
    btn.querySelector('strong').textContent = b.data.name;
    btn.querySelector('small').textContent = b.data.subtitle || '';
    btn.addEventListener('click', () => select(b));
    li.appendChild(btn);
    ul.appendChild(li);
  });
}

// ---------- Caméra ----------
let fly = null;
const tmpV = new THREE.Vector3();
function worldPos(obj, out = new THREE.Vector3()) { return obj.getWorldPosition(out); }

function flyTo(pos, target, dur = 1.4, follow = null) {
  fly = { t: 0, dur, fromPos: camera.position.clone(), fromTarget: controls.target.clone(), pos, target, follow };
}

function select(body) {
  if (body.static) return;
  deselect();
  selected = body;
  body.el.classList.add('sel');
  showPanel(body.data);
  const tgt = worldPos(body.obj);
  const dir = camera.position.clone().sub(controls.target).normalize();
  if (dir.y < 0.15) { dir.y = 0.25; dir.normalize(); }
  const followOffset = dir.multiplyScalar(body.focus * (camera.aspect < 1 ? 1.4 : 1));
  flyTo(null, null, 1.6, { body, offset: followOffset });
}

function deselect() {
  if (selected) selected.el.classList.remove('sel');
  selected = null;
}

let lastFollowPos = null;

// En mode portrait le champ horizontal est étroit : on recule la caméra.
function homeView(lvl) {
  const f = camera.aspect < 1 ? Math.min(2.1, 0.9 / camera.aspect) : 1;
  return lvl.camPos.clone().sub(lvl.target).multiplyScalar(f).add(lvl.target);
}

function setLevel(id) {
  const lvl = levels[id];
  if (!lvl || lvl === current) return;
  document.getElementById('fade').classList.add('on');
  setTimeout(() => {
    if (current) current.group.visible = false;
    deselect();
    panel.classList.remove('open');
    listPanel.classList.remove('open');
    current = lvl;
    lvl.group.visible = true;
    starfield.visible = lvl.stars;
    labelsLayer.querySelectorAll('.label').forEach(el => { el.style.display = 'none'; });
    controls.minDistance = lvl.min;
    controls.maxDistance = lvl.max;
    const home = homeView(lvl);
    camera.position.copy(home).sub(lvl.target).multiplyScalar(1.6).add(lvl.target);
    controls.target.copy(lvl.target);
    flyTo(home, lvl.target.clone(), 1.8);
    const info = LEVELS.find(l => l.id === id);
    scaleEl.textContent = info.scale;
    timeBar.hidden = id !== 'solar';
    tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.level === id));
    tabs.querySelector('.on')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    document.getElementById('fade').classList.remove('on');
    updateDate();
  }, 250);
}

// ---------- Sélection au toucher ----------
const raycaster = new THREE.Raycaster();
let down = null;
renderer.domElement.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; fly = fly?.follow ? fly : null; });
renderer.domElement.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8 || performance.now() - down.t > 400) return;
  const m = new THREE.Vector2((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(m, camera);
  const hits = raycaster.intersectObjects(current.pickables, false);
  if (hits.length) select(hits[0].object.userData.body);
});
controls.addEventListener('start', () => { if (fly && !fly.follow) fly = null; if (fly?.follow) fly.dur = Math.min(fly.dur, fly.t + 0.01); });

// ---------- Boucle ----------
const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function updateLabels() {
  const w = window.innerWidth, h = window.innerHeight;
  const camDist = camera.position.distanceTo(controls.target);
  current.bodies.forEach(b => {
    worldPos(b.obj, tmpV);
    const d = tmpV.distanceTo(camera.position);
    tmpV.project(camera);
    const hidden = tmpV.z > 1 || tmpV.z < -1 || Math.abs(tmpV.x) > 1.2 || Math.abs(tmpV.y) > 1.2 || (b.hideFar && d > b.hideFar && b !== selected);
    if (hidden) { b.el.style.display = 'none'; return; }
    b.el.style.display = '';
    const x = (tmpV.x * 0.5 + 0.5) * w, y = (-tmpV.y * 0.5 + 0.5) * h;
    b.el.style.transform = `translate(-50%, 0) translate(${x.toFixed(1)}px, ${(y + 8).toFixed(1)}px)`;
  });
  void camDist;
}

let lastT = performance.now();
function animate() {
  requestAnimationFrame(animate);
  const now = performance.now();
  const dt = Math.min((now - lastT) / 1000, 0.1);
  lastT = now;
  if (!current) return;
  current.update(dt);
  scene.updateMatrixWorld();

  if (fly) {
    fly.t += dt;
    const k = ease(Math.min(1, fly.t / fly.dur));
    let pos = fly.pos, target = fly.target;
    if (fly.follow) {
      target = worldPos(fly.follow.body.obj);
      pos = target.clone().add(fly.follow.offset);
    }
    camera.position.lerpVectors(fly.fromPos, pos, k);
    controls.target.lerpVectors(fly.fromTarget, target, k);
    if (fly.t >= fly.dur) {
      lastFollowPos = fly.follow ? target.clone() : null;
      fly = null;
    }
  } else if (selected && lastFollowPos) {
    // suivre l'objet sélectionné s'il se déplace (planètes)
    const p = worldPos(selected.obj);
    const delta = p.clone().sub(lastFollowPos);
    camera.position.add(delta);
    controls.target.add(delta);
    lastFollowPos.copy(p);
  }
  controls.update();
  starfield.position.copy(camera.position);
  updateLabels();
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- Démarrage ----------
const loading = document.getElementById('loading');
const steps = [
  ['Allumage du Soleil et des planètes…', buildSolar],
  ['Placement des étoiles voisines…', buildStars],
  ['Enroulement de la Voie lactée…', buildGalaxy],
  ['Rassemblement du Groupe local…', buildLocal],
  ['Tissage de la toile cosmique…', buildUniverse],
];
let si = 0;
function nextStep() {
  if (si < steps.length) {
    loading.querySelector('p').textContent = steps[si][0];
    requestAnimationFrame(() => setTimeout(() => { steps[si][1](); si++; nextStep(); }, 20));
    return;
  }
  setLevel('solar');
  setTimeout(() => loading.classList.add('done'), 300);
  requestAnimationFrame(animate);
}
nextStep();

// ---------- Hors-ligne ----------
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
