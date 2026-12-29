// Garaj Ligi 3B — tek tuval, dört sahne: canlı maç, kadro sahası, kulüp vitrini, kupa töreni. WebGL2 yoksa null döner, ekranlar 2B kalır.
import { KUPALAR } from '../kupa.js';
import { motorKur } from './motor.js';
import { sekil } from './sekil.js';
import { yerlestir, uygula } from './matris.js';
import { carp4, perspektif, bakis } from './temel.js';
import { statKur, ISIK, GUNDUZ } from './stat3.js';
import { kurgula, yerlesim } from './kurgu.js';
import { formalar, kulupFormasi, kaleciFormasi, oyuncuAgi, noYeri, kosu, vurus, kafa, ucus, HAZIR, sevinc, yerde, poz, kartKaldir, karistirDurus, iskelet } from './oyuncu3.js';
import { sirtNo, bantYeri } from './futbolcu.js';
import { noYaz } from '../gorev.js';
import { yerNoktasi } from '../dizi.js';
import { kis } from '../ortak.js';

const PI = Math.PI; const ss = (u) => { const x = kis(u, 0, 1); return x * x * (3 - 2 * x); };
function topModeli() { const s = sekil().kure(0, 0, 0, 1, 1, 1, 0xfffaf0, 14, 20); const f = (1 + Math.sqrt(5)) / 2; for (const a of [-1, 1]) for (const b of [-f, f]) for (const p of [[0, a, b], [a, b, 0], [b, 0, a]]) { const u = Math.hypot(...p); s.kure(...p.map((x) => (x / u) * 0.8), 0.31, 0.31, 0.31, 0x1d1b19, 6, 8); } return s.bitir(); }
function kupaModeli() { const A = 0xffc83a; const s = sekil().torna([[0, 0], [0.62, 0], [0.62, 0.3], [0.5, 0.36], [0, 0.36]], 0x23262e, 40).torna([[0, 0.36], [0.4, 0.36], [0.34, 0.48], [0.13, 0.62], [0.1, 0.95], [0.18, 1.05], [0.42, 1.25], [0.58, 1.6], [0.62, 2.05], [0.66, 2.1], [0.6, 2.1], [0.55, 1.62], [0, 1.2]], A, 48); for (const y of [-1, 1]) { let on = null; for (let i = 0; i <= 14; i++) { const t = i / 14 * PI; const p = [y * (0.56 + Math.sin(t) * 0.38), 1.3 + (1 - Math.cos(t)) * 0.34, 0]; if (on) s.cubuk(on, p, 0.05, A, 8); on = p; } } return s.bitir(); }
/** Türkiye Kupası: gümüş gövde, kırmızı kuşak, omuzdan ayağa inen iki kulp ve kapağında top. */
function tkModeli() { const G = 0xe4e9f0; const K = 0xd4152c; const s = sekil().torna([[0, 0], [0.66, 0], [0.66, 0.16], [0.56, 0.2], [0.56, 0.42], [0.48, 0.46], [0, 0.46]], 0x1b1430, 48).torna([[0.565, 0.24], [0.575, 0.24], [0.575, 0.38], [0.565, 0.38]], K, 48).torna([[0, 0.46], [0.36, 0.46], [0.3, 0.56], [0.12, 0.7], [0.15, 0.8], [0.12, 0.9], [0.3, 1.06], [0.46, 1.34], [0.5, 1.62]], G, 56).torna([[0.5, 1.62], [0.525, 1.64], [0.525, 1.8], [0.5, 1.82]], K, 56).torna([[0.5, 1.82], [0.44, 2.06], [0.5, 2.16], [0.47, 2.2], [0.3, 2.3], [0.1, 2.36], [0, 2.37]], G, 56).kure(0, 2.48, 0, 0.14, 0.14, 0.14, 0xffc83a, 14, 20); for (const y of [-1, 1]) { let on = null; for (let i = 0; i <= 18; i++) { const t = i / 18; const p = [y * (0.44 + Math.sin(t * PI) * 0.42 - t * 0.12), 2.06 - t * 1.02, 0]; if (on) s.cubuk(on, p, 0.045, G, 10); on = p; } } return s.bitir(); }
function noDoku(m) { const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); const ciz = () => { g.clearRect(0, 0, 1024, 1024); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = '800 76px Barlow,sans-serif'; for (let i = 0; i < 100; i++) { const x = (i % 10) * 102.4 + 51; const y = Math.floor(i / 10) * 102.4 + 54; g.lineWidth = 12; g.strokeStyle = '#10131a'; g.strokeText(i, x, y); g.fillStyle = '#fff'; g.fillText(i, x, y); } }; ciz(); const d = m.doku(c); document.fonts?.ready?.then(() => { try { ciz(); m.doku(c, d); } catch { /* kapandı */ } }); return d; }

const GOREVLI = [[-44, -39.9, 0.1], [-27, -39.9, -0.1], [27, -39.9, 0.2], [44, -39.9, 0], [-59.9, -20, PI / 2], [-59.9, 20, PI / 2], [59.9, -20, -PI / 2], [59.9, 20, -PI / 2]];
export function sahneKur() {
  const el = document.createElement('canvas'); el.className = 'uc3'; el.setAttribute('aria-hidden', 'true'); let m; try { m = motorKur(el); } catch { m = null; } if (!m) return null;
  const S = statKur(m, () => uyan()); const no = noDoku(m); const I = yerlestir(0, 0, 0); const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const A = { bant: m.ag(sekil().torna([[0.05, -0.034], [0.069, -0.034], [0.073, -0.027], [0.073, 0.027], [0.069, 0.034], [0.05, 0.034]], [0x15131f, 0x15131f, 0xffd52e, 0x15131f, 0x15131f], 24).bitir()), top: m.ag(topModeli()), kupa: m.ag(kupaModeli()), tk: m.ag(tkModeli()), no: m.ag(sekil().yuzey(1, 6, (u, w) => [1 - w * 2, u * 2 - 1, (1 - (1 - w * 2) ** 2) * -0.35], 0xffffff).bitir()), taban: m.ag(sekil().torna([[0, 0], [1.25, 0], [1.3, 0.05], [1.25, 0.2], [1.15, 0.24], [0, 0.24]], 0x2a244f, 48).bitir()), halka: m.ag(sekil().simit(0, 0, 0, 1, 0.05, 0xffffff).bitir()), koni: m.ag(sekil().torna([[0, 0], [1.1, 0], [1.1, 0.14], [0.72, 0.16], [0.12, 1.9], [0, 1.95]], 0xff7a1a, 20).bitir()), kart: m.ag(sekil().kutu(0, 0, 0, 0.16, 0.24, 0.015, 0, 0xffffff).bitir()) };
  let kip = null; let raf = 0; let son = 0; let kapali = false; let pv = I; const sonYer = new Map(); // oyuncunun kadro sahasında son durduğu yer: değişiklikte oradan koşar

  const kisi = (l, ag, M, durus, n, kap = false) => { const { ke, sirt } = iskelet(durus); if (kap) l.push({ a: A.bant, m: carp4(M, bantYeri(ke)), p: 0.2 }); for (const a of ag) l.push({ a, m: M, ke, p: 0.18 }); if (n !== null && n !== undefined) l.push({ a: A.no, m: carp4(M, sirtNo(sirt, noYeri())), d: no, dk: [(n % 10) / 10 + 0.004, Math.floor((n % 100) / 10) / 10, 0.092, 0.1], dm: 2, p: 0.1, g: false }); };
  const bas = (l, goz, hedef, aci, r = 24, golge = hedef, isik = ISIK, tr = null) => { const o = (el.clientWidth || 1) / (el.clientHeight || 1); const a = o < 1 ? 2 * Math.atan(Math.tan(aci / 2) / Math.sqrt(o)) : aci; pv = carp4(perspektif(a, o, 0.4, 300), bakis(goz, hedef)); m.ciz({ ...isik, pv, goz, golge: { m: golge, r }, l, tr: { renk: S.renk(), z: tr?.z ?? 0, cos: tr?.cos ?? 0.15 } }); };
  /** Dünya noktası → tuval üstünde yüzde [x, y] */
  const nokta = (p) => { const [x, y] = uygula(pv, p); return [(x + 1) * 50, (1 - y) * 50]; };
  const kare = (n) => { raf = 0; if (kapali || !kip) return; const dt = Math.min(0.1, (n - son) / 1000); son = n; const devam = el.isConnected ? kip(n / 1000, dt) : false; if (devam && !raf) raf = requestAnimationFrame(kare); };
  const uyan = () => { if (!raf && !kapali && kip) { son = performance.now(); raf = requestAnimationFrame(kare); } };
  new ResizeObserver(uyan).observe(el); document.fonts?.ready?.then(() => setTimeout(uyan, 50)); el.addEventListener('webglcontextrestored', uyan); document.addEventListener('visibilitychange', uyan);

  // ---------- Canlı maç ----------
  function mac(mc, kulupler, { bildir }) {
    const k = kurgula(mc); const [E, D] = [mc.e, mc.d].map((i) => kulupler[i]); S.takimlar(E, D, mc.kupa ? KUPALAR[mc.kupa].ad.toLocaleUpperCase('tr') : undefined); const F = formalar(E, D); const uzak = F.map((f) => [oyuncuAgi(m, f.kaleci), oyuncuAgi(m, f.saha)]); const hakemAg = oyuncuAgi(m, { a: '#101318', b: '#ffd23f', desen: 'kol', sort: '#101318' });
    const gorevAg = oyuncuAgi(m, { a: '#d8f000', b: '#d8f000', desen: 'duz', sort: '#18152a' });
    const D_ = [0, 1].map(() => Array.from({ length: 11 }, () => ({ p: null, yaw: 0, ph: Math.random() * 6, v: 0 }))); const H = { p: null, yaw: 0, ph: 0, v: 0 }; let v = 0; let hiz = 1; let sonX = null; let sonT = 0; let kam = null; let cos = 0.25; let bitti = false; let gorSay = 0; let durak = false; let sessiz = false; const TUR = 4.6; let acilis = sakin ? 0 : TUR; // maç, statı gösteren kısa bir turla açılır
    const aci = (d, h, u) => { const f = ((h - d + PI * 3) % (PI * 2)) - PI; return d + f * u; };
    const yuru = (q, h, dt, sifir, sinir) => { if (sifir || !q.p) { q.p = [...h]; q.v = 0; return; } const dx = h[0] - q.p[0]; const dz = h[1] - q.p[1]; const u = Math.hypot(dx, dz); const g = Math.min(u, sinir * dt); if (u > 1e-4) { q.p[0] += dx / u * g; q.p[1] += dz / u * g; } const hz = dt > 0 ? g / dt : 0; q.v += (hz - q.v) * Math.min(1, dt * 7); q.dx = dx; q.dz = dz; q.ph += q.v * dt * 1.75; };
    const adim = (n, dt0) => {
      if (acilis > 0 && !durak && !sessiz) acilis = Math.max(0, acilis - dt0 * (hiz > 1 ? 3 : 1)); else if (!durak) { const g = k.goruntu(v).x; v = Math.min(k.sure, v + dt0 * (g.kam ? 1 : hiz)); } const { x, t } = k.goruntu(v); const sifir = x !== sonX && (sonX === null || Math.abs(x.a - sonT) > 0.4); const kes = x !== sonX && (x.kam !== sonX?.kam || sifir); const dt = sifir ? 0 : Math.max(0, t - sonT); sonX = x; sonT = t;
      const sg = k.yon(t); const dunya = (p) => [p[0] * sg, p[1] * sg]; const A0 = k.an(t); const b = k.top(t); const B = [b[0] * sg, b[1], b[2] * sg]; const l = []; const gol = k.sahne.find((q) => q.gol && t >= q.t && t < q.bit); cos += ((gol ? 1 : 0.22) - cos) * Math.min(1, dt0 * 5);
      const wide = [kis(A0.b[0], -36, 36) * sg, 3.2, kis(A0.b[1], -26, 24) * 0.72 * sg - 10]; let goz; let hedef; let fov = 0.74; const d = (x.d ?? 1) * sg;
      if (x.kam === 'hucum') { const u = ss((t - x.a) / 2.4); hedef = [d * (37 + u * 7), 1, B[2] * 0.4]; goz = [d * (23 + u * 5), 9 - u * 2, 30 - u * 4]; fov = 0.64; } else if (x.kam === 'duran') { const [px, pz] = dunya(x.p); const [ux, uz] = dunya(x.y); goz = [px - ux * 5.6 - uz * 1.7, 2.5, pz - uz * 5.6 + ux * 1.7]; hedef = [px + ux * 15, 1.5, pz + uz * 15]; fov = 0.8; } else if (x.kam === 'kale') { hedef = [B[0] * 0.55 + d * 21, 1 + B[1] * 0.2, B[2] * 0.7]; goz = [d * 58.2, 5.4, -8.5 * Math.sign(B[2] || 1)]; fov = 0.72; } else if (x.kam === 'sevinc') { const q = dunya(k.oyuncu(A0, x.tk, x.s).p); const u = ss((t - x.a) / 3.5); hedef = [q[0], 1.15, q[1]]; goz = [q[0] - d * (2.4 + u * 1.4), 1.7 + u * 0.7, q[1] + 5.4 + u * 1.6]; fov = 0.72; } else if (x.kam === 'yakin') { const [px, pz] = dunya(x.p); hedef = [px, 1, pz]; goz = [px + 2.5, 2.5, pz + 8.5]; fov = 0.62; } else { hedef = wide; goz = [wide[0] * 0.95, 7.6, 31 + wide[2]]; fov = 0.66; }
      if (kes || !kam) kam = [...goz, ...hedef]; else { const u = Math.min(1, dt0 * (x.kam ? 6 : 2.6) * (x.kam ? 1 : Math.max(1, hiz * 0.8))); [...goz, ...hedef].forEach((q, i) => { kam[i] += (q - kam[i]) * u; }); } goz = kam.slice(0, 3); hedef = kam.slice(3);
      if (acilis > 0 && !sessiz) { const u = ss(1 - acilis / TUR); const a = 0.95 - u * 0.95; const R = 46 - u * 17; const G = [Math.sin(a) * R, 25 - u * 17.4, Math.cos(a) * R * 0.86]; const Hd = [-14 * (1 - u), 7 - u * 3.8, -14 + u * 4]; const w = ss((u - 0.7) / 0.3); goz = G.map((q, i) => q + (goz[i] - q) * w); hedef = Hd.map((q, i) => q + (hedef[i] - q) * w); fov = 0.86 - u * 0.2; }
      if (gol && !sakin && t - gol.t < 0.5) { const q = (0.5 - (t - gol.t)) * 0.16; hedef[1] += Math.sin(n * 60) * q; }
      S.ciz(l, { z: n, cos, goz, pankart: t < 6 ? ss(3 - t * 0.5) : gol && gol.x.t === 0 ? ss((t - gol.t) * 2) : 0 });
      const yakinS = x.kam === 'sevinc' ? x : null;
      for (const tk of [0, 1]) for (let s = 0; s < 11; s++) {
        const i = k.kim(t, tk, s); if (i === null) continue; const o = [E, D][tk].oyuncular[i]; const Q = k.oyuncu(A0, tk, s); const q = D_[tk][s]; const w = dunya(Q.p); const acil = Q.k || (Q.b && Q.b.t - t < 0.5); yuru(q, w, dt, sifir, acil ? 15 : 8.4); const di = [...q.p]; let yaw = q.v > 0.9 && (q.dx || q.dz) ? Math.atan2(q.dx, q.dz) : Math.atan2(B[0] - di[0], B[2] - di[1]); let P = kosu(q.v, q.ph, Math.sin(n * 2 + s));
        const kv = Q.k?.vur && Q.k.s === s ? Q.k : Q.a?.vur && Q.a.s === s ? Q.a : null; if (kv && Math.abs(t - kv.t2) < 0.38) { const u = kis((t - kv.t2) / 0.34, -1, 1); const h = k.top(kv.t2 + 0.3); const guc = Math.sin((1 - Math.abs(u)) * PI / 2); if (kv.kafa || kv.sut || !Q.k || q.v < 5) yaw = Math.atan2(h[0] * sg - di[0], h[2] * sg - di[1]); P = karistirDurus(P, kv.kafa ? kafa(u) : vurus(kv.sut ? u : u * 0.6), kis(guc * 1.6, 0, 1)); }
        const y = k.dal.find((z) => z.tk === tk && !s && t >= z.t - 0.7 && t < z.bit); if (!s && Math.abs(b[0] - (tk ? 50 : -50)) < 32 && q.v < 3.5) P = karistirDurus(P, HAZIR, 0.85);
        let ek = 0; if (y) { yaw = Math.atan2(-y.d * sg, 0); const u = kis((t - y.t) / 0.42, 0, 1); const yn = y.yon ? (y.yon * y.d > 0 ? -1 : 1) : 0; P = ucus(yn, y.y, u); if (yn && t > y.t + 0.42) { const z = ss((t - y.t - 0.42) / 0.3); P[1] = P[1] + (0.2 - P[1]) * z; P[4] = P[4] + (Math.sign(P[4]) * 1.5 - P[4]) * z; } }
        const an = Q.k; if (an?.yerde) { P = karistirDurus(P, yerde, ss((t - an.t) * 4)); yaw = 0.6; } if (an?.sevinc || (Q.b?.sevinc && Q.b.t - t < 2.2)) { const z = an?.sevinc ? 1 : 0.6; const j = sevinc(n, s); P = an?.sevinc ? karistirDurus(P, j, ss((t - an.t) * 4)) : P.map((r, e) => (e >= 7 && e < 13 ? r + (j[e] - r) * z : r)); if (an?.sevinc) yaw = Math.atan2(goz[0] - di[0], goz[2] - di[1]) + (s % 3 - 1) * 0.5; }
        q.yaw = sifir ? yaw : aci(q.yaw, yaw, Math.min(1, dt * 11 + (durak ? 0 : 0.02))); const yk = yakinS && Math.hypot(di[0] - goz[0], di[1] - goz[2]) < 14; kisi(l, yk ? oyuncuAgi(m, s ? F[tk].saha : F[tk].kaleci, true) : uzak[tk][s ? 1 : 0], yerlestir(di[0], ek, di[1], 0, q.yaw, 0), P, noYaz(o), mc.kap?.[tk] === i);
      }
      const hk = k.hakem.find((z) => t > z.t - 1.6 && t < z.bit); const hh = hk ? dunya(hk.p) : [wide[0] * 0.96 - 5 * sg, B[2] * 0.5 + 7 * sg]; yuru(H, hh, dt, sifir, 9); const hd = hk ? dunya(hk.yon) : [B[0], B[2]]; H.yaw = aci(H.yaw, H.v > 1.2 ? Math.atan2(H.dx, H.dz) : Math.atan2(hd[0] - H.p[0], hd[1] - H.p[1]), 0.2); const el_ = hk ? ss((t - hk.t) * 5) : 0; const HM = yerlestir(H.p[0], 0, H.p[1], 0, H.yaw, 0); kisi(l, hakemAg, HM, karistirDurus(kosu(H.v, H.ph), kartKaldir, el_), null); if (el_ > 0.5) l.push({ a: A.kart, m: carp4(HM, yerlestir(-0.24, 2.05, 0.12, 0.15, 0, 0.08)), r: hk.renk, i: 0.5, p: 0.3 });
      for (const [px, pz, yw] of GOREVLI) if (Math.abs(px - goz[0]) < 50) kisi(l, gorevAg, yerlestir(px, 0, pz, 0, yw, 0), poz(n * 0.6 + px), null);
      if (x.kam && b[1] > 0.25) for (let i = 1; i < 7; i++) { const q = k.top(t - i * 0.022); l.push({ a: A.top, m: yerlestir(q[0] * sg, Math.max(0.12, q[1]), q[2] * sg, 0, 0, 0, 0.11 * (1 - i * 0.1)), i: 0.8, s: 0.26 - i * 0.036, g: false }); }
      const don = (B[0] + B[2]) * 2.6; l.push({ a: A.top, m: yerlestir(B[0], Math.max(0.12, B[1]), B[2], B[2] * 3, don, 0, x.kam ? 0.12 : 0.19), p: 0.5, i: 0.12 });
      const sh = !x.kam && k.sahip(t); if (sh && sh[1] >= 0) { const q = D_[sh[0]][sh[1]].p; if (q) l.push({ a: A.halka, m: yerlestir(q[0], 0.06, q[1], PI / 2, 0, 0, 0.85), r: sh[0] ? 0xffffff : 0xffbc00, i: 0.9, g: false }); }
      bas(l, goz, hedef, fov, x.kam ? 17 : 32, [hedef[0], 0, hedef[2]], ISIK, { z: n, cos }); if (sessiz) return false;
      const yeni = []; while (gorSay < k.gor.length && (k.gor[gorSay].t <= t || v >= k.sure) && (!x.tekrar || v >= k.sure)) yeni.push(k.gor[gorSay++].x); const ad = sh && sh[1] >= 0 ? (() => { const i = k.kim(t, ...sh); const q = D_[sh[0]][sh[1]].p; return i === null || !q ? null : { t: sh[0], i, yer: nokta([q[0], 2.35, q[1]]) }; })() : null;
      bildir({ acilis: acilis > 0.5, dk: k.dk(t), yeni, tekrar: !!x.tekrar, gol: gol && t - gol.t < 4 ? gol.x : null, ad, kam: x.kam }); if (v >= k.sure && !bitti) { bitti = true; bildir({ bitti: true }); } return !bitti && !durak;
    };
    kip = adim; uyan(); return { don: () => { kip = adim; S.takimlar(E, D, mc.kupa ? KUPALAR[mc.kupa].ad.toLocaleUpperCase('tr') : undefined); uyan(); }, hiz: (h) => { hiz = h; }, dur: (d) => { durak = d; uyan(); }, sar: (t) => { acilis = 0; v = t; sonX = null; uyan(); }, kurgu: k,
      /** Haber fotoğrafı: tk takımının gol sevinci, yoksa bir atak; JPEG adresi ya da null. */
      foto: (tk) => { const l = k.V.filter((q) => q.kam === 'sevinc'); const q = l.filter((z) => z.tk === tk).at(-1) ?? l.at(-1) ?? k.V.find((z) => z.kam === 'hucum'); if (!q || !el.isConnected || el.clientWidth < 50) return null; const eski = [v, hiz, durak]; try { v = q.v + (q.kam === 'sevinc' ? 1.5 : 1.8); sonX = null; hiz = 1; durak = false; sessiz = true; const n = performance.now() / 1000; for (let i = 0; i < 5; i++) adim(n + i * 0.05, 0.05); return el.toDataURL('image/jpeg', 0.84); } catch { return null; } finally { sessiz = false; [v, hiz, durak] = eski; sonX = null; } } };
  }

  // ---------- Kadro sahası ----------
  /** l: [{k: kulüp, o: oyuncu, yer}] 11 kişi; null boş yer. → her oyuncunun yüzde yeri `koy(i, [x, y], boy)` ile bildirilir. Dönen kumanda parmakla sürüklemeyi yürütür. */
  function kadro({ dizilis, l: K, secili = null, koy, kutla = false, ev, animasyon = true }) {
    const Y = yerlesim(dizilis); const dort = dizilis.length > 5; /* dört hat: aralar açılır ki adlar üst üste binmesin */ const yer = Y.map(([x, y], s) => (s ? [y * (x < -10 ? 0.6 : 0.7), (dort ? 13.5 : 12) - ((x + 25) / 37) * (dort ? 46 : 41)] : [0, dort ? 24 : 23])); const DX = -23.5; const dn = (px, h, pz) => [DX - pz, h, px]; const ilk = performance.now() / 1000; const ag = K.map((x, s) => (x ? oyuncuAgi(m, s ? kulupFormasi(x.k) : kaleciFormasi) : null)); let sonKoy = '';
    const simdi = yer.map((p, i) => [...((!animasyon && K[i] && sonYer.get(K[i].o)) || p)]); sonYer.clear(); K.forEach((x, i) => { if (x) sonYer.set(x.o, simdi[i]); }); let tutulan = -1; let hedefS = -1;
    // Kulübün antrenman tesisi: kale kameraya yakın kenarda, tesis binası ve tabela karşıda; oyuncular iri çizilir
    kip = (n, dt) => {
      const z = sakin || !animasyon ? 9 : n - ilk; const l = []; const goz = dn(0, 56, 68); const hedef = dn(0, 0, -5.5); S.tesis(l, ev); let gezen = false; if (hedefS >= 0) l.push({ a: A.halka, m: yerlestir(...dn(yer[hedefS][0], 0.15, yer[hedefS][1]), PI / 2, 0, 0, 4), r: 0xffffff, i: 1, g: false });
      K.forEach((x, s) => {
        const q = simdi[s]; const dx = yer[s][0] - q[0]; const dz = yer[s][1] - q[1]; const kos = s !== tutulan && Math.hypot(dx, dz) > 0.12; if (kos && !sakin) { const w = 1 - Math.exp(-dt * 9); q[0] += dx * w; q[1] += dz * w; gezen = true; } else if (s !== tutulan) { q[0] += dx; q[1] += dz; } const [px, pz] = q;
        if (secili === s || s === tutulan) l.push({ a: A.halka, m: yerlestir(...dn(px, 0.15, pz), PI / 2, 0, 0, 3.4), r: 0xffbc00, i: 1, g: false }); if (!x) return; const u = ss((z - s * 0.045) / 0.5); const hizli = kos && Math.hypot(dx, dz) > 1.2 && !sakin;
        const P = s === tutulan ? karistirDurus(poz(n * 2), HAZIR, 0.6) : hizli ? kosu(5, n * 11 + s) : kutla || secili === s ? sevinc(sakin ? 0.4 : n, s) : poz(n + s); kisi(l, ag[s], yerlestir(...dn(px, (1 - u) * 22 + (s === tutulan ? 1.5 : 0), pz), 0, hizli ? Math.atan2(-dz, dx) : PI / 2 + Math.sin(s * 2.1) * 0.12, 0, 4.2), P, noYaz(x.o), x.kap);
      });
      bas(l, goz, hedef, 0.53, 52, dn(0, 0, -6), GUNDUZ); const im = `${el.clientWidth}|${el.clientHeight}|${secili}|${gezen || tutulan >= 0 ? n : ''}`; if (im !== sonKoy) { sonKoy = im; simdi.forEach(([px, pz], s) => koy(s, nokta(dn(px, 0, pz)), nokta(dn(px, 7.5, pz)))); } return !sakin && (z < 1.4 || kutla || secili !== null || gezen || tutulan >= 0);
    };
    uyan();
    return {
      /** Yerlerin ayak noktaları, yüzde [x, y]. */
      noktalar: () => yer.map(([px, pz]) => nokta(dn(px, 0, pz))),
      /** Oyuncuyu ayağı bu yüzde noktaya gelecek biçimde tutar; -1 bırakır. */
      tut: (s, xy) => { tutulan = s; if (s >= 0) { const [X, Z] = yerNoktasi(pv, ...xy); simdi[s][0] = kis(Z, -25, 25); simdi[s][1] = kis(DX - X, -33, 27); } uyan(); },
      hedef: (s) => { if (s !== hedefS) { hedefS = s; uyan(); } },
    };
  }

  // ---------- Antrenman ----------
  /** Kulübün tesisinde günün çalışması. l: ilk 11'in oyuncuları, ilki kaleci. */
  function antrenman({ ev, l: K, calisma }) {
    const B = 4.2; const dn = (px, h, pz) => [-23.5 - pz, h, px]; const yon = (dx, dz) => Math.atan2(-dz, dx); const saha = oyuncuAgi(m, kulupFormasi(ev)); const kal = oyuncuAgi(m, kaleciFormasi); const O = K.slice(1, 9); const kale = [0, 21]; const mod = (a, b) => ((a % b) + b) % b;
    const kis_ = (l, s, [px, pz], a, P, h = 0) => { const o = O[s % O.length]; if (o) kisi(l, saha, yerlestir(...dn(px, h, pz), 0, a, 0, B), P, noYaz(o)); }; const top = (l, [px, pz], h = 0) => l.push({ a: A.top, m: yerlestir(...dn(px, 0.62 + h, pz), pz, px, 0, 0.62), p: 0.5, i: 0.12 }); const koni = (l, px, pz) => l.push({ a: A.koni, m: yerlestir(...dn(px, 0, pz)), p: 0.3 });
    /** Pas zinciri: yerler arasında top gezer; vuran ayağını savurur, ötekiler topa bakar. */
    const paslas = (l, n, yer, sira, sure, bas0 = 0) => { const q = n / sure; const i = Math.floor(q); const u = q - i; const a = yer[sira(i)]; const b = yer[sira(i + 1)]; const w = ss(kis(u * 1.35, 0, 1)); const t = [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w]; top(l, t, Math.sin(w * PI) * 0.5); yer.forEach((p, s) => { const vur = s === sira(i) ? u * 3 : s === sira(i + 1) ? (u - 1) * 3 : 9; const hd = s === sira(i) ? b : t; kis_(l, s + bas0, p, yon(hd[0] - p[0], hd[1] - p[1]), Math.abs(vur) < 1 ? karistirDurus(poz(n + s), vurus(vur), 1 - Math.abs(vur) * 0.6) : poz(n * 1.4 + s)); }); };
    const halka = (n, r, d = 0) => Array.from({ length: n }, (_, i) => [Math.sin(i / n * PI * 2 + d) * r, Math.cos(i / n * PI * 2 + d) * r * 0.8 + 2]);
    const CIZ = {
      denge: (l, n) => { const y = halka(7, 11.5); paslas(l, n, y, (i) => mod(i * 3, 7), 1.15); const a = n * 1.2; kis_(l, 7, [Math.sin(a) * 3, 2 + Math.cos(a) * 2.4], a, kosu(3, n * 5)); },
      dinlen: (l, n) => { for (let s = 0; s < 8; s++) { const a = s / 8 * PI * 2 + n * 0.16; const p = [Math.sin(a) * 11.5, 2 + Math.cos(a) * 9]; kis_(l, s, p, yon(Math.cos(a), -Math.sin(a) * 0.78), kosu(1.5, n * 2.6 + s * 1.7)); } },
      hucum: (l, n) => {
        const q = n / 2.8; const i = Math.floor(q); const u = q - i; const x = mod(i, 2) ? 6 : -6; const vur = 0.52; const kos_ = ss(kis(u / vur, 0, 1)); const p = [x * (1 - kos_ * 0.45), -9 + kos_ * 15]; const he = [mod(i, 3) - 1, 0].map((v) => v * 4.6); const z = kis((u - vur) / 0.2, 0, 1); const t = u < vur ? [p[0], p[1] + 1.6] : [p[0] + (he[0] - p[0]) * z, p[1] + 1.6 + (kale[1] - p[1] - 1.6) * z]; top(l, t, u < vur ? 0 : Math.sin(z * PI * 0.6) * 4);
        const v = (u - vur) * 5; kis_(l, i % 2, p, yon(u < vur ? -x * 0.1 : he[0] - p[0], 6), Math.abs(v) < 1 ? karistirDurus(kosu(4, n * 9), vurus(v), 1 - Math.abs(v) * 0.5) : u > 0.85 ? sevinc(n) : kosu(u < vur ? 5 : 0.5, n * 9)); for (let s = 0; s < 6; s++) { const yan = s % 2 ? 1 : -1; const k = [yan * (12 + (s >> 1) * 0.6), -10 + (s >> 1) * 5.2]; kis_(l, s + 2, k, yon(p[0] - k[0], p[1] - k[1]), poz(n + s)); }
        const w = kis((u - vur + 0.04) / 0.2, 0, 1); const yn = Math.sign(he[0]); if (K[0]) kisi(l, kal, yerlestir(...dn(he[0] * 0.55 * w, 0, kale[1] - 1), 0, yon(0, -1), 0, B), u < 0.92 && w > 0 ? ucus(yn, 1, w) : HAZIR, noYaz(K[0]));
      },
      savunma: (l, n) => { const kay = Math.sin(n * 1.1) * 4.5; const at = halka(3, 1).map((_, i) => [(i - 1) * 9, -9]); paslas(l, n, at, (i) => [0, 1, 2, 1][mod(i, 4)], 1.25, 4); for (let s = 0; s < 4; s++) kis_(l, s, [(s - 1.5) * 7 + kay, 6 + Math.abs(s - 1.5) * -1.2], yon(-kay * 0.25, -1), karistirDurus(HAZIR, kosu(3, n * 7 + s), 0.45)); for (const x of [-14, 14]) koni(l, x, 9); },
      pas: (l, n) => { for (const [k, d] of [[-1, 0], [1, 0.6]]) paslas(l, n + d, [[k * 3.4, -10], [k * 12, -3], [k * 3.4, 4], [k * 12, 11]], (i) => [0, 1, 2, 3, 2, 1][mod(i, 6)], 0.95, k < 0 ? 0 : 4); },
    };
    kip = (n) => { const t = sakin ? 1.75 : n; const l = []; S.tesis(l, ev); (CIZ[calisma] ?? CIZ.denge)(l, t); if (calisma !== 'savunma') for (const [x, z] of [[-16, -12], [16, -12], [-16, 14], [16, 14]]) koni(l, x, z); bas(l, dn(Math.sin(t * 0.12) * 5, 21, 44), dn(0, 2.5, -2), 0.62, 34, dn(0, 0, 0), GUNDUZ); return !sakin; }; uyan();
  }

  // ---------- Vitrin ve tören ----------
  function vitrin({ k, no: n0 = 10, kutla = false, kap = false, kaleci = false, sirt = false }) { S.takimlar(k, k); const ag = oyuncuAgi(m, kaleci ? kaleciFormasi : kulupFormasi(k), true); const ilk = performance.now() / 1000; kip = (n) => { const z = sakin ? 0 : n - ilk; const l = []; const goz = [9.4, 1.75, 5.1]; S.ciz(l, { z: n, goz: [0, 2, 20], pankart: 1, pe: [9, 11], cos: 0.3 }); l.push({ a: A.taban, m: yerlestir(9, 0, 0, 0, 0, 0, 0.75), p: 0.7 }); kisi(l, ag, yerlestir(9, 0.18, 0, 0, (sirt ? PI - 0.3 : 0) + (sakin ? 0.4 : 0.35 + (z < 0.9 ? (1 - ss(z / 0.9)) * -5 : 0) + Math.max(0, z - 1.6) * 0.5), 0), kutla ? sevinc(n) : poz(n), n0, kap); bas(l, goz, [9, 0.95, 0], 0.5, 5, [9, 1, 0], ISIK, { z, cos: 0.2 }); return !sakin; }; uyan(); }
  /** Maç öncesi: oynanacak statın içinden ağır bir tur. */
  function stat({ ev, dep, lig, cos = 0.45, ates = false }) { S.takimlar(ev, dep, lig); const ilk = performance.now() / 1000; kip = (n) => { const z = sakin ? 0 : n - ilk; const a = 0.62 + Math.sin(z * 0.12) * 0.42; const l = []; const goz = [Math.sin(a) * 50, 17.5, Math.cos(a) * 36]; const hedef = [-Math.sin(a) * 16, 8.5, -12]; S.ciz(l, { z: n, goz, pankart: 1, cos, ates }); bas(l, goz, hedef, 0.88, 40, [0, 0, 0], ISIK, { z: n, cos }); return !sakin; }; uyan(); }
  /** tk: kupa, Türkiye Kupası. yalniz: şampiyon belli değil, kupa tek başına durur. */
  function toren({ k, kupaVar, tk = false, yalniz = false }) {
    S.takimlar(k, k, tk ? KUPALAR.tk.ad.toLocaleUpperCase('tr') : undefined); const ag = oyuncuAgi(m, kulupFormasi(k)); const R = [parseInt(k.renk[0].slice(1), 16), parseInt(k.renk[1].slice(1), 16), 0xffd23f]; const kon = Array.from({ length: 90 }, (_, i) => [(((i * 37) % 90) / 90 - 0.5) * 13, (i * 0.37) % 7, ((i * 53) % 90) / 90 * 7 - 4, i]); const Y = kupaVar ? [-3.4, -2.3, -1.25, 1.25, 2.3, 3.4] : [-2.75, -1.65, -0.55, 0.55, 1.65, 2.75];
    kip = (n) => { const l = []; const t = sakin ? 1 : n; const goz = [Math.sin(t * 0.3) * 0.5, 2.1, 9]; S.ciz(l, { z: t, goz: [0, 2, 20], pankart: 1, pe: [0, 13], cos: kupaVar && !yalniz ? 1 : 0.2 }); if (kupaVar) l.push({ a: A.taban, m: yerlestir(0, 0, 0, 0, 0, 0, 0.8), p: 0.7 }, { a: tk ? A.tk : A.kupa, m: yerlestir(0, 0.2, 0, 0, t * 0.8, 0, yalniz ? 1.3 : 0.95), p: 0.95, k: 0.85, r: 0xffffff }); if (!yalniz) Y.forEach((x, i) => kisi(l, ag, yerlestir(x, 0, -0.4 - Math.abs(3 - i) * 0.12, 0, -x * 0.09, 0), kupaVar ? sevinc(t, i) : poz(t + i), null));
      if (kupaVar && !yalniz) for (const [x, y, z, i] of kon) { const h = 6.6 - ((t * 1.3 + y) % 7); if (h > 0) l.push({ a: S.A.pano, m: yerlestir(x + Math.sin(t + i) * 0.3, h, z, t * 3 + i, t * 2 + i, 0, [0.06, 0.1, 1]), r: R[i % 3], i: 0.4, g: false }); } bas(l, goz, [0, 1.35, 0], 0.6, 7, [0, 1, 0], ISIK, { z: t, cos: kupaVar ? 1 : 0.1 }); return !sakin; }; uyan();
  }
  return { el, mac, kadro, antrenman, vitrin, stat, toren, uyan, dur: () => { kip = null; }, kare: (n, dt) => kip?.(n, dt) };
}
