import { test } from 'node:test';
import assert from 'node:assert/strict';
import { yerlestir, arasi, pencere, ters4, uygula, yereVur } from '../../src/uc/matris.js';
import { sekil, lastikModeli, silindirModeli, diskModeli } from '../../src/uc/sekil.js';
import { carp4, perspektif, bakis } from '../../src/oyunlar/gece/motor.js';

const yakin = (a, b, e = 1e-3) => a.forEach((x, i) => assert.ok(Math.abs(x - b[i]) < e, `${a} ≠ ${b}`));

test('matris: yerleştirme, ters, çubuk', () => {
  yakin(uygula(yerlestir(5, 6, 7, 0, 0, Math.PI / 2, 2), [1, 0, 0]), [5, 8, 7]); yakin(uygula(yerlestir(0, 0, 0, Math.PI / 2), [0, 1, 0]), [0, 0, 1]);
  const m = yerlestir(3, -2, 9, 0.4, 1.1, -0.7, [1, 2, 3]); yakin(uygula(ters4(m), uygula(m, [1, 2, 3])), [1, 2, 3]); const c = arasi([1, 2, 3], [4, 8, -1], 0.5); yakin(uygula(c, [0, 0, 0]), [1, 2, 3]); yakin(uygula(c, [0, 1, 0]), [4, 8, -1]);
});
test('pencere kamerası: oyun düzlemi göz nerede olursa olsun ekrana birebir oturur', () => {
  for (const g of [[180, -250, 700], [60, -10, 400]]) { const p = pencere([0, 360, -560, 0], g, 10, 3000); yakin(uygula(p, [0, -560, 0]).slice(0, 2), [-1, -1]); yakin(uygula(p, [360, 0, 0]).slice(0, 2), [1, 1]); yakin(uygula(p, [90, -140, 0]).slice(0, 2), [-0.5, 0.5]); assert.ok(uygula(p, [0, 0, -100])[2] > uygula(p, [0, 0, 0])[2]); }
});
test('ışın: ekranda dokunulan yer tahtada bulunur', () => {
  const pv = carp4(perspektif(0.8, 1, 0.1, 100), bakis([0, 9, 6], [0, 0, 0])); for (const p of [[1, 0, 2], [-3, 0, -3], [0, 0, 0]]) { const e = uygula(pv, p); yakin(yereVur(ters4(pv), e[0], e[1]), p, 0.01); }
});
test('şekiller: köşeler sayı, normaller birim ve dışa dönük', () => {
  const b = sekil().kutu(0, 0, 0, 2, 4, 6, 0.3, 0xff0000).bitir(); const t = sekil().torna([[0, 0], [2, 0], [2, 3], [0, 4]], 0x00ff00).bitir(); let enX = 0;
  for (const [v, orta] of [[b, [0, 0, 0]], [t, [0, 1.8, 0]]]) for (let i = 0; i < v.length; i += 10) { const p = [0, 1, 2].map((k) => v[i + k] - orta[k]); const n = [v[i + 3], v[i + 4], v[i + 5]]; assert.ok(Math.abs(Math.hypot(...n) - 1) < 1e-3); assert.ok(p[0] * n[0] + p[1] * n[1] + p[2] * n[2] > 0); if (v === b) enX = Math.max(enX, Math.abs(v[i])); }
  assert.ok(Math.abs(enX - 1) < 1e-6);
  const l = lastikModeli(5); for (const v of [l.kaucuk, l.jant, silindirModeli(), diskModeli()]) { assert.equal(v.length % 30, 0); assert.ok(v.every(Number.isFinite)); } let r = 0; for (let i = 0; i < l.kaucuk.length; i += 10) r = Math.max(r, Math.hypot(l.kaucuk[i], l.kaucuk[i + 1])); assert.ok(r > 0.95 && r < 1.03, String(r));
});

test('torna: dört parçalı renk listesi tek renk sanılmaz', () => { const v = sekil().torna([[1, 0], [0.9, 0.1], [0.8, 0.2], [0.7, 0.3], [0, 0.4]], [0xff0000, 0x00ff00, 0x0000ff, 0xffffff], 8).bitir(); for (let i = 0; i < v.length; i += 10) assert.ok(v[i + 6] <= 1 && v[i + 7] <= 1 && v[i + 8] <= 1); });
