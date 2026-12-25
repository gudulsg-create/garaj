// Garaj Ligi 3B — Gece Postası'ndaki matris ve şekil temelinin (src/oyunlar/gece/motor.js, model.js) bu oyunda kullanılan bölümü; birleştirirken oradan alınır.
export function carp4(a, b) { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3]; return o; }
export function perspektif(aci, oran, yakin, uzak) { const f = 1 / Math.tan(aci / 2); const k = 1 / (yakin - uzak); return new Float32Array([f / oran, 0, 0, 0, 0, f, 0, 0, 0, 0, (uzak + yakin) * k, -1, 0, 0, 2 * uzak * yakin * k, 0]); }
export function bakis(g, h) {
  const bir = (v) => { const u = Math.hypot(...v); return v.map((x) => x / u); }; const z = bir(g.map((v, i) => v - h[i])); const x = bir([z[2], 0, -z[0]]); const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]]; const n = (a) => -(a[0] * g[0] + a[1] * g[1] + a[2] * g[2]);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, n(x), n(y), n(z), 1]);
}
export const KOSE = 10;
const IKIPI = Math.PI * 2;
const cikar = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const carp = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const bir = (a) => { const u = Math.hypot(...a) || 1; return [a[0] / u, a[1] / u, a[2] / u]; };
export const renk = (h, isik = 0) => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255, isik];
export function ag() {
  const v = []; const kose = (p, n, r) => v.push(p[0], p[1], p[2], n[0], n[1], n[2], r[0], r[1], r[2], r[3] ?? 0);
  const m = {
    v,
    /** f(u, w) yüzeyini nu×nw ızgarayla kurar, normaller yumuşaktır. boya: renk ya da (u, w, nokta) → renk */
    yuzey(nu, nw, f, boya) {
      const e = 1e-3; const nor = (u, w) => bir(carp(cikar(f(Math.min(1, u + e), w), f(Math.max(0, u - e), w)), cikar(f(u, w + e), f(u, w - e)))); const b = typeof boya === 'function' ? boya : () => boya;
      for (let i = 0; i < nu; i++) for (let j = 0; j < nw; j++) { const k = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, c]) => [a / nu, c / nw]); const p = k.map(([a, c]) => f(a, c)); const n = k.map(([a, c]) => nor(Math.min(0.999, Math.max(0.001, a)), c)); const r = b((i + 0.5) / nu, (j + 0.5) / nw, p[0]); for (const x of [0, 1, 2, 0, 2, 3]) kose(p[x], n[x], r); }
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
