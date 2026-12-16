// Calculs astronomiques simplifiés (précision de l'ordre du degré, largement suffisante à l'œil nu).
// Éléments orbitaux J2000 : E. M. Standish, JPL, « Approximate Positions of the Planets ».

const D2R = Math.PI / 180, R2D = 180 / Math.PI;
const norm360 = x => ((x % 360) + 360) % 360;
export const OBLIQUITY = 23.4393;

const EL = {
  mercury: [0.38709927, 0.20563593, 7.00497902, 252.25032350, 77.45779628, 48.33076593, 149472.67411175],
  venus: [0.72333566, 0.00677672, 3.39467605, 181.97909950, 131.60246718, 76.67984255, 58517.81538729],
  earth: [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0, 35999.37244981],
  mars: [1.52371034, 0.09339410, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 19140.30268499],
  jupiter: [5.20288700, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, 3034.74612775],
  saturn: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, 1222.49362201],
  uranus: [19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.95427630, 74.01692503, 428.48202785],
  neptune: [30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574, 218.45945325],
};

export const jd = date => date.getTime() / 86400000 + 2440587.5;
const cent = date => (jd(date) - 2451545) / 36525;

// Position héliocentrique écliptique (UA)
export function helio(id, date) {
  const T = cent(date);
  const [a, e, I, L0, w, O, n] = EL[id];
  const L = L0 + n * T;
  const M = norm360(L - w) * D2R;
  let E = M;
  for (let k = 0; k < 8; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const xp = a * (Math.cos(E) - e), yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const om = (w - O) * D2R, Or = O * D2R, Ir = I * D2R;
  const co = Math.cos(om), so = Math.sin(om), cO = Math.cos(Or), sO = Math.sin(Or), cI = Math.cos(Ir), sI = Math.sin(Ir);
  return [
    (co * cO - so * sO * cI) * xp + (-so * cO - co * sO * cI) * yp,
    (co * sO + so * cO * cI) * xp + (-so * sO + co * cO * cI) * yp,
    (so * sI) * xp + (co * sI) * yp,
  ];
}

function eclToEq([x, y, z]) {
  const e = OBLIQUITY * D2R;
  const ye = y * Math.cos(e) - z * Math.sin(e), ze = y * Math.sin(e) + z * Math.cos(e);
  const r = Math.hypot(x, ye, ze);
  return { ra: norm360(Math.atan2(ye, x) * R2D), dec: Math.asin(ze / r) * R2D, dist: r };
}

// Longitude écliptique géocentrique (°) et coordonnées équatoriales
export function geo(id, date) {
  const E = helio('earth', date);
  if (id === 'sun') { const v = E.map(c => -c); return { ...eclToEq(v), lon: norm360(Math.atan2(v[1], v[0]) * R2D) }; }
  if (id === 'moon') return moon(date);
  const P = helio(id, date);
  const v = [P[0] - E[0], P[1] - E[1], P[2] - E[2]];
  return { ...eclToEq(v), lon: norm360(Math.atan2(v[1], v[0]) * R2D) };
}

function moon(date) {
  const T = cent(date);
  const s = d => Math.sin(d * D2R);
  const lon = 218.32 + 481267.881 * T + 6.29 * s(135.0 + 477198.87 * T) - 1.27 * s(259.3 - 413335.36 * T)
    + 0.66 * s(235.7 + 890534.22 * T) + 0.21 * s(269.9 + 954397.74 * T) - 0.19 * s(357.5 + 35999.05 * T) - 0.11 * s(186.5 + 966404.03 * T);
  const lat = 5.13 * s(93.3 + 483202.02 * T) + 0.28 * s(228.2 + 960400.89 * T) - 0.28 * s(318.3 + 6003.15 * T) - 0.17 * s(217.6 - 407332.21 * T);
  const l = lon * D2R, b = lat * D2R;
  const v = [Math.cos(b) * Math.cos(l), Math.cos(b) * Math.sin(l), Math.sin(b)];
  return { ...eclToEq(v), lon: norm360(lon), dist: 0.00257 };
}

// Temps sidéral local (°)
export function lst(date, lonDeg) {
  return norm360(280.46061837 + 360.98564736629 * (jd(date) - 2451545) + lonDeg);
}

// Équatorial -> horizontal. az compté depuis le nord vers l'est.
export function altAz(raDeg, decDeg, latDeg, lonDeg, date, lstDeg) {
  const H = ((lstDeg ?? lst(date, lonDeg)) - raDeg) * D2R;
  const d = decDeg * D2R, f = latDeg * D2R;
  const sinAlt = Math.sin(d) * Math.sin(f) + Math.cos(d) * Math.cos(f) * Math.cos(H);
  const alt = Math.asin(sinAlt);
  const az = Math.atan2(-Math.cos(d) * Math.sin(H), Math.sin(d) * Math.cos(f) - Math.cos(d) * Math.sin(f) * Math.cos(H));
  return { alt: alt * R2D, az: norm360(az * R2D) };
}

// Équatorial -> galactique (°)
export function eqToGal(raDeg, decDeg) {
  const ra = raDeg * D2R, dec = decDeg * D2R;
  const raGP = 192.85948 * D2R, decGP = 27.12825 * D2R, lNCP = 122.93192;
  const sinb = Math.sin(dec) * Math.sin(decGP) + Math.cos(dec) * Math.cos(decGP) * Math.cos(ra - raGP);
  const b = Math.asin(sinb);
  const y = Math.cos(dec) * Math.sin(ra - raGP);
  const x = Math.sin(dec) * Math.cos(decGP) - Math.cos(dec) * Math.sin(decGP) * Math.cos(ra - raGP);
  return { l: norm360(lNCP - Math.atan2(y, x) * R2D), b: b * R2D };
}
// Galactique -> équatorial (pour dessiner la Voie lactée dans le ciel)
export function galToEq(lDeg, bDeg) {
  const l = lDeg * D2R, b = bDeg * D2R;
  const raGP = 192.85948 * D2R, decGP = 27.12825 * D2R, lNCP = 122.93192 * D2R;
  const sind = Math.sin(b) * Math.sin(decGP) + Math.cos(b) * Math.cos(decGP) * Math.cos(lNCP - l);
  const y = Math.cos(b) * Math.sin(lNCP - l);
  const x = Math.sin(b) * Math.cos(decGP) - Math.cos(b) * Math.sin(decGP) * Math.cos(lNCP - l);
  return { ra: norm360((Math.atan2(y, x) + raGP) * R2D), dec: Math.asin(sind) * R2D };
}

// Phase de la Lune : 0 = nouvelle, 0.5 = pleine
export function moonPhase(date) {
  const e = norm360(geo('moon', date).lon - geo('sun', date).lon);
  return { phase: e / 360, illum: (1 - Math.cos(e * D2R)) / 2 };
}
export function phaseName(p) {
  const n = ['Nouvelle lune', 'Premier croissant', 'Premier quartier', 'Gibbeuse croissante', 'Pleine lune', 'Gibbeuse décroissante', 'Dernier quartier', 'Dernier croissant'];
  return n[Math.floor(((p + 1 / 16) % 1) * 8)];
}

// Cherche les instants où f(date) (angle en °) franchit la valeur cible
function findCrossings(f, target, start, days, step) {
  const out = [];
  let t0 = start.getTime(), v0 = norm360(f(new Date(t0)) - target + 180) - 180;
  const end = t0 + days * 86400000;
  for (let t = t0 + step * 86400000; t <= end; t += step * 86400000) {
    const v = norm360(f(new Date(t)) - target + 180) - 180;
    if ((v0 < 0) !== (v < 0) && Math.abs(v - v0) < 90) {
      const up = v0 < 0;
      let a = t - step * 86400000, b = t;
      for (let k = 0; k < 30; k++) {
        const m = (a + b) / 2;
        const vm = norm360(f(new Date(m)) - target + 180) - 180;
        if ((vm < 0) === up) a = m; else b = m;
      }
      out.push(new Date((a + b) / 2));
    }
    v0 = v;
  }
  return out;
}

export function moonPhases(start, days) {
  const el = d => geo('moon', d).lon - geo('sun', d).lon;
  return [
    ...findCrossings(el, 0, start, days, 0.5).map(d => ({ date: d, type: 'new' })),
    ...findCrossings(el, 180, start, days, 0.5).map(d => ({ date: d, type: 'full' })),
  ].sort((a, b) => a.date - b.date);
}

export function oppositions(id, start, days) {
  return findCrossings(d => geo(id, d).lon - geo('sun', d).lon, 180, start, days, 2);
}

export function compass(az) {
  const n = ['Nord', 'Nord-Est', 'Est', 'Sud-Est', 'Sud', 'Sud-Ouest', 'Ouest', 'Nord-Ouest'];
  return n[Math.round(az / 45) % 8];
}
