// Şekil kurulumu: oyun açılırken ekranı donduran gereksiz hesaplar geri gelmesin, çıkan köşeler de değişmesin.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ag } from '../../src/oyunlar/gece/model.js';
import { sekil } from '../../src/uc/sekil.js';
import { uygula, normal3, yerlestir } from '../../src/uc/matris.js';
import { ESYALAR, bizimKanepe, plastikKoltuk, parkeZemin, pervaneler, YESIL, MOR } from '../../src/uc/bizim-garaj.js';
import { futbolcuAgi } from '../../src/platform/futbolcu.js';

const bir = (a) => { const u = Math.hypot(...a) || 1; return a.map((x) => x / u); };
const cikar = (a, b) => a.map((x, i) => x - b[i]);
const carp = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Sade hali: her karenin dört köşesi baştan hesaplanır. */
function sadeYuzey(nu, nw, f, boya) {
  const v = []; const e = 1e-3; const s = (x) => Math.min(0.999, Math.max(0.001, x)); const nor = (u, w) => bir(carp(cikar(f(Math.min(1, u + e), w), f(Math.max(0, u - e), w)), cikar(f(u, w + e), f(u, w - e))));
  for (let i = 0; i < nu; i++) for (let j = 0; j < nw; j++) { const k = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, c]) => [a / nu, c / nw]); const r = boya((i + 0.5) / nu, (j + 0.5) / nw, f(...k[0])); for (const x of [0, 1, 2, 0, 2, 3]) v.push(...f(...k[x]), ...nor(s(k[x][0]), k[x][1]), r[0], r[1], r[2], r[3] ?? 0); }
  return new Float32Array(v);
}
const dalga = (u, w) => [Math.cos(w * 6.28) * (1 + u), Math.sin(u * 5 + w), Math.sin(w * 6.28) * (1 + u * u)];

test('yüzeyin ortak köşeleri bir kez hesaplanır, sonuç aynı kalır', () => {
  let say = 0; const boya = (u, w, p) => [u, w, Math.abs(p[1]) % 1, 0.2]; const m = ag(); m.yuzey(10, 14, (u, w) => { say++; return dalga(u, w); }, boya);
  assert.deepEqual(new Float32Array(m.v), sadeYuzey(10, 14, dalga, boya)); assert.ok(say <= 11 * 15 * 5, `${say} hesap`);
});
test('parça eklemek köşeleri ve normalleri matrisle taşır, renk verilirse boyar', () => {
  const p = sekil().kutu(0.1, 0.2, 0.3, 1, 0.6, 0.4, 0.05, [0.2, 0.4, 0.6, 0.3]).kure(0, 1, 0, 0.3, 0.2, 0.4, 0xff8800).bitir();
  for (const M of [yerlestir(1, 2, 3, 0.4, -0.7, 1.1, 1.3), yerlestir(-1, 0, 2, 0, 0.5, 0, [2, 0.5, 1])]) for (const r of [undefined, 0x336699]) {
    const N = normal3(M); const v = []; const c = r === undefined ? null : [0x33 / 255, 0x66 / 255, 0x99 / 255, 0];
    for (let i = 0; i < p.length; i += 10) { const [a, b, d] = p.slice(i + 3, i + 6); v.push(...uygula(M, [...p.slice(i, i + 3)]), ...bir([N[0] * a + N[3] * b + N[6] * d, N[1] * a + N[4] * b + N[7] * d, N[2] * a + N[5] * b + N[8] * d]), ...(c ?? p.slice(i + 6, i + 10))); }
    assert.deepEqual(sekil().ekle(p, M, r).bitir(), new Float32Array(v));
  }
});
test('garaj eşyaları bir kez kurulur; oyun yeniden açılınca aynı köşeler kullanılır', () => {
  const al = () => { const l = []; pervaneler({ ag: (ad, f) => f() }, l, yerlestir(0, 0, 0)); return [...l.map((x) => x.a), ESYALAR.masa(), ESYALAR.motor(), ESYALAR.koliler(), ESYALAR.isitici(), bizimKanepe(3), plastikKoltuk(YESIL), parkeZemin(15, 9), futbolcuAgi()]; };
  const a = al(); al().forEach((x, i) => assert.equal(x, a[i], `${i}. eşya yeniden kuruldu`)); assert.notEqual(bizimKanepe(3), bizimKanepe(2.2)); assert.notEqual(plastikKoltuk(YESIL), plastikKoltuk(MOR));
});
