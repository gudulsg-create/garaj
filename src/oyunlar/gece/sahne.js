// Garaj — Gece Postası sahnesi: oyun durumunu 3B kareye çevirir (kamera, uçak, trafik, bulut, parçacık).
import { ARALIK, bolge, pistNo, zeplinYer, rastgele, koltuklar, uzatma } from './gece.js';
import { sehirKur, KUTU, NOKTA, TUR } from './sehir.js';
import { ucakModeli, pervaneModeli, zeplinModeli, koliModeli, bulutModeli, agacModeli, atlayanModeli, parasutModeli } from './model.js';
import { motorKur, carp4, perspektif, bakis, yer } from './motor.js';

const OLCEK = 1.65; const ACI = 0.66;
const ters4 = (m) => { // genel 4×4 ters
  const [a, b, c, d, e, f, g, h, i, j, k, l, n, o, p, q] = m; const A = a * f - b * e; const B = a * g - c * e; const C = a * h - d * e; const D = b * g - c * f; const E = b * h - d * f; const F = c * h - d * g; const G = i * o - j * n; const H = i * p - k * n; const I = i * q - l * n; const J = j * p - k * o; const K = j * q - l * o; const L = k * q - l * p; const t = 1 / (A * L - B * K + C * J + D * I - E * H + F * G);
  return new Float32Array([(f * L - g * K + h * J) * t, (c * K - b * L - d * J) * t, (o * F - p * E + q * D) * t, (k * E - j * F - l * D) * t, (g * I - e * L - h * H) * t, (a * L - c * I + d * H) * t, (p * C - n * F - q * B) * t, (i * F - k * C + l * B) * t, (e * K - f * I + h * G) * t, (b * I - a * K - d * G) * t, (n * E - o * C + q * A) * t, (j * C - i * E - l * A) * t, (f * H - e * J - g * G) * t, (a * J - b * H + c * G) * t, (o * B - n * D - p * A) * t, (i * D - j * B + k * A) * t]);
};
const yumusak = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function sahneKur(tuval) {
  const M = motorKur(tuval); if (!M) return null; const r = rastgele(99);
  const A = { ucak: new Map([1, 5, 10].map((n) => [uzatma(n), M.agKur(ucakModeli(uzatma(n)))])), pervane: M.agKur(pervaneModeli()), zeplin: M.agKur(zeplinModeli()), koli: M.agKur(koliModeli()), agac: M.agKur(agacModeli()), atlayan: M.agKur(atlayanModeli()), parasut: [[0xf2604a, 0xfff1d0], [0x2fa5a0, 0xffb52e], [0x7a5bd0, 0xffc9a3], [0xffb52e, 0xf2604a]].map(([a, b]) => M.agKur(parasutModeli(a, b))), bulut: [0, 1, 2].map(() => M.agKur(bulutModeli(r))) };
  const araba = M.kutuVao(new Float32Array(KUTU), M.g.DYNAMIC_DRAW); const canli = M.noktaVao(new Float32Array(NOKTA), M.g.DYNAMIC_DRAW); const parca = []; const inen = []; const atlayan = []; let kafalar = []; const oturan = new Map(); const sehirler = new Map(); let tohum = null;
  const kam = { d: 60, x: 0, y: 14, ilk: true }; let oran = 1; let piksel = 0; let ornek = 4; let kalite = 1; let agir = 0;

  const boyut = () => { const e = tuval.getBoundingClientRect(); if (!e.width) return; const o = Math.min(2, window.devicePixelRatio || 1) * kalite; const w = Math.round(e.width * o); const h = Math.round(e.height * o); if (w * 10000 + h === piksel) return; piksel = w * 10000 + h; oran = w / h; M.boyutla(w, h, ornek); };
  /** Yavaş telefonda çözünürlüğü kademeli düşürür. */
  const olc = (ms) => { if (ms > 200) return; agir = agir * 0.96 + ms * 0.04; if (agir > 37 && kalite > 0.7) { kalite = Math.max(0.7, kalite - 0.15); ornek = 2; piksel = 0; agir = 16; } };
  const sehir = (s, n) => { if (n < 0) return null; if (!sehirler.has(n)) { const v = sehirKur(bolge(s, n), n, s.tohum); sehirler.set(n, { k: M.kutuVao(v.kutu), p: M.noktaVao(v.nokta) }); for (const [i, q] of sehirler) if (i < n - 3) { M.sil(q.k); M.sil(q.p); sehirler.delete(i); } } return sehirler.get(n); };
  const temizle = () => { for (const q of sehirler.values()) { M.sil(q.k); M.sil(q.p); } sehirler.clear(); parca.length = 0; inen.length = 0; atlayan.length = 0; oturan.clear(); kam.ilk = true; };
  const serp = (x, y, z, n, hiz, renk, omur, cap, dusme = 0) => { for (let i = 0; i < n && parca.length < 260; i++) { const a = r() * 6.28; const b = (r() - 0.5) * 2; const v = hiz * (0.35 + r() * 0.65); parca.push({ x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: b * v * 0.6, renk, omur, t: omur * (0.6 + r() * 0.4), cap: cap * (0.6 + r() * 0.8), dusme }); } };

  function kare(s, dt, basili, sars) {
    boyut(); if (!piksel) return; if (tohum !== s.tohum) { temizle(); tohum = s.tohum; } const t = s.t; const n = pistNo(s.x);
    // ---------- kamera: yandan; yükselince uzaklaşır, inişte yaklaşır ----------
    const dik = oran < 1 ? 1.2 : 0.86; const uzat = uzatma(kafalar.length); const uzak = (s.durum === 'bekle' ? 56 : s.durum === 'kos' ? 60 : 62 + 40 * yumusak(8, 100, s.y)) + uzat * 1.2; const hd = uzak * dik; kam.d += (hd - kam.d) * (kam.ilk ? 1 : Math.min(1, dt * 1.25)); const hh = kam.d * Math.tan(ACI / 2); const hw = hh * oran;
    const garajda = s.durum === 'bekle'; const hx = s.x - uzat * 0.6 + hw * (garajda ? 0.02 : oran > 1.2 ? 0.22 : 0.26); const hy = Math.max(hh * 0.66, s.y + 2 - hh * 0.02 + Math.min(6, s.vy * 0.25)); kam.x += (hx - s.x - kam.x) * (kam.ilk ? 1 : Math.min(1, dt * 1.6)); kam.y += (hy - kam.y) * (kam.ilk ? 1 : Math.min(1, dt * 3)); kam.ilk = false;
    const K = s.x; const sa = sars * 1.6; const bak = [kam.x + (r() - 0.5) * sa, kam.y + (r() - 0.5) * sa, 0]; const goz = [bak[0] - kam.d * 0.27, bak[1] + kam.d * 0.13, kam.d * 0.95]; const pv = carp4(perspektif(ACI, oran, 4, 1300), bakis(goz, bak));
    // ---------- şehir ----------
    const kutular = []; const noktalar = []; for (const i of [n - 1, n, n + 1]) { if (i > n && s.x - n * ARALIK < ARALIK - 760) continue; if (i < n && s.x - n * ARALIK > 560) continue; const q = sehir(s, i); if (q) { kutular.push({ o: q.k, x: i * ARALIK - K }); noktalar.push({ o: q.p, x: i * ARALIK - K }); } }
    // ---------- trafik ----------
    const kv = []; const nv = []; const isik = (x, y, z, c, a, b, d) => nv.push(x, y, z, c, a, b, d, 0);
    for (let i = 0; i < 26; i++) { const ters = i % 2 ? -1 : 1; const v = (9 + (i * 7) % 6) * ters; const S = 460; const x = (((i * 71.7 + v * t - K) % S) + S) % S - 190; const z = ters > 0 ? 21.2 : 14.6; const c = [[0.86, 0.32, 0.27], [0.95, 0.74, 0.3], [0.26, 0.56, 0.62], [0.78, 0.8, 0.88], [0.3, 0.28, 0.5]][i % 5]; kv.push(x, 0.25, z, 4, 0.95, 1.9, ...c, TUR.duz, 0, x - 0.2 * ters, 1.2, z, 2.1, 0.8, 1.6, 0.16, 0.2, 0.32, TUR.duz, 0, x + 2 * ters, 0.6, z, 0.12, 0.3, 1.5, 1, 0.93, 0.7, TUR.isik, 0, x - 2 * ters, 0.65, z, 0.12, 0.28, 1.6, 1, 0.16, 0.14, TUR.isik, 0); isik(x + 2.6 * ters, 0.8, z, 6.5, 0.95, 0.85, 0.55); isik(x - 2.2 * ters, 0.8, z, 3.6, 0.9, 0.12, 0.1); }
    // ---------- uçak ----------
    const aglar = []; const G = [0, s.y - 0.1, 0]; const bur = s.aci; const c = Math.cos(bur); const si = Math.sin(bur); const ucakta = (x, y) => [G[0] + (x * c - y * si) * OLCEK, G[1] + (x * si + y * c) * OLCEK]; const yok = s.durum === 'dustu'; const yatis = s.durum === 'ucus' ? Math.sin(t * 1.3) * 0.05 + 0.1 : 0;
    if (!yok) {
      aglar.push({ o: A.ucak.get(uzat), m: yer(G[0], G[1], 0, bur, yatis, OLCEK), parlak: 0.8 }); const [px, py] = ucakta(3.98, 2.2); const don = s.durum === 'bekle' ? t * 5 : t * 31; aglar.push({ o: A.pervane, m: yer(px, py, 0, bur, don, OLCEK), parlak: 0.6 });
      const [k1x, k1y] = ucakta(1.25, 4.35); isik(k1x, k1y, 5.4 * OLCEK, 5, 0.2, 1, 0.4); isik(k1x, k1y, -5.4 * OLCEK, 5, 1, 0.2, 0.15); const [kx, ky] = ucakta(-5.4 - uzat, 4.2); if (Math.sin(t * 5.5) > 0.6) isik(kx, ky, 0, 11, 1, 1, 1); const [bx, by] = ucakta(3.2, 1.4); isik(bx, by, 0.6, 7, 1, 0.9, 0.62);
      if (basili && r() < dt * 60) { const [ex, ey] = ucakta(2.6, 1.1); parca.push({ x: K + ex, y: ey, z: 1.4, vx: 6, vy: -1, vz: 0, renk: [1, 0.55, 0.25], omur: 0.4, t: 0.4, cap: 2.6, dusme: 0 }); }
      if (s.durum === 'ucus' && s.v > 30) for (const z of [-5.3, 5.3]) { const [ux, uy] = ucakta(0.2, 4.2); if (r() < dt * 40) parca.push({ x: K + ux, y: uy, z: z * OLCEK, vx: 0, vy: 0, vz: 0, renk: [0.25, 0.32, 0.5], omur: 0.8, t: 0.8, cap: 1.5, dusme: 0 }); }
    }
    // yer gölgesi ve iniş ışığı
    const zem = ((q) => { let h = 0; for (const i of [n - 1, n]) for (const b of bolge(s, i)?.bina ?? []) if (q > b.x && q < b.x + b.w) h = Math.max(h, b.h); return h; })(s.x); if (!yok) kv.push(-uzat * 0.8, zem + 0.02 + (zem ? 0.06 : -0.08), 0, 13 * c + 1 + uzat * 1.6, 0.05, Math.max(2, 9 - s.y * 0.05), 0.05, 0.05, 0.1, TUR.duz, 0);
    // ---------- koli, zeplin, bulut, ağaç ----------
    for (const i of [n, n + 1]) { const b = bolge(s, i); if (!b) continue; for (const k of b.fener) { const x = k.x - K; if (x < -190 || x > 330) continue; const sal = Math.sin(t * 0.9 + k.x) * 1.4; aglar.push({ o: A.koli, m: yer(x, k.y + sal, -20, Math.sin(t * 1.1 + k.x) * 0.1, t * 0.5 + k.x, 1.1), parlak: 0.2 }); isik(x, k.y + 6 + sal, -20, 26, 0.75, 0.38, 0.14); } for (const z of b.zeplin) { const p = zeplinYer(z, t); const x = p.x - K; if (x < -220 || x > 360) continue; aglar.push({ o: A.zeplin, m: yer(x, p.y, -48, Math.sin(t * 0.4 + z.faz) * 0.04, 0, 1.12), parlak: 0.5 }); for (let q = -4; q <= 4; q++) isik(x + q * 3.2, p.y - 6.6 + Math.abs(q) * 0.28, -42.8, 3.4, ...(q % 2 ? [1, 0.7, 0.35] : [0.45, 0.85, 1])); if (Math.sin(t * 4) > 0) isik(x - 17, p.y + 8, -48, 10, 1, 0.2, 0.2); } }
    const agacBas = Math.floor((K - 150) / 13) * 13; for (let q = 0; q < 28; q++) { const x = agacBas + q * 13 + 6; const o = Math.abs(Math.sin(x * 12.9898)) * 43758.5; const f = o - Math.floor(o); if (f > 0.28) aglar.push({ o: A.agac, m: yer(x - K, 0, 31 + f * 3, 0, 0, 0.7 + f * 0.55), parlak: 0 }); }
    for (let i = 0; i < 13; i++) { const S = 900; const z = -70 - (i * 53) % 170; const x = ((((i * 137 + t * 1.4 - K * 0.93) % S) + S) % S) - 330; const y = 118 + (i * 37) % 95; aglar.push({ o: A.bulut[i % 3], m: yer(x, y, z, 0, 0, 0.9 + (i % 4) * 0.35), saydam: 0.36 }); }
    if (s.y > 60) for (let i = 0; i < 4; i++) { const S = 620; const x = ((((i * 173 - K * 1.0) % S) + S) % S) - 210; aglar.push({ o: A.bulut[i % 3], m: yer(x, 150 + (i * 29) % 46, 26 + i * 5, 0, 0, 0.62), saydam: 0.2 * yumusak(60, 120, s.y) }); }
    for (let i = inen.length - 1; i >= 0; i--) { const p = inen[i]; p.t += dt; p.vx *= Math.exp(-0.9 * dt); p.x += p.vx * dt; p.y -= Math.min(7, p.t * 9) * dt; const x = p.x - K; if (p.t > 9 || p.y < 1 || x < -200) { inen.splice(i, 1); continue; } aglar.push({ o: A.koli, m: yer(x, p.y, p.z, Math.sin(p.t * 2.1) * 0.16, p.t * 0.7, 0.95 * Math.min(1, 0.3 + p.t * 2)), parlak: 0.2 }); isik(x, p.y + 6, p.z, 30, 0.95, 0.5, 0.2); }
    // ---------- yolcular ----------
    const pullar = []; const pul = (k, x, y, z, rr) => pullar.push({ yer: [x, y, z, rr], doku: k.doku, kenar: k.ben ? [1, 0.8, 0.2] : [1, 0.95, 0.84] });
    if (!yok) { const l = kafalar.filter((k) => !k.indi); const { r: kr, yer: ky } = koltuklar(l.length, uzat); const h = Math.min(1, dt * 5); l.forEach((k, i) => { // biri atlayınca kalanlar sıklaşır
      if (!ky[i]) return; let o = oturan.get(k.id); if (!o) oturan.set(k.id, o = { x: ky[i].x, y: ky[i].y + 1.6, r: kr * 0.4 }); o.x += (ky[i].x - o.x) * h; o.y += (ky[i].y - o.y) * h; o.r += (kr - o.r) * h; const zip = Math.sin(t * 7 + i * 1.7) * (s.durum === 'bekle' ? 0.05 : 0.025); const [x, y] = ucakta(o.x, o.y + zip); pul(k, x, y, 1.5 + (i % 3) * 0.06, o.r * OLCEK);
    }); }
    for (let i = atlayan.length - 1; i >= 0; i--) { // önce serbest düşer, sonra paraşüt açılır
      const p = atlayan[i]; p.t += dt; const acik = yumusak(0.45, 1.05, p.t); p.vx *= Math.exp(-(0.1 + acik * 0.34) * dt); p.vy += (-22 * (1 - acik) - (p.vy + 6.5) * acik * 5) * dt; p.x += p.vx * dt; p.y += p.vy * dt; const x = p.x - K; if (p.t > 14 || p.y < 3 || x < -230) { atlayan.splice(i, 1); continue; }
      const sal = Math.sin(p.t * 1.9 + p.f) * 0.16 * acik + (1 - acik) * p.t * 1.1; const m = yer(x, p.y, p.z, sal, 0, 1.25); aglar.push({ o: A.atlayan, m, parlak: 0.3 }); if (acik > 0.02) aglar.push({ o: A.parasut[p.d], m: yer(x, p.y, p.z, sal, 0, 1.25 * (0.25 + 0.75 * acik)), parlak: 0.2 }); pul(p.k, x, p.y + 0.15, p.z + 0.9, 1.6); isik(x - Math.sin(sal) * 6, p.y + 6, p.z, 22 * acik, 0.5, 0.32, 0.2);
    }
    // ---------- parçacıklar ----------
    for (let i = parca.length - 1; i >= 0; i--) { const p = parca[i]; p.t -= dt; if (p.t <= 0) { parca.splice(i, 1); continue; } p.vy -= p.dusme * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < 0.2 && p.dusme) { p.y = 0.2; p.vy *= -0.4; } const o = p.t / p.omur; isik(p.x - K, p.y, p.z, p.cap, p.renk[0] * o, p.renk[1] * o, p.renk[2] * o); }
    M.yenile(araba, new Float32Array(kv), KUTU); M.yenile(canli, new Float32Array(nv), NOKTA); kutular.push({ o: araba, x: 0 }); noktalar.push({ o: canli, x: 0 });
    const [lx] = ucakta(9, 0); const ay = [oran < 1 ? 0.5 : 0.62, 0.62 - Math.min(0.12, s.y * 0.0006)];
    M.ciz({ pv, ters: ters4(pv), goz, t, kay: K * 0.00004, ay, isik: [lx, Math.max(1, s.y - 1), 2, yok ? 0 : 0.55], kutular, aglar, noktalar, pullar, odak: 1 / Math.tan(ACI / 2) / 2, sars: Math.max(0, sars - 0.75) * 1.4 });
  }
  /** Uçaktan fenerli koli bırakır (biri coinini aldı). */
  const birak = (x, y) => { if (inen.length < 24) { inen.push({ x: x - 2, y: y - 3, z: (r() - 0.5) * 8, vx: 26, t: 0 }); serp(x - 2, y - 2, 0, 16, 12, [1, 0.72, 0.3], 0.7, 4); } };
  /** Bir yolcu paraşütle atlar; i: koltuk sırası. */
  const atla = (x, y, k, i) => { if (atlayan.length > 20) return; const o = oturan.get(k.id) ?? { x: -2, y: 4 }; atlayan.push({ x: x + o.x * OLCEK, y: y + o.y * OLCEK + 0.5, z: 3.2 + (i % 4) * 1.7, vx: 31, vy: 7, t: 0, f: i, d: i % 4, k }); serp(x - 3, y + 5, 2, 12, 10, [1, 0.8, 0.45], 0.6, 3.5); };
  return { kare, serp, birak, atla, kafa: (l) => { kafalar = l; }, olc, yuz: M.yuz, kapat: () => { temizle(); M.kapat(); } };
}
