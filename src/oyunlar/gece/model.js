// Garaj — Gece Postası'nın 3B modelleri, kodla kurulur. Köşe: konum 3, normal 3, renk 3, ışıma 1. Uçakta burun +x, yukarı +y, kanat ±z.
import { EK_YERI } from './gece.js';
export const KOSE = 10;
const IKIPI = Math.PI * 2;
const cikar = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const carp = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const bir = (a) => { const u = Math.hypot(...a) || 1; return [a[0] / u, a[1] / u, a[2] / u]; };
export const renk = (h, isik = 0) => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255, isik];

const SARI = renk(0xffb52e); const KREM = renk(0xfff1d0); const MERCAN = renk(0xf2604a); const TURKUAZ = renk(0x2fa5a0); const KOYU = renk(0x27304a); const LASTIK = renk(0x1b1d26); const GUMUS = renk(0xb9c3d6);

export function ag() {
  const v = []; const kose = (p, n, r) => v.push(p[0], p[1], p[2], n[0], n[1], n[2], r[0], r[1], r[2], r[3] ?? 0);
  const m = {
    v,
    /** f(u, w) yüzeyini nu×nw ızgarayla kurar, normaller yumuşaktır. boya: renk ya da (u, w, nokta) → renk */
    yuzey(nu, nw, f, boya) {
      const e = 1e-3; const nor = (u, w) => bir(carp(cikar(f(Math.min(1, u + e), w), f(Math.max(0, u - e), w)), cikar(f(u, w + e), f(u, w - e)))); const b = typeof boya === 'function' ? boya : () => boya;
      // komşu kareler köşelerini paylaşır: her köşe ve normali bir kez hesaplanır, yoksa sahneler açılırken ekran donar
      const N = nw + 1; const P = []; const D = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nw; j++) { P.push(f(i / nu, j / nw)); D.push(nor(Math.min(0.999, Math.max(0.001, i / nu)), j / nw)); }
      for (let i = 0; i < nu; i++) for (let j = 0; j < nw; j++) { const a = i * N + j; const k = [a, a + N, a + N + 1, a + 1]; const r = b((i + 0.5) / nu, (j + 0.5) / nw, P[a]); for (const x of [0, 1, 2, 0, 2, 3]) kose(P[k[x]], D[k[x]], r); }
      return m;
    },
    kure(x, y, z, rx, ry, rz, boya, nu = 10, nw = 14) { return m.yuzey(nu, nw, (u, w) => { const a = u * Math.PI; const b = w * IKIPI; return [x - rx * Math.cos(a), y + ry * Math.sin(a) * Math.cos(b), z + rz * Math.sin(a) * Math.sin(b)]; }, boya); },
    /** x ekseni çevresinde döndürülmüş gövde. profil: [[x, yarıçap], ...] */
    govde(profil, y, z, boya, nu = 22, nw = 18, basik = 1) {
      const al = (u) => { const t = u * (profil.length - 1); const i = Math.min(profil.length - 2, Math.floor(t)); const o = t - i; const [a, b, c, d] = [profil[Math.max(0, i - 1)], profil[i], profil[i + 1], profil[Math.min(profil.length - 1, i + 2)]]; return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * o + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * o * o + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * o * o * o)); };
      return m.yuzey(nu, nw, (u, w) => { const [x, r] = al(u); const a = w * IKIPI; return [x, y + Math.max(0, r) * Math.cos(a), z + Math.max(0, r) * basik * Math.sin(a)]; }, boya);
    },
    /** Uçları yuvarlak, kesiti damla kanat; aciklik: yarı açıklık, kalkik: uçların yükselmesi */
    kanat(x, y, aciklik, veter, kalin, kalkik, boya) { return m.yuzey(18, 12, (u, w) => { const s = u * 2 - 1; const c = veter * Math.sqrt(Math.max(0, 1 - Math.abs(s) ** 7)); const a = w * IKIPI; const cx = Math.cos(a); return [x + cx * c / 2, y + Math.abs(s) * kalkik + Math.sin(a) * kalin * (0.55 + 0.45 * cx) * (c / veter), s * aciklik]; }, boya); },
    cubuk(a, b, r, boya, nw = 7) { const d = bir(cikar(b, a)); const p = bir(carp(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])); const q = carp(d, p); return m.yuzey(1, nw, (u, w) => { const c = Math.cos(w * IKIPI) * r; const s = Math.sin(w * IKIPI) * r; return [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * u + p[k] * c + q[k] * s); }, boya); },
    simit(x, y, z, R, r, boya) { return m.yuzey(18, 8, (u, w) => { const a = u * IKIPI; const k = R + r * Math.cos(w * IKIPI); return [x + k * Math.cos(a), y + k * Math.sin(a), z + r * Math.sin(w * IKIPI)]; }, boya); },
    /** xy düzlemindeki dışbükey çokgeni z boyunca kalınlaştırır */
    levha(n, z, kalin, r) {
      const on = z + kalin / 2; const ar = z - kalin / 2; for (let i = 1; i < n.length - 1; i++) { for (const p of [n[0], n[i], n[i + 1]]) kose([...p, on], [0, 0, 1], r); for (const p of [n[0], n[i], n[i + 1]]) kose([...p, ar], [0, 0, -1], r); }
      n.forEach((a, i) => { const b = n[(i + 1) % n.length]; const nr = bir([b[1] - a[1], a[0] - b[0], 0]); for (const p of [[...a, on], [...b, on], [...b, ar], [...a, on], [...b, ar], [...a, ar]]) kose(p, nr, r); }); return m;
    },
    kutu(x, y, z, w, h, d, r) { m.levha([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], z, d, r); return m; },
    bitir: () => new Float32Array(v),
  };
  return m;
}

/** Çift kanatlı posta uçağı. Tekerlerin altı y = 0. uzat: kokpitin arkasında gövdeye eklenen boy. */
export function ucakModeli(uzat = 0) {
  const m = ag(); const Y = 2.2;
  m.govde([[-5.3, 0.1], [-4.4, 0.34], [-3, 0.62], [-1.5, 0.86], [0, 1], [1.4, 1.06], [2.6, 1.04], [3.3, 0.96], [3.7, 0.7], [3.8, 0.05]], Y, 0, (u, w, p) => (p[0] > 2.5 ? MERCAN : p[0] < -4.5 ? MERCAN : Math.cos(w * IKIPI) < -0.25 ? KREM : Math.abs(Math.cos(w * IKIPI) + 0.12) < 0.17 ? TURKUAZ : SARI), 30, 22);
  m.simit(0, 0, 0, 0.001, 0.001, KOYU);
  for (let i = 0; i < 7; i++) { const a = i / 7 * IKIPI; m.cubuk([3.05, Y + Math.cos(a) * 0.9, Math.sin(a) * 0.9], [3.05, Y + Math.cos(a) * 1.24, Math.sin(a) * 1.24], 0.17, GUMUS, 6); } // yıldız motor
  m.kure(3.85, Y, 0, 0.42, 0.34, 0.34, TURKUAZ);
  const uclu = (ana) => (u) => (Math.abs(u * 2 - 1) > 0.8 ? KREM : ana);
  m.kanat(0.7, 1.42, 4.7, 1.9, 0.16, 0.35, uclu(MERCAN)); m.kanat(1.25, 4.15, 5.5, 2.05, 0.18, 0.1, uclu(MERCAN));
  for (const z of [-3.4, 3.4]) { m.cubuk([0.2, 1.66, z], [0.75, 4.2, z], 0.07, KREM); m.cubuk([1.25, 1.66, z], [1.8, 4.2, z], 0.07, KREM); m.cubuk([0.2, 1.66, z], [1.8, 4.2, z], 0.03, GUMUS, 4); }
  for (const z of [-0.55, 0.55]) { m.cubuk([0.55, 3, z], [0.75, 4.1, z], 0.06, KREM); m.cubuk([1.9, 3, z], [1.8, 4.1, z], 0.06, KREM); }
  m.kanat(-4.55, Y + 0.28, 2.1, 1.25, 0.09, 0, uclu(MERCAN));
  m.levha([[-5.35, Y], [-3.7, Y + 0.3], [-4.3, Y + 1.5], [-4.75, Y + 1.95], [-5.3, Y + 1.85], [-5.6, Y + 1.2]], 0, 0.16, MERCAN); m.levha([[-5.3, Y + 0.85], [-4.4, Y + 0.85], [-4.4, Y + 1.4], [-5.3, Y + 1.4]], 0, 0.22, KREM); m.levha([[-5.25, Y + 1.36], [-4.85, Y + 1.05], [-4.45, Y + 1.36]], 0, 0.27, TURKUAZ); // kuyrukta zarf
  m.levha([[0.1, Y + 0.92], [0.3, Y + 0.92], [0.02, Y + 1.62], [-0.1, Y + 1.6]], 0, 0.95, renk(0xa9e4ff, 0.12));
  for (const z of [-1.02, 1.02]) { m.levha([[-2.5, Y - 0.32], [-1.2, Y - 0.32], [-1.2, Y + 0.42], [-2.5, Y + 0.42]], z * 0.84, 0.1, KREM); m.levha([[-2.45, Y + 0.38], [-1.85, Y - 0.02], [-1.25, Y + 0.38]], z * 0.84, 0.16, MERCAN); }
  for (const z of [-1.15, 1.15]) { m.cubuk([1.2, 1.5, z * 0.45], [1.7, 0.6, z], 0.09, KREM); m.cubuk([2.2, 1.5, z * 0.45], [1.7, 0.6, z], 0.09, KREM); m.simit(1.7, 0.6, z, 0.42, 0.19, LASTIK); m.kure(1.7, 0.6, z, 0.34, 0.34, 0.14, KREM, 6, 10); }
  m.cubuk([-4.6, Y - 0.2, 0], [-4.9, 1.2, 0], 0.06, KREM); m.simit(-4.9, 1.05, 0, 0.17, 0.09, LASTIK); // kuyruk tekeri
  for (let i = 0; i < m.v.length; i += KOSE) if (m.v[i] <= EK_YERI) m.v[i] -= uzat;
  if (uzat) { m.kutu(-1.2 - uzat / 2, Y - 0.05, 0, uzat * 0.96, 0.16, 1.86, TURKUAZ); for (let i = 0; i < Math.round(uzat); i++) m.kure(-1.75 - i, Y + 0.38, 0.8, 0.24, 0.24, 0.12, renk(0xffe2a0, 0.9), 6, 10); } // ek gövde: kuşak ve lombozlar
  m.kure(-0.75, Y + 0.92, 0, 0.85, 0.24, 0.62, KOYU);
  return m.bitir();
}
export function pervaneModeli() { const m = ag(); for (const y of [1, -1]) m.levha([[0, y * 0.1], [0, y * 0.1], [0.05, y * 1.9], [-0.05, y * 1.9]].map(([a, b]) => [a, b]), 0, 0.3, KOYU).kutu(0, y * 1.72, 0, 0.09, 0.3, 0.32, SARI); return m.bitir(); }

export function zeplinModeli() {
  const m = ag(); const MOR = renk(0x7a5bd0, 0.1); const AC = renk(0xffc9a3, 0.22);
  m.govde([[-15, 0.1], [-13, 2.6], [-8, 5.2], [-1, 6.6], [6, 6.3], [11, 4.4], [14, 1.8], [15, 0.05]], 0, 0, (u, w) => (Math.floor(w * 12) % 2 ? MOR : AC), 26, 24);
  m.govde([[-3.6, 0.1], [-3, 1], [0, 1.25], [3, 1.1], [3.8, 0.1]], -7.5, 0, (u, w, p) => (Math.abs(p[1] + 7.3) < 0.55 && Math.abs(p[0]) < 3 ? renk(0xffe2a0, 1) : KOYU), 14, 12);
  for (const x of [-2, 2]) m.cubuk([x, -6, 0], [x, -7, 0], 0.12, KREM);
  m.levha([[-15, 1], [-9.5, 3], [-11, 7.4], [-15.5, 8.2]], 0, 0.5, MERCAN).levha([[-15, -1], [-15.5, -8.2], [-11, -7.4], [-9.5, -3]], 0, 0.5, MERCAN).kanat(-12.8, 0, 8, 4.4, 0.3, 0, MERCAN); return m.bitir();
}
/** Kâğıt fenerden sarkan posta kolisi; merkez kolidedir. */
export function koliModeli() {
  const m = ag(); const KRAFT = renk(0xd79a5b, 0.25); m.kutu(0, 0, 0, 3, 2.5, 2.6, KRAFT).kutu(0, 0, 0, 0.5, 2.56, 2.68, renk(0xf2604a, 0.4)).kutu(0, 0, 0, 3.06, 0.5, 2.68, renk(0xf2604a, 0.4));
  for (const x of [-1.2, 1.2]) m.cubuk([x, 1.2, 0], [x * 0.7, 3.4, 0], 0.05, KREM, 4); m.govde([[-0.1, 0], [0, 1]], 0, 0, KREM, 1, 3);
  m.yuzey(10, 16, (u, w) => { const a = w * IKIPI; const r = 0.75 + 1.75 * Math.sin(Math.PI * (0.16 + u * 0.78)); return [r * Math.cos(a), 3.3 + u * 4.4, r * Math.sin(a)]; }, (u, w) => (Math.floor(w * 8) % 2 ? renk(0xffb05a, 0.95) : renk(0xff8a4a, 0.85))); return m.bitir();
}
/** Yumuşak bulut kümesi. */
export function bulutModeli(r) { const m = ag(); const n = 6; for (let i = 0; i < n; i++) { const x = (i / (n - 1) - 0.5) * 40; const b = 1 - Math.abs(x) / 30; m.kure(x + r() * 5, r() * 3 + b * 3, (r() - 0.5) * 10, 9 + r() * 6, 4 + b * 6, 7, renk(0x8fa0d8), 8, 12); } return m.bitir(); }
export function agacModeli() { const m = ag(); m.cubuk([0, 0, 0], [0, 2.2, 0], 0.28, renk(0x5b4335)); m.kure(0, 3.9, 0, 1.9, 2.2, 1.9, renk(0x2f7a63), 7, 9).kure(0.9, 3.1, 0.6, 1.2, 1.2, 1.2, renk(0x3b8f70), 6, 8); return m.bitir(); }
/** Paraşütçü: kafa ayrıca çizilir ve (0, 0) noktasındadır; gövde aşağıda, kubbe yukarıdadır. */
export function atlayanModeli() {
  const m = ag(); m.kure(0, -2.05, 0, 0.72, 1.05, 0.55, TURKUAZ, 7, 10); for (const z of [-0.3, 0.3]) { m.cubuk([0, -2.8, z], [0.35, -4.1, z * 1.3], 0.24, KOYU).kure(0.5, -4.2, z * 1.3, 0.38, 0.22, 0.24, MERCAN, 5, 7); }
  for (const x of [-1, 1]) m.cubuk([x * 0.5, -1.45, 0], [x * 1.25, 0.5, 0], 0.17, TURKUAZ, 6).kure(x * 1.28, 0.6, 0, 0.22, 0.22, 0.22, KREM, 5, 7); return m.bitir();
}
/** Paraşüt kubbesi ve ipleri; ipler (±1.28, 0.6) noktasında elde toplanır. */
export function parasutModeli(a, b) {
  const m = ag(); const A = renk(a, 0.3); const B = renk(b, 0.3); const R = 4.3;
  m.yuzey(7, 24, (u, w) => { const t = u * 1.42; const c = w * IKIPI; const dalga = 1 + 0.05 * Math.cos(c * 8) * u; return [R * Math.sin(t) * Math.cos(c) * dalga, 5.4 + R * 0.78 * Math.cos(t), R * Math.sin(t) * Math.sin(c) * dalga]; }, (u, w) => (Math.floor(w * 8) % 2 ? A : B));
  for (let i = 0; i < 8; i++) { const c = (i / 8) * IKIPI; const x = R * 0.98 * Math.cos(c); m.cubuk([x, 5.95, R * 0.98 * Math.sin(c)], [x < 0 ? -1.28 : 1.28, 0.7, 0], 0.045, KREM, 3); } return m.bitir();
}
