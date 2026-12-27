// Garaj 3B — kodla kurulan şekiller. Köşe düzeni Gece Postası'yla aynı: konum 3, normal 3, renk 3, ışıma 1.
import { ag, renk } from '../oyunlar/gece/model.js';
import { normal3, yerlestir } from './matris.js';

const IKIPI = Math.PI * 2; const TAN = Math.tan(Math.PI / 8);
const bir = (a) => { const u = Math.hypot(...a) || 1; return [a[0] / u, a[1] / u, a[2] / u]; };
const rk = (r) => (typeof r === 'number' ? renk(r) : r);

/** Değişmeyen eşyayı ölçü ve rengine göre bir kez kurar, sonra aynı köşeleri verir; oyun her açılışta donmasın. Dönen köşeler değiştirilmez. */
export const sakli = (kur) => { const h = new Map(); return (...a) => { const k = a.join(); if (!h.has(k)) h.set(k, kur(...a)); return h.get(k); }; };

/** Şekil kurucu: ag() üzerine yuvarlak köşeli kutu, torna, çokgen kalınlaştırma ve parça ekleme. Renk 0xRRGGBB ya da [r, g, b, ışıma]. */
export function sekil() {
  const m = ag(); const { v } = m; const kose = (p, n, r) => v.push(p[0], p[1], p[2], n[0], n[1], n[2], r[0], r[1], r[2], r[3] ?? 0);
  const s = {
    v,
    /** Merkezi (x, y, z) olan, köşeleri k yarıçapıyla yuvarlanmış kutu */
    kutu(x, y, z, w, h, d, k, r) {
      const c = rk(r); const yari = [w / 2, h / 2, d / 2]; const q = Math.min(k, ...yari); const ic = yari.map((a) => a - q); const L = [[-1, -1], [-1, -TAN], [-1, 0], [1, 0], [1, TAN], [1, 1]];
      for (let e = 0; e < 3; e++) for (const yon of [1, -1]) {
        const a = (e + 1) % 3; const b = (e + 2) % 3; const nk = ([sa, ta], [sb, tb]) => { const n = [0, 0, 0]; n[e] = yon; n[a] = ta; n[b] = tb; const u = bir(n); const p = [x, y, z]; p[e] += yon * ic[e] + u[e] * q; p[a] += sa * ic[a] + u[a] * q; p[b] += sb * ic[b] + u[b] * q; return [p, u]; };
        const K = []; const al = (i, j) => (K[i * 6 + j] ??= nk(L[i], L[j])); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { if (q <= 0 && (i !== 2 || j !== 2)) continue; const g = [al(i, j), al(i + 1, j), al(i + 1, j + 1), al(i, j + 1)]; for (const t of yon > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) kose(g[t][0], g[t][1], c); }
      }
      return s;
    },
    /** y ekseni çevresinde torna. profil: aşağıdan yukarı [yarıçap, y] dış çizgisi; 45°'den az kırılan köşeler yumuşar. renkler: tek renk ya da parça başına. */
    torna(profil, r, n = 24, x = 0, y = 0, z = 0) {
      const duz = profil.slice(1).map((b, i) => bir([b[1] - profil[i][1], profil[i][0] - b[0], 0])); const nor = (i, uc) => { const o = duz[uc ? i + 1 : i - 1]; return o && o[0] * duz[i][0] + o[1] * duz[i][1] > 0.7 ? bir([o[0] + duz[i][0], o[1] + duz[i][1], 0]) : duz[i]; };
      for (let i = 0; i < duz.length; i++) {
        const c = rk(Array.isArray(r) && (r.length !== 4 || Array.isArray(r[0]) || r.some((q) => q > 8)) ? r[i] : r); const [a, b] = [profil[i], profil[i + 1]]; const [na, nb] = [nor(i, 0), nor(i, 1)]; const p = (k, t) => [x + k[0] * Math.cos(t), y + k[1], z + k[0] * Math.sin(t)]; const u = (k, t) => [k[0] * Math.cos(t), k[1], k[0] * Math.sin(t)];
        for (let j = 0; j < n; j++) { const t = (j / n) * IKIPI; const w = ((j + 1) / n) * IKIPI; if (b[0] > 0) { kose(p(a, t), u(na, t), c); kose(p(b, t), u(nb, t), c); kose(p(b, w), u(nb, w), c); } if (a[0] > 0) { kose(p(a, t), u(na, t), c); kose(p(b, w), u(nb, w), c); kose(p(a, w), u(na, w), c); } }
      }
      return s;
    },
    silindir(x, y, z, r, h, c, n = 20, pah = 0) { return s.torna(pah ? [[0, 0], [r - pah, 0], [r, pah], [r, h - pah], [r - pah, h], [0, h]] : [[0, 0], [r, 0], [r, h], [0, h]], c, n, x, y, z); },
    kure(x, y, z, a, b, c, r, nu = 12, nw = 18) { m.kure(x, y, z, a, b, c, rk(r), nu, nw); return s; },
    simit(x, y, z, R, r, c) { m.yuzey(36, 10, (u, w) => { const a = u * IKIPI; const k = R + r * Math.cos(w * IKIPI); return [x + k * Math.cos(a), y + k * Math.sin(a), z + r * Math.sin(w * IKIPI)]; }, rk(c)); return s; },
    cubuk(a, b, r, c, n = 8) { m.cubuk(a, b, r, rk(c), n); return s; },
    levha(l, z, kalin, c) { m.levha(l, z, kalin, rk(c)); return s; },
    yuzey(nu, nw, f, c) { m.yuzey(nu, nw, f, typeof c === 'function' ? c : rk(c)); return s; },
    /** Ortası delik levha: dış ve iç çizgi aynı sayıda [x, y] noktası (ikisi de saat yönünün tersine), z boyunca kalın. */
    halka(dis, ic, z, kalin, r) {
      const c = rk(r); const n = dis.length; const on = z + kalin / 2; const ar = z - kalin / 2; const dort = (A, B, C, D, u) => { for (const p of [A, B, C, A, C, D]) kose(p, u, c); };
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; const [a, b, d, e] = [dis[i], dis[j], ic[i], ic[j]]; dort([...d, on], [...a, on], [...b, on], [...e, on], [0, 0, 1]); dort([...d, ar], [...a, ar], [...b, ar], [...e, ar], [0, 0, -1]); dort([...a, on], [...b, on], [...b, ar], [...a, ar], bir([b[1] - a[1], a[0] - b[0], 0])); dort([...d, on], [...e, on], [...e, ar], [...d, ar], bir([d[1] - e[1], e[0] - d[0], 0])); }
      return s;
    },
    /** Hazır bir şekli matrisle taşıyıp ekler; r verilirse boyar. */
    ekle(veri, M, r) {
      const N = normal3(M); const c = r === undefined ? null : rk(r);
      for (let i = 0; i < veri.length; i += 10) { // sıcak döngü: köşe başına dizi yaratılmaz
        const x = veri[i]; const y = veri[i + 1]; const z = veri[i + 2]; const a = veri[i + 3]; const b = veri[i + 4]; const d = veri[i + 5]; const w = M[3] * x + M[7] * y + M[11] * z + M[15];
        const p = N[0] * a + N[3] * b + N[6] * d; const q = N[1] * a + N[4] * b + N[7] * d; const k = N[2] * a + N[5] * b + N[8] * d; const u = Math.hypot(p, q, k) || 1;
        v.push((M[0] * x + M[4] * y + M[8] * z + M[12]) / w, (M[1] * x + M[5] * y + M[9] * z + M[13]) / w, (M[2] * x + M[6] * y + M[10] * z + M[14]) / w, p / u, q / u, k / u, c ? c[0] : veri[i + 6], c ? c[1] : veri[i + 7], c ? c[2] : veri[i + 8], c ? c[3] ?? 0 : veri[i + 9]);
      }
      return s;
    },
    bitir: () => new Float32Array(v),
  };
  return s;
}

/** Önden bakılan lastik (eksen z, yarıçap 1): kauçuk ve jant ayrı döner ki jant boyanabilsin. */
export function lastikModeli(kol = 5, en = 0.62, dis = 18) {
  const yatir = yerlestir(0, 0, 0, Math.PI / 2); const h = en / 2; const L = renk(0x23262b); const K = renk(0x34383f);
  const p = sekil().torna([[0.6, -h * 0.8], [0.68, -h], [0.84, -h], [0.94, -h * 0.72], [0.955, 0], [0.94, h * 0.72], [0.84, h], [0.68, h], [0.6, h * 0.8]], L, 36).bitir(); const kaucuk = sekil().ekle(p, yatir);
  for (let i = 0; i < dis; i++) for (const y of [-1, 1]) { const a = ((i + (y > 0 ? 0.5 : 0)) / dis) * IKIPI; kaucuk.ekle(sekil().kutu(0, 0, 0, 0.09, 0.2, en * 0.42, 0.02, K).bitir(), yerlestir(Math.cos(a) * 0.95, Math.sin(a) * 0.95, y * en * 0.23, 0, 0, a)); }
  const B = renk(0xffffff); const G = renk(0x6f757c); const jant = sekil().ekle(sekil().torna([[0.5, -h * 0.7], [0.63, -h * 0.86], [0.63, h * 0.86], [0.56, h * 0.9], [0.52, h * 0.7], [0.5, h * 0.2], [0, h * 0.12]], [B, B, B, B, B, G].map((x) => x), 32).bitir(), yatir);
  for (let i = 0; i < kol; i++) { const a = (i / kol) * IKIPI; jant.ekle(sekil().kutu(0.3, 0, 0, 0.5, 0.15, h * 0.5, 0.04, B).bitir(), yerlestir(0, 0, h * 0.52, 0, 0, a)); }
  jant.ekle(sekil().torna([[0.17, 0], [0.17, h * 0.3], [0.12, h * 0.42], [0, h * 0.46]], B, 18).bitir(), yerlestir(0, 0, h * 0.6, Math.PI / 2)); return { kaucuk: kaucuk.bitir(), jant: jant.bitir() };
}
/** Birim yardımcılar: ip/kol için silindir (y 0–1), fotoğraf için hafif bombeli disk (+z'ye bakar). */
export const silindirModeli = () => sekil().torna([[0, 0], [1, 0], [1, 1], [0, 1]], 0xffffff, 12).bitir();
export const diskModeli = (bombe = 0.35) => sekil().yuzey(8, 32, (u, w) => [u * Math.cos(w * IKIPI), u * Math.sin(w * IKIPI), bombe * (1 - u * u)], 0xffffff).bitir();
export const levhaModeli = () => sekil().yuzey(1, 1, (u, w) => [u * 2 - 1, w * 2 - 1, 0], 0xffffff).bitir();
/** n köşeli çember noktaları; f(i) yarıçap çarpanı. */
export const cember = (n, r, bas = 0, f = () => 1) => Array.from({ length: n }, (_, i) => { const a = bas + (i / n) * IKIPI; return [Math.cos(a) * r * f(i), Math.sin(a) * r * f(i)]; });
