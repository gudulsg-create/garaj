// Garaj — Lastik Sapanı: sapanla lastik fırlatıp tezgâhtaki paslı tenekeleri devirirsin. Cisimler dönmez, kayar, düşer ve kırılır.
export const W = 640;
export const H = 420;
export const YER = 380;
export const SAPAN = { x: 96, y: 290 };
export const CEKME = 90;
export const TOP_R = 15;
const G = 620; const GUC = 8.6; const KUTLE = { kasa: 1, teneke: 0.7, demir: 60, top: 2.4 }; const DAYANIM = { kasa: 300, teneke: 120, demir: Infinity };

// Cisim: [tür, orta x, yerden yükseklik, en, boy]
const t = (x, a = 0) => ['teneke', x, a, 26, 32]; const k = (x, a, w = 40, h = 40) => ['kasa', x, a, w, h]; const d = (x, a, w, h) => ['demir', x, a, w, h];
export const BOLUMLER = [
  { ad: 'Isınma', atis: 3, c: [k(350, 0, 36, 50), t(410), t(470)] },
  { ad: 'Tezgâh', atis: 3, c: [d(400, 0, 90, 70), t(380, 70), t(420, 70), t(520)] },
  { ad: 'Kasa kulesi', atis: 3, c: [k(400, 0), k(400, 40), k(400, 80), t(400, 120), t(460)] },
  { ad: 'Raf altı', atis: 4, c: [k(370, 0, 20, 80), k(470, 0, 20, 80), k(420, 80, 130, 16), t(420), t(400, 96), t(440, 96)] },
  { ad: 'Duvarın ardı', atis: 4, c: [d(330, 0, 22, 130), t(400), t(470), k(435, 0, 24, 40)] },
  { ad: 'Basamaklar', atis: 4, c: [d(360, 0, 60, 40), d(430, 0, 60, 80), d(500, 0, 60, 120), t(360, 40), t(430, 80), t(500, 120)] },
  { ad: 'İkiz kule', atis: 5, c: [k(350, 0), k(350, 40), t(350, 80), k(500, 0), k(500, 40), k(500, 80), t(500, 120), t(425)] },
  { ad: 'Hurdalık', atis: 5, c: [d(340, 0, 50, 50), k(340, 50, 36, 36), t(340, 86), k(420, 0, 20, 90), k(500, 0, 20, 90), k(460, 90, 120, 16), t(460), t(440, 106), t(485, 106), t(570)] },
];
export function sapanKur(b) {
  const l = BOLUMLER[b]; return { bolum: b, atis: l.atis, top: null, durum: 'nisan', puan: 0, pat: [], cisim: l.c.map(([tur, x, a, w, h]) => ({ tur, x, y: YER - a - h / 2, w, h, vx: 0, vy: 0, m: KUTLE[tur], can: 1 })) };
}
/** Fırlatma hızı; (dx, dy) gidiş yönünde, boyu en çok CEKME. */
export function atisHizi(dx, dy) { const u = Math.hypot(dx, dy); const o = u > CEKME ? CEKME / u : 1; return { vx: dx * o * GUC, vy: dy * o * GUC }; }
export function firlat(s, dx, dy) { if (s.durum !== 'nisan' || s.top || s.atis < 1) return false; s.atis--; s.durum = 'ucus'; s.top = { tur: 'top', x: SAPAN.x, y: SAPAN.y, ...atisHizi(dx, dy), m: KUTLE.top, yas: 0, durgun: 0, aci: 0 }; return true; }

function carp(s, a, b, nx, ny, g, e) { // n: a'dan b'ye; b yoksa zemin
  const ia = 1 / a.m; const ib = b ? 1 / b.m : 0; const rx = (b?.vx ?? 0) - a.vx; const ry = (b?.vy ?? 0) - a.vy; const vn = rx * nx + ry * ny; const top = ia + ib;
  const duz = (Math.max(g - 0.3, 0) * 0.5) / top; a.x -= nx * duz * ia; a.y -= ny * duz * ia; if (b) { b.x += nx * duz * ib; b.y += ny * duz * ib; }
  if (vn >= 0) return; const j = (-(1 + (vn < -60 ? e : 0)) * vn) / top; const vt = rx * -ny + ry * nx; const f = Math.max(-0.5 * j, Math.min(0.5 * j, -vt / top)); const ix = nx * j - ny * f; const iy = ny * j + nx * f;
  a.vx -= ix * ia; a.vy -= iy * ia; if (b) { b.vx += ix * ib; b.vy += iy * ib; }
  for (const c of [a, b]) if (c && c.tur !== 'top' && -vn > DAYANIM[c.tur]) c.can = 0;
}
export function sapanAdim(s, dt) {
  for (const p of s.pat) p.t += dt; s.pat = s.pat.filter((p) => p.t < 0.5); const c = s.cisim; const top = s.top;
  for (const x of top ? [...c, top] : c) { x.vy += G * dt; x.x += x.vx * dt; x.y += x.vy * dt; }
  for (let n = 0; n < 6; n++) {
    for (let i = 0; i < c.length; i++) {
      const a = c[i]; const g = a.y + a.h / 2 - YER; if (g > 0) carp(s, a, null, 0, 1, g, 0);
      for (let j = i + 1; j < c.length; j++) { const b = c[j]; const ox = (a.w + b.w) / 2 - Math.abs(b.x - a.x); const oy = (a.h + b.h) / 2 - Math.abs(b.y - a.y); if (ox <= 0 || oy <= 0) continue; if (ox < oy) carp(s, a, b, Math.sign(b.x - a.x) || 1, 0, ox, 0.1); else carp(s, a, b, 0, Math.sign(b.y - a.y) || 1, oy, 0); }
      if (top) { const px = Math.max(a.x - a.w / 2, Math.min(top.x, a.x + a.w / 2)); const py = Math.max(a.y - a.h / 2, Math.min(top.y, a.y + a.h / 2)); let nx = px - top.x; let ny = py - top.y; const u = Math.hypot(nx, ny); if (u < TOP_R) { if (u < 0.01) { nx = Math.sign(a.x - top.x) || 1; ny = 0; } else { nx /= u; ny /= u; } carp(s, top, a, nx, ny, TOP_R - u, 0.3); } }
    }
    if (top && top.y + TOP_R > YER) carp(s, top, null, 0, 1, top.y + TOP_R - YER, 0.45);
  }
  s.cisim = c.filter((x) => { if (x.can > 0 && x.x < W + 60 && x.x > -60) return true; s.pat.push({ x: x.x, y: x.y, t: 0, tur: x.tur }); s.puan += x.tur === 'teneke' ? 100 : 10; return false; });
  if (top) { top.yas += dt; top.aci += (top.vx * dt) / TOP_R; top.durgun = Math.hypot(top.vx, top.vy) < 25 ? top.durgun + dt : 0; if (top.yas > 8 || top.durgun > 0.5 || top.x > W + 40 || top.x < -40) s.top = null; }
  if (s.durum === 'ucus' && !s.top) { if (!s.cisim.some((x) => x.tur === 'teneke')) { s.durum = 'kazandi'; s.puan += s.atis * 50; } else s.durum = s.atis ? 'nisan' : 'kaybetti'; }
}
