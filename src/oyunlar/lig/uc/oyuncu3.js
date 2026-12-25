// Garaj Ligi 3B — formalı futbolcu: kulüp formaları, yakın ve uzak gövde, koşu, vuruş, uçuş ve sevinç duruşları.
import { futbolcuAgi, kemikler } from './futbolcu.js';

const on6 = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
const uzaklik = (a, b) => { const p = on6(a); const q = on6(b); return Math.hypot(...p.map((x, i) => x - q[i])); };
/** Forma desenleri: cubuk dikey çizgi, yarim iki parça, kol yalnız kolları farklı. */
const DESEN = { gs: 'yarim', fb: 'cubuk', bjk: 'cubuk', ts: 'cubuk', goztepe: 'yarim', eyup: 'yarim', gencler: 'yarim', corum: 'cubuk', amed: 'yarim' };
const KALECI = ['#19a974', '#f2f200', '#ff7a1a', '#8b5cf6'];

/** İki takımın formaları; renkler karışıyorsa deplasman yedek formasını giyer. → [{saha, kaleci}, {saha, kaleci}] */
export function formalar(ev, dep) {
  const E = { id: ev.id, a: ev.renk[0], b: ev.renk[1], desen: DESEN[ev.id] ?? 'kol', sort: ev.renk[ev.id === 'bjk' ? 0 : 0] };
  const aday = [{ id: dep.id, a: dep.renk[0], b: dep.renk[1], desen: DESEN[dep.id] ?? 'kol' }, { a: dep.renk[1], b: dep.renk[0], desen: 'duz' }, { a: '#ffffff', b: dep.renk[0], desen: 'duz' }, { a: '#1c1f26', b: dep.renk[1], desen: 'duz' }];
  const uygun = (x) => Math.min(uzaklik(x.a, E.a), E.desen === 'kol' ? 9 : uzaklik(x.a, E.b), x.desen === 'kol' || x.desen === 'duz' ? 9 : uzaklik(x.b, E.a)) > 0.5;
  const D = aday.find(uygun) ?? aday.map((x) => [uzaklik(x.a, E.a), x]).sort((p, q) => q[0] - p[0])[0][1]; D.sort = D.a;
  const kal = KALECI.filter((k) => [E.a, E.b, D.a, D.b].every((r) => uzaklik(k, r) > 0.42)); const k = (r) => ({ a: r, b: r, desen: 'duz', sort: r, kaleci: true });
  return [{ saha: E, kaleci: k(kal[0] ?? KALECI[0]) }, { saha: D, kaleci: k(kal[1] ?? KALECI[3]) }];
}
export const kulupFormasi = (k) => ({ id: k.id, a: k.renk[0], b: k.renk[1], desen: DESEN[k.id] ?? 'kol', sort: k.renk[0] });
export const kaleciFormasi = { a: KALECI[0], b: KALECI[0], desen: 'duz', sort: KALECI[0], kaleci: true };

let G = null; let UZAK = null;
const govdeAl = () => { if (!G) { G = futbolcuAgi(); G.no_ = new Uint8Array(G.veri.length / 10); G.parca.forEach(([bas, n], no) => { for (let t = bas; t < bas + n; t++) G.no_[G.sira[t]] = no; }); } return G; };
/** Uzak gövde: köşeler 4 cm'lik gözlerde birleşir; 22 oyuncu telefonda akıcı çizilir. */
function uzakGovde() {
  if (UZAK) return UZAK; const g = govdeAl(); const yer = new Map(); const l = []; const yeni = new Uint16Array(g.no_.length); const goz = [0.03, 0.045, 0.05, 0.04, 0.045, 0.04, 0.05, 0.035, 0.035];
  for (let i = 0; i < g.no_.length; i++) { const no = g.no_[i]; const [x, y, z] = [g.veri[i * 10], g.veri[i * 10 + 1], g.veri[i * 10 + 2]]; const k = goz[no]; const a = `${no}|${Math.round(x / k)}|${Math.round(y / k)}|${Math.round(z / k)}`; let q = yer.get(a); if (q === undefined) { q = l.length; yer.set(a, q); l.push({ no, n: 0, p: [0, 0, 0, 0, 0, 0], k: g.kemik.slice(i * 8, i * 8 + 8) }); } const v = l[q]; v.n++; for (let e = 0; e < 6; e++) v.p[e] += g.veri[i * 10 + e]; yeni[i] = q; }
  const sira = []; for (let t = 0; t < g.sira.length; t += 3) { const [a, b, c] = [yeni[g.sira[t]], yeni[g.sira[t + 1]], yeni[g.sira[t + 2]]]; if (a !== b && b !== c && a !== c && l[a].no !== 6) sira.push(a, b, c); }
  const veri = new Float32Array(l.length * 10); const kemik = new Uint8Array(l.length * 8); l.forEach((v, i) => { const h = Math.hypot(v.p[3], v.p[4], v.p[5]) || 1; veri.set([v.p[0] / v.n, v.p[1] / v.n, v.p[2] / v.n, v.p[3] / h, v.p[4] / h, v.p[5] / h, 1, 1, 1, 0], i * 10); kemik.set(v.k, i * 8); });
  UZAK = { veri, kemik, sira: new Uint16Array(sira), no_: Uint8Array.from(l, (v) => v.no) }; return UZAK;
}
const TEN = on6('#dba57e'); const SAC = on6('#2a1a12');
function boya(g, f, yakin) {
  const v = new Float32Array(g.veri); const a = on6(f.a); const b = on6(f.b); const s = on6(f.sort ?? f.a); const cor = f.kaleci ? a : f.desen === 'duz' ? a : b; const kr = on6('#f4f4f0');
  for (let i = 0; i < g.no_.length; i++) {
    const no = g.no_[i]; const x = v[i * 10]; let r = [1, 1, 1];
    if (no === 0) r = TEN; else if (no === 1) { const kol = Math.abs(x) > 0.235; r = f.desen === 'cubuk' ? (kol ? a : Math.floor((x + 5.055) / 0.11) % 2 ? a : b) : f.desen === 'yarim' ? (x > 0 ? a : b) : f.desen === 'kol' ? (kol ? b : a) : a; } else if (no === 2) r = s; else if (no === 3) r = cor; else if (no === 4) r = kr; else if (no === 5) r = SAC; else if (no >= 7) r = f.kaleci ? (no === 8 ? kr : a) : TEN;
    const e = i * 10 + 6; if (yakin) for (let q = 0; q < 3; q++) v[e + q] *= no === 4 || no === 6 ? 1 : r[q]; else { v[e] = r[0]; v[e + 1] = r[1]; v[e + 2] = r[2]; }
  }
  return v;
}
/** Forma için ağ; motor başına önbellekli. yakin: ayrıntılı gövde. */
export function oyuncuAgi(m, f, yakin = false) {
  m.formalar ??= new Map(); const k = `${f.a}${f.b}${f.desen}${f.sort}${f.kaleci ? 'k' : ''}${yakin ? 'y' : ''}`; let x = m.formalar.get(k);
  if (!x) { const g = yakin ? govdeAl() : uzakGovde(); x = m.govde({ veri: boya(g, f, yakin), kemik: g.kemik, sira: g.sira, parca: yakin ? g.parca : [[0, g.sira.length]] }); m.formalar.set(k, x); }
  return x;
}
export const noYeri = () => govdeAl().no;

// ---------- Duruşlar ----------
// [x, y, z, dönüş, yatış, eğilme, burulma, sol kol x z dirsek, sağ kol x z dirsek, sol kalça x z diz, sağ kalça x z diz]
const kar = (a, b, w) => a.map((x, i) => x + (b[i] - x) * w);
export function kosu(hiz, ph, nefes = 0) {
  const a = Math.min(1, hiz / 5.5); const s = Math.sin(ph); const c = Math.cos(ph); const g = 0.12 + a * 0.75; const diz = (k) => 0.12 + a * (0.25 + 1.15 * Math.max(0, k));
  return [0, 0.915 - a * 0.035 + Math.abs(c) * 0.05 * a + nefes * 0.004, 0, 0, 0, 0.04 + a * 0.2, s * 0.16 * a, s * g * 0.95, 0.16, -0.25 - a * 1.1, -s * g * 0.95, -0.16, -0.25 - a * 1.1, -s * g - a * 0.1, 0.05, diz(c), s * g - a * 0.1, -0.05, diz(-c)];
}
/** u: −1 geriye açılış, 0 temas, 1 takip */
export function vurus(u) { const k = u < 0 ? 0.95 + (u + 1) * -1.25 : -0.3 - u * 1.1; return [0, 0.89, 0, 0, 0.1, u < 0 ? 0 : 0.18, u * -0.4, -0.7 + u * 0.8, 0.95, -0.3, 0.7 - u * 1.1, -0.5, -0.4, -0.1, 0.05, 0.25, k, -0.1, u < 0 ? 1.4 - (u + 1) * 1.2 : 0.12]; }
export const kafa = (u) => [0, 0.92 + Math.max(0, 1 - u * u) * 0.5, 0, 0, 0, u * 0.45, 0, -0.9, 0.9, -0.9, -0.9, -0.9, -0.9, 0.3, 0.1, 0.8, 0.45, -0.1, 0.9];
/** Kaleci uçuşu: yon −1 sağına, 1 soluna, 0 yerinde; u 0–1 */
export function ucus(yon, yuk, u) { if (!yon) return kar(HAZIR, [0, yuk > 1.5 ? 1.1 : 0.8, 0, 0, 0, 0.15, 0, -2.7, 0.1, -0.2, -2.7, -0.1, -0.2, -0.3, 0.14, 0.45, -0.3, -0.14, 0.45], u); const k = Math.sin(Math.min(1, u * 1.1) * Math.PI * 0.5); return kar(HAZIR, [0, Math.max(0.3, yuk * 0.75), 0, 0, -yon * 1.2, 0.05, 0, -3, yon > 0 ? 0.12 : 0.02, -0.1, -3, yon > 0 ? -0.02 : -0.12, -0.1, yon > 0 ? -0.5 : 0.1, 0.1, yon > 0 ? 0.9 : 0.25, yon > 0 ? 0.1 : -0.5, -0.1, yon > 0 ? 0.25 : 0.9], k); }
export const HAZIR = [0, 0.8, 0, 0, 0, 0.32, 0, -0.55, 0.75, -0.75, -0.55, -0.75, -0.75, -0.62, 0.28, 0.85, -0.62, -0.28, 0.85];
export const sevinc = (z, i = 0) => { const h = Math.abs(Math.sin(z * 4.2 + i)); return [0, 0.92 + h * 0.24, 0, 0, 0, -0.1, Math.sin(z * 3 + i) * 0.2, -2.75 + Math.sin(z * 9 + i) * 0.2, 0.4, -0.3, -2.75 - Math.sin(z * 9 + i) * 0.2, -0.4, -0.3, -0.1 - h * 0.2, 0.12, 0.2 + h * 0.6, 0.05 + h * 0.1, -0.12, 0.2 + h * 0.6]; };
export const yerde = [0, 0.2, 0, 0, 1.5, 0.3, 0, -0.9, 0.3, -1.6, -0.9, -0.3, -1.6, -1.1, 0.1, 1.5, -0.7, -0.1, 1.2];
export const poz = (z) => [0, 0.92 + Math.sin(z * 1.6) * 0.004, 0, 0, 0, 0.02 + Math.sin(z * 1.6) * 0.015, 0, 0.08, 0.17, -0.3, 0.08, -0.17, -0.3, -0.03, 0.1, 0.05, 0.03, -0.1, 0.05];
export const kartKaldir = [0, 0.92, 0, 0, 0, 0, 0, 0.1, 0.2, -0.3, -2.95, -0.05, -0.05, 0, 0.08, 0.06, 0, -0.08, 0.06];
export const karistirDurus = kar;
export const iskelet = (p) => kemikler(p, 0);
