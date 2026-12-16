// Textures procédurales (générées dans un canvas, aucune image externe).
import * as THREE from '../vendor/three.module.js';

// --- Bruit de valeur 3D, déterministe ---
function makeNoise(seed = 1) {
  const perm = new Uint8Array(512);
  const p = new Uint8Array(256);
  let s = seed * 9301 + 49297;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const vals = new Float32Array(256);
  for (let i = 0; i < 256; i++) vals[i] = rnd();
  const fade = t => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;
  const h = (x, y, z) => vals[perm[perm[perm[x & 255] + (y & 255)] + (z & 255)]];
  function noise(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const xf = x - xi, yf = y - yi, zf = z - zi;
    const u = fade(xf), v = fade(yf), w = fade(zf);
    return lerp(
      lerp(lerp(h(xi, yi, zi), h(xi + 1, yi, zi), u), lerp(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), u), v),
      lerp(lerp(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), u), lerp(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), u), v),
      w);
  }
  function fbm(x, y, z, oct = 5) {
    let a = 0.5, f = 1, sum = 0, norm = 0;
    for (let i = 0; i < oct; i++) { sum += a * noise(x * f, y * f, z * f); norm += a; a *= 0.5; f *= 2.03; }
    return sum / norm;
  }
  return { noise, fbm, rnd };
}

const mix = (a, b, t) => a + (b - a) * t;
function mixColor(c1, c2, t) { return [mix(c1[0], c2[0], t), mix(c1[1], c2[1], t), mix(c1[2], c2[2], t)]; }
function paletteAt(pal, t) {
  t = Math.min(0.9999, Math.max(0, t)) * (pal.length - 1);
  const i = Math.floor(t);
  return mixColor(pal[i], pal[i + 1] || pal[i], t - i);
}

function sphereTexture(w, h, fn) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    const lat = (0.5 - y / h) * Math.PI;
    const cl = Math.cos(lat), sl = Math.sin(lat);
    for (let x = 0; x < w; x++) {
      const lon = (x / w) * Math.PI * 2;
      const px = cl * Math.cos(lon), py = sl, pz = cl * Math.sin(lon);
      const col = fn(px, py, pz, lat);
      const k = (y * w + x) * 4;
      d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; d[k + 3] = col[3] === undefined ? 255 : col[3];
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function planetTexture(planet, seed) {
  const N = makeNoise(seed);
  const W = 512, H = 256;
  switch (planet.type) {
    case 'earth':
      return sphereTexture(W, H, (x, y, z, lat) => {
        const n = N.fbm(x * 2.2 + 3, y * 2.2, z * 2.2, 6);
        const ice = Math.abs(lat) > 1.22 + N.noise(x * 6, y * 6, z * 6) * 0.15;
        if (ice) return [235, 240, 245];
        let col;
        if (n > 0.52) {
          const m = N.fbm(x * 6, y * 6, z * 6, 4);
          const dry = Math.abs(Math.abs(lat) - 0.4) < 0.18 ? 1 : 0;
          col = mixColor([60, 110, 50], [170, 150, 100], Math.min(1, m * 0.8 + dry * 0.5));
          if (n > 0.64) col = mixColor(col, [130, 120, 110], (n - 0.64) * 5);
        } else {
          col = mixColor([10, 30, 90], [30, 80, 150], Math.min(1, n * 1.9));
        }
        const cloud = N.fbm(x * 3 + 10, y * 5, z * 3, 5);
        if (cloud > 0.55) col = mixColor(col, [255, 255, 255], Math.min(0.85, (cloud - 0.55) * 4));
        return col;
      });
    case 'gas':
    case 'ice':
      return sphereTexture(W, H, (x, y, z, lat) => {
        const turb = N.fbm(x * 3, y * 3, z * 3, 5);
        const bands = planet.type === 'gas' ? 9 : 3;
        let t = (Math.sin((lat + turb * (planet.type === 'gas' ? 0.35 : 0.15)) * bands) + 1) / 2;
        t = t * 0.75 + N.fbm(x * 8, y * 20, z * 8, 3) * 0.25;
        let col = paletteAt(planet.palette, t);
        if (planet.id === 'jupiter') {
          // Grande Tache rouge
          const lon = Math.atan2(z, x);
          const dx = (lon - 1.2) * 1.0, dy = (lat + 0.38) * 2.6;
          const r = Math.sqrt(dx * dx + dy * dy);
          if (r < 0.22) col = mixColor([190, 90, 60], col, Math.pow(r / 0.22, 2));
        }
        if (planet.id === 'neptune') {
          const lon = Math.atan2(z, x);
          const dx = (lon + 2) * 1.0, dy = (lat + 0.35) * 2.5;
          const r = Math.sqrt(dx * dx + dy * dy);
          if (r < 0.16) col = mixColor([20, 30, 90], col, Math.pow(r / 0.16, 2));
        }
        return col;
      });
    case 'venus':
      return sphereTexture(W, H, (x, y, z, lat) => {
        const t = N.fbm(x * 2 + N.fbm(x * 3, y * 3, z * 3) * 2, y * 4, z * 2, 5);
        return paletteAt(planet.palette, t);
      });
    case 'mars':
      return sphereTexture(W, H, (x, y, z, lat) => {
        const n = N.fbm(x * 3, y * 3, z * 3, 6);
        let col = paletteAt(planet.palette, n * 1.2 - 0.1);
        if (Math.abs(lat) > 1.3 + N.noise(x * 5, y * 5, z * 5) * 0.12) col = [240, 235, 230];
        return col;
      });
    case 'pluto':
      return sphereTexture(W, H, (x, y, z, lat) => {
        const n = N.fbm(x * 3, y * 3, z * 3, 5);
        let col = paletteAt(planet.palette, n);
        // le « cœur » (Tombaugh Regio)
        const lon = Math.atan2(z, x);
        const dx = (lon - 0.5), dy = lat - 0.25;
        const heart = Math.pow(dx * dx + dy * dy, 0.5) < 0.45 + N.noise(x * 4, y * 4, z * 4) * 0.2;
        if (heart) col = mixColor(col, [240, 230, 215], 0.8);
        return col;
      });
    default: // rocheux à cratères (Mercure, Lune)
      return sphereTexture(W, H, (x, y, z) => {
        let n = N.fbm(x * 4, y * 4, z * 4, 6);
        const c = N.noise(x * 18, y * 18, z * 18);
        if (c > 0.78) n -= (c - 0.78) * 1.5;
        return paletteAt(planet.palette, n);
      });
  }
}

export function sunTexture() {
  const N = makeNoise(7);
  return sphereTexture(512, 256, (x, y, z) => {
    const n = N.fbm(x * 5, y * 5, z * 5, 5);
    const g = N.noise(x * 30, y * 30, z * 30);
    const t = n * 0.8 + g * 0.2;
    return paletteAt([[255, 120, 20], [255, 180, 50], [255, 230, 140], [255, 250, 220]], t);
  });
}

export function cmbTexture() {
  const N = makeNoise(42);
  return sphereTexture(512, 256, (x, y, z) => {
    const n = N.fbm(x * 6, y * 6, z * 6, 6);
    return paletteAt([[20, 40, 140], [60, 150, 230], [240, 220, 120], [230, 110, 40], [190, 40, 30]], (n - 0.25) * 2);
  });
}

// Anneaux : texture 1D radiale (bord intérieur -> extérieur)
export function ringTexture(kind) {
  const N = makeNoise(kind === 'saturn' ? 3 : 5);
  const w = 512;
  const c = document.createElement('canvas');
  c.width = w; c.height = 4;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, 4);
  for (let x = 0; x < w; x++) {
    const t = x / w;
    let a, col;
    if (kind === 'saturn') {
      const n = N.fbm(t * 40, 0.5, 0.5, 4);
      a = 0.25 + n * 0.75;
      if (t > 0.62 && t < 0.67) a *= 0.08; // division de Cassini
      if (t < 0.12) a *= t / 0.12 * 0.4;
      if (t > 0.95) a *= (1 - t) / 0.05;
      col = mixColor([170, 150, 120], [230, 215, 185], n);
    } else {
      a = (Math.abs(Math.sin(t * 40)) > 0.97 ? 0.6 : 0.03);
      col = [180, 200, 210];
    }
    for (let y = 0; y < 4; y++) {
      const k = (y * w + x) * 4;
      img.data[k] = col[0]; img.data[k + 1] = col[1]; img.data[k + 2] = col[2]; img.data[k + 3] = Math.round(a * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Disque lumineux doux, utilisé pour les étoiles, halos et particules
export function glowTexture(inner = 'rgba(255,255,255,1)', mid = 'rgba(255,255,255,0.35)', size = 128) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.2, mid);
  g.addColorStop(0.5, 'rgba(255,255,255,0.06)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export { makeNoise };
