// Interface : navigation, fiches, recherche, visite guidée, comparateur, chronologie, quiz, réglages.
import { LEVELS, PLANETS, MOON } from './data.js';
import { PLANET_EXTRA, MOONS, TIMELINE, QUIZ, TOUR, STAR_SIZES } from './extra.js';
import { MISSIONS, METEORS, ECLIPSES, LIGHT_TRIP } from './extra2.js';
import { moonPhases, oppositions } from './astro.js';

const $ = (s, r = document) => r.querySelector(s);
const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v);
  }
  kids.flat().forEach(c => c != null && el.append(c.nodeType ? c : document.createTextNode(c)));
  return el;
};

const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const I = {
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  explore: svg('<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>'),
  home: svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="8" opacity=".5"/>'),
  close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  play: svg('<path d="M7 5v14l12-7z" fill="currentColor" stroke="none"/>'),
  pause: svg('<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/>'),
  prev: svg('<path d="M15 5l-7 7 7 7"/>'),
  next: svg('<path d="M9 5l7 7-7 7"/>'),
  bulb: svg('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'),
  tour: svg('<path d="M4 20c4-1 6-4 7-8s3-7 9-8"/><circle cx="20" cy="4" r="1.5" fill="currentColor"/><circle cx="4" cy="20" r="1.5" fill="currentColor"/>'),
  compare: svg('<circle cx="7" cy="15" r="4"/><circle cx="17" cy="11" r="6"/>'),
  time: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  quiz: svg('<path d="M9.2 9a3 3 0 1 1 4.3 2.7c-.9.4-1.5 1.2-1.5 2.1V15"/><circle cx="12" cy="18.5" r=".6" fill="currentColor"/><circle cx="12" cy="12" r="9.5"/>'),
  list: svg('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>'),
  settings: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  sky: svg('<path d="M3 17h18"/><path d="M5 17a7 7 0 0 1 14 0" opacity=".6"/><circle cx="7" cy="6" r=".9" fill="currentColor"/><circle cx="16" cy="4.5" r=".9" fill="currentColor"/><circle cx="12" cy="9" r=".9" fill="currentColor"/><circle cx="19.5" cy="9.5" r=".7" fill="currentColor"/><path d="M3 20.5h18" opacity=".4"/>'),
  gyro: svg('<circle cx="12" cy="12" r="9.5"/><path d="M14.8 9.2 13 13l-3.8 1.8L11 11z" fill="currentColor"/>'),
  pin: svg('<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  rocket: svg('<path d="M12 15c-1.5 0-3-1.5-3-3 0-4 3-8.5 3-8.5s3 4.5 3 8.5c0 1.5-1.5 3-3 3z"/><path d="M9 12l-3 3v3l3-1.5M15 12l3 3v3l-3-1.5M11 18.5c0 1.5 1 2.5 1 2.5s1-1 1-2.5"/>'),
  calendar: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.4" fill="currentColor"/>'),
  light: svg('<path d="M2 12h6M16 12h6"/><path d="M12 6l6 6-6 6-6-6z"/><path d="M4 8l3 2M4 16l3-2M20 8l-3 2M20 16l-3-2" opacity=".6"/>'),
  info: svg('<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.5v.5"/>'),
  // échelles
  solar: svg('<circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/><ellipse cx="12" cy="12" rx="9.5" ry="4" opacity=".7"/><circle cx="20" cy="10.6" r="1.3" fill="currentColor" stroke="none"/>'),
  stars: svg('<path d="M12 3.5l1.6 4.9h5.1l-4.1 3 1.6 4.9-4.2-3-4.2 3 1.6-4.9-4.1-3h5.1z"/><circle cx="19.5" cy="18.5" r="1" fill="currentColor"/><circle cx="4.5" cy="19" r=".8" fill="currentColor"/>'),
  galaxy: svg('<path d="M12 12c0-2 2-3.5 4-3 3 .7 3.5 5 0 7.5-3.5 2.4-9 1.5-10.5-2.5C4 9.5 7 4.5 12.5 4.5"/><path d="M12 12c0 2-2 3.5-4 3-3-.7-3.5-5 0-7.5" opacity=".7"/>'),
  local: svg('<ellipse cx="8" cy="9" rx="4.5" ry="2.2" transform="rotate(-20 8 9)"/><ellipse cx="17" cy="15.5" rx="3.6" ry="1.6" transform="rotate(25 17 15.5)"/><circle cx="17" cy="6" r="1" fill="currentColor"/><circle cx="6" cy="17" r="1.2" fill="currentColor"/>'),
  universe: svg('<circle cx="12" cy="12" r="9.5"/><path d="M5 9l4 2 3-4 4 3 3-2M6 16l4-3 3 3 4-2" opacity=".75"/>'),
};

const LEVEL_UI = {
  sky: { icon: I.sky, size: 'en direct' },
  solar: { icon: I.solar, size: '≈ 10⁻³ a.l.' },
  stars: { icon: I.stars, size: '≈ 50 a.l.' },
  galaxy: { icon: I.galaxy, size: '≈ 10⁵ a.l.' },
  local: { icon: I.local, size: '≈ 10⁷ a.l.' },
  universe: { icon: I.universe, size: '≈ 10¹¹ a.l.' },
};

const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem('univers-' + k)) ?? d; } catch { return d; } },
  set: (k, v) => localStorage.setItem('univers-' + k, JSON.stringify(v)),
};

let app;

export function initUI(a) {
  app = a;
  $('[data-open=search]').innerHTML = I.search;
  $('[data-open=explore]').innerHTML = I.explore;
  $('#homeBtn').innerHTML = I.home;
  $('#panelClose').innerHTML = I.close;
  $('#sheetClose').innerHTML = I.close;
  $('#tourPrev').innerHTML = I.prev;
  $('#tourNext').innerHTML = I.next;
  $('#tourPlay').innerHTML = I.pause;

  buildDock();
  buildTime();
  buildSky();

  $('[data-open=search]').addEventListener('click', openSearch);
  $('[data-open=explore]').addEventListener('click', openExplore);
  $('#homeBtn').addEventListener('click', () => { closePanel(); app.home(); });
  $('#panelClose').addEventListener('click', () => { closePanel(); app.deselect(); });
  $('#sheetClose').addEventListener('click', closeSheet);
  $('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeSheet(); });
  $('#panel .grab').addEventListener('click', () => $('#panel').classList.toggle('full'));
  setupSwipe($('#panel'), () => { closePanel(); app.deselect(); }, () => $('#panel').classList.add('full'));

  $('#tourPrev').addEventListener('click', () => tourGo(tour.i - 1));
  $('#tourNext').addEventListener('click', () => tourGo(tour.i + 1));
  $('#tourPlay').addEventListener('click', () => { tour.playing = !tour.playing; $('#tourPlay').innerHTML = tour.playing ? I.pause : I.play; });
  $('#tourStop').addEventListener('click', stopTour);

  app.onSelect = body => { if (!tour.on) renderPanel(body); };
  app.onDeselect = () => closePanel();
  app.onLevel = lvl => {
    const info = LEVELS.find(l => l.id === lvl.id);
    $('#levelTitle').textContent = info.label;
    $('#levelScale').textContent = info.scale;
    $('#timebar').hidden = lvl.id !== 'solar';
    $('#skybar').hidden = lvl.id !== 'sky';
    if (lvl.id === 'sky') updateSkyBar();
    document.querySelectorAll('#dock button').forEach(b => b.classList.toggle('on', b.dataset.level === lvl.id));
    $('#dock .on')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    closePanel();
  };
  let frame = 0;
  app.onFrame = () => {
    if (++frame % 6 === 0 && app.current?.id === 'solar') updateDate();
    if (frame % 30 === 0 && app.current?.id === 'sky') { updateSkyBar(); if (app.selected && $('#panel').classList.contains('open')) updateSkyInfo(); }
    if (tour.on) tourTick();
  };

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if ($('#sheet').classList.contains('open')) closeSheet(); else { closePanel(); app.deselect(); } }
    if (e.key === '/' && !$('#sheet').classList.contains('open')) { e.preventDefault(); openSearch(); }
  });

  if (!store.get('welcomed', false)) {
    setTimeout(() => toast('Touchez un nom pour découvrir l\'objet · pincez pour zoomer'), 1600);
    store.set('welcomed', true);
  }
}

function toast(msg, ms = 4200) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), ms);
}

// ---------- Dock des échelles ----------
function buildDock() {
  const dock = $('#dock');
  LEVELS.forEach(l => {
    const b = h('button', { 'data-level': l.id, title: l.label, html: `${LEVEL_UI[l.id].icon}<b>${l.short}</b><small>${LEVEL_UI[l.id].size}</small>` });
    b.addEventListener('click', () => app.setLevel(l.id));
    dock.append(b);
  });
}

// ---------- Temps ----------
const SPEEDS = [[1 / 24, '1 heure / s'], [1, '1 jour / s'], [7, '1 semaine / s'], [30, '1 mois / s'], [91, '3 mois / s'], [365, '1 an / s'], [3650, '10 ans / s']];
let paused = false;
function buildTime() {
  const slider = $('#tSlider');
  slider.value = 3;
  const apply = () => {
    const [v, label] = SPEEDS[slider.value];
    app.time.speed = paused ? 0 : v;
    $('#tSpeed').textContent = paused ? 'En pause' : label;
    $('#tPause').innerHTML = paused ? I.play : I.pause;
  };
  slider.addEventListener('input', () => { paused = false; apply(); });
  $('#tPause').addEventListener('click', () => { paused = !paused; apply(); });
  $('#tNow').addEventListener('click', () => { app.time.now(); toast('Positions des planètes à la date d\'aujourd\'hui'); });
  $('#tReal').addEventListener('click', () => {
    const on = !app.realScale;
    app.setRealScale(on);
    $('#tReal').classList.toggle('on', on);
    toast(on ? 'Distances et tailles réelles : les planètes deviennent presque invisibles ! Touche un nom pour zoomer.' : 'Retour à l\'échelle compressée', 5500);
    if (app.selected) setTimeout(() => app.select(app.selected), 50);
  });
  apply();
}
function updateDate() {
  $('#tDate').textContent = app.time.date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ---------- Fiche d'un objet ----------
function bodyKind(b) {
  const id = b.data.id;
  if (b.data.cat) return b.data.cat;
  if (b.level === 'sky' && !PLANET_EXTRA[id]) return 'Étoile · ciel de ce soir';
  if (PLANET_EXTRA[id]) return PLANET_EXTRA[id].kind;
  const moon = MOONS.find(m => m.id === id);
  if (moon) return 'Lune de ' + PLANETS.find(p => p.id === moon.parent).name;
  if (id === 'halley') return 'Comète';
  if (['voyager1', 'voyager2', 'newhorizons'].includes(id)) return 'Sonde spatiale';
  if (id === 'asteroids' || id === 'kuiper') return 'Ceinture';
  if (id === 'heliosphere') return 'Frontière du Système solaire';
  return { stars: 'Étoile', galaxy: 'Voie lactée', local: 'Galaxie', universe: 'Structure cosmique', solar: 'Système solaire' }[b.level];
}

function bodyTint(b) {
  const d = b.data;
  if (PLANET_EXTRA[d.id]) return PLANET_EXTRA[d.id].color;
  if (d.color && typeof d.color === 'string') return d.color;
  if (Array.isArray(d.color)) return `rgb(${d.color.map(c => Math.round(c * 255)).join(',')})`;
  if (d.palette) return `rgb(${d.palette[1].join(',')})`;
  if (d.id === 'halley') return '#9ff0e4';
  if (b.level === 'solar') return '#7fd6ff';
  if (b.level === 'universe') return '#b18cff';
  return '#ffcf6e';
}

// Dessine une sphère éclairée à partir de la texture équirectangulaire de l'objet
const orbCache = new Map();
function renderOrb(src, id) {
  if (orbCache.has(id)) return orbCache.get(id);
  const S = 168;
  const c = h('canvas', { width: S, height: S });
  const ctx = c.getContext('2d');
  const sw = src.width, sh = src.height;
  const sd = src.getContext('2d').getImageData(0, 0, sw, sh).data;
  const img = ctx.createImageData(S, S);
  const L = [-0.55, 0.45, 0.7], ll = Math.hypot(...L);
  const lit = id !== 'sun';
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const nx = (x + 0.5) / S * 2 - 1, ny = (y + 0.5) / S * 2 - 1, r2 = nx * nx + ny * ny;
    if (r2 > 1) continue;
    const nz = Math.sqrt(1 - r2);
    const lon = Math.atan2(nx, nz) + 0.6, lat = Math.asin(-ny);
    const u = Math.floor((((lon / (Math.PI * 2)) % 1) + 1) % 1 * sw), v = Math.floor((0.5 - lat / Math.PI) * (sh - 1));
    const k = (v * sw + u) * 4;
    let s = 1;
    if (lit) s = 0.08 + 1.05 * Math.max(0, (nx * L[0] - ny * L[1] + nz * L[2]) / ll);
    const edge = Math.min(1, (1 - Math.sqrt(r2)) * 40);
    const o = (y * S + x) * 4;
    img.data[o] = Math.min(255, sd[k] * s); img.data[o + 1] = Math.min(255, sd[k + 1] * s); img.data[o + 2] = Math.min(255, sd[k + 2] * s);
    img.data[o + 3] = 255 * edge;
  }
  ctx.putImageData(img, 0, 0);
  orbCache.set(id, c);
  return c;
}

const radiusOf = id => {
  if (id === 'sun') return 696340;
  if (id === 'moon') return 1737;
  return PLANETS.find(p => p.id === id)?.radiusKm || MOONS.find(m => m.id === id)?.radiusKm;
};
const gravityOf = id => PLANET_EXTRA[id]?.gravity || MOONS.find(m => m.id === id)?.gravity;

function renderPanel(body) {
  const d = body.data;
  const panel = $('#panel');
  const tint = bodyTint(body);
  panel.style.setProperty('--tint', tint);
  const pb = panel.querySelector('.pbody');
  pb.innerHTML = '';

  const orb = body.thumb ? renderOrb(body.thumb, d.id) : h('div', { class: 'orbfake' });
  pb.append(h('div', { class: 'hero' }, orb, h('div', { class: 'ht' },
    h('span', { class: 'kind' }, bodyKind(body)), h('h2', {}, d.name), d.subtitle ? h('p', {}, d.subtitle) : null)));

  if (body.level === 'sky') {
    const box = h('div', { class: 'skyinfo' });
    pb.append(h('div', { class: 'psec' }, h('h3', {}, 'Dans ton ciel'), box));
    const extra = h('div', { class: 'related', style: 'margin-top:10px' });
    if (PLANET_EXTRA[d.id] || MOONS.find(m => m.id === d.id)) {
      extra.append(h('button', { class: 'chip', onclick: () => app.goTo('solar', d.id) }, 'Voir dans le Système solaire'));
    }
    const link = { sirius_s: ['stars', 'sirius'], vega_s: ['stars', 'vega'], altair_s: ['stars', 'altair'], procyon_s: ['stars', 'procyon'], acen_s: ['stars', 'acen'], fomalhaut_s: ['stars', 'fomalhaut'], betelgeuse: ['galaxy', 'betelgeuse_g'], alcyone: ['galaxy', 'pleiades'] }[d.id];
    if (link) extra.append(h('button', { class: 'chip', onclick: () => app.goTo(...link) }, 'Voir en 3D parmi les étoiles'));
    if (extra.children.length) box.after(extra);
    updateSkyInfo(box);
  }
  if (d.facts?.length) {
    pb.append(h('div', { class: 'psec' }, h('h3', {}, 'En chiffres'),
      h('div', { class: 'stats' }, d.facts.map(([k, v]) => h('div', { class: 'stat' + (v.length > 30 ? ' wide' : '') }, h('small', {}, k), h('span', {}, v))))));
  }
  if (d.description) pb.append(h('div', { class: 'psec' }, h('h3', {}, 'Description'), h('p', { class: 'desc' }, d.description)));
  if (d.fact) pb.append(h('div', { class: 'psec' }, h('div', { class: 'fact', html: I.bulb }, h('span', {}, h('b', {}, 'Le saviez-vous ? '), d.fact))));

  // Taille comparée à la Terre
  const rk = radiusOf(d.id);
  if (rk && d.id !== 'earth' && body.level !== 'sky') {
    const max = 110, ratio = rk / 6371;
    const big = Math.max(rk, 6371);
    const px = r => Math.max(3, (r / big) * max);
    const txt = ratio >= 1 ? `${ratio.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} × la Terre` : `${(ratio * 100).toLocaleString('fr-FR', { maximumFractionDigits: ratio < 0.1 ? 1 : 0 })} % de la Terre`;
    pb.append(h('div', { class: 'psec' }, h('h3', {}, 'Taille comparée'),
      h('div', { class: 'sizebar' },
        h('div', {}, h('i', { style: `width:${px(rk)}px;height:${px(rk)}px;background:radial-gradient(circle at 35% 35%,#fff,${tint} 45%,#111)` }), d.name),
        h('div', {}, h('i', { style: `width:${px(6371)}px;height:${px(6371)}px;background:radial-gradient(circle at 35% 35%,#cfe6ff,#3f7fd6 50%,#0b1d3a)` }), 'Terre'),
        h('div', { style: 'margin-left:auto;align-items:flex-end;color:var(--text);font-size:13px' }, txt))));
  }

  // Toi sur cet astre
  const g = gravityOf(d.id);
  if (g && d.id !== 'earth' && body.level !== 'sky') {
    const planet = PLANETS.find(p => p.id === d.id);
    const weight = h('input', { type: 'number', inputmode: 'decimal', value: store.get('weight', 60), min: 1, max: 500 });
    const age = h('input', { type: 'number', inputmode: 'decimal', value: store.get('age', 30), min: 1, max: 130 });
    const wOut = h('b'), aOut = h('b');
    const upd = () => {
      const w = parseFloat(weight.value) || 0, a = parseFloat(age.value) || 0;
      store.set('weight', w); store.set('age', a);
      const kg = w * g / 9.81;
      wOut.textContent = `${kg.toLocaleString('fr-FR', { maximumFractionDigits: kg < 10 ? 1 : 0 })} kg`;
      if (planet) aOut.textContent = `${(a / planet.period).toLocaleString('fr-FR', { maximumFractionDigits: a / planet.period < 10 ? 1 : 0 })} ans`;
    };
    weight.addEventListener('input', upd); age.addEventListener('input', upd);
    upd();
    pb.append(h('div', { class: 'psec' }, h('h3', {}, `Toi sur ${d.id === 'sun' ? 'le Soleil' : d.name}`),
      h('div', { class: 'calc' },
        h('label', {}, 'Ton poids sur Terre (kg)', weight),
        planet ? h('label', {}, 'Ton âge (années terrestres)', age) : null,
        h('div', { class: 'res' },
          h('div', {}, wOut, h('small', {}, d.id === 'sun' ? 'ressenti (si on pouvait s\'y tenir !)' : 'ressenti sur place')),
          planet ? h('div', {}, aOut, h('small', {}, `en années de ${d.name}`)) : h('div', {}, h('b', {}, `${(g / 9.81).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} g`), h('small', {}, 'gravité de surface'))))));
  }

  // Objets liés
  const rel = [];
  MOONS.filter(m => m.parent === d.id).forEach(m => rel.push(m.id));
  if (d.id === 'earth') rel.push('moon');
  const moon = MOONS.find(m => m.id === d.id);
  if (moon) rel.push(moon.parent);
  if (d.id === 'moon') rel.push('earth');
  if (rel.length) {
    pb.append(h('div', { class: 'psec' }, h('h3', {}, moon || d.id === 'moon' ? 'Planète' : 'Lunes principales'),
      h('div', { class: 'related' }, rel.map(id => {
        const b = app.findBody(id);
        return b ? h('button', { class: 'chip', onclick: () => app.select(b) }, b.data.name) : null;
      }))));
  }

  // Précédent / suivant
  const list = app.current.bodies.filter(b => !b.static);
  const i = list.indexOf(body);
  if (list.length > 1) {
    const p = list[(i - 1 + list.length) % list.length], n = list[(i + 1) % list.length];
    pb.append(h('div', { class: 'pnav' },
      h('button', { onclick: () => app.select(p), html: `‹ <b></b>` }),
      h('button', { onclick: () => app.select(n), html: `<b></b> ›` })));
    const bs = pb.querySelectorAll('.pnav b');
    bs[0].textContent = p.data.name; bs[1].textContent = n.data.name;
  }

  pb.scrollTop = 0;
  panel.classList.remove('full');
  panel.classList.add('open');
  app.setPanelShift(true);
}

function closePanel() { $('#panel').classList.remove('open', 'full'); app?.setPanelShift(false); }

// Glisser vers le bas pour fermer (téléphone)
function setupSwipe(el, onClose, onExpand) {
  let y0 = null;
  el.addEventListener('touchstart', e => {
    const body = el.querySelector('.pbody');
    y0 = (body && body.scrollTop > 0 && !e.target.closest('.grab')) ? null : e.touches[0].clientY;
  }, { passive: true });
  el.addEventListener('touchend', e => {
    if (y0 == null) return;
    const dy = e.changedTouches[0].clientY - y0;
    if (dy > 70) { if (el.classList.contains('full')) el.classList.remove('full'); else onClose(); }
    else if (dy < -60) onExpand();
    y0 = null;
  });
}

// ---------- Feuille modale ----------
function openSheet(title, content) {
  $('#sheetTitle').textContent = title;
  const b = $('#sheetBody');
  b.innerHTML = '';
  b.append(content);
  b.scrollTop = 0;
  $('#sheet').classList.add('open');
}
function closeSheet() { $('#sheet').classList.remove('open'); cancelAnimationFrame(lightRaf); }

function openExplore() {
  const tiles = [
    ['Ciel de ce soir', 'Pointe ton iPhone vers le ciel', I.sky, '#7fd6ff', () => { closeSheet(); app.setLevel('sky'); }],
    ['Voyage à la vitesse de la lumière', 'Combien de temps pour aller où ?', I.light, '#fff1a8', openLight],
    ['Événements à venir', 'Éclipses, étoiles filantes, oppositions', I.calendar, '#ff9a6b', openEvents],
    ['Missions spatiales', 'De Spoutnik à Artemis II', I.rocket, '#ff7a90', openMissions],
    ['Visite guidée', 'De la Terre jusqu\'au bord de l\'Univers', I.tour, '#ffcf6e', startTour],
    ['Comparer les tailles', 'Planètes et étoiles côte à côte', I.compare, '#7fd6ff', openCompare],
    ['Chronologie', '13,8 milliards d\'années d\'histoire', I.time, '#b18cff', openTimeline],
    ['Quiz', `10 questions · record : ${store.get('best', 0)}/10`, I.quiz, '#5adc96', openQuiz],
    ['Objets de cette vue', LEVELS.find(l => l.id === app.current.id).label, I.list, '#ff9a6b', openList],
    ['Réglages', 'Orbites, étiquettes, qualité', I.settings, '#8f9bbb', openSettings],
  ];
  openSheet('Explorer', h('div', { class: 'tiles' }, tiles.map(([t, s, icon, c, fn]) =>
    h('button', { class: 'tile', style: `--c:${c}`, onclick: fn, html: icon }, h('b', {}, t), h('small', {}, s)))));
}

function resultItem(b, onPick) {
  const tint = bodyTint(b);
  return h('li', {}, h('button', { onclick: () => onPick(b) },
    h('i', { class: 'dot', style: `--c:${tint}` }),
    h('span', {}, h('b', {}, b.data.name), h('small', {}, b.data.subtitle || '')),
    h('em', {}, LEVELS.find(l => l.id === b.level).short)));
}

function pick(b) { closeSheet(); app.select(b); }

function openSearch() {
  const all = app.allBodies().filter(b => !(b.level === 'sky' && (PLANET_EXTRA[b.data.id] || ['sirius_s', 'vega_s', 'altair_s', 'procyon_s', 'acen_s', 'fomalhaut_s', 'betelgeuse', 'alcyone'].includes(b.data.id))));
  const input = h('input', { type: 'search', placeholder: 'Planète, étoile, galaxie…', autocomplete: 'off', enterkeyhint: 'search' });
  const ul = h('ul', { class: 'results' });
  const run = () => {
    const q = norm(input.value.trim());
    ul.innerHTML = '';
    let res;
    if (!q) res = ['earth', 'saturn', 'proxima', 'sgra', 'm31', 'laniakea', 'halley', 'voyager1'].map(id => app.findBody(id)).filter(Boolean);
    else {
      res = all.map(b => {
        const n = norm(b.data.name), s = norm(b.data.subtitle || ''), dsc = norm(b.data.description || '');
        const score = n.startsWith(q) ? 3 : n.includes(q) ? 2 : s.includes(q) ? 1 : dsc.includes(q) ? 0.5 : 0;
        return [score, b];
      }).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).map(x => x[1]).slice(0, 30);
    }
    if (!res.length) ul.append(h('p', { class: 'note' }, 'Aucun résultat.'));
    res.forEach(b => ul.append(resultItem(b, pick)));
  };
  input.addEventListener('input', run);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { const f = ul.querySelector('button'); f?.click(); } });
  run();
  const wrap = h('div', { class: 'search' }, h('span', { class: 'sicon', html: I.search }), input,
    h('div', { class: 'group-title' }, 'Suggestions et résultats'), ul);
  openSheet('Rechercher', wrap);
  setTimeout(() => input.focus(), 350);
}

function openList() {
  const lvl = app.current;
  openSheet(LEVELS.find(l => l.id === lvl.id).label,
    h('ul', { class: 'results' }, lvl.bodies.filter(b => !b.static).map(b => resultItem(b, pick))));
}

// ---------- Comparateur ----------
function openCompare() {
  const box = h('div');
  const tabs = h('div', { class: 'cmp-tabs' });
  const area = h('div');
  const show = which => {
    tabs.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.k === which));
    area.innerHTML = '';
    if (which === 'planets') {
      const items = [...PLANETS.map(p => ({ id: p.id, name: p.name, r: p.radiusKm })), { id: 'moon', name: 'Lune', r: 1737 }, ...MOONS.filter(m => m.radiusKm > 1000).map(m => ({ id: m.id, name: m.name, r: m.radiusKm }))]
        .sort((a, b) => b.r - a.r);
      const scale = 85 / 69911;
      area.append(h('div', { class: 'cmp' }, h('div', { class: 'cmp-row' }, items.map(it => {
        const px = Math.max(3, it.r * scale * 2);
        const c = PLANET_EXTRA[it.id]?.color || (MOONS.find(m => m.id === it.id) ? `rgb(${MOONS.find(m => m.id === it.id).palette[1].join(',')})` : '#bbb');
        return h('div', { style: 'cursor:pointer', onclick: () => { const b = app.findBody(it.id); if (b) pick(b); } },
          h('i', { style: `width:${px}px;height:${px}px;background:radial-gradient(circle at 35% 35%,#fff,${c} 40%,#111)` }),
          h('b', {}, it.name), h('small', {}, `${Math.round(it.r * 2).toLocaleString('fr-FR')} km`));
      }))));
      area.append(h('p', { class: 'note' }, 'Tailles à l\'échelle. À cette échelle, le Soleil aurait un diamètre de 3 000 pixels : environ 10 Jupiter, ou 109 Terres, côte à côte. Touchez un astre pour le voir en 3D.'));
    } else {
      const max = 230;
      area.append(h('div', { class: 'cmp' }, h('div', { class: 'cmp-row', style: 'align-items:center' }, STAR_SIZES.map(s => {
        const px = Math.max(2, (s.r / STAR_SIZES[STAR_SIZES.length - 1].r) * max);
        return h('div', {}, h('i', { style: `width:${px}px;height:${px}px;background:radial-gradient(circle at 40% 40%,#fff,${s.color} 45%,rgba(0,0,0,.4));box-shadow:0 0 ${Math.min(30, px / 3)}px ${s.color}` }),
          h('b', {}, s.name), h('small', {}, `${s.r.toLocaleString('fr-FR')} × Soleil`));
      }))));
      area.append(h('p', { class: 'note' }, 'Rayons à l\'échelle. Placée au centre du Système solaire, UY Scuti engloutirait toutes les planètes jusqu\'à Jupiter. À côté d\'elle, notre Soleil n\'est qu\'un point de moins d\'un pixel.'));
    }
  };
  [['planets', 'Planètes et lunes'], ['stars', 'Étoiles']].forEach(([k, t]) =>
    tabs.append(h('button', { class: 'chip', 'data-k': k, onclick: () => show(k) }, t)));
  box.append(tabs, area);
  show('planets');
  openSheet('Comparer les tailles', box);
}

// ---------- Chronologie ----------
function openTimeline() {
  openSheet('Chronologie de l\'Univers', h('div', {},
    h('p', { class: 'note', style: 'margin:0 0 14px' }, 'Temps écoulé depuis le Big Bang (Ma : millions d\'années, Ga : milliards d\'années).'),
    h('ol', { class: 'timeline' }, TIMELINE.map(ev => h('li', {},
      h('time', {}, ev.t), h('b', {}, ev.label), h('p', {}, ev.text),
      ev.target ? h('button', { class: 'chip', onclick: () => { closeSheet(); app.goTo(...ev.target); } }, 'Voir en 3D') : null)))));
}

// ---------- Quiz ----------
function openQuiz() {
  const qs = [...QUIZ].sort(() => Math.random() - 0.5).slice(0, 10);
  let i = 0, score = 0;
  const box = h('div', { class: 'quiz' });
  const render = () => {
    box.innerHTML = '';
    if (i >= qs.length) {
      const best = Math.max(store.get('best', 0), score);
      store.set('best', best);
      const msg = score >= 9 ? 'Astronome confirmé !' : score >= 6 ? 'Très bon voyage spatial !' : score >= 3 ? 'Bon début, continue d\'explorer !' : 'L\'Univers a encore plein de secrets pour toi.';
      box.append(h('div', { class: 'end' }, h('div', { class: 'score' }, `${score}/10`), h('p', {}, msg), h('p', { class: 'note' }, `Record : ${best}/10`),
        h('div', { style: 'display:flex;gap:10px;justify-content:center;margin-top:16px' },
          h('button', { class: 'btn', onclick: openQuiz }, 'Rejouer'), h('button', { class: 'btn ghost', onclick: closeSheet }, 'Fermer'))));
      return;
    }
    const q = qs[i];
    const why = h('p', { class: 'why', hidden: '' });
    const next = h('div', { class: 'qnext', hidden: '' }, h('button', { class: 'btn', onclick: () => { i++; render(); } }, i < qs.length - 1 ? 'Question suivante' : 'Voir mon score'));
    const opts = h('div', { class: 'opts' }, q.a.map((a, k) => h('button', {
      onclick: e => {
        if (opts.dataset.done) return;
        opts.dataset.done = 1;
        if (k === q.ok) score++;
        else e.currentTarget.classList.add('ko');
        opts.children[q.ok].classList.add('ok');
        why.textContent = (k === q.ok ? 'Bravo ! ' : 'Raté… ') + q.why;
        why.hidden = false; next.hidden = false;
      },
    }, a)));
    box.append(h('div', { class: 'qhead' }, h('span', {}, `Question ${i + 1} / ${qs.length}`), h('span', {}, `Score : ${score}`)),
      h('div', { class: 'qbar' }, h('i', { style: `width:${(i / qs.length) * 100}%` })),
      h('h4', {}, q.q), opts, why, next);
  };
  render();
  openSheet('Quiz de l\'Univers', box);
}

// ---------- Réglages ----------
function openSettings() {
  const s = app.settings;
  const sw = (key, title, sub) => {
    const t = h('button', { class: 'switch' + (s[key] ? ' on' : ''), 'aria-label': title });
    t.addEventListener('click', () => { s[key] = !s[key]; t.classList.toggle('on', s[key]); app.applySettings(); });
    return h('div', { class: 'setting' }, h('span', {}, title, h('small', {}, sub)), t);
  };
  const seg = h('div', { class: 'seg' }, [['low', 'Éco'], ['auto', 'Auto'], ['high', 'Max']].map(([k, t]) => {
    const b = h('button', { class: s.quality === k ? 'on' : '' }, t);
    b.addEventListener('click', () => { s.quality = k; seg.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); app.applySettings(); });
    return b;
  }));
  openSheet('Réglages', h('div', {},
    h('div', { class: 'settings' },
      sw('orbits', 'Orbites et repères', 'Trajectoires, cercles de distance'),
      sw('labels', 'Étiquettes', 'Noms des objets dans la scène'),
      sw('autoRotate', 'Rotation automatique', 'La caméra tourne doucement'),
      h('div', { class: 'setting' }, h('span', {}, 'Qualité d\'affichage', h('small', {}, 'Éco économise la batterie')), seg)),
    h('div', { class: 'about' },
      h('p', {}, 'Univers 3D fonctionne hors-ligne une fois ajoutée à l\'écran d\'accueil (Safari › Partager › Sur l\'écran d\'accueil).'),
      h('p', {}, 'Données : NASA, ESA, IAU (valeurs arrondies). Textures et galaxies générées par le code. Moteur 3D : Three.js. Les distances et tailles sont compressées pour que tout reste visible ; les vraies valeurs sont dans les fiches.'))));
}

// ---------- Visite guidée ----------
const tour = { on: false, i: 0, t: 0, playing: true, last: 0 };
const STEP = 10;
function startTour() {
  closeSheet(); closePanel();
  tour.on = true; tour.playing = true;
  $('#tourPlay').innerHTML = I.pause;
  document.body.classList.add('touring');
  $('#tourbar').hidden = false;
  tourGo(0);
}
function tourGo(i) {
  if (i < 0) i = 0;
  if (i >= TOUR.length) { stopTour(); toast('Fin de la visite · à vous d\'explorer !'); return; }
  tour.i = i; tour.t = 0; tour.last = performance.now();
  const s = TOUR[i];
  $('#tourText').textContent = s.text;
  $('#tourStep').textContent = `Étape ${i + 1} / ${TOUR.length}`;
  app.goTo(s.level, s.id);
}
function tourTick() {
  const now = performance.now();
  const dt = (now - tour.last) / 1000;
  tour.last = now;
  if (tour.playing) tour.t += dt;
  $('#tourbar .tprog i').style.width = `${((tour.i + Math.min(1, tour.t / STEP)) / TOUR.length) * 100}%`;
  if (tour.t >= STEP) tourGo(tour.i + 1);
}
function stopTour() {
  tour.on = false;
  document.body.classList.remove('touring');
  $('#tourbar').hidden = true;
  if (app.selected) renderPanel(app.selected);
}

// ---------- Ciel de ce soir ----------
function buildSky() {
  $('#sGyro').innerHTML = I.gyro;
  $('#sLoc').innerHTML = I.pin;
  const sky = app.sky;
  app.levels.sky.onNight = () => { $('#sSlider').value = Math.min(24, sky.st.offsetH); toast('Il fait jour : voici le ciel de ce soir à 22 h. Fais glisser pour changer l\'heure.', 5500); };
  $('#sSlider').addEventListener('input', e => { sky.setOffset(parseFloat(e.target.value)); updateSkyBar(); });
  $('#sNow').addEventListener('click', () => { $('#sSlider').value = 0; sky.setOffset(0); updateSkyBar(); });
  $('#sGyro').addEventListener('click', async () => {
    if (sky.st.gyro) { sky.disableGyro(); $('#sGyro').classList.remove('on'); toast('Boussole désactivée : fais glisser pour regarder autour.'); return; }
    const ok = await sky.enableGyro();
    $('#sGyro').classList.toggle('on', ok);
    toast(ok ? 'Pointe ton téléphone vers le ciel. Si le nord est décalé, fais un « 8 » avec le téléphone pour calibrer la boussole.' : 'Gyroscope indisponible sur cet appareil : fais glisser pour regarder autour.', 6500);
  });
  $('#sLoc').addEventListener('click', () => {
    if (!navigator.geolocation) { toast('Localisation indisponible.'); return; }
    toast('Recherche de ta position…');
    navigator.geolocation.getCurrentPosition(pos => {
      sky.setLocation(pos.coords.latitude, pos.coords.longitude, `Ta position (${pos.coords.latitude.toFixed(1)}°, ${pos.coords.longitude.toFixed(1)}°)`);
      updateSkyBar(); toast('Ciel calculé pour ta position.');
    }, () => toast('Position refusée : le ciel reste calculé pour Paris.'), { timeout: 10000, maximumAge: 3600000 });
  });
}
function updateSkyBar() {
  const sky = app.sky;
  const d = sky.skyDate();
  const off = sky.st.offsetH;
  const time = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  const day = Math.abs(off) < 0.25 ? 'Maintenant' : d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
  $('#sTime').textContent = `${day} · ${time}`;
  $('#sPlace').textContent = sky.loc.name;
}
function updateSkyInfo(box = $('#panel .skyinfo')) {
  const b = app.selected;
  if (!box || !b || b.level !== 'sky') return;
  const info = app.sky.describe(b);
  if (!info) return;
  box.innerHTML = '';
  const up = info.alt > 0;
  const stats = h('div', { class: 'stats' },
    h('div', { class: 'stat' }, h('small', {}, 'Hauteur'), h('span', {}, `${Math.round(info.alt)}° ${up ? 'au-dessus' : 'sous'} l'horizon`)),
    h('div', { class: 'stat' }, h('small', {}, 'Direction'), h('span', {}, `${info.dir} (${Math.round(info.az)}°)`)));
  box.append(h('p', { class: 'visible ' + (up ? 'ok' : 'ko') }, up ? 'Visible maintenant dans ton ciel' : 'Sous l\'horizon pour le moment'), stats);
  if (b.data.id === 'moon') box.append(h('p', { class: 'note' }, app.sky.moonText()));
  if (b.data.id === 'sun' && up) box.append(h('p', { class: 'note' }, 'Ne regarde jamais le Soleil directement, surtout avec des jumelles !'));
}

// ---------- Missions spatiales ----------
function openMissions() {
  openSheet('Missions spatiales', h('div', {},
    h('p', { class: 'note', style: 'margin:0 0 14px' }, 'Les grandes étapes de l\'exploration spatiale. Touche « Voir en 3D » pour aller à la destination.'),
    h('ol', { class: 'timeline missions' }, MISSIONS.map(m => h('li', {},
      h('time', {}, `${m.year} · ${m.agency}`), h('b', {}, m.name), h('p', {}, m.text),
      m.target ? h('button', { class: 'chip', onclick: () => { closeSheet(); app.goTo(...m.target); } }, 'Voir en 3D') : null)))));
}

// ---------- Événements à venir ----------
const PNAME = { mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturne', uranus: 'Uranus', neptune: 'Neptune' };
function computeEvents() {
  const now = new Date();
  const ev = [];
  moonPhases(now, 60).forEach(p => ev.push({ date: p.date, icon: p.type === 'full' ? '🌕' : '🌑', title: p.type === 'full' ? 'Pleine lune' : 'Nouvelle lune',
    text: p.type === 'full' ? 'La Lune est entièrement éclairée et se lève au coucher du Soleil.' : 'La Lune est invisible : nuit idéale pour observer les étoiles et la Voie lactée.', target: ['sky', 'moon'] }));
  Object.keys(PNAME).forEach(id => oppositions(id, now, 760).forEach(d => ev.push({ date: d, icon: '🪐', title: `Opposition de ${PNAME[id]}`,
    text: `${PNAME[id]} est à l'opposé du Soleil : visible toute la nuit, au plus près et au plus brillant de l'année.`, target: ['solar', id] })));
  METEORS.forEach(m => {
    let d = new Date(now.getFullYear(), m.m, m.d, 23);
    if (d < now) d = new Date(now.getFullYear() + 1, m.m, m.d, 23);
    ev.push({ date: d, icon: '☄️', title: `Étoiles filantes : ${m.name}`, text: `${m.text} Jusqu'à ${m.zhr} météores par heure au maximum, loin des lumières.` });
  });
  ECLIPSES.forEach(e => {
    const d = new Date(e.date + 'T12:00:00Z');
    if (d > now) ev.push({ date: d, icon: e.type === 'solaire' ? '🌒' : '🌘', title: e.name, text: e.text, target: e.type === 'solaire' ? ['solar', 'sun'] : ['solar', 'moon'], big: e.type === 'solaire' && /totale/.test(e.name) });
  });
  return ev.filter(e => e.date - now < 2.2 * 365 * 86400000).sort((a, b) => a.date - b.date);
}
function openEvents() {
  const now = new Date();
  const list = h('ul', { class: 'events' });
  let lastMonth = '';
  computeEvents().forEach(e => {
    const month = e.date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    if (month !== lastMonth) { list.append(h('li', { class: 'group-title' }, month)); lastMonth = month; }
    const days = Math.round((e.date - now) / 86400000);
    list.append(h('li', { class: 'event' + (e.big ? ' big' : '') },
      h('div', { class: 'eicon' }, e.icon),
      h('div', { class: 'ebody' },
        h('small', {}, `${e.date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} · ${days <= 0 ? 'aujourd\'hui' : days === 1 ? 'demain' : `dans ${days} jours`}`),
        h('b', {}, e.title), h('p', {}, e.text),
        e.target ? h('button', { class: 'chip', onclick: () => { closeSheet(); app.goTo(...e.target); } }, e.target[0] === 'sky' ? 'Voir dans le ciel' : 'Voir en 3D') : null)));
  });
  openSheet('Événements à venir', h('div', {},
    h('p', { class: 'note', style: 'margin:0 0 6px' }, 'Phases de la Lune et oppositions calculées par l\'app ; éclipses d\'après la NASA.'), list));
}

// ---------- Voyage à la vitesse de la lumière ----------
const C_KM = 299792.458, YEAR = 31557600;
function fmtDur(sec) {
  const f = (v, d = 1) => v.toLocaleString('fr-FR', { maximumFractionDigits: d });
  if (sec < 60) return `${f(sec)} s`;
  if (sec < 3600) return `${Math.floor(sec / 60)} min ${Math.round(sec % 60)} s`;
  if (sec < 86400) return `${Math.floor(sec / 3600)} h ${Math.round((sec % 3600) / 60)} min`;
  if (sec < YEAR) return `${f(sec / 86400, sec < 864000 ? 1 : 0)} jours`;
  const y = sec / YEAR;
  if (y < 1e6) return `${f(y, y < 10 ? 2 : 0)} an${y >= 2 ? 's' : ''}`;
  if (y < 1e9) return `${f(y / 1e6)} million${y >= 2e6 ? 's' : ''} d'années`;
  return `${f(y / 1e9)} milliard${y >= 2e9 ? 's' : ''} d'années`;
}
function fmtDist(km) {
  const f = (v, d = 1) => v.toLocaleString('fr-FR', { maximumFractionDigits: d });
  if (km < 1e6) return `${f(km, 0)} km`;
  if (km < 1e9) return `${f(km / 1e6)} millions de km`;
  if (km < 1e12) return `${f(km / 1e9)} milliards de km`;
  const ly = km / (C_KM * YEAR);
  if (ly < 1e6) return `${f(ly, ly < 10 ? 2 : 0)} années-lumière`;
  if (ly < 1e9) return `${f(ly / 1e6)} millions d'années-lumière`;
  return `${f(ly / 1e9)} milliards d'années-lumière`;
}
let lightRaf = 0;
function openLight() {
  const items = LIGHT_TRIP.map(m => {
    const sec = m.km ? m.km / C_KM : m.ly * YEAR;
    const km = m.km || m.ly * C_KM * YEAR;
    return { ...m, sec, km };
  });
  const MAXLOG = Math.log10(items[items.length - 1].sec) + 0.15;
  const clock = h('div', { class: 'lclock' }, '0 s');
  const dist = h('div', { class: 'ldist' }, '0 km');
  const fill = h('i');
  const track = h('div', { class: 'ltrack' }, fill);
  items.forEach(it => track.append(h('span', { style: `left:${(Math.log10(it.sec) / MAXLOG) * 100}%` })));
  const play = h('button', { class: 'btn' }, 'Partir !');
  const rows = items.map(it => h('li', {},
    h('div', { class: 'ldot' }),
    h('div', { class: 'lbody' },
      h('b', {}, it.name),
      h('small', {}, `${fmtDist(it.km)}${it.note ? ' (' + it.note + ')' : ''}`),
      h('div', { class: 'ltimes' },
        h('span', { class: 'lt' }, `⚡ ${fmtDur(it.sec)}`),
        h('span', {}, `🚀 Voyager : ${fmtDur(it.km / 17)}`)),
      it.target ? h('button', { class: 'chip', onclick: () => { cancelAnimationFrame(lightRaf); closeSheet(); app.goTo(...it.target); } }, 'Voir') : null)));
  const ul = h('ol', { class: 'lightlist' }, rows);
  let x = 0, running = false, last = 0;
  const DURATION = 45;
  const step = now => {
    if (!running) return;
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    x = Math.min(MAXLOG, x + (MAXLOG / DURATION) * dt);
    const sec = Math.pow(10, x) - 1;
    clock.textContent = fmtDur(Math.max(0, sec));
    dist.textContent = fmtDist(Math.max(0, sec) * C_KM);
    fill.style.width = `${(x / MAXLOG) * 100}%`;
    items.forEach((it, i) => {
      const reached = sec >= it.sec;
      if (reached && !rows[i].classList.contains('on')) {
        rows[i].classList.add('on');
        rows[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    });
    if (x >= MAXLOG) { running = false; play.textContent = 'Recommencer'; return; }
    lightRaf = requestAnimationFrame(step);
  };
  play.addEventListener('click', () => {
    if (running) { running = false; play.textContent = 'Reprendre'; return; }
    if (x >= MAXLOG) { x = 0; rows.forEach(r => r.classList.remove('on')); }
    running = true; play.textContent = 'Pause'; last = performance.now();
    lightRaf = requestAnimationFrame(step);
  });
  openSheet('Voyage à la vitesse de la lumière', h('div', { class: 'light' },
    h('div', { class: 'lhead' }, h('small', {}, 'Temps écoulé à 300 000 km/s'), clock, dist, track, h('div', { class: 'lrow' }, play)),
    h('p', { class: 'note' }, 'Rien ne va plus vite que la lumière. Le temps défile de plus en plus vite (échelle logarithmique). 🚀 = durée à la vitesse de Voyager 1 (17 km/s).'),
    ul,
    h('p', { class: 'note' }, 'Et le bord de l\'Univers observable ? Impossible à atteindre : l\'espace s\'étend plus vite que la lumière ne peut le traverser.')));
}

export { MOON };
