// « Ciel de ce soir » : le ciel réel au-dessus de l'utilisateur, avec gyroscope et boussole.
import * as THREE from '../vendor/three.module.js';
import { BRIGHT_STARS, CONSTELLATIONS, GALAXY_EXTRA } from './extra2.js';
import { PLANETS, SUN, MOON, STARS } from './data.js';
import { geo, altAz, lst, galToEq, moonPhase, phaseName, compass } from './astro.js';

const R = 500;
const BRIGHT = { moon: -10, venus: -4, jupiter: -2.5, mars: -1, saturn: 0.5, mercury: 0, uranus: 5.7, neptune: 7.8 };
const D2R = Math.PI / 180;
// Direction 3D à partir de l'azimut (depuis le nord, vers l'est) et de la hauteur. Nord = -Z, Est = +X.
const dirOf = (az, alt, r = R) => new THREE.Vector3(
  Math.sin(az * D2R) * Math.cos(alt * D2R) * r, Math.sin(alt * D2R) * r, -Math.cos(az * D2R) * Math.cos(alt * D2R) * r);

const STAR_TEXT = {
  polaris: ['Elle indique le nord à moins d\'un degré près : toutes les étoiles semblent tourner autour d\'elle.', 'Elle n\'est que la 48ᵉ étoile la plus brillante du ciel.'],
  rigel: ['Une supergéante bleue 120 000 fois plus lumineuse que le Soleil, à environ 860 années-lumière.', 'Rigel signifie « le pied » en arabe : c\'est le pied d\'Orion.'],
  arcturus: ['Géante orange à 37 années-lumière, l\'étoile la plus brillante de l\'hémisphère nord céleste.', 'Sa lumière a servi à allumer l\'Exposition universelle de Chicago en 1933.'],
  antares: ['Supergéante rouge, « rivale de Mars » en grec, à cause de sa couleur.', 'Placée à la place du Soleil, elle s\'étendrait au-delà de Mars.'],
  deneb: ['Une supergéante blanche extrêmement lumineuse, peut-être à 2 600 années-lumière.', 'C\'est l\'une des étoiles les plus lointaines visibles à l\'œil nu.'],
  capella: ['En réalité deux géantes jaunes en orbite serrée, à 43 années-lumière.', 'C\'est la 6ᵉ étoile la plus brillante du ciel.'],
  aldebaran: ['Géante orange, « l\'œil du Taureau », à 65 années-lumière.', 'La sonde Pioneer 10 passera à proximité dans environ 2 millions d\'années.'],
  canopus: ['Deuxième étoile la plus brillante du ciel, à 310 années-lumière.', 'Les sondes spatiales l\'utilisent souvent comme repère de navigation.'],
  betelgeuse: ['Supergéante rouge en fin de vie, à environ 550 années-lumière.', 'Elle explosera en supernova d\'ici 100 000 ans.'],
  spica: ['Un couple d\'étoiles bleues très chaudes, si proches qu\'elles sont déformées en œufs.', 'Hipparque a découvert la précession des équinoxes en l\'observant.'],
  regulus: ['Étoile bleue qui tourne si vite qu\'elle est fortement aplatie.', 'Elle est presque sur l\'écliptique : la Lune passe parfois devant.'],
  alcyone: ['Le plus bel amas d\'étoiles à l\'œil nu, à 444 années-lumière.', 'On en voit 6 ou 7 à l\'œil nu, plus de 1 000 au télescope.'],
  algol: ['L\'« étoile du démon » : son éclat baisse tous les 2,9 jours quand une compagne passe devant.', 'Les Anciens la voyaient comme l\'œil de Méduse.'],
  mizar: ['Avec sa voisine Alcor, elle forme un test de bonne vue célèbre.', 'Ce fut la première étoile double vue au télescope.'],
  albireo: ['Superbe couple orange et bleu au petit télescope.', 'C\'est le bec du Cygne.'],
};

const ofCons = c => {
  const noArt = ['Orion', 'Andromède', 'Ophiuchus', 'Cassiopée', 'Persée', 'Pégase'];
  const fem = ['Grande Ourse', 'Petite Ourse', 'Croix du Sud', 'Lyre', 'Vierge', 'Carène', 'Grue', 'Baleine'];
  const v = /^[AEIOUÉH]/.test(c);
  if (noArt.includes(c)) return 'de la constellation ' + (v ? 'd\'' : 'de ') + c;
  if (fem.includes(c)) return 'de la constellation de la ' + c;
  return 'de la constellation ' + (v ? 'de l\'' : 'du ') + c;
};

export function createSky(api) {
  const { makeLevel, addBody, sprite, camera, renderer, scene, DOT, labelsLayer } = api;
  const lvl = makeLevel('sky', { custom: true, camPos: new THREE.Vector3(), target: new THREE.Vector3(), min: 0, max: 0, stars: false });
  const g = lvl.group;

  const loc = Object.assign({ lat: 48.8566, lon: 2.3522, name: 'Paris (position par défaut)' }, JSON.parse(localStorage.getItem('univers-loc') || '{}'));
  const st = { yaw: 180, pitch: 25, fov: 70, offsetH: 0, gyro: false, q: null, alphaOff: null, items: [], lastCalc: 0, anim: null, sunAlt: -90 };

  // Sol et horizon
  const ground = new THREE.Mesh(new THREE.SphereGeometry(R * 1.05, 48, 16, 0, Math.PI * 2, Math.PI / 2 + 0.002, Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x060a10, side: THREE.BackSide, transparent: true, opacity: 0.94, depthWrite: false }));
  ground.renderOrder = 5;
  g.add(ground);
  const hz = [];
  for (let i = 0; i <= 256; i++) { const a = (i / 256) * Math.PI * 2; hz.push(new THREE.Vector3(Math.cos(a) * R, 0, Math.sin(a) * R)); }
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(hz), new THREE.LineBasicMaterial({ color: 0x5a7ab0, transparent: true, opacity: 0.6 })));
  const glow = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.99, R * 0.99, 30, 64, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x2a4a80, transparent: true, opacity: 0.12, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.position.y = 10;
  g.add(glow);
  ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'].forEach((n, i) => {
    const o = new THREE.Object3D(); o.position.copy(dirOf(i * 45, 1.5));
    g.add(o);
    const el = document.createElement('div');
    el.className = 'label static cardinal' + (i % 2 ? ' minor' : '');
    el.textContent = n;
    labelsLayer.appendChild(el);
    lvl.bodies.push({ obj: o, el, static: true, level: 'sky' });
  });

  // Voie lactée
  const mwPos = [], mwCol = [], mwEq = [];
  const rnd = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
  for (let i = 0; i < 5000; i++) {
    const l = rnd() * 360;
    const center = Math.exp(-Math.pow(Math.min(l, 360 - l) / 70, 2));
    let u = 0, v = 0; while (u === 0) u = rnd(); v = rnd();
    const b = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) * (3 + center * 5);
    mwEq.push(galToEq(l, b));
    mwPos.push(0, 0, 0);
    const k = 0.18 + center * 0.35 + rnd() * 0.1;
    mwCol.push(k * 0.85, k * 0.9, k);
  }
  const mwGeo = new THREE.BufferGeometry();
  mwGeo.setAttribute('position', new THREE.Float32BufferAttribute(mwPos, 3));
  mwGeo.setAttribute('color', new THREE.Float32BufferAttribute(mwCol, 3));
  const mwMat = new THREE.PointsMaterial({ size: 9, map: DOT, vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending });
  const milky = new THREE.Points(mwGeo, mwMat);
  milky.frustumCulled = false;
  g.add(milky);

  // Étoiles
  const starById = {};
  BRIGHT_STARS.forEach(([id, name, ra, dec, mag, cons, color, link]) => {
    const s = sprite(color, Math.max(3.6, 14 * Math.pow(10, -0.13 * mag)), 1);
    g.add(s);
    const linked = link && STARS.find(x => x.id === link);
    const txt = STAR_TEXT[id] || STAR_TEXT[id.replace('_s', '')];
    const gx = id === 'betelgeuse' ? GALAXY_EXTRA.find(x => x.id === 'betelgeuse_g') : null;
    const data = {
      id, name, subtitle: `Constellation : ${cons}`,
      facts: [['Magnitude', mag.toLocaleString('fr-FR')], ['Constellation', cons], ...(linked || gx ? (linked || gx).facts.slice(0, 2) : [])],
      description: linked?.description || gx?.description || (txt ? txt[0] : `${mag < 1 ? 'L\'une des étoiles les plus brillantes du ciel' : mag < 2 ? 'Une étoile brillante' : 'Une étoile'} ${ofCons(cons)}.`),
      fact: linked?.fact || gx?.fact || (txt ? txt[1] : 'La magnitude mesure l\'éclat : plus elle est petite, plus l\'étoile est brillante.'),
      color,
    };
    const it = { ra: ra * 15, dec, obj: s, mag };
    st.items.push(it);
    starById[id] = it;
    const b = addBody(lvl, data, s, { focus: 0, labelClass: mag < 1.3 ? 'small' : 'small dim', pick: s });
    b.isHidden = () => it.alt < -1 || (mag >= 1.3 && camera.fov > 48 && b !== api.selected());
    b.sky = it;
  });

  // Constellations
  const segCount = CONSTELLATIONS.reduce((n, c) => n + c.lines.length, 0);
  const cGeo = new THREE.BufferGeometry();
  cGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(segCount * 6), 3));
  const cLines = new THREE.LineSegments(cGeo, new THREE.LineBasicMaterial({ color: 0x6f90d8, transparent: true, opacity: 0.45 }));
  cLines.frustumCulled = false;
  g.add(cLines);
  lvl.orbits = [cLines];
  const consLabels = CONSTELLATIONS.map(c => {
    const o = new THREE.Object3D(); g.add(o);
    const el = document.createElement('div');
    el.className = 'label static constel';
    el.textContent = c.name;
    labelsLayer.appendChild(el);
    const ids = [...new Set(c.lines.flat())];
    const b = { obj: o, el, static: true, level: 'sky' };
    lvl.bodies.push(b);
    return { o, ids, b };
  });

  // Planètes, Soleil, Lune
  const PCOL = { mercury: '#d8cfc4', venus: '#fff3d0', mars: '#ff9a6a', jupiter: '#ffe8c8', saturn: '#ffe2a8', uranus: '#b8f0f0', neptune: '#9ab8ff' };
  const moving = [];
  const addMoving = (id, data, obj, cls) => {
    g.add(obj);
    const it = { id, obj };
    moving.push(it);
    const b = addBody(lvl, data, obj, { focus: 0, labelClass: cls, pick: obj });
    b.isHidden = () => it.alt < -1 && b !== api.selected();
    b.sky = it;
    return b;
  };
  addMoving('sun', SUN, sprite('#ffd36b', 40, 1), 'big');
  const moonCanvas = document.createElement('canvas'); moonCanvas.width = moonCanvas.height = 128;
  const moonTex = new THREE.CanvasTexture(moonCanvas); moonTex.colorSpace = THREE.SRGBColorSpace;
  const moonSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex, transparent: true, depthWrite: false }));
  moonSprite.scale.setScalar(16);
  addMoving('moon', MOON, moonSprite, 'big');
  PLANETS.filter(p => p.id !== 'earth' && p.id !== 'pluto').forEach(p => addMoving(p.id, p, sprite(PCOL[p.id], p.id === 'venus' ? 9 : p.id === 'jupiter' ? 8 : 6, 1), 'planet'));

  function drawMoon(phase) {
    const c = moonCanvas.getContext('2d'), S = 128, r = 52;
    c.clearRect(0, 0, S, S);
    const gr = c.createRadialGradient(S / 2, S / 2, r * 0.8, S / 2, S / 2, S / 2);
    gr.addColorStop(0, 'rgba(255,250,230,0.25)'); gr.addColorStop(1, 'rgba(255,250,230,0)');
    c.fillStyle = gr; c.fillRect(0, 0, S, S);
    c.fillStyle = '#2a2c33'; c.beginPath(); c.arc(S / 2, S / 2, r, 0, Math.PI * 2); c.fill();
    // partie éclairée : demi-disque + ellipse (terminateur)
    const k = Math.cos(phase * Math.PI * 2); // 1 nouvelle, -1 pleine
    const waxing = phase < 0.5;
    c.fillStyle = '#f4f0e2';
    c.beginPath();
    c.arc(S / 2, S / 2, r, -Math.PI / 2, Math.PI / 2, !waxing);
    c.ellipse(S / 2, S / 2, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, (k > 0) === waxing);
    c.fill();
    moonTex.needsUpdate = true;
  }

  // ---------- Calcul des positions ----------
  const skyDate = () => new Date(Date.now() + st.offsetH * 3600000);
  function compute() {
    const date = skyDate();
    const L = lst(date, loc.lon);
    st.items.forEach(it => {
      const { alt, az } = altAz(it.ra, it.dec, loc.lat, loc.lon, date, L);
      it.alt = alt; it.az = az;
      it.obj.position.copy(dirOf(az, alt));
    });
    moving.forEach(it => {
      const p = geo(it.id, date);
      const { alt, az } = altAz(p.ra, p.dec, loc.lat, loc.lon, date, L);
      it.alt = alt; it.az = az; it.ra = p.ra; it.dec = p.dec;
      it.obj.position.copy(dirOf(az, alt, R * 0.98));
      if (it.id === 'sun') st.sunAlt = alt;
    });
    const mp = moonPhase(date);
    st.moonPhase = mp;
    drawMoon(mp.phase);
    const arr = mwGeo.attributes.position.array;
    mwEq.forEach((e, i) => {
      const { alt, az } = altAz(e.ra, e.dec, loc.lat, loc.lon, date, L);
      const v = dirOf(az, alt, R * 1.02);
      arr[i * 3] = v.x; arr[i * 3 + 1] = v.y; arr[i * 3 + 2] = v.z;
    });
    mwGeo.attributes.position.needsUpdate = true;
    const ca = cGeo.attributes.position.array; let k = 0;
    CONSTELLATIONS.forEach(c => c.lines.forEach(([a, b]) => {
      [starById[a], starById[b]].forEach(s => { ca[k++] = s.obj.position.x; ca[k++] = s.obj.position.y; ca[k++] = s.obj.position.z; });
    }));
    cGeo.attributes.position.needsUpdate = true;
    consLabels.forEach(({ o, ids, b }) => {
      const v = new THREE.Vector3();
      ids.forEach(id => v.add(starById[id].obj.position));
      v.normalize().multiplyScalar(R);
      o.position.copy(v);
      b.isHidden = () => v.y < 0;
    });
    // Couleur du ciel selon la hauteur du Soleil
    const s = st.sunAlt;
    const day = THREE.MathUtils.clamp((s + 12) / 18, 0, 1);
    skyColor.copy(NIGHT).lerp(DAY, day * day);
    const starOp = 1 - day * 0.85;
    st.items.forEach(it => { it.obj.material.opacity = starOp * (it.alt < 0 ? 0.25 : 1); });
    mwMat.opacity = 0.55 * (1 - day);
    lvl.onCompute?.();
  }
  const NIGHT = new THREE.Color(0x03040b), DAY = new THREE.Color(0x3d6fb0), skyColor = new THREE.Color(0x03040b);

  // ---------- Contrôle de la vue ----------
  let active = false;
  const pointers = new Map();
  let pinch0 = null;
  const el = renderer.domElement;
  el.addEventListener('pointerdown', e => { if (!active) return; pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); st.anim = null; if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), fov: st.fov }; } });
  el.addEventListener('pointermove', e => {
    if (!active || !pointers.has(e.pointerId)) return;
    const p = pointers.get(e.pointerId);
    if (pointers.size === 2 && pinch0) {
      p.x = e.clientX; p.y = e.clientY;
      const [a, b] = [...pointers.values()];
      st.fov = THREE.MathUtils.clamp(pinch0.fov * pinch0.d / Math.hypot(a.x - b.x, a.y - b.y), 15, 100);
      return;
    }
    const k = st.fov / window.innerHeight;
    if (!st.gyro) {
      st.yaw -= (e.clientX - p.x) * k;
      st.pitch = THREE.MathUtils.clamp(st.pitch + (e.clientY - p.y) * k, -30, 89);
    }
    p.x = e.clientX; p.y = e.clientY;
  });
  const up = e => { pointers.delete(e.pointerId); if (pointers.size < 2) pinch0 = null; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('wheel', e => { if (!active) return; st.fov = THREE.MathUtils.clamp(st.fov * (1 + e.deltaY * 0.001), 15, 100); }, { passive: true });

  // Gyroscope / boussole
  const zee = new THREE.Vector3(0, 0, 1), euler = new THREE.Euler(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5));
  let orient = null;
  const onOrient = e => {
    if (e.alpha == null) return;
    let alpha = e.alpha;
    if (typeof e.webkitCompassHeading === 'number' && !isNaN(e.webkitCompassHeading)) {
      const off = ((360 - e.webkitCompassHeading) - e.alpha + 540) % 360 - 180;
      st.alphaOff = st.alphaOff == null ? off : st.alphaOff + (((off - st.alphaOff + 540) % 360) - 180) * 0.05;
      alpha += st.alphaOff;
    }
    orient = { alpha, beta: e.beta, gamma: e.gamma };
  };
  async function enableGyro() {
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        const r = await DeviceOrientationEvent.requestPermission();
        if (r !== 'granted') return false;
      }
      if (typeof DeviceOrientationEvent === 'undefined') return false;
      window.addEventListener('ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation', onOrient);
      st.gyro = true;
      return true;
    } catch { return false; }
  }
  function disableGyro() {
    st.gyro = false;
    window.removeEventListener('deviceorientationabsolute', onOrient);
    window.removeEventListener('deviceorientation', onOrient);
    orient = null;
  }

  // ---------- Cycle de vie ----------
  let saved = null;
  lvl.enter = () => {
    active = true;
    saved = { fov: camera.fov, bg: scene.background };
    scene.background = skyColor;
    camera.position.set(0, 0, 0);
    camera.rotation.order = 'YXZ';
    // De jour, on montre directement le ciel du soir
    st.offsetH = 0;
    compute();
    if (st.sunAlt > -8) {
      const now = new Date();
      const target = new Date(now); target.setHours(22, 0, 0, 0);
      if (target < now) target.setDate(target.getDate() + 1);
      st.offsetH = Math.round((target - now) / 3600000);
      compute();
      lvl.onNight?.();
    }
    // Viser l'objet le plus brillant au-dessus de l'horizon
    const best = moving.filter(m => m.id !== 'sun' && m.alt > 8).sort((a, b) => (BRIGHT[a.id] ?? 9) - (BRIGHT[b.id] ?? 9))[0];
    st.yaw = best ? best.az : 180; st.pitch = best ? Math.min(45, Math.max(15, best.alt)) : 25;
    st.fov = camera.aspect < 1 ? 90 : 70;
  };
  lvl.exit = () => {
    active = false;
    disableGyro();
    camera.fov = saved?.fov || 55;
    camera.updateProjectionMatrix();
    scene.background = saved?.bg || new THREE.Color(0x02030a);
    camera.rotation.order = 'XYZ';
  };
  lvl.update = dt => {
    const now = performance.now();
    if (now - st.lastCalc > 1000) { st.lastCalc = now; compute(); }
    if (st.anim) {
      st.anim.t += dt;
      const k = Math.min(1, st.anim.t / 1.2), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      let dy = ((st.anim.yaw - st.anim.y0 + 540) % 360) - 180;
      st.yaw = st.anim.y0 + dy * e;
      st.pitch = st.anim.p0 + (st.anim.pitch - st.anim.p0) * e;
      if (k >= 1) st.anim = null;
    }
    if (st.gyro && orient) {
      const orientScreen = (screen.orientation?.angle ?? window.orientation ?? 0) * D2R;
      euler.set(orient.beta * D2R, orient.alpha * D2R, -orient.gamma * D2R, 'YXZ');
      camera.quaternion.setFromEuler(euler);
      camera.quaternion.multiply(q1);
      camera.quaternion.multiply(q0.setFromAxisAngle(zee, -orientScreen));
    } else {
      camera.rotation.set(st.pitch * D2R, -st.yaw * D2R, 0, 'YXZ');
    }
    if (Math.abs(camera.fov - st.fov) > 0.01) { camera.fov += (st.fov - camera.fov) * 0.25; camera.updateProjectionMatrix(); }
  };
  lvl.lookAt = body => {
    const it = body.sky;
    if (!it) return;
    st.anim = { t: 0, y0: st.yaw, p0: st.pitch, yaw: it.az, pitch: THREE.MathUtils.clamp(it.alt, -10, 85) };
    if (st.fov > 60) st.fov = 55;
  };
  lvl.home = () => { st.anim = { t: 0, y0: st.yaw, p0: st.pitch, yaw: 180, pitch: 25 }; st.fov = camera.aspect < 1 ? 90 : 70; };

  lvl.api = {
    loc, st, compute, enableGyro, disableGyro, skyDate,
    setLocation(lat, lon, name) { Object.assign(loc, { lat, lon, name }); localStorage.setItem('univers-loc', JSON.stringify(loc)); compute(); },
    setOffset(h) { st.offsetH = h; compute(); },
    describe(body) {
      const it = body.sky; if (!it) return null;
      return { alt: it.alt, az: it.az, dir: compass(it.az) };
    },
    moonText() { const m = st.moonPhase; return m ? `${phaseName(m.phase)} · ${Math.round(m.illum * 100)} % éclairée` : ''; },
  };
  return lvl;
}
