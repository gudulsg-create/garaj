// Garaj — Koliye Düşür: aynı iki eşya değince bir büyüğü olur. Çizginin üstünde durursa oyun biter.
import { dunyaKur, cisimEkle, cisimSil, darbe, fizikAdim } from '../../uc/fizik.js';

export const W = 360;
export const H = 500;
export const CIZGI = 92;
export const BIRAKMA_Y = 46;
export const TEKER = [['Misket', 13], ['Gazoz kapağı', 18], ['Kurabiye', 25], ['Çay tabağı', 32], ['Duvar saati', 40], ['Plak', 49], ['Basket topu', 59], ['Yastık', 70], ['Puf', 82], ['Halı', 95]].map(([ad, r]) => ({ ad, r }));
const BEKLE = 0.5; const TASMA = 1.6;

export function tekerKur(rast = Math.random) {
  const dunya = dunyaKur({ g: 1300, duvar: { sol: 0, sag: W, alt: H } });
  return { rast, dunya, teker: [], eldeki: Math.floor(rast() * 3), siradaki: Math.floor(rast() * 5), bekle: 0, puan: 0,
    tasma: 0, bitti: false, pat: [], sonId: 0, degisti: false, sallama: 2, sarsinti: 0, odul: [], zincir: 0, zincirSure: 0, vurus: [] };
}
const kis = (x, r) => Math.max(r, Math.min(W - r, x));
export const sigdir = (s, x) => kis(x, TEKER[s.eldeki].r);

function ekle(s, o) {
  const r = TEKER[o.k].r;
  const c = cisimEkle(s.dunya, { sekil: 'daire', r, yogunluk: 1 / Math.PI, surtunme: 0.47, sekme: 0.17,
    sonum: 0.62, yas: 0, ez: 0, ...o });
  s.sonId = c.id; return c;
}
export function birak(s, x) {
  if (s.bitti || s.bekle > 0) return false;
  s.teker.push(ekle(s, { k: s.eldeki, x: sigdir(s, x + (s.rast() - 0.5) * 0.4), y: BIRAKMA_Y }));
  s.eldeki = s.siradaki; s.siradaki = Math.floor(s.rast() * 5); s.bekle = BEKLE; s.degisti = false; s.istek = null; s.dusen = (s.dusen ?? 0) + 1; return true;
}
/** Bekleme dolmadan bırakılan eşya kaybolmaz: son istenen yer tutulur, süre dolunca düşer. Hemen düştüyse true. */
export function birakIste(s, x) { if (birak(s, x)) return true; if (!s.bitti) s.istek = x; return false; }
export function degistir(s) {
  if (s.bitti || s.degisti) return false;
  [s.eldeki, s.siradaki] = [s.siradaki, s.eldeki]; s.degisti = true; return true;
}
export function salla(s, yon) {
  if (s.bitti || !s.sallama || !s.teker.length || Math.abs(yon) !== 1) return false;
  s.sallama--; s.sarsinti = 1;
  for (let i = 0; i < s.teker.length; i++) {
    const c = hazirla(s, i);
    const j = c.m * (1.2 - c.r / 160);
    darbe(c, yon * 245 * j, -210 * j, c.x, c.y + c.r / 4);
  }
  return true;
}

function birlestir(s, a, b) {
  const k = a.k + 1; const x = (a.x + b.x) / 2; const y = (a.y + b.y) / 2;
  cisimSil(s.dunya, a); cisimSil(s.dunya, b);
  s.zincir++; s.zincirSure = 0.9;
  const kat = Math.min(5, s.zincir); const puan = ((k * (k + 1)) / 2 + (k === TEKER.length ? 100 : 0)) * kat;
  s.puan += puan; s.pat.push({ x, y, r: a.r, t: 0, k, kat, puan });
  if (k >= 7 && !s.odul[k]) { s.odul[k] = true; s.sallama = Math.min(3, s.sallama + 1); }
  if (k === TEKER.length) return;
  const r = TEKER[k].r;
  const c = ekle(s, { k, x: kis(x, r), y: Math.min(H - r, y), aci: a.aci, ez: 0.7,
    vx: (a.vx + b.vx) / 2, vy: (a.vy + b.vy) / 2, va: (a.va + b.va) * a.r ** 2 / (2 * r ** 2) });
  s.teker.push(c);
}

// Yeni dairenin kapladığı ek alanı ters kütle oranında paylaş, hızları koru.
function yerAc(s, c) {
  for (const b of s.teker) {
    if (b === c) continue;
    const dx = b.x - c.x; const dy = b.y - c.y; const l = Math.hypot(dx, dy);
    const pay = c.r + b.r - l; if (pay <= 0) continue;
    const j = pay / (c.im + b.im); const x = l ? dx / l : 1; const y = l ? dy / l : 0;
    b.x += x * j * b.im; b.y += y * j * b.im;
    c.x -= x * j * c.im; c.y -= y * j * c.im;
    b.uyku = false; b.sakin = 0;
  }
}

function hazirla(s, i) {
  const c = s.teker[i];
  if (c.im == null) s.teker[i] = ekle(s, c);
  return s.teker[i];
}

function adim(s, dt) {
  for (const p of s.pat) p.t += dt;
  if (s.pat.length) s.pat = s.pat.filter((p) => p.t < 0.6 - 1e-9);
  s.sarsinti = Math.max(0, s.sarsinti - 2.5 * dt);
  s.zincirSure = Math.max(0, s.zincirSure - dt); if (s.zincirSure < 1e-9) s.zincir = s.zincirSure = 0;
  if (s.bitti) return;
  s.bekle = Math.max(0, s.bekle - dt); if (s.istek != null && s.bekle <= 0) birak(s, s.istek);
  for (let i = 0; i < s.teker.length; i++) {
    const c = hazirla(s, i);
    c.yas += dt; c.ez = Math.max(0, c.ez - dt * 3.6);
  }
  fizikAdim(s.dunya, dt);
  const biten = new Set(); const oncekiId = s.sonId;
  for (const p of s.dunya.temas) {
    const { a, b, x, y } = p; if (biten.has(a) || biten.has(b)) continue;
    if (a.k === b.k) { biten.add(a); biten.add(b); birlestir(s, a, b); continue; }
    const guc = p.guc / p.mn;
    if (guc > 95) {
      s.vurus.push({ x, y, guc });
      for (const c of [a, b]) if (c.im) c.ez = Math.max(c.ez, Math.min(1, guc / 620));
    }
  }
  if (biten.size) {
    s.teker = s.teker.filter((c) => !biten.has(c));
    for (const c of s.teker) if (c.id > oncekiId) yerAc(s, c);
  }
  for (const c of s.teker) { c.x = kis(c.x, c.r); c.y = Math.min(H - c.r, c.y); }
  const tasiyor = s.teker.some((c) => c.yas > 1 && c.y - c.r < CIZGI && c.vx ** 2 + c.vy ** 2 < 12 ** 2);
  if (tasiyor) s.tasma += dt;
  else if (!s.teker.some((c) => c.yas > 1 && c.y - c.r < CIZGI)) s.tasma = 0;
  if (s.tasma > TASMA) s.bitti = true;
}
export function tekerAdim(s, dt) {
  s.vurus = []; const n = Math.ceil(dt * 120);
  for (let i = 0; i < n; i++) adim(s, dt / n);
}
