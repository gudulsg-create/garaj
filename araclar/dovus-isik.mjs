// Garaj Dövüşü — dövüş yerlerinin ışığını pişirir: her köşeye lambalardan ve duvarlardan seken ışık (ışın izleme), insanlar için ortam ışığı.
// node araclar/dovus-isik.mjs [yer] [ışın] → dovus/isik-<yer>.bin. Dosya: [başlık boyu u32][başlık JSON][köşe başına kırmızı, yeşil, mavi: karekök(ışık / 8)]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import { sekil } from '../src/uc/sekil.js';
import { yerlestir } from '../src/uc/matris.js';
import { yerKur, IZLEYEN } from '../src/oyunlar/dovus/yerler.js';

const dogru = (c) => c * c * (c * 0.305 + 0.695); const DOKU = { tugla: 0.75, beton: 0.8, ahsap: 0.8, kumas: 0.85, deri: 0.8, siva: 1.05, metal: 0.9 };
/** İzleyen arkadaşların kaba gövdesi: yalnız gölge için, dosyaya girmez. */
function govdeler(ad) { const s = sekil(); for (const q of IZLEYEN[ad]) { const g = sekil(); if (q.otur) { const o = q.otur + 0.1; g.kutu(0, o + 0.28, -0.02, 0.38, 0.62, 0.22, 0, 0x777777).kure(0, o + 0.75, 0.03, 0.1, 0.13, 0.11, 0x777777, 6, 8); for (const k of [-1, 1]) g.cubuk([k * 0.1, o, 0], [k * 0.14, o - 0.04, 0.42], 0.075, 0x777777, 6).cubuk([k * 0.14, o - 0.04, 0.42], [k * 0.14, 0.04, 0.46], 0.05, 0x777777, 6); } else { g.kutu(0, 1.2, 0, 0.38, 0.62, 0.2, 0, 0x777777).kure(0, 1.68, 0, 0.1, 0.13, 0.11, 0x777777, 6, 8); for (const k of [-1, 1]) g.cubuk([k * 0.1, 0.9, 0], [k * 0.12, 0.04, 0], 0.07, 0x777777, 6); } s.ekle(g.bitir(), yerlestir(q.x, q.y ?? 0, q.z, 0, q.on)); } const veri = s.bitir(); return { mt: null, veri, sira: Uint32Array.from({ length: veri.length / 10 }, (_, i) => i) }; }
function hazirla(ad, govdeli) {
  const y = yerKur(ad); const kendi = y.parca.length; if (govdeli) y.parca.push(govdeler(ad)); const n = y.parca.reduce((t, p) => t + p.sira.length / 3, 0); const U = new Float32Array(n * 9); const R = new Float32Array(n * 4); let i = 0; const K = [];
  for (const [pn, p] of y.parca.entries()) { const v = p.veri; if (pn < kendi) for (let j = 0; j < v.length; j += 10) K.push(v.subarray(j, j + 6)); for (let j = 0; j < p.sira.length; j += 3) { for (let k = 0; k < 3; k++) { const a = p.sira[j + k] * 10; for (let e = 0; e < 3; e++) U[i * 9 + k * 3 + e] = v[a + e]; } const a = p.sira[j] * 10; for (let e = 0; e < 3; e++) R[i * 4 + e] = dogru(v[a + 6 + e]) * (DOKU[p.mt] ?? 1); R[i * 4 + 3] = v[a + 9]; i++; } }
  // Kutu ağacı
  const no = Uint32Array.from({ length: n }, (_, k) => k); const ort = new Float32Array(n * 3); for (let k = 0; k < n; k++) for (let e = 0; e < 3; e++) ort[k * 3 + e] = (U[k * 9 + e] + U[k * 9 + 3 + e] + U[k * 9 + 6 + e]) / 3;
  const D = []; const yap = (a, b) => { const id = D.length; const k = { a, b, alt: [9e9, 9e9, 9e9], ust: [-9e9, -9e9, -9e9], sag: 0 }; D.push(k); const oa = [9e9, 9e9, 9e9]; const ou = [-9e9, -9e9, -9e9]; for (let q = a; q < b; q++) for (let e = 0; e < 3; e++) { const t = no[q]; for (let j = 0; j < 3; j++) { const x = U[t * 9 + j * 3 + e]; if (x < k.alt[e]) k.alt[e] = x; if (x > k.ust[e]) k.ust[e] = x; } const o = ort[t * 3 + e]; if (o < oa[e]) oa[e] = o; if (o > ou[e]) ou[e] = o; }
    if (b - a <= 4) return id; const gen = ou.map((x, e) => x - oa[e]); const e = gen.indexOf(Math.max(...gen)); if (gen[e] < 1e-6) return id; const dl = no.slice(a, b).sort((p, q) => ort[p * 3 + e] - ort[q * 3 + e]); no.set(dl, a); const m = (a + b) >> 1; yap(a, m); k.sag = yap(m, b); k.b = -1; return id; }; yap(0, n);
  const B = new Float32Array(D.length * 6); const I = new Int32Array(D.length * 3); D.forEach((k, q) => { B.set([...k.alt, ...k.ust], q * 6); I.set([k.a, k.b, k.sag], q * 3); });
  return { y, U, R, no, B, I, K };
}
function izci({ U, no, B, I }) {
  const yig = new Int32Array(128); const o = { t: 0, no: -1 };
  /** En yakın (ya da golge = true ise herhangi bir) kesişim */
  return (px, py, pz, dx, dy, dz, enUzak, golge) => {
    const ix = 1 / dx; const iy = 1 / dy; const iz = 1 / dz; let s = 0; let en = enUzak; o.no = -1; yig[s++] = 0;
    while (s) {
      const q = yig[--s]; const b = q * 6; let a = (B[b] - px) * ix; let c = (B[b + 3] - px) * ix; let mn = Math.min(a, c); let mx = Math.max(a, c); a = (B[b + 1] - py) * iy; c = (B[b + 4] - py) * iy; mn = Math.max(mn, Math.min(a, c)); mx = Math.min(mx, Math.max(a, c)); a = (B[b + 2] - pz) * iz; c = (B[b + 5] - pz) * iz; mn = Math.max(mn, Math.min(a, c)); mx = Math.min(mx, Math.max(a, c)); if (mx < Math.max(mn, 0) || mn > en) continue;
      const son = I[q * 3 + 1]; if (son < 0) { yig[s++] = I[q * 3 + 2]; yig[s++] = q + 1; continue; }
      for (let k = I[q * 3]; k < son; k++) {
        const t = no[k] * 9; const ax = U[t]; const ay = U[t + 1]; const az = U[t + 2]; const e1x = U[t + 3] - ax; const e1y = U[t + 4] - ay; const e1z = U[t + 5] - az; const e2x = U[t + 6] - ax; const e2y = U[t + 7] - ay; const e2z = U[t + 8] - az;
        const hx = dy * e2z - dz * e2y; const hy = dz * e2x - dx * e2z; const hz = dx * e2y - dy * e2x; const d = e1x * hx + e1y * hy + e1z * hz; if (Math.abs(d) < 1e-12) continue; const f = 1 / d; const sx = px - ax; const sy = py - ay; const sz = pz - az; const u = f * (sx * hx + sy * hy + sz * hz); if (u < 0 || u > 1) continue; const qx = sy * e1z - sz * e1y; const qy = sz * e1x - sx * e1z; const qz = sx * e1y - sy * e1x; const w = f * (dx * qx + dy * qy + dz * qz); if (w < 0 || u + w > 1) continue; const m = f * (e2x * qx + e2y * qy + e2z * qz); if (m > 1e-4 && m < en) { en = m; o.no = no[k]; o.t = m; if (golge) return o; }
      }
    }
    return o;
  };
}
function pisir({ ad, bas, adim, isin }) {
  const V = hazirla(ad, bas >= 0); const iz = izci(V); const { U, R, K, y } = V; let t = bas * 7919 + 17; const r = () => { t = (Math.imul(t, 1664525) + 1013904223) | 0; return ((t >>> 8) & 0xffffff) / 16777216; };
  const top = y.isil.reduce((s, l) => s + l.guc, 0);
  const dogrudan = (p, n, o, w, tek) => { // lambalardan gelen ışık; tek: rastgele bir lamba
    let L = y.isil; let kat = 1; if (tek) { let q = r() * top; const l = y.isil.find((x) => (q -= x.guc) <= 0) ?? y.isil[0]; L = [l]; kat = top / l.guc; }
    for (const l of L) { const say = tek ? 1 : l.guc > 1 ? 5 : 2; for (let i = 0; i < say; i++) { const d = l.p.map((x, e) => x + (r() - 0.5) * 2 * l.r - p[e]); const m2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2; const m = Math.sqrt(m2); const c = (d[0] * n[0] + d[1] * n[1] + d[2] * n[2]) / m; if (c <= 0) continue; let g = (l.guc * c) / (m2 + 0.02); if (l.asagi) g *= 0.03 + 0.97 * Math.min(1, Math.max(0, (d[1] / m - 0.12) * 2.4)); if (g < 1e-4) continue; if (iz(p[0], p[1], p[2], d[0] / m, d[1] / m, d[2] / m, m - (l.r + 0.07), true).no >= 0) continue; for (let e = 0; e < 3; e++) o[e] += (w[e] * l.renk[e] * g * kat) / say; } }
  };
  const yol = (p, d, o) => { // seken ışık
    const w = [1, 1, 1]; for (let k = 0; k < 4; k++) { const h = iz(...p, ...d, 60, false); if (h.no < 0) { for (let e = 0; e < 3; e++) o[e] += w[e] * y.gok[e]; return; } const q = h.no; const m = h.t; const c = R[q * 4 + 3]; if (c > 0.5) { const g = c > 0.98 ? 1.6 : 0.8 * c; for (let e = 0; e < 3; e++) o[e] += Math.min(1.6, w[e] * R[q * 4 + e] * g); return; }
      const a = q * 9; const e1 = [U[a + 3] - U[a], U[a + 4] - U[a + 1], U[a + 5] - U[a + 2]]; const e2 = [U[a + 6] - U[a], U[a + 7] - U[a + 1], U[a + 8] - U[a + 2]]; let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; const u = Math.hypot(...n) || 1; n = n.map((x) => x / u); if (n[0] * d[0] + n[1] * d[1] + n[2] * d[2] > 0) n = n.map((x) => -x); p = p.map((x, e) => x + d[e] * m + n[e] * 0.004); for (let e = 0; e < 3; e++) w[e] *= R[q * 4 + e]; if (Math.max(...w) < 0.02) return; dogrudan(p, n, o, w, true); d = yari(n); } };
  const yari = (n) => { const a = r() * 2 * Math.PI; const z = 1 - 2 * r(); const s = Math.sqrt(1 - z * z); const d = [n[0] + s * Math.cos(a), n[1] + s * Math.sin(a), n[2] + z]; const u = Math.hypot(...d) || 1; return d.map((x) => x / u || 1e-9); };
  if (bas < 0) { // insan için: her yönden gelen ışık → sabit + x, y, z eğimi
    const nokta = [[0, 1.15, 0], ...IZLEYEN[ad].map((q) => [q.x, (q.y ?? 0) + (q.otur ? 0.95 : 1.2), q.z + 0.16])]; return nokta.map((p) => { const S = new Float64Array(12); const N = 9000; for (let i = 0; i < N; i++) { const z = 1 - 2 * r(); const a = r() * 2 * Math.PI; const s = Math.sqrt(1 - z * z); const d = [s * Math.cos(a), s * Math.sin(a), z]; const o = [0, 0, 0]; yol(p, d, o); for (let e = 0; e < 3; e++) { const c = Math.min(6, o[e]); S[e] += c / N; for (let q = 0; q < 3; q++) S[3 + q * 3 + e] += (c * d[q] * 2) / N; } } for (const l of y.isil) { const d = l.p.map((x, e) => x - p[e]); const m = Math.hypot(...d); if (iz(...p, ...d.map((x) => x / m), m - l.r - 0.07, true).no >= 0) continue; let g = l.guc / (m * m + 0.05); if (l.asagi) g *= 0.03 + 0.97 * Math.min(1, Math.max(0, (d[1] / m - 0.12) * 2.4)); for (let e = 0; e < 3; e++) { S[e] += l.renk[e] * g * 0.25; for (let q = 0; q < 3; q++) S[3 + q * 3 + e] += l.renk[e] * g * 0.5 * (d[q] / m); } } return [...S].map((x) => Number(x.toFixed(4))); });
  }
  const cik = []; for (let i = bas; i < K.length; i += adim) { const k = K[i]; const n = [k[3], k[4], k[5]]; const p = [k[0] + n[0] * 0.006, k[1] + n[1] * 0.006, k[2] + n[2] * 0.006]; const o = [0, 0, 0]; dogrudan(p, n, o, [1, 1, 1], false); const s = [0, 0, 0]; const N = k[2] < -7 ? 24 : isin; for (let j = 0; j < N; j++) { const q = [0, 0, 0]; yol(p, yari(n), q); for (let e = 0; e < 3; e++) s[e] += Math.min(5, q[e]); } cik.push(i, ...o.map((x, e) => x + s[e] / N)); }
  return Float32Array.from(cik);
}
if (isMainThread) {
  const [ad, isin = 96] = process.argv.slice(2); const t = Date.now(); const say = Math.max(2, Math.min(6, cpus().length - 2)); const y = yerKur(ad); const L = new Float32Array(y.kose * 3); const calis = (bas) => new Promise((ok, hata) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { ad, bas, adim: say, isin: Number(isin) } }); w.on('message', ok); w.on('error', hata); });
  const [ort, ...p] = await Promise.all([-1, ...Array.from({ length: say }, (_, i) => i)].map(calis)); for (const c of p) for (let i = 0; i < c.length; i += 4) for (let e = 0; e < 3; e++) L[c[i] * 3 + e] = c[i + 1 + e];
  // Komşularla hafif yumuşatma: ışın gürültüsü duvarda leke bırakmasın
  let bas = 0; for (const q of y.parca) { const n = q.veri.length / 10; for (let tur = 0; tur < 2; tur++) { const T = new Float32Array(n * 3); const W = new Float32Array(n); for (let i = 0; i < q.sira.length; i += 3) for (let a = 0; a < 3; a++) { const x = q.sira[i + a]; const z = q.sira[i + ((a + 1) % 3)]; for (const [m, k] of [[x, z], [z, x]]) { W[m]++; for (let e = 0; e < 3; e++) T[m * 3 + e] += L[(bas + k) * 3 + e]; } } for (let i = 0; i < n; i++) if (W[i]) for (let e = 0; e < 3; e++) L[(bas + i) * 3 + e] = 0.6 * L[(bas + i) * 3 + e] + (0.4 * T[i * 3 + e]) / W[i]; } bas += n; }
  let h = JSON.stringify({ kose: y.kose, ort }); h += ' '.repeat((4 - (h.length % 4)) % 4); const b = Buffer.alloc(4 + h.length + y.kose * 3); b.writeUInt32LE(h.length, 0); b.write(h, 4); for (let i = 0; i < L.length; i++) b[4 + h.length + i] = Math.round(255 * Math.sqrt(Math.min(1, L[i] / 8))); writeFileSync(new URL(`../dovus/isik-${ad}.bin`, import.meta.url), b);
  console.log(ad, y.kose, 'köşe', `${((Date.now() - t) / 1000).toFixed(1)} sn`, 'insan ışığı', ort[0].slice(0, 6).join(' '));
} else parentPort.postMessage(pisir(workerData));
