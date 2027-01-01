// Garaj — bilardo botu: delik ve top için hayali top noktasını hesaplar, aklına yatanları denk kopyada dener, en iyisini ufak el titremesiyle vurur.
import { EN, BOY, R, MUTFAK, DELIK, vurus, nisan } from './bilardo-fizik.js';
import { beyazi, hedefler, kalanlar, konur } from './bilardo.js';

const KAT = 2000;
const AGIZ = [[1.2, 1.2], [EN - 1.2, 1.2], [0, BOY / 2], [EN, BOY / 2], [1.2, BOY - 1.2], [EN - 1.2, BOY - 1.2]]; // topun gönderileceği nokta
const uz = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const yaz = (v) => `v|${v.dx}|${v.dy}|${v.g}|${v.ex}|${v.ey}${v.koy ? `|${Math.round(v.koy[0] * 100)}|${Math.round(v.koy[1] * 100)}` : ''}`;
const yonu = (x, y, r, titre) => { const u = Math.hypot(x, y); const a = (r() + r() + r() - 1.5) * titre; const c = Math.cos(a); const s = Math.sin(a); return { dx: Math.round(((x * c - y * s) / u) * KAT * 5), dy: Math.round(((x * s + y * c) / u) * KAT * 5) }; };
const oynat = (yer, v, delikli) => { const h = vurus(yer, v, delikli); while (!h.dur) h.adimla(); return h; };

/** Beyaz b'deyken sokulabilecek toplar: kolaydan zora. */
function atislar(yer, b, hedef) {
  const l = []; const Y = yer.map((p, i) => (i === 0 ? b : p));
  for (const t of hedef) for (let d = 0; d < 6; d++) {
    const T = Y[t]; const D = AGIZ[d]; const m = uz(T, D); const nx = (D[0] - T[0]) / m; const ny = (D[1] - T[1]) / m; const G = [T[0] - nx * 2 * R, T[1] - ny * 2 * R]; const k = uz(G, b); if (k < 0.01) continue; const ax = (G[0] - b[0]) / k; const ay = (G[1] - b[1]) / k; const kes = ax * nx + ay * ny; if (kes < 0.22) continue;
    if (d === 2 || d === 3) { if (Math.abs(nx) < 0.5) continue; } const n = nisan(Y, 0, ax, ay); if (n.i !== t) continue; // arada başka top var
    const yol = Y.map((p, i) => (i === 0 ? null : p)); const q = nisan(yol, t, nx, ny); if (q.i !== null && uz(q.yer, T) < m - 1) continue;
    l.push({ t, d, x: ax, y: ay, kes, m, k, p: 70 - (k * m * 0.018) / kes - (1 - kes) * 25 });
  }
  return l.sort((a, c) => c.p - a.p);
}
const guc = (a) => Math.max(14, Math.min(85, Math.round(12 + (a.m / Math.max(0.3, a.kes) + a.k * 0.6) * 0.2)));

function sekizTop(s, o, r) {
  if (s.acilis) { const x = EN / 2 + (r() - 0.5) * 24; const y = MUTFAK + 2 + r() * 12; return { ...yonu(EN / 2 + (r() - 0.5) * 1.6 - x, 50 - y, r, 0.004), g: 92 + Math.floor(r() * 9), ex: 0, ey: 2, koy: [x, y] }; }
  const hedef = hedefler(s, o); let koy = null; let b = s.yer[0];
  if (s.elde) { let iyi = null; for (const t of hedef) for (let d = 0; d < 6; d++) { const T = s.yer[t]; const m = uz(T, AGIZ[d]); for (const ara of [14, 24]) { const c = [T[0] - ((AGIZ[d][0] - T[0]) / m) * (2 * R + ara), T[1] - ((AGIZ[d][1] - T[1]) / m) * (2 * R + ara)].map((z) => Math.round(z * 100) / 100); if (!konur(s, ...c)) continue; const a = atislar(s.yer, c, [t])[0]; if (a && (!iyi || a.p > iyi.p)) iyi = { p: a.p, c }; } } if (iyi) { koy = iyi.c; b = koy; } }
  const yer = s.yer.map((p, i) => (i === 0 ? b : p)); const k = kalanlar(s, o); const benim = (x) => x && x !== 8 && (k ? k.includes(x) : true); let en = null;
  const dene = (v, kolay = 0) => { const h = oynat(yer, v, true); const gecerli = h.ilk !== null && hedef.includes(h.ilk) && !h.giren.includes(0) && (h.giren.length || h.bant); let p = gecerli ? 0 : -200; const sok8 = h.giren.includes(8); if (sok8) p += gecerli && k && !k.length ? 1000 : -1000; p += h.giren.filter(benim).length * 120 - h.giren.filter((x) => x && x !== 8 && !benim(x)).length * 30; if (p > 0 && h.yer[0]) { const kalan = hedef.filter((x) => h.yer[x]); const q = atislar(h.yer, h.yer[0], kalan.length ? kalan : [8].filter((x) => h.yer[x]))[0]; p += q ? q.p * 0.5 : -20; } p += kolay + r() * 8; if (!en || p > en.p) en = { p, v }; };
  for (const a of atislar(s.yer, b, hedef).slice(0, 5)) for (const [g, ey] of [[guc(a), 0], [Math.min(90, guc(a) + 12), -5], [guc(a) + 4, 5]]) dene({ i: 0, ...yonu(a.x, a.y, r, 0), g, ex: 0, ey }, a.p);
  if (!en || en.p < 40) for (let n = 0; n < 26; n++) { const t = hedef[Math.floor(r() * hedef.length)]; const T = s.yer[t]; const a = n < 10 ? [T[0] + (r() - 0.5) * 4 - b[0], T[1] + (r() - 0.5) * 4 - b[1]] : [r() - 0.5, r() - 0.5]; if (Math.hypot(...a) < 1e-6) continue; dene({ i: 0, ...yonu(a[0], a[1], r, 0), g: 30 + Math.floor(r() * 30), ex: 0, ey: 0 }); }
  return { ...en.v, koy };
}
function ucTop(s, o, r) {
  const i = beyazi(s, o); const b = s.yer[i]; const diger = [0, 1, 2].filter((x) => x !== i); let en = null;
  for (let n = 0; n < 60; n++) { const T = s.yer[diger[n % 2]]; const u = uz(T, b); const nx = -(T[1] - b[1]) / u; const ny = (T[0] - b[0]) / u; const kay = (r() - 0.5) * 3.9 * R; const v = { i, ...yonu(T[0] + nx * kay - b[0], T[1] + ny * kay - b[1], r, 0), g: 22 + Math.floor(r() * 46), ex: Math.round((r() - 0.5) * 8), ey: Math.round((r() - 0.3) * 8) }; const h = oynat(s.yer, v, false); const p = (h.degen.length === 2 ? 100 : h.degen.length * 10) + r() * 10 - (h.degen.length === 2 ? v.g * 0.2 : 0); if (!en || p > en.p) en = { p, v }; if (h.degen.length === 2 && n > 24) break; }
  return en.v;
}
/** Botun vuruşu (kayıt metni). */
export function bilardoHamle(s, o, r = Math.random) { const v = s.tur === 8 ? sekizTop(s, o, r) : ucTop(s, o, r); const t = s.acilis ? 0 : s.tur === 8 ? 0.02 : 0.028; return yaz({ ...v, ...yonu(v.dx, v.dy, r, t), g: Math.max(1, Math.min(100, Math.round(v.g * (0.97 + r() * 0.06)))) }); }
