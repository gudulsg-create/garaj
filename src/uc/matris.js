// Garaj 3B — matrisler ve ışın. Matrisler 4×4, sütun öncelikli.

/** Taşı · döndür (z, sonra y, sonra x) · ölçekle. o: sayı ya da [x, y, z] */
export function yerlestir(x, y, z, rx = 0, ry = 0, rz = 0, o = 1) {
  const [a, b, c] = Array.isArray(o) ? o : [o, o, o]; const cx = Math.cos(rx); const sx = Math.sin(rx); const cy = Math.cos(ry); const sy = Math.sin(ry); const cz = Math.cos(rz); const sz = Math.sin(rz);
  return new Float32Array([cz * cy * a, sz * cy * a, -sy * a, 0, (cz * sy * sx - sz * cx) * b, (sz * sy * sx + cz * cx) * b, cy * sx * b, 0, (cz * sy * cx + sz * sx) * c, (sz * sy * cx - cz * sx) * c, cy * cx * c, 0, x, y, z, 1]);
}
/** Birim silindiri (y: 0–1, yarıçap 1) a'dan b'ye uzatır; ip, kol, lastik bant için. */
export function arasi(a, b, r) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const u = Math.hypot(...d) || 1e-6; const y = d.map((v) => v / u); const t = Math.abs(y[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  let x = [y[1] * t[2] - y[2] * t[1], y[2] * t[0] - y[0] * t[2], y[0] * t[1] - y[1] * t[0]]; const n = Math.hypot(...x); x = x.map((v) => v / n); const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  return new Float32Array([x[0] * r, x[1] * r, x[2] * r, 0, d[0], d[1], d[2], 0, z[0] * r, z[1] * r, z[2] * r, 0, a[0], a[1], a[2], 1]);
}
/** Pencere kamerası: z = 0 düzlemindeki [sol, sağ, alt, üst] dikdörtgeni ekrana birebir oturur; göz kayınca yalnız derinlik kayar. */
export function pencere([sol, sag, alt, ust], g, yakin, uzak) {
  const k = yakin / g[2]; const l = (sol - g[0]) * k; const r = (sag - g[0]) * k; const b = (alt - g[1]) * k; const t = (ust - g[1]) * k; const A = (r + l) / (r - l); const B = (t + b) / (t - b); const sx = (2 * yakin) / (r - l); const sy = (2 * yakin) / (t - b); const C = -(uzak + yakin) / (uzak - yakin); const D = (-2 * uzak * yakin) / (uzak - yakin);
  return new Float32Array([sx, 0, 0, 0, 0, sy, 0, 0, A, B, C, -1, -sx * g[0] - A * g[2], -sy * g[1] - B * g[2], -C * g[2] + D, g[2]]);
}
export function dik(yari, uzak) { return new Float32Array([1 / yari, 0, 0, 0, 0, 1 / yari, 0, 0, 0, 0, -2 / uzak, 0, 0, 0, -1, 1]); }
export function ters4(m) {
  const a = Array.from({ length: 4 }, (_, r) => [m[r], m[4 + r], m[8 + r], m[12 + r], ...[0, 1, 2, 3].map((c) => (c === r ? 1 : 0))]);
  for (let i = 0; i < 4; i++) { let p = i; for (let r = i + 1; r < 4; r++) if (Math.abs(a[r][i]) > Math.abs(a[p][i])) p = r; [a[i], a[p]] = [a[p], a[i]]; const b = a[i][i]; for (let c = 0; c < 8; c++) a[i][c] /= b; for (let r = 0; r < 4; r++) { if (r === i) continue; const f = a[r][i]; for (let c = 0; c < 8; c++) a[r][c] -= f * a[i][c]; } }
  const o = new Float32Array(16); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o[c * 4 + r] = a[r][4 + c]; return o;
}
export function uygula(m, [x, y, z]) { const w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [0, 1, 2].map((i) => (m[i] * x + m[4 + i] * y + m[8 + i] * z + m[12 + i]) / w); }
/** Ekrandaki (−1..1) noktadan geçen ışının y = yuk düzlemini kestiği yer; kesmezse null. */
export function yereVur(ters, ex, ey, yuk = 0) { const a = uygula(ters, [ex, ey, -1]); const b = uygula(ters, [ex, ey, 1]); const d = b[1] - a[1]; if (Math.abs(d) < 1e-9) return null; const t = (yuk - a[1]) / d; return t < 0 ? null : [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t); }
/** Normaller için 3×3: eşit olmayan ölçekte de doğru kalır. */
export function normal3(m) { const [a, b, c, , d, e, f, , g, h, i] = m; return new Float32Array([e * i - f * h, f * g - d * i, d * h - e * g, c * h - b * i, a * i - c * g, b * g - a * h, b * f - c * e, c * d - a * f, a * e - b * d]); }
